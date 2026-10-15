package handlers

import (
	"context"
	"forum/internal/models"
	"forum/internal/service"
	"net/http"
	"time"

	"github.com/go-playground/validator/v10"
)

type PostHandler struct {
	service *service.PostService
	validator *validator.Validate
}

func NewPostHandler(service *service.PostService) *PostHandler {
	v := validator.New()

	v.RegisterValidation("notblank", validateNotBlank)

	return &PostHandler{
		service: service,
		// validator: v,
		validator: validator.New(),
	}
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
		var categoryIDs []string

		for _, v := range categoryIDsStr {
			_, ok := parseID(w, v, "invalid category id")
			if !ok {
				return
			}

			categoryIDs = append(categoryIDs, v)
		}

		posts, pagination, err = h.service.GetByCategoryIDs(ctx, categoryIDs, page, size)
		if err != nil {
			handleError(w, err, "failed to get movies")
			return
		}
	} else {
		posts, pagination, err = h.service.GetAll(ctx, page, size)
		if err != nil {
			handleError(w, err, "failed to get posts")
			return
		}
	}

	response := models.PaginatedResponse[models.Post]{
		Items:      posts,
		Pagination: pagination,
	}

	writeJSON(w, http.StatusOK, response)
}

