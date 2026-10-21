package handlers

import "forum/internal/service"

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

func(h *ProfileHandler) 