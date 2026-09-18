package service

import (
	"errors"
	"forum/internal/models"
	"forum/internal/repository"
	"strings"
)

var (
	ErrEmptyFields = errors.New("email, username, and password are required")
)

type AuthService interface {
	Register(email, username, password string) error
	Login(email, password string) (*models.Session, error)
	ValidateSession(sessionID string) (*models.Session, error)
	Logout(sessionID string) error
}

type authService struct {
	repo repository.AuthRepository 
}

func (s *authService) Register(email, username, password string) error {
	email = strings.TrimSpace(email)
	username = strings.TrimSpace(username)

	if email == "" || username == "" || strings.TrimSpace(password) == "" {
		return ErrEmptyFields
	}
}

