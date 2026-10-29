package routes

import (
	"forum/internal/handlers"
	"net/http"
)

type Handlers struct {
	Post    *handlers.PostHandler
	Auth    *handlers.AuthHandler
	Profile *handlers.ProfileHandler
}

func NewRouter(h Handlers) *http.ServeMux {
	mux := http.NewServeMux()

	RegisterPostRoutes(mux, h.Post)
	RegisterAuthRoutes(mux, h.Auth)

	mux.HandleFunc("GET /api/me", h.Profile.GetMe)

	csrfProtection := http.NewCrossOriginProtection()

	mux.Handle("POST /api/me/avatar", csrfProtection.Handler(http.HandlerFunc(h.Profile.UploadAvatar)))
	mux.HandleFunc("GET /avatars/{filename}", h.Profile.GetAvatar)

	// Serve only the public frontend assets, alongside the existing API.
	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		http.ServeFile(w, r, "../frontend/index.html")
	})
	for _, filename := range []string{"app.js", "styles.css"} {
		mux.HandleFunc("GET /"+filename, func(w http.ResponseWriter, r *http.Request) {
			http.ServeFile(w, r, "../frontend/"+filename)
		})
	}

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
