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

func (s *PostService) GetAll(ctx context.Context, options models.PostListOptions) ([]models.Post, models.Pagination, error) {
	posts, err := s.repo.GetAll(ctx, options)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	total, err := s.repo.CountAll(ctx, options)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	pagination := models.NewPagination(options.Page, options.Size, total)

	return posts, pagination, nil
}

func (s *PostService) GetByID(ctx context.Context, id int64) (models.PostDetails, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *PostService) Update(ctx context.Context, post models.UpdatePostRequest, id, userID int64) (models.Post, error) {
	return s.repo.Update(ctx, post, id, userID)
}

func (s *PostService) Delete(ctx context.Context, id, userID int64, force bool) error {
	return s.repo.Delete(ctx, id, userID, force)
}

func (s *PostService) GetPostComments(ctx context.Context, options models.CommentListOptions) ([]models.Comment, models.Pagination, error) {
	comments, err := s.repo.GetPostComments(ctx, options)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	total, err := s.repo.CountPostComments(ctx, options)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	pagination := models.NewPagination(options.Page, options.Size, total)

	return comments, pagination, nil
}

func (s *PostService) CreatePostComment(ctx context.Context, comment models.CreateCommentRequest) (models.Comment, error) {
	return s.repo.CreatePostComment(ctx, comment)
}
