package repository

import (
	"context"
	"database/sql"
	"forum/internal/models"
)

type ProfileRepository struct {
	db *sql.DB
}

func NewProfileRepository(db *sql.DB) *ProfileRepository {
	return &ProfileRepository{db: db}
}

func (r *ProfileRepository) GetProfileByUserID(ctx context.Context, userID int64) (*models.ProfileData, error) {
	query := `SELECT id, username, COALESCE(avatar_filename, '') FROM users WHERE id = ?`

	var profile models.ProfileData

	err := r.db.QueryRowContext(ctx, query, userID).Scan(
		&profile.ID,
		&profile.Username,
		&profile.AvatarFilename,
	)

	if err != nil {
		return nil, err
	}

	return &profile, nil

}

func (r *ProfileRepository) UpdateAvatarFilename(ctx context.Context, userID int64, filename string) error {
	query := `UPDATE users SET avatar_filename = ? WHERE id = ?`

	result, err := r.db.ExecContext(ctx, query, filename, userID)
	if err != nil {
		return err
	}

	count, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if count == 0 {
		return sql.ErrNoRows
	}

	return nil
}