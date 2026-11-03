package service

import "context"

func (s *PostService) SetReaction(
	ctx context.Context,
	postID, userID int64,
	isLike bool,
) error {
	return s.postRepo.SetReaction(ctx, postID, userID, isLike)
}

func (s *PostService) DeleteReaction(
	ctx context.Context,
	postID, userID int64,
) error {
	return s.postRepo.DeleteReaction(ctx, postID, userID)
}
