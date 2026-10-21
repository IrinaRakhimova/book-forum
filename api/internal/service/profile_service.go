package service

import (
	"context"
	"database/sql"
	"errors"
	"forum/internal/models"
	"forum/internal/repository"
)

var ErrProfileNotFound = errors.New("profile not found")

type ProfileService struct {
	repo *repository.ProfileRepository
}

func NewProfileService(repo *repository.ProfileRepository) *ProfileService {
	return &ProfileService{repo: repo}
}

func (s *ProfileService) GetProfileByUserID(ctx context.Context, userID int64) (*models.Profile, error) {
	data, err := s.repo.GetProfileByUserID(ctx, userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrProfileNotFound
		}
		return nil, err
	}

	profile := &models.Profile{
		ID: data.ID,
		Username: data.Username,
	}

	if data.AvatarFilename != "" {
		url := "/avatars/" + data.AvatarFilename
		profile.AvatarURL = &url
	}

	return profile, nil
}
