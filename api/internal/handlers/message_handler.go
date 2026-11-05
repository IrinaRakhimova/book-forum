package handlers

import (
	"encoding/json"
	"forum/internal/models"
	"forum/internal/service"
	"net/http"
)

type MessageHandler struct {
	msgService  *service.MessageService
	authService service.AuthService
}

func NewMessageHandler(msgService *service.MessageService, authService service.AuthService) *MessageHandler {
	return &MessageHandler{msgService: msgService, authService: authService}
}

func (h *MessageHandler) GetMessages(w http.ResponseWriter, r *http.Request) {
	userID, ok := authenticatedUserID(w, r, h.authService)
	if !ok {
		return
	}

	msgs, err := h.msgService.GetMessages(r.Context(), userID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Could not fetch messages")
		return
	}
	if msgs == nil {
		msgs = []models.PrivateMessage{}
	}

	writeJSON(w, http.StatusOK, msgs)
}

func (h *MessageHandler) SendMessage(w http.ResponseWriter, r *http.Request) {
	userID, ok := authenticatedUserID(w, r, h.authService)
	if !ok {
		return
	}

	var req models.SendMessageRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	msg, err := h.msgService.SendMessage(r.Context(), userID, req)
	if err != nil {
		writeError(w, http.StatusNotFound, "Recipient user not found")
		return
	}

	writeJSON(w, http.StatusCreated, msg)
}

func (h *MessageHandler) MarkRead(w http.ResponseWriter, r *http.Request) {
	userID, ok := authenticatedUserID(w, r, h.authService)
	if !ok {
		return
	}

	var req models.MarkReadRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid request body")
		return
	}

	if err := h.msgService.MarkAsRead(r.Context(), userID, req.Partner); err != nil {
		writeError(w, http.StatusInternalServerError, "Could not update message status")
		return
	}

	w.WriteHeader(http.StatusOK)
}
