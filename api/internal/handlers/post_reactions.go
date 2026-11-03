package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"forum/internal/models"
	"net/http"
	"time"
)

func (h *PostHandler) SetReaction(w http.ResponseWriter, r *http.Request) {
	userID, ok := authenticatedUserID(w, r, h.authService)
	if !ok {
		return
	}

	postID, ok := parseID(w, r.PathValue("id"), "invalid post id")
	if !ok {
		return
	}

	var req models.SetReactionRequest

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if err := h.validator.Struct(req); err != nil {
		writeError(w, http.StatusBadRequest, formatValidationError(err))
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	if err := h.service.SetReaction(ctx, postID, userID, *req.IsLike); err != nil {
		handleError(w, fmt.Errorf("failed to set post reaction: %w", err))
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *PostHandler) DeleteReaction(w http.ResponseWriter, r *http.Request) {
	userID, ok := authenticatedUserID(w, r, h.authService)
	if !ok {
		return
	}

	postID, ok := parseID(w, r.PathValue("id"), "invalid post id")
	if !ok {
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	if err := h.service.DeleteReaction(ctx, postID, userID); err != nil {
		handleError(w, fmt.Errorf("failed to delete post reaction: %w", err))
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
