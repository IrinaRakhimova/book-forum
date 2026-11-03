package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"forum/internal/errs"
)

func (r *CommentRepository) SetReaction(ctx context.Context, commentID, userID int64, isLike bool) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin set comment reaction transaction: %w", err)
	}
	defer tx.Rollback()

	if err := r.ensureReactableComment(ctx, tx, commentID); err != nil {
		return err
	}

	query := `
		INSERT INTO comment_reactions (
			user_id,
			comment_id,
			is_like,
			created_at
		)
		VALUES (?, ?, ?, CURRENT_TIMESTAMP)
		ON CONFLICT (user_id, comment_id)
		DO UPDATE SET
			is_like = excluded.is_like;
	`

	_, err = tx.ExecContext(ctx, query, userID, commentID, isLike)
	if err != nil {
		return fmt.Errorf("upsert comment reaction: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit set comment reaction transaction: %w", err)
	}

	return nil
}

func (r *CommentRepository) DeleteReaction(ctx context.Context, commentID, userID int64) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin delete comment reaction transaction: %w", err)
	}
	defer tx.Rollback()

	if err := r.ensureReactableComment(ctx, tx, commentID); err != nil {
		return err
	}

	query := `
		DELETE FROM comment_reactions
		WHERE comment_id = ?
			AND user_id = ?;
	`

	_, err = tx.ExecContext(ctx, query, commentID, userID)
	if err != nil {
		return fmt.Errorf("delete comment reaction: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit delete comment reaction transaction: %w", err)
	}

	return nil
}

func (r *CommentRepository) ensureReactableComment(ctx context.Context, tx *sql.Tx, commentID int64) error {
	query := `
		SELECT id
		FROM comments
		WHERE id = ?
			AND is_deleted = 0;
	`

	var id int64

	err := tx.QueryRowContext(ctx, query, commentID).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return errs.ErrCommentNotFound
		}
		return fmt.Errorf("check comment before changing reaction: %w", err)
	}

	return nil
}
