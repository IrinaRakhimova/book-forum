package routes

import (
	"forum/internal/handlers"
	"net/http"
)

type Handlers struct {
	Post *handlers.PostHandler
}

func NewRouter(h Handlers) *http.ServeMux {
	mux := http.NewServeMux()

	RegisterPostRoutes(mux, h.Post)

	return mux
}

func RegisterPostRoutes(mux *http.ServeMux, postHandler *handlers.PostHandler) {
	mux.HandleFunc("/api/posts", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			postHandler.GetAll(w, r)
		default:
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		}
	})
}