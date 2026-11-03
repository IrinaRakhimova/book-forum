package service

import (
	"context"
	"forum/internal/models"
	"forum/internal/repository"
)

type PostService struct {
	postRepo    *repository.PostRepository
	commentRepo *repository.CommentRepository
}

func NewPostService(postRepo *repository.PostRepository, commentRepo *repository.CommentRepository) *PostService {
	return &PostService{
		postRepo:    postRepo,
		commentRepo: commentRepo,
	}
}

func (s *PostService) Create(ctx context.Context, post models.CreatePostRequest) (models.Post, error) {
	return s.postRepo.Create(ctx, post)
}

func (s *PostService) GetAll(ctx context.Context, options models.PostListOptions) ([]models.Post, models.Pagination, error) {
	posts, err := s.postRepo.GetAll(ctx, options)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	total, err := s.postRepo.CountAll(ctx, options)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	pagination := models.NewPagination(options.Page, options.Size, total)

	return posts, pagination, nil
}

func (s *PostService) GetByID(ctx context.Context, id int64) (models.PostDetails, error) {
	return s.postRepo.GetByID(ctx, id)
}

func (s *PostService) Update(ctx context.Context, post models.UpdatePostRequest, id, userID int64) (models.Post, error) {
	return s.postRepo.Update(ctx, post, id, userID)
}

func (s *PostService) Delete(ctx context.Context, id, userID int64) error {
	return s.postRepo.Delete(ctx, id, userID)
}

func (s *PostService) GetPostComments(ctx context.Context, options models.CommentListOptions) ([]models.Comment, models.Pagination, error) {
	comments, err := s.commentRepo.GetByPostID(ctx, options)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	total, err := s.commentRepo.CountByPostID(ctx, options)
	if err != nil {
		return nil, models.Pagination{}, err
	}

	pagination := models.NewPagination(options.Page, options.Size, total)

	return comments, pagination, nil
}

func (s *PostService) CreatePostComment(ctx context.Context, comment models.CreateCommentRequest) (models.Comment, error) {
	return s.commentRepo.Create(ctx, comment)
}
