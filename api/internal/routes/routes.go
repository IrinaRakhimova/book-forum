package routes

import (
	"forum/internal/handlers"
	"net/http"
)

type Handlers struct {
	Post *handlers.PostHandler
	Auth *handlers.AuthHandler
}

func NewRouter(h Handlers) *http.ServeMux {
	mux := http.NewServeMux()

	RegisterPostRoutes(mux, h.Post)
	RegisterAuthRoutes(mux, h.Auth)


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

func RegisterAuthRoutes(mux *http.ServeMux, authHandler *handlers.AuthHandler) {
	mux.HandleFunc("/register", authHandler.Register)
	mux.HandleFunc("/login", authHandler.Login)
	mux.HandleFunc("/logout", authHandler.Logout)
}