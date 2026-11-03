package service

import "context"

func (s *CommentService) SetReaction(ctx context.Context, commentID, userID int64, isLike bool) error {
	return s.repo.SetReaction(ctx, commentID, userID, isLike)
}

func (s *CommentService) DeleteReaction(ctx context.Context, commentID, userID int64) error {
	return s.repo.DeleteReaction(ctx, commentID, userID)
}
