package models

import "time"

type PrivateMessage struct {
	ID             int64     `json:"id"`
	SenderID       int64     `json:"sender_id"`
	SenderUsername string    `json:"from"`
	ReceiverID     int64     `json:"receiver_id"`
	Content        string    `json:"text"`
	IsRead         bool      `json:"read"`
	CreatedAt      time.Time `json:"created_at"`
	TimeFormatted  string    `json:"time"`
}

type SendMessageRequest struct {
	Recipient string `json:"to" validate:"required,notblank"`
	Content   string `json:"text" validate:"required,notblank,min=1,max=2000"`
}

type MarkReadRequest struct {
	Partner string `json:"partner" validate:"required,notblank"`
}
