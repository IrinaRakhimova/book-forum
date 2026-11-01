package handlers

import (
	"errors"
	"forum/internal/service"
	"log"
	"net/http"
)

func authenticatedUserID(w http.ResponseWriter, r *http.Request, authService service.AuthService) (int64, bool) {
	cookie, err := r.Cookie(SessionCookieName)
	if err != nil {
		writeError(w, http.StatusUnauthorized, "Please log in")
		return 0, false
	}

	session, err := authService.ValidateSession(cookie.Value)
	if err != nil {
		if errors.Is(err, service.ErrSessionExpired) {
			writeError(w, http.StatusUnauthorized, "Your session is invalid or expired")
			return 0, false
		}

		log.Printf("validate session: %v", err)
		writeError(w, http.StatusInternalServerError, "Could not validate your session")
		return 0, false
	}

	return session.UserID, true
}
