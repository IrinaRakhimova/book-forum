package service

import (
	"context"
	"forum/internal/models"
	"forum/internal/repository"
)

type PostService struct {
	repo *repository.PostRepository
}

func NewPostService(repo *repository.PostRepository) *PostService {
	return &PostService{
		repo: repo,
	}
}

func (s *PostService) GetAll(ctx context.Context, page, size int) ([]models.Post, models.Pagination, error) {
	posts, err := s.repo.GetAll(ctx, page, size)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	total, err := s.repo.CountAll(ctx)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	pagination := models.NewPagination(page, size, total)

	return posts, pagination, nil
}

func (s *PostService) GetByCategoryIDs(ctx context.Context, categoryIDs []string, page, size int) ([]models.Post, models.Pagination, error) {
	posts, err := s.repo.GetByCategoryIDs(ctx, categoryIDs, page, size)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	total, err := s.repo.CountAllByCategoryIDs(ctx, categoryIDs)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	pagination := models.NewPagination(page, size, total)

	return posts, pagination, nil
}
