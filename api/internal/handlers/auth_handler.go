package handlers

import (
	"errors"
	"forum/internal/service"
	"net/http"
)

type AuthHandler struct {
	authService service.AuthService
}

func (h *AuthHandler) Register(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet: 
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("Registration Page"))
		
	case http.MethodPost: 
		if err := r.ParseForm(); err != nil {
			http.Error(w, "Bad request", http.StatusBadRequest)
			return
		}

		email := r.FormValue("email")
		username := r.FormValue("username")
		password := r.FormValue("password")

		err := h.authService.Register(email, username, password)
		if err != nil {
			switch {
			case errors.Is(err, service.ErrEmptyFields),
				errors.Is(err, service.ErrInvalidEmailFormat),
				errors.Is(err, service.ErrPasswordTooShort):
				http.Error(w, err.Error(), http.StatusBadRequest)
			case errors.Is(err, service.ErrEmailTaken),
				errors.Is(err, service.ErrUsernameTaken):
				http.Error(w, err.Error(), http.StatusConflict)
			default:
				http.Error(w, "Internal server error", http.StatusInternalServerError)
			}
			return
		}

		http.Redirect(w, r, "/login", http.StatusSeeOther)

	default:
		w.Header().Set("Allow", "GET, POST")
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)	
	}
}