package handlers

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"forum/internal/errs"
	"forum/internal/models"
	"forum/internal/service"
	"net/http"
	"time"

	"github.com/go-playground/validator/v10"
)

type PostHandler struct {
	service *service.PostService
	authService service.AuthService
	validator *validator.Validate
}

func NewPostHandler(service *service.PostService, authService service.AuthService) *PostHandler {
	v := validator.New()

	v.RegisterValidation("notblank", validateNotBlank)

	return &PostHandler{
		service: service,
		authService: authService,
		validator: v,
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
		handleError(w, fmt.Errorf("%w: %w", errors.New("failed to create post"), err))
		return
	}

	writeJSON(w, http.StatusCreated, createdPost)
}

func (h *PostHandler) GetAll(w http.ResponseWriter, r *http.Request) {
	var posts []models.Post
	var pagination models.Pagination
	var err error

	categoryIDsStr := r.URL.Query()["category"]

	page, size, ok := parsePagination(w, r)
	if !ok {
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	if len(categoryIDsStr) > 0 {
		// Retrieve posts filtered by categories
		var categoryIDs []int64

		for _, v := range categoryIDsStr {
			id, ok := parseID(w, v, "invalid category id")
			if !ok {
				return
			}

			categoryIDs = append(categoryIDs, id)
		}

		posts, pagination, err = h.service.GetByCategoryIDs(ctx, categoryIDs, page, size)
		if err != nil {
			handleError(w, fmt.Errorf("%w: %w", errors.New("failed to get posts"), err))
			return
		}
	} else {
		posts, pagination, err = h.service.GetAll(ctx, page, size)
		if err != nil {
			handleError(w, fmt.Errorf("%w: %w", errors.New("failed to get posts"), err))
			return
		}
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
		handleError(w, fmt.Errorf("%w: %w", errors.New("failed to get post"), err))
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
		handleError(w, fmt.Errorf("%w: %w", errors.New("failed to update post"), err))
		return
	}

	writeJSON(w, http.StatusOK, updatedPost)
}
