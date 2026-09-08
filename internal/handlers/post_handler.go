package handlers

import (
	"forum/internal/service"
	"net/http"

	// "github.com/go-playground/validator/v10"
)

type PostHandler struct {
	service *service.PostService
	// validatior *validator.Validate
}

func NewPostHandler(service *service.PostService) *PostHandler {
	return &PostHandler{
		service: service,
		// validator: validator.New(),
	}
}

func (h *PostHandler) GetAll(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
}

