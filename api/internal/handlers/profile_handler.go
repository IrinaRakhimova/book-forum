package handlers

import (
	"errors"
	"forum/internal/service"
	"io"
	"log"
	"net/http"
)

const maxAvatarRequestBytes = 3 * 1024 * 1024

type ProfileHandler struct {
	profileService *service.ProfileService
	authService service.AuthService
}

func NewProfileHandler(profileService *service.ProfileService, authService service.AuthService) *ProfileHandler {
	return &ProfileHandler{
		profileService: profileService,
		authService: authService,
	}
}

func (h *ProfileHandler) authenticatedUserID(w http.ResponseWriter, r *http.Request) (int64, bool) {
	cookie, err := r.Cookie(SessionCookieName)
	if err != nil {
		writeError(w, http.StatusUnauthorized, "Please log in")
		return 0, false
	}

	session, err := h.authService.ValidateSession(cookie.Value)
	if err != nil {
		if errors.Is(err, service.ErrSessionExpired) {
			writeError(w, http.StatusUnauthorized, "Your session is invalid or expired",)
			return 0, false
		}

		log.Printf("validate session: %v", err)
		writeError(w, http.StatusInternalServerError, "Could not validate your session",)
		return 0, false
	}

	return session.UserID, true
}

func (h *ProfileHandler) GetMe(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")

	userID, ok := h.authenticatedUserID(w, r)
	if !ok {
		return
	}

	profile, err := h.profileService.GetProfileByUserID(r.Context(), userID)
	if err != nil {
		h.handleProfileError(w, err)
		return
	}

	writeJSON(w, http.StatusOK, profile)
}

func (h *ProfileHandler) UploadAvatar(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")

	userID, ok := h.authenticatedUserID(w, r)
	if !ok {
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, maxAvatarRequestBytes)

	err := r.ParseMultipartForm(maxAvatarRequestBytes)

	if r.MultipartForm != nil {
		defer r.MultipartForm.RemoveAll()
	}

	if err != nil {
		var sizeErr *http.MaxBytesError

		if errors.As(err, &sizeErr) {
			writeError(
				w, http.StatusRequestEntityTooLarge, "Upload request is too large",
			)
			return
		}

		writeError(w, http.StatusBadRequest, "Expected a multipart form containing an avatar file",)
		return
	}

	file, _, err := r.FormFile("avatar")
	if err != nil {
		writeError(w, http.StatusBadRequest, "An avatar file is required",)
		return
	}
	defer file.Close()

	data, err := io.ReadAll(
		io.LimitReader(file, service.MaxAvatarBytes+1),
	)
	if err != nil {
		writeError(w, http.StatusBadRequest, "Could not read the uploaded file",)
		return
	}

	response, err := h.profileService.ReplaceAvatar(r.Context(), userID, data)
	if err != nil {
		h.handleProfileError(w, err)
		return
	}

	writeJSON(w, http.StatusOK, response)
}

func (h *ProfileHandler) GetAvatar(w http.ResponseWriter, r *http.Request) {
	filename := r.PathValue("filename")

	file, err := h.profileService.OpenAvatar(filename)
	if err != nil {
		if errors.Is(err, service.ErrAvatarNotFound) {
			writeError(w, http.StatusNotFound, "Avatar not found")
			return
		}

		log.Printf("open avatar: %v", err)
		writeError(w, http.StatusInternalServerError, "Could not load avatar")
		return
	}
	defer file.Close()

	info, err := file.Stat()
	if err != nil {
		log.Printf("stat avatar: %v", err)
		writeError(w, http.StatusInternalServerError, "Could not load avatar")
		return
	}

	if !info.Mode().IsRegular() {
		writeError(w, http.StatusNotFound, "Avatar not found")
		return
	}

	w.Header().Set("Content-Type", "image/png")
	w.Header().Set("X-Content-Type-Options", "nosniff")

	http.ServeContent(w, r, filename, info.ModTime(), file)
}

func (h *ProfileHandler) handleProfileError(
	w http.ResponseWriter,
	err error,
) {
	switch {
	case errors.Is(err, service.ErrProfileNotFound):
		writeError(
			w,
			http.StatusUnauthorized,
			"User no longer exists",
		)

	case errors.Is(err, service.ErrAvatarTooLarge):
		writeError(w, http.StatusRequestEntityTooLarge, err.Error())

	case errors.Is(err, service.ErrAvatarFormat):
		writeError(w, http.StatusUnsupportedMediaType, err.Error())

	case errors.Is(err, service.ErrAvatarInvalid),
		errors.Is(err, service.ErrAvatarDimensions):
		writeError(w, http.StatusBadRequest, err.Error())

	default:
		log.Printf("profile operation: %v", err)
		writeError(
			w,
			http.StatusInternalServerError,
			"Could not complete the profile operation",
		)
	}
}
