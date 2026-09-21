package service

import (
	"errors"
	"forum/internal/models"
	"forum/internal/repository"
	"forum/internal/utils"
	"net/mail"
	"strings"
	"time"

	"github.com/google/uuid"
)

var (
	ErrEmptyFields        = errors.New("email, username, and password are required")
	ErrInvalidEmailFormat = errors.New("invalid email address format")
	ErrPasswordTooShort   = errors.New("password must be at least 6 characters long")
	ErrEmailTaken         = errors.New("email is already registered")
	ErrUsernameTaken      = errors.New("username is already taken")
	ErrInvalidCredentials = errors.New("invalid email or password")
	ErrSessionExpired     = errors.New("session expired or invalid")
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

func NewAuthService(repo repository.AuthRepository) AuthService {
	return &authService{repo: repo}
}

func (s *authService) Register(email, username, password string) error {
	email = strings.TrimSpace(email)
	username = strings.TrimSpace(username)

	if email == "" || username == "" || password == "" {
		return ErrEmptyFields
	}

	parsedEmail, err := mail.ParseAddress(email)
	if err != nil || parsedEmail.Address != email {
		return ErrInvalidEmailFormat
	}

	if len(password) < 6 {
		return ErrPasswordTooShort
	}

	existingEmail, err := s.repo.GetUserByEmail(email)
	if err != nil {
		return err
	}

	if existingEmail != nil {
		return ErrEmailTaken
	}

	existingUsername, err := s.repo.GetUserByUsername(username)
	if err != nil {
		return err
	}

	if existingUsername != nil {
		return ErrUsernameTaken
	}

	hash, err := utils.HashPasswordSecure(password, utils.DefaultParams)
	if err != nil {
		return err
	}

	_, err = s.repo.CreateUser(email, username, hash)
	if err != nil {
		return err
	}
	return nil
}

func (s *authService) Login(email, password string) (*models.Session, error) {
	email = strings.TrimSpace(email)

	if email == "" || password == "" {
		return nil, ErrInvalidCredentials
	}

	user, err := s.repo.GetUserByEmail(email)
	if err != nil || user == nil {
		return nil, ErrInvalidCredentials
	}

	match, err := utils.ComparePasswordAndHash(password, user.PasswordHash)
	if err != nil || !match {
		return nil, ErrInvalidCredentials
	}

	session := &models.Session{
		ID:        uuid.NewString(),
		UserID:    user.ID,
		Status:    true,
		ExpiresAt: time.Now().UTC().Add(24 * time.Hour),
		CreatedAt: time.Now().UTC(),
	}

	if err := s.repo.CreateSession(session); err != nil {
		return nil, err
	}

	return session, nil
}

func (s *authService) ValidateSession(sessionID string) (*models.Session, error) {
	sessionID = strings.TrimSpace(sessionID)
	if sessionID == "" {
		return nil, ErrSessionExpired
	}

	session, err := s.repo.GetSessionByID(sessionID)
	if err != nil || session == nil {
		return nil, ErrSessionExpired
	}

	if time.Now().UTC().After(session.ExpiresAt) {
		_ = s.repo.DeleteSession(sessionID)
		return nil, ErrSessionExpired
	}

	return session, nil
}

func (s *authService) Logout(sessionID string) error {
	sessionID = strings.TrimSpace(sessionID)
	if sessionID == "" {
		return nil
	}

	return s.repo.DeleteSession(sessionID)
}
