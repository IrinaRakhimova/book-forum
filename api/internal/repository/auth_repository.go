package repository

import (
	"database/sql"
	"errors"
	"forum/internal/models"
	"strings"
)

type AuthRepository interface {
	CreateUser(email, username, passwordHash string) (int64, error)
	GetUserByEmail(email string) (*models.User, error)
	GetUserByUsername(username string) (*models.User, error)
	CreateSession(session *models.Session) error
	GetSessionByID(sessionID string) (*models.Session, error)
	DeleteSession(sessionID string) error
	DeleteUserSessions(userID int64) error
}

type authRepository struct {
	db *sql.DB
}

func NewAuthRepository(db *sql.DB) AuthRepository {
    return &authRepository{db: db}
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
	query := `SELECT id, email, username, password_hash, is_active FROM users WHERE email = ?`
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

func (r *authRepository) GetUserByUsername(username string) (*models.User, error) {
	query := `SELECT id, email, username, password_hash, is_active FROM users WHERE username = ?`
	row := r.db.QueryRow(query, username)

	var user models.User 
	if err := row.Scan(&user.ID, &user.Email, &user.Username, &user.PasswordHash, &user.IsActive); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	return &user, nil	
}

func (r *authRepository) CreateSession(session *models.Session) error {
	query := `INSERT INTO sessions (id, user_id, status, expires_at, created_at) VALUES (?, ?, ?, ?, ?)`
	_, err := r.db.Exec(query, session.ID, session.UserID, session.Status, session.ExpiresAt, session.CreatedAt)
	return  err
}

func (r *authRepository) GetSessionByID(sessionID string) (*models.Session, error) {
	query := `SELECT id, user_id, status, expires_at, created_at FROM sessions WHERE id = ? AND status = 1`
	row := r.db.QueryRow(query, sessionID)

	var session models.Session
	if err := row.Scan(&session.ID, &session.UserID, &session.Status, &session.ExpiresAt, &session.CreatedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	return &session, nil
}

func (r *authRepository) DeleteSession(sessionID string) error {
	query := `DELETE FROM sessions WHERE id = ?`
	_, err := r.db.Exec(query, sessionID)
	return err
}

func (r *authRepository) DeleteUserSessions(userID int64) error {
	query := `DELETE FROM sessions WHERE user_id = ?`
	_, err := r.db.Exec(query, userID)
	return err
}

