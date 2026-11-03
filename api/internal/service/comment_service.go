package service

import (
	"context"
	"forum/internal/models"
	"forum/internal/repository"
)

type CommentService struct {
	repo *repository.CommentRepository
}

func NewCommentService(repo *repository.CommentRepository) *CommentService {
	return &CommentService{
		repo: repo,
	}
}

func (s *CommentService) Create(ctx context.Context, comment models.CreateCommentRequest) (models.Comment, error) {
	return s.repo.Create(ctx, comment)
}

func (s *CommentService) GetByID(ctx context.Context, id int64) (models.Comment, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *CommentService) Update(ctx context.Context, comment models.UpdateCommentRequest, commentID, userID int64) (models.Comment, error) {
	return s.repo.Update(ctx, comment, commentID, userID)
}

func (s *CommentService) Delete(ctx context.Context, id, userID int64) error {
	return s.repo.Delete(ctx, id, userID)
}
