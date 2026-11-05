package service

import (
	"context"
	"forum/internal/models"
	"forum/internal/repository"
)

type MessageService struct {
	repo *repository.MessageRepository
}

func NewMessageService(repo *repository.MessageRepository) *MessageService {
	return &MessageService{repo: repo}
}

func (s *MessageService) GetMessages(ctx context.Context, userID int64) ([]models.PrivateMessage, error) {
	return s.repo.GetMessagesForUser(ctx, userID)
}

func (s *MessageService) SendMessage(ctx context.Context, senderID int64, req models.SendMessageRequest) (*models.PrivateMessage, error) {
	return s.repo.SendMessage(ctx, senderID, req.Recipient, req.Content)
}

func (s *MessageService) MarkAsRead(ctx context.Context, userID int64, partner string) error {
	return s.repo.MarkAsRead(ctx, userID, partner)
}
