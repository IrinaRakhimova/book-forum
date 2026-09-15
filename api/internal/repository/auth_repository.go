package repository

import (
	"database/sql"
	"errors"
	"forum/internal/models"
	"strings"
)

type AuthRepository interface {
	CreateUser(email, username, password string) (int64, error)
	GetUserByEmail(email string) (*models.User, error)
	GetUserByUsername(username string) (*models.User, error)
	CreateSession(session *models.Session) error
	GetSessionByID(sessionID string) (*models.Session, error)
	DeleteSession(sessionID string) error
	DeleteUserSession(userID int64) error
}

type authRepository struct {
	db *sql.DB
}

func (r *authRepository) CreateUser(email, username, passwordHash string) (int64, error) {
	query := `INSERT INTO users (email, username, password_hash, is_active) VALUES (?, ?, ?, 1)`
	res, err := r.db.Exec(query, strings.ToLower(email), username, passwordHash)
	if err != nil {
		return 0, err
	}	
	return res.LastInsertId()
}

func (r *authRepository) GetUserByEmail(email string) (*models.User, error) {
	query := "SELECT id, email, username, password_hash, is_active FROM users WHERE email = ?"
	row := r.db.QueryRow(query, strings.ToLower(email))

	var user models.User 
	if err := row.Scan(&user.ID, &user.Email, &user.Username, &user.PasswordHash, &user.IsActive); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	return &user, nil	
}