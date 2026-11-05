package repository

import (
	"context"
	"database/sql"
	"forum/internal/models"
	"time"
)

type MessageRepository struct {
	db *sql.DB
}

func NewMessageRepository(db *sql.DB) *MessageRepository {
	return &MessageRepository{db: db}
}

func (r *MessageRepository) GetMessagesForUser(ctx context.Context, userID int64) ([]models.PrivateMessage, error) {
	query := `
		SELECT m.id, m.sender_id, u_sender.username, m.receiver_id, m.content, m.is_read, m.created_at
		FROM private_messages m
		JOIN users u_sender ON m.sender_id = u_sender.id
		WHERE m.sender_id = ? OR m.receiver_id = ?
		ORDER BY m.created_at ASC
	`
	rows, err := r.db.QueryContext(ctx, query, userID, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var messages []models.PrivateMessage
	for rows.Next() {
		var m models.PrivateMessage
		if err := rows.Scan(&m.ID, &m.SenderID, &m.SenderUsername, &m.ReceiverID, &m.Content, &m.IsRead, &m.CreatedAt); err != nil {
			return nil, err
		}
		m.TimeFormatted = m.CreatedAt.Format("15:04")
		messages = append(messages, m)
	}
	return messages, nil
}

func (r *MessageRepository) SendMessage(ctx context.Context, senderID int64, recipientUsername string, content string) (*models.PrivateMessage, error) {
	// Find recipient user ID
	var receiverID int64
	err := r.db.QueryRowContext(ctx, `SELECT id FROM users WHERE username = ? COLLATE NOCASE AND is_active = 1`, recipientUsername).Scan(&receiverID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, sql.ErrNoRows
		}
		return nil, err
	}

	result, err := r.db.ExecContext(ctx, `
		INSERT INTO private_messages (sender_id, receiver_id, content, is_read)
		VALUES (?, ?, ?, 0)
	`, senderID, receiverID, content)
	if err != nil {
		return nil, err
	}

	id, _ := result.LastInsertId()

	// Fetch sender username
	var senderUsername string
	r.db.QueryRowContext(ctx, `SELECT username FROM users WHERE id = ?`, senderID).Scan(&senderUsername)

	return &models.PrivateMessage{
		ID:             id,
		SenderID:       senderID,
		SenderUsername: senderUsername,
		ReceiverID:     receiverID,
		Content:        content,
		IsRead:         false,
		CreatedAt:      time.Now(),
		TimeFormatted:  "Just now",
	}, nil
}

func (r *MessageRepository) MarkAsRead(ctx context.Context, currentUserID int64, partnerUsername string) error {
	query := `
		UPDATE private_messages
		SET is_read = 1
		WHERE receiver_id = ? AND sender_id = (SELECT id FROM users WHERE username = ? COLLATE NOCASE)
	`
	_, err := r.db.ExecContext(ctx, query, currentUserID, partnerUsername)
	return err
}
