package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"forum/internal/errs"
	"forum/internal/models"

	"github.com/mattn/go-sqlite3"
)

type CommentRepository struct {
	db *sql.DB
}

func NewCommentRepository(db *sql.DB) *CommentRepository {
	return &CommentRepository{
		db: db,
	}
}

func (r *CommentRepository) Create(ctx context.Context, comment models.CreateCommentRequest) (models.Comment, error) {
	err := r.postExists(ctx, comment.PostID)
	if err != nil {
		return models.Comment{}, err
	}
	
	// Start a transaction so all inserts are saved or rolled back together.
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return models.Comment{}, err
	}
	defer tx.Rollback()

	query := `
		INSERT INTO comments (
			post_id, 
			user_id, 
			parent_comment_id,
			content,
			is_deleted,
			created_at,
			updated_at,
			deleted_at
		) 
		VALUES (?, ?, ?, ?, 0, CURRENT_TIMESTAMP, NULL, NULL);
	`

	result, err := tx.ExecContext(
		ctx,
		query,
		comment.PostID,
		comment.UserID,
		comment.ParentCommentID,
		comment.Content,
	)
	if err != nil {
		var sqliteErr sqlite3.Error

		if errors.As(err, &sqliteErr) &&
			sqliteErr.ExtendedCode == sqlite3.ErrConstraintUnique {
			return models.Comment{}, errs.ErrDuplicateComment
		}

		return models.Comment{}, err
	}

	// Get the ID of the comment that was just created.
	commentID, err := result.LastInsertId()
	if err != nil {
		return models.Comment{}, err
	}

	// Save all changes made inside the transaction.
	err = tx.Commit()
	if err != nil {
		return models.Comment{}, err
	}

	// Return the created post from the database.
	return r.GetByID(ctx, commentID)
}

func (r *CommentRepository) GetByID(ctx context.Context, id int64) (models.Comment, error) {
	query := `
		SELECT 
			id, 
			post_id,
			user_id, 
			parent_comment_id,
			content, 
			is_deleted, 
			created_at, 
			updated_at, 
			deleted_at 
		FROM comments
		WHERE id = ?;
	`

	row := r.db.QueryRowContext(ctx, query, id)
	
	comment := models.Comment{}

	err := row.Scan(
		&comment.ID, 
		&comment.PostID, 
		&comment.UserID, 
		&comment.ParentCommentID, 
		&comment.Content, 
		&comment.IsDeleted, 
		&comment.CreatedAt, 
		&comment.UpdatedAt, 
		&comment.DeletedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.Comment{}, errs.ErrCommentNotFound
		}
		return models.Comment{}, fmt.Errorf("scan comment: %w", err)
	}

	if err := r.loadCommentRelations(ctx, &comment); err != nil {
		return models.Comment{}, fmt.Errorf("load relations for comment %d: %w", comment.ID, err)
	}

	return comment, nil
}

func (r *CommentRepository) loadCommentRelations(ctx context.Context, comment *models.Comment) error {
	likeCount, dislikeCount, err := r.getReactionCountsByCommentID(ctx, comment.ID)
	if err != nil {
		return err
	}

	commentCount, err := r.getCommentCountByCommentID(ctx, comment.ID)
	if err != nil {
		return err
	}

	comment.LikeCount = likeCount
	comment.DislikeCount = dislikeCount
	comment.CommentCount = commentCount

	return nil
}

func (r *CommentRepository) getReactionCountsByCommentID(ctx context.Context, commentID int64) (int, int, error) {
	query := `
		SELECT 
			COUNT(CASE WHEN is_like = 1 THEN 1 END),
			COUNT(CASE WHEN is_like = 0 THEN 1 END)
		FROM comment_reactions
		WHERE comment_id = ?;
	`

	var likes int
	var dislikes int

	err := r.db.QueryRowContext(ctx, query, commentID).Scan(&likes, &dislikes) // returns a single row
	if err != nil {
		return 0, 0, fmt.Errorf("count comment reactions: %w", err)
	}

	return likes, dislikes, nil
}

func (r *CommentRepository) getCommentCountByCommentID(ctx context.Context, commentID int64) (int, error) {
	query := `
		SELECT COUNT(*) 
		FROM comments 
		WHERE parent_comment_id = ?;
	`

	var total int

	err := r.db.QueryRowContext(ctx, query, commentID).Scan(&total)
	if err != nil {
		return 0, err
	}

	return total, nil
}

func (r *CommentRepository) Update(ctx context.Context, comment models.UpdateCommentRequest, id, userID int64) (models.Comment, error) {
	// Start a transaction so all changes are saved or rolled back together.
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return models.Comment{}, err
	}

	// Roll back the transaction if any error happens before Commit.
	defer tx.Rollback()

	var ownerID int64
	err = tx.QueryRowContext(ctx, `SELECT user_id FROM posts WHERE id = ? AND is_deleted = 0`, id).Scan(&ownerID)
	if errors.Is(err, sql.ErrNoRows) {
		return models.Comment{}, errs.ErrPostNotFound
	}
	if err != nil {
		return models.Comment{}, err
	}
	if ownerID != userID {
		return models.Comment{}, errs.ErrPostForbidden
	}

	if comment.Content != nil {
		query := `
			UPDATE comments 
			SET 
				content = COALESCE(?, content), 
				updated_at = COALESCE(CURRENT_TIMESTAMP, updated_at)
			WHERE id = ?;
		`

		_, err := tx.ExecContext(ctx, query, comment.Content, id)
		if err != nil {
			return models.Comment{}, err
		}
	}

	// Save all changes made inside the transaction.
	if err := tx.Commit(); err != nil {
		return models.Comment{}, err
	}

	return r.GetByID(ctx, id)
}

func (r *CommentRepository) Delete(ctx context.Context, id, userID int64) error {
	comment, err := r.GetByID(ctx, id)
	if err != nil {
		return err
	}
	if userID <= 0 || comment.UserID != userID {
		return errs.ErrCommentDeleteForbidden
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	query := `
		UPDATE comments
		SET
			is_deleted = 1,
			deleted_at = COALESCE(deleted_at, CURRENT_TIMESTAMP),
			updated_at = CURRENT_TIMESTAMP
		WHERE id = ? AND user_id = ?;
	`

	result, err := tx.ExecContext(ctx, query, id, userID)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return errs.ErrCommentNotFound
	}

	return tx.Commit()
}

func (r *CommentRepository) postExists(ctx context.Context, id int64) error {
	query := `SELECT id FROM posts WHERE id = ?;`

	var postID int64
	err := r.db.QueryRowContext(ctx, query, id).Scan(&postID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return errs.ErrPostNotFound
		}
		return err
	}

	return nil
}