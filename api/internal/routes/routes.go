package routes

import (
	"forum/internal/handlers"
	"net/http"
)

type Handlers struct {
	Post    *handlers.PostHandler
	Comment *handlers.CommentHandler
	Auth    *handlers.AuthHandler
	Profile *handlers.ProfileHandler
}

func NewRouter(h Handlers) *http.ServeMux {
	mux := http.NewServeMux()

	RegisterPostRoutes(mux, h.Post, h.Comment)

	return mux
}

func RegisterPostRoutes(mux *http.ServeMux, postHandler *handlers.PostHandler, commentHandler *handlers.CommentHandler) {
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
	mux.HandleFunc("/api/posts/{id}/comments", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			postHandler.GetPostComments(w, r)
		case http.MethodPost:
			postHandler.CreatePostComment(w, r)
		default:
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		}
	})
	mux.HandleFunc("/api/comments", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodPost:
			commentHandler.Create(w, r)
		default:
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		}
	})
	mux.HandleFunc("/api/comments/{id}", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			commentHandler.GetByID(w, r)
		case http.MethodPatch:
			commentHandler.Update(w, r)
		case http.MethodDelete:
			commentHandler.Delete(w, r)
		default:
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		}
	})
}
