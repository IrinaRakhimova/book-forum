package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"forum/internal/errs"
)

func (r *PostRepository) SetReaction(ctx context.Context, postID, userID int64, isLike bool) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin set post reaction transaction: %w", err)
	}
	defer tx.Rollback()

	if err := r.ensureReactablePost(ctx, tx, postID); err != nil {
		return err
	}

	query := `
		INSERT INTO post_reactions (
			user_id,
			post_id,
			is_like,
			created_at
		)
		VALUES (?, ?, ?, CURRENT_TIMESTAMP)
		ON CONFLICT (user_id, post_id)
		DO UPDATE SET
			is_like = excluded.is_like;
	`

	_, err = tx.ExecContext(ctx, query, userID, postID, isLike)
	if err != nil {
		return fmt.Errorf("upsert post reaction: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit set post reaction transaction: %w", err)
	}

	return nil
}

func (r *PostRepository) DeleteReaction(ctx context.Context, postID, userID int64) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin delete post reaction transaction: %w", err)
	}
	defer tx.Rollback()

	if err := r.ensureReactablePost(ctx, tx, postID); err != nil {
		return err
	}

	query := `
		DELETE FROM post_reactions
		WHERE post_id = ?
			AND user_id = ?;
	`

	_, err = tx.ExecContext(ctx, query, postID, userID)
	if err != nil {
		return fmt.Errorf("delete post reaction: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit delete post reaction transaction: %w", err)
	}

	return nil
}

func (r *PostRepository) ensureReactablePost(ctx context.Context, tx *sql.Tx, postID int64) error {
	query := `
		SELECT id
		FROM posts
		WHERE id = ?
			AND is_deleted = 0;
	`

	var id int64

	err := tx.QueryRowContext(ctx, query, postID).Scan(&id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return errs.ErrPostNotFound
		}
		return fmt.Errorf("check post before changing reaction: %w", err)
	}

	return nil
}
