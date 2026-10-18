package repository

import (
	"context"
	"forum/internal/models"
	// "strings"
)

func (r *PostRepository) loadPostRelations(ctx context.Context, post *models.Post) error {
	categoryIDs, err := r.getCategoryIDsByPostID(ctx, post.ID)
	if err != nil {
		return err
	}

	likeCount, dislikeCount, err := r.getReactionCountsByPostID(ctx, post.ID)
	if err != nil {
		return err
	}

	commentCount, err := r.getCommentCountByPostID(ctx, post.ID)
	if err != nil {
		return err
	}

	post.CategoryIDs = categoryIDs
	post.LikeCount = likeCount
	post.DislikeCount = dislikeCount
	post.CommentCount = commentCount

	return nil
}

func (r *PostRepository) getCategoryIDsByPostID(ctx context.Context, postID int64) ([]int64, error) {
	query := `
		SELECT category_id 
		FROM post_categories 
		WHERE post_id = ?;
	`

	rows, err := r.db.QueryContext(ctx, query, postID) // returns a set of rows
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	categoryIDs := make([]int64, 0)

	for rows.Next() {
		var categoryID int64

		err = rows.Scan(&categoryID)
		if err != nil {
			return nil, err
		}

		categoryIDs = append(categoryIDs, categoryID)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return categoryIDs, nil
}

func (r *PostRepository) getReactionCountsByPostID(ctx context.Context, postID int64) (int, int, error) {
	query := `
		SELECT 
			COUNT(CASE WHEN is_like = 1 THEN 1 END),
			COUNT(CASE WHEN is_like = 0 THEN 1 END)
		FROM post_reactions
		WHERE post_id = ?;
	`

	var likes int
	var dislikes int

	err := r.db.QueryRowContext(ctx, query, postID).Scan(&likes, &dislikes) // returns a single row
	if err != nil {
		return 0, 0, err
	}

	return likes, dislikes, nil
}

func (r *PostRepository) getCommentCountByPostID(ctx context.Context, postID int64) (int, error) {
	query := `
		SELECT COUNT(*) 
		FROM comments 
		WHERE post_id = ?;
	`

	var total int

	err := r.db.QueryRowContext(ctx, query, postID).Scan(&total)
	if err != nil {
		return 0, err
	}

	return total, nil
}
