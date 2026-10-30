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
		case http.MethodPost:
			postHandler.Create(w, r)
		default:
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		}
	})
	mux.HandleFunc("/api/posts/{id}", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			postHandler.GetByID(w, r)
		case http.MethodPatch:
			postHandler.Update(w, r)
		case http.MethodDelete:
			postHandler.Delete(w, r)
		default:
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		}
	})
	mux.HandleFunc("GET /api/posts/search", postHandler.Search)
}
