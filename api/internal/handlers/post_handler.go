package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"forum/internal/errs"
	"forum/internal/models"
	"forum/internal/service"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/go-playground/validator/v10"
)

type PostHandler struct {
	service     *service.PostService
	authService service.AuthService
	validator   *validator.Validate
}

func NewPostHandler(service *service.PostService, authService service.AuthService) *PostHandler {
	v := validator.New()

	v.RegisterValidation("notblank", validateNotBlank)

	return &PostHandler{
		service:     service,
		authService: authService,
		validator:   v,
	}
}

func (h *PostHandler) Create(w http.ResponseWriter, r *http.Request) {
	userID, ok := authenticatedUserID(w, r, h.authService)
	if !ok {
		return
	}
	var req models.CreatePostRequest

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	err := decoder.Decode(&req)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	req.UserID = userID

	if len(req.CategoryIDs) == 0 {
		writeError(w, http.StatusBadRequest, "at least one category is required")
		return
	}

	if err := h.validator.Struct(req); err != nil {
		writeError(w, http.StatusBadRequest, formatValidationError(err))
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	createdPost, err := h.service.Create(ctx, req)
	if err != nil {
		handleError(w, fmt.Errorf("failed to create post: %w", err))
		return
	}

	writeJSON(w, http.StatusCreated, createdPost)
}

func (h *PostHandler) GetAll(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query()

	page, size, ok := parsePagination(w, r)
	if !ok {
		return
	}

	options := models.PostListOptions{
		Page: page,
		Size: size,
		Sort: models.SortOptions{
			Field: "created_at",
			Order: "desc",
		},
	}

	filter := query.Get("filter")
	userIDParam := query.Get("user_id")
	categoryIDsStr := query["category"]
	search := strings.TrimSpace(query.Get("title"))
	sortField := query.Get("sort")
	sortOrder := strings.ToLower(query.Get("order"))

	switch filter {
	case "", "all":
		// Preserve the existing public filter by post author
		if userIDParam != "" {
			id, ok := parseID(w, userIDParam, "invalid user id")
			if !ok {
				return
			}

			options.UserID = id
		}

	case "mine", "liked":
		currentUserID, ok := authenticatedUserID(w, r, h.authService)
		if !ok {
			return
		}

		if query.Has("user_id") {
			writeError(
				w,
				http.StatusBadRequest,
				"user_id cannot be combined with filter=mine or filter=liked",
			)
			return
		}

		if filter == "mine" {
			options.UserID = currentUserID
		} else {
			options.LikedByUserID = currentUserID
		}

	default:
		writeError(
			w,
			http.StatusBadRequest,
			"filter must be one of: all, mine, liked",
		)
		return
	}

	for _, v := range categoryIDsStr {
		id, ok := parseID(w, v, "invalid category id")
		if !ok {
			return
		}

		options.CategoryIDs = append(options.CategoryIDs, id)
	}

	if utf8.RuneCountInString(search) > 30 {
		writeError(w, http.StatusBadRequest, "title query parameter cannot be more than 30 characters")
		return
	}

	options.Search = search

	if query.Has("sort") {
		switch sortField {
		case "id", "created_at", "like_count", "comment_count":
			options.Sort.Field = sortField
		default:
			writeError(
				w,
				http.StatusBadRequest,
				"sort must be one of: id, created_at, like_count, comment_count",
			)
			return
		}
	}

	if query.Has("order") {
		switch sortOrder {
		case "asc", "desc":
			options.Sort.Order = sortOrder
		default:
			writeError(
				w,
				http.StatusBadRequest,
				"order must be asc or desc",
			)
			return
		}
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	posts, pagination, err := h.service.GetAll(ctx, options)
	if err != nil {
		handleError(w, fmt.Errorf("failed to get posts: %w", err))
		return
	}

	response := models.PaginatedResponse[models.Post]{
		Items:      posts,
		Pagination: pagination,
	}

	writeJSON(w, http.StatusOK, response)
}

func (h *PostHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	id, ok := parseID(w, r.PathValue("id"), "invalid post id")
	if !ok {
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	post, err := h.service.GetByID(ctx, id)
	if err != nil {
		handleError(w, fmt.Errorf("failed to get post: %w", err))
		return
	}

	writeJSON(w, http.StatusOK, post)
}

func (h *PostHandler) Update(w http.ResponseWriter, r *http.Request) {
	userID, ok := authenticatedUserID(w, r, h.authService)
	if !ok {
		return
	}
	id, ok := parseID(w, r.PathValue("id"), "invalid post id")
	if !ok {
		return
	}

	var req models.UpdatePostRequest

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	err := decoder.Decode(&req)
	if err != nil {
		handleError(w, fmt.Errorf("%w: %w", errs.ErrInvalidRequestBody, err))
		return
	}

	if req.Title == nil && req.Content == nil && req.CategoryIDs == nil {
		writeError(w, http.StatusBadRequest, "no fields provided for update")
		return
	}

	if req.CategoryIDs != nil && len(*req.CategoryIDs) == 0 {
		writeError(w, http.StatusBadRequest, "at least one category is required")
		return
	}

	if err := h.validator.Struct(req); err != nil {
		writeError(w, http.StatusBadRequest, formatValidationError(err))
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	updatedPost, err := h.service.Update(ctx, req, id, userID)
	if err != nil {
		handleError(w, fmt.Errorf("failed to update post: %w", err))
		return
	}

	writeJSON(w, http.StatusOK, updatedPost)
}

func (h *PostHandler) Delete(w http.ResponseWriter, r *http.Request) {
	userID, ok := authenticatedUserID(w, r, h.authService)
	if !ok {
		return
	}

	id, ok := parseID(w, r.PathValue("id"), "invalid post id")
	if !ok {
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	err := h.service.Delete(ctx, id, userID)
	if err != nil {
		handleError(w, fmt.Errorf("failed to delete post: %w", err))
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *PostHandler) GetPostComments(w http.ResponseWriter, r *http.Request) {
	id, ok := parseID(w, r.PathValue("id"), "invalid post id")
	if !ok {
		return
	}

	query := r.URL.Query()

	page, size, ok := parsePagination(w, r)
	if !ok {
		return
	}

	options := models.CommentListOptions{
		Page: page,
		Size: size,
		Sort: models.SortOptions{
			Field: "created_at",
			Order: "desc",
		},
		PostID: id,
	}

	sortField := query.Get("sort")
	sortOrder := strings.ToLower(query.Get("order"))

	if query.Has("sort") {
		switch sortField {
		case "id", "created_at", "like_count", "comment_count":
			options.Sort.Field = sortField
		default:
			writeError(
				w,
				http.StatusBadRequest,
				"sort must be one of: id, created_at, like_count, comment_count",
			)
			return
		}
	}

	if query.Has("order") {
		switch sortOrder {
		case "asc", "desc":
			options.Sort.Order = sortOrder
		default:
			writeError(
				w,
				http.StatusBadRequest,
				"order must be asc or desc",
			)
			return
		}
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	comments, pagination, err := h.service.GetPostComments(ctx, options)
	if err != nil {
		handleError(w, fmt.Errorf("failed to get comments: %w", err))
		return
	}

	response := models.PaginatedResponse[models.Comment]{
		Items:      comments,
		Pagination: pagination,
	}

	writeJSON(w, http.StatusOK, response)
}

func (h *PostHandler) CreatePostComment(w http.ResponseWriter, r *http.Request) {
	id, ok := parseID(w, r.PathValue("id"), "invalid post id")
	if !ok {
		return
	}

	userID, ok := authenticatedUserID(w, r, h.authService)
	if !ok {
		return
	}

	var req models.CreateCommentRequest

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	err := decoder.Decode(&req)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	req.PostID = id
	req.UserID = userID

	if err := h.validator.Struct(req); err != nil {
		writeError(w, http.StatusBadRequest, formatValidationError(err))
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	createdComment, err := h.service.CreatePostComment(ctx, req)
	if err != nil {
		handleError(w, fmt.Errorf("failed to create comment: %w", err))
		return
	}

	writeJSON(w, http.StatusCreated, createdComment)
}
