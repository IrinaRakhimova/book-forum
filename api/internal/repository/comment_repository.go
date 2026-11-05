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
	// Start a transaction so all inserts are saved or rolled back together.
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return models.Comment{}, err
	}
	defer tx.Rollback()

	err = r.postExistsAndNotDeletedTx(ctx, tx, comment.PostID)
	if err != nil {
		return models.Comment{}, err
	}

	if comment.ParentCommentID != nil {
		var parentPostID int64

		err = tx.QueryRowContext(ctx, `SELECT post_id FROM comments WHERE id = ? AND is_deleted = 0`, *comment.ParentCommentID).Scan(&parentPostID)
		if err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return models.Comment{}, errs.ErrCommentNotFound
			}
			return models.Comment{}, err
		}
		if parentPostID != comment.PostID {
			return models.Comment{}, errs.ErrInvalidParentComment
		}

	}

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

func (r *CommentRepository) GetByPostID(ctx context.Context, options models.CommentListOptions) ([]models.Comment, error) {
	err := r.postExists(ctx, options.PostID)
	if err != nil {
		return []models.Comment{}, err
	}

	if options.Page < 0 || options.Size <= 0 {
		return nil, fmt.Errorf("invalid pagination: page must be >= 0 and size > 0")
	}

	orderBy, err := buildCommentOrderBy(options.Sort)
	if err != nil {
		return nil, err
	}

	offset := options.Page * options.Size

	query := `
		SELECT
			c.id,
			c.post_id,
			c.user_id,
			u.username,
			c.parent_comment_id,
			c.content,
			c.is_deleted,
			c.created_at,
			c.updated_at,
			c.deleted_at
		FROM comments c
		JOIN users u ON c.user_id = u.id
		WHERE c.post_id = ?
		ORDER BY ` + orderBy + `
		LIMIT ? OFFSET ?;
	`

	rows, err := r.db.QueryContext(ctx, query, options.PostID, options.Size, offset) // returns a set of rows
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	comments := make([]models.Comment, 0)

	for rows.Next() {
		var comment models.Comment

		err := rows.Scan(
			&comment.ID,
			&comment.PostID,
			&comment.UserID,
			&comment.Username,
			&comment.ParentCommentID,
			&comment.Content,
			&comment.IsDeleted,
			&comment.CreatedAt,
			&comment.UpdatedAt,
			&comment.DeletedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("scan post comment: %w", err)
		}

		comments = append(comments, comment)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	// Close the result of the main query before executing additional queries in loadCommentRelations
	if err := rows.Close(); err != nil {
		return nil, fmt.Errorf("close post comments rows: %w", err)
	}

	for i := range comments {
		if err := r.loadCommentRelations(ctx, &comments[i]); err != nil {
			return nil, fmt.Errorf("load relations for comment %d: %w", comments[i].ID, err)
		}
	}

	return comments, nil
}

func (r *CommentRepository) GetByID(ctx context.Context, id int64) (models.Comment, error) {
	query := `
		SELECT
			id,
			post_id,
			user_id,
			username,
			parent_comment_id,
			content,
			is_deleted,
			created_at,
			updated_at,
			deleted_at
		FROM comments
		JOIN users u ON c.user_id = u.id
		WHERE id = ?;
	`

	row := r.db.QueryRowContext(ctx, query, id)

	comment := models.Comment{}

	err := row.Scan(
		&comment.ID,
		&comment.PostID,
		&comment.UserID,
		&comment.Username,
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

func (r *CommentRepository) Update(ctx context.Context, comment models.UpdateCommentRequest, commentID, userID int64) (models.Comment, error) {
	// Start a transaction so all changes are saved or rolled back together.
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return models.Comment{}, err
	}

	// Roll back the transaction if any error happens before Commit.
	defer tx.Rollback()

	var ownerID int64
	err = tx.QueryRowContext(ctx, `SELECT user_id FROM comments WHERE id = ? AND is_deleted = 0`, commentID).Scan(&ownerID)
	if errors.Is(err, sql.ErrNoRows) {
		return models.Comment{}, errs.ErrCommentNotFound
	}
	if err != nil {
		return models.Comment{}, err
	}
	if ownerID != userID {
		return models.Comment{}, errs.ErrCommentForbidden
	}

	if comment.Content != nil {
		query := `
			UPDATE comments
			SET
				content = COALESCE(?, content),
				updated_at = COALESCE(CURRENT_TIMESTAMP, updated_at)
			WHERE id = ?;
		`

		_, err := tx.ExecContext(ctx, query, comment.Content, commentID)
		if err != nil {
			return models.Comment{}, err
		}
	}

	// Save all changes made inside the transaction.
	if err := tx.Commit(); err != nil {
		return models.Comment{}, err
	}

	return r.GetByID(ctx, commentID)
}

func (r *CommentRepository) Delete(ctx context.Context, commentID, userID int64) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	var ownerID int64

	err = tx.QueryRowContext(
		ctx,
		`SELECT user_id FROM comments WHERE id = ?`,
		commentID,
	).Scan(&ownerID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return errs.ErrCommentNotFound
		}
		return err
	}

	if userID <= 0 || ownerID != userID {
		return errs.ErrCommentDeleteForbidden
	}

	// Count all direct children, including those that have been soft-deleted
	var childCount int

	err = tx.QueryRowContext(
		ctx,
		`SELECT COUNT(*) FROM comments WHERE parent_comment_id = ?`,
		commentID,
	).Scan(&childCount)
	if err != nil {
		return err
	}

	if childCount > 0 {
		query := `
			UPDATE comments
			SET
				is_deleted = 1,
				deleted_at = COALESCE(deleted_at, CURRENT_TIMESTAMP),
				updated_at = CURRENT_TIMESTAMP
			WHERE id = ? AND is_deleted = 0;
		`

		_, err := tx.ExecContext(ctx, query, commentID)
		if err != nil {
			return err
		}
	} else {
		// First, remove reactions to the comment
		_, err = tx.ExecContext(
			ctx,
			`DELETE FROM comment_reactions WHERE comment_id = ?`,
			commentID,
		)
		if err != nil {
			return err
		}

		// Delete the comment itself
		_, err = tx.ExecContext(
			ctx,
			`DELETE FROM comments WHERE id = ?`,
			commentID,
		)
		if err != nil {
			return err
		}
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

func (r *CommentRepository) postExistsAndNotDeletedTx(ctx context.Context, tx *sql.Tx, id int64) error {
	query := `SELECT id FROM posts WHERE id = ? AND is_deleted = 0;`

	var postID int64

	err := tx.QueryRowContext(ctx, query, id).Scan(&postID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return errs.ErrPostNotFound
		}
		return err
	}

	return nil
}

func (r *CommentRepository) CountByPostID(ctx context.Context, options models.CommentListOptions) (int, error) {
	query := `
		SELECT COUNT(*)
		FROM comments c
		WHERE c.post_id = ?;
	`

	var total int

	err := r.db.QueryRowContext(ctx, query, options.PostID).Scan(&total) // returns a single row
	if err != nil {
		return 0, fmt.Errorf("count post comments: %w", err)
	}

	return total, nil
}
