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

func (s *PostService) Create(ctx context.Context, post models.CreatePostRequest) (models.Post, error) {
	return s.repo.Create(ctx, post)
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

func (s *PostService) GetByCategoryIDs(ctx context.Context, categoryIDs []int64, page, size int) ([]models.Post, models.Pagination, error) {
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

func (s *PostService) GetByID(ctx context.Context, id int64) (models.PostDetails, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *PostService) Update(ctx context.Context, post models.UpdatePostRequest, id int64) (models.Post, error) {
	return s.repo.Update(ctx, post, id)
}

func (s *PostService) Delete(ctx context.Context, id int64, force bool) error {
	return s.repo.Delete(ctx, id, force)
}

func (s *PostService) SearchByTitle(ctx context.Context, title string, page, size int) ([]models.Post, models.Pagination, error) {
	total, err := s.repo.CountByTitle(ctx, title)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	posts, err := s.repo.GetByTitle(ctx, title, page, size)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	pagination := models.NewPagination(page, size, total)
	return posts, pagination, nil
}
