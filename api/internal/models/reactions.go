package models

/* <-- Reaction --> */
type Reaction struct {
	UserID    int64  `json:"user_id"`
	PostID    int64  `json:"post_id"`
	IsLike    bool   `json:"is_like"`
	CreatedAt string `json:"created_at"`
}

// type ReactionSummary struct {
// 	UserID    int64  `json:"user_id"`
// 	PostID    int64  `json:"post_id"`
// 	CreatedAt string `json:"created_at"`
// }

// type ReactionDetails struct {
// 	UserID    int64  `json:"user_id"`
// 	PostID    int64  `json:"post_id"`
// 	IsLike    bool   `json:"is_like"`
// 	CreatedAt string `json:"created_at"`
// }

type CreateReactionRequest struct {
	UserID    int64  `json:"user_id" validate:"required,gt=0"`
	PostID    int64  `json:"post_id" validate:"required,gt=0"`
	IsLike    bool   `json:"is_like"`
	CreatedAt string `json:"created_at"`
}

type UpdateReactionRequest struct {
	UserID    *int64  `json:"user_id" validate:"omitempty,gt=0"`
	PostID    *int64  `json:"post_id" validate:"omitempty,gt=0"`
	IsLike    *bool   `json:"is_like" validate:"omitempty"`
	CreatedAt *string `json:"created_at" validate:"omitempty"`
}
