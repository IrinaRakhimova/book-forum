package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"forum/internal/errs"
	"forum/internal/models"
	"forum/internal/service"
	"net/http"

	// "strings"
	"time"
	// "unicode/utf8"

	"github.com/go-playground/validator/v10"
)

type CommentHandler struct {
	service     *service.CommentService
	authService *service.AuthService
	validator   *validator.Validate
}

func NewCommentHandler(service *service.CommentService, authService *service.AuthService) *CommentHandler {
	v := validator.New()

	v.RegisterValidation("notblank", validateNotBlank)

	return &CommentHandler{
		service:     service,
		authService: authService,
		validator:   v,
	}
}

func (h *CommentHandler) Create(w http.ResponseWriter, r *http.Request) {
	// userID, ok := authenticatedUserID(w, r, h.authService)
	// if !ok {
	// 	return
	// }
	var req models.CreateCommentRequest

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	err := decoder.Decode(&req)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	// req.UserID = userID

	if err := h.validator.Struct(req); err != nil {
		writeError(w, http.StatusBadRequest, formatValidationError(err))
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	createdComment, err := h.service.Create(ctx, req)
	if err != nil {
		handleError(w, fmt.Errorf("failed to create comment: %w", err))
		return
	}

	writeJSON(w, http.StatusCreated, createdComment)
}

func (h *CommentHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	id, ok := parseID(w, r.PathValue("id"), "invalid comment id")
	if !ok {
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	comment, err := h.service.GetByID(ctx, id)
	if err != nil {
		handleError(w, fmt.Errorf("failed to get comment: %w", err))
		return
	}

	writeJSON(w, http.StatusOK, comment)
}

func (h *CommentHandler) Update(w http.ResponseWriter, r *http.Request) {
	userID, ok := authenticatedUserID(w, r, *h.authService)
	if !ok {
		return
	}

	// var userID int64 = 1

	id, ok := parseID(w, r.PathValue("id"), "invalid comment id")
	if !ok {
		return
	}

	var req models.UpdateCommentRequest

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	err := decoder.Decode(&req)
	if err != nil {
		handleError(w, fmt.Errorf("%w: %w", errs.ErrInvalidRequestBody, err))
		return
	}

	if req.Content == nil {
		writeError(w, http.StatusBadRequest, "no fields provided for update")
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
		handleError(w, fmt.Errorf("failed to update comment: %w", err))
		return
	}

	writeJSON(w, http.StatusOK, updatedPost)
}

func (h *CommentHandler) Delete(w http.ResponseWriter, r *http.Request) {
	// userID, ok := authenticatedUserID(w, r, *h.authService)
	// if !ok {
	// 	return
	// }

	var userID int64 = 3

	id, ok := parseID(w, r.PathValue("id"), "invalid comment id")
	if !ok {
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	err := h.service.Delete(ctx, id, userID)
	if err != nil {
		handleError(w, fmt.Errorf("failed to delete comment: %w", err))
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
