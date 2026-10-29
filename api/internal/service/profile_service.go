package service

import (
	"bytes"
	"context"
	"database/sql"
	"errors"
	"forum/internal/models"
	"forum/internal/repository"
	"forum/internal/storage"
	"image"
	"sync"
	"fmt"
	"log"
	"os"

	_ "image/jpeg"
)

const (
	MaxAvatarBytes  = 2 * 1024 * 1024 // 2 MiB
	MaxAvatarWidth  = 2048
	MaxAvatarHeight = 2048
)

var (
	ErrProfileNotFound = errors.New("profile not found")
	ErrAvatarTooLarge  = errors.New("avatar must not exceed 2 MiB")
	ErrAvatarInvalid   = errors.New("invalid image")
	ErrAvatarFormat    = errors.New("avatar must be a JPEG or PNG image")
	ErrAvatarDimensions = errors.New("avatar dimensions must not exceed 2048 by 2048 pixels")
	ErrAvatarNotFound = errors.New("avatar not found")
)

type ProfileService struct {
	repo *repository.ProfileRepository
	avatars *storage.AvatarStorage

	replaceMu sync.Mutex
}

func NewProfileService(repo *repository.ProfileRepository, avatars *storage.AvatarStorage) *ProfileService {
	return &ProfileService{repo: repo, avatars: avatars}
}

func avatarURL(filename string) string {
	return "/avatars/" + filename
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

func validateAvatar(data []byte) (image.Image, error) {
	if len(data) > MaxAvatarBytes {
		return nil, ErrAvatarTooLarge
	}

	if len(data) == 0 {
		return nil, ErrAvatarInvalid
	}

	isPNG := bytes.HasPrefix(
		data, 
		[]byte{0x89, 'P', 'N', 'G', '\r', '\n', 0x1a, '\n'},
	)
	isJPEG := bytes.HasPrefix(data, []byte{0xff, 0xd8, 0xff})

	if !isPNG && !isJPEG {
		return nil, ErrAvatarFormat
	}

	cfg, format, err := image.DecodeConfig(bytes.NewReader(data))
	if err != nil {
		return nil, ErrAvatarInvalid
	}

	if format != "jpeg" && format != "png" {
		return nil, ErrAvatarFormat
	}

	if cfg.Width <= 0 || cfg.Height <= 0 {
		return nil, ErrAvatarInvalid
	}

	if cfg.Width > MaxAvatarWidth || cfg.Height > MaxAvatarHeight {
		return nil, ErrAvatarDimensions
	}

	img, _, err := image.Decode(bytes.NewReader(data))
	if err != nil {
		return nil, ErrAvatarInvalid
	}

	return img, nil
}

func (s *ProfileService) ReplaceAvatar  (ctx context.Context, userID int64, data []byte) (*models.AvatarResponse, error) {
	img, err := validateAvatar(data)
	if err != nil {
		return nil, err
	}

	s.replaceMu.Lock()
	defer s.replaceMu.Unlock()

	if err := ctx.Err(); err != nil {
		return nil, err
	}

	currentProfile, err := s.repo.GetProfileByUserID(ctx, userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrProfileNotFound
		}

		return nil, err
	}

	filename, err := s.avatars.SavePNG(img)
	if err != nil {
		return nil, fmt.Errorf("save avatar: %w", err)
	}

	err = s.repo.UpdateAvatarFilename(ctx, userID, filename)
	if err != nil {
		if cleanupErr := s.avatars.Delete(filename); cleanupErr != nil {
			log.Printf("remove new avatar after update failure: %v", cleanupErr)
		}

		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrProfileNotFound
		}

		return nil, fmt.Errorf("update avatar filename: %w", err)
	}

	if currentProfile.AvatarFilename != "" {
		if err := s.avatars.Delete(currentProfile.Username); err != nil {
			log.Printf("remove previous avatar: %v", err)
		}
	}

	return &models.AvatarResponse{
		AvatarURL: avatarURL(filename),
	}, nil
}

func (s *ProfileService) OpenAvatar(filename string) (*os.File, error) {
	file, err := s.avatars.Open(filename)
	
	if err != nil {
		if errors.Is(err, storage.ErrInvalidAvatarFilename) || errors.Is(err, os.ErrNotExist) {
			return nil, ErrAvatarNotFound
		}
		return nil, err
	}

	return file, nil
}

