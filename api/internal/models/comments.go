package models

type Comment struct {
	ID              int64   `json:"id"`
	PostID          int64   `json:"post_id"`
	UserID          int64   `json:"user_id"`
	Username        string  `json:"username,omitempty"`
	ParentCommentID *int64  `json:"parent_comment_id"`
	Content         string  `json:"content"`
	IsDeleted       bool    `json:"is_deleted"`
	CreatedAt       string  `json:"created_at"`
	UpdatedAt       *string `json:"updated_at"`
	DeletedAt       *string `json:"deleted_at"`
	LikeCount       int     `json:"like_count"`
	DislikeCount    int     `json:"dislike_count"`
	CommentCount    int     `json:"comment_count"`
}

type CommentDetails struct {
	ID              int64     `json:"id"`
	PostID          int64     `json:"post_id"`
	UserID          int64     `json:"user_id"`
	Username        string    `json:"username,omitempty"`
	ParentCommentID *int64    `json:"parent_comment_id"`
	Content         string    `json:"content"`
	IsDeleted       bool      `json:"is_deleted"`
	CreatedAt       string    `json:"created_at"`
	UpdatedAt       *string   `json:"updated_at"`
	DeletedAt       *string   `json:"deleted_at"`
	LikeCount       int       `json:"like_count"`
	DislikeCount    int       `json:"dislike_count"`
	Comments        []Comment `json:"comments"`
}

type CreateCommentRequest struct {
	PostID          int64  `json:"post_id" validate:"required,gt=0"`
	UserID          int64  `json:"-" validate:"required,gt=0"`
	ParentCommentID *int64 `json:"parent_comment_id,omitempty" validate:"omitempty,gt=0"`
	Content         string `json:"content" validate:"required,notblank,min=2,max=5000"`
}

type UpdateCommentRequest struct {
	Content *string `json:"content" validate:"omitempty,notblank,min=2,max=5000"`
}

type CommentSummary struct {
	ID        int64  `json:"id"`
	UserID    int64  `json:"user_id"`
	Content   string `json:"content"`
	CreatedAt string `json:"created_at"`
}
