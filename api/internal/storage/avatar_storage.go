package storage

import (
	"errors"
	"fmt"
	"image"
	"image/png"
	"os"
	"path/filepath"
	"strings"

	"github.com/google/uuid"
)

var ErrInvalidAvatarFilename = errors.New("invalid avatar filename")

type AvatarStorage struct {
	directory string
}

func NewAvararStorage(directory string) (*AvatarStorage, error) {
	if err := os.MkdirAll(directory, 0755); err != nil {
		return nil, fmt.Errorf("create avatar directory: %w", err)
	}

	return &AvatarStorage{directory: directory}, nil
}

func ValidateAvatarFilename(filename string) bool {
	if !strings.HasSuffix(filename, ".png") {
		return false
	}

	idText := strings.TrimSuffix(filename, ".png")

	id, err := uuid.Parse(idText)
	if err != nil {
		return false
	}

	return id.String()+".png" == filename
}

func(s *AvatarStorage) SavePNG(img image.Image) (string, error){
	filename := uuid.NewString() + ".png"
	path := filepath.Join(s.directory, filename)

	file, err := os.OpenFile(path, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0644)
	if err != nil {
		return "", err
	}

	if err := png.Encode(file, img); err != nil {
		file.Close()
		os.Remove(path)
		return "", fmt.Errorf("encode avatar: %w", err)
	}

	if err := file.Close(); err != nil {
		os.Remove(path)
		return "", fmt.Errorf("close avatar: %w", err)
	}

	return filename, nil
}