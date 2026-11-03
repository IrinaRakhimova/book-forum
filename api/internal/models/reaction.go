package models

type SetReactionRequest struct {
	IsLike *bool `json:"is_like" validate:"required"`
}
