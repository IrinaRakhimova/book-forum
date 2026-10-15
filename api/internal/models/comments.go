package models

/* <-- Comment --> */

// Comment response
type Comment struct {
	ID              int64   `json:"id"`
	PostID          int64   `json:"post_id"`
	UserID          int64   `json:"user_id"`
	ParentCommentID int64   `json:"parent_comment_id"`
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
	ParentCommentID int64     `json:"parent_comment_id"`
	Content         string    `json:"content"`
	IsDeleted       bool      `json:"is_deleted"`
	CreatedAt       string    `json:"created_at"`
	UpdatedAt       *string   `json:"updated_at"`
	DeletedAt       *string   `json:"deleted_at"`
	LikeCount       int       `json:"like_count"`
	DislikeCount    int       `json:"dislike_count"`
	Comments        []Comment `json:"comment_count"`
}

// Comment request
type CreateCommentRequest struct {
	PostID          int64  `json:"post_id" validate:"required,gt=0"`
	UserID          int64  `json:"user_id,omitempty" validate:"required,gt=0"`
	ParentCommentID int64  `json:"parent_comment_id,omitempty" validate:"omitempty,gt=0"`
	Content         string `json:"content" validate:"required,notblank,min=2,max=5000"`
	IsDeleted       bool   `json:"is_deleted"`
	// CreatedAt   string  `json:"created_at"`
	UpdatedAt string `json:"updated_at"`
	DeletedAt string `json:"deleted_at"`
}

type UpdateCommentRequest struct {
	PostID          *int64  `json:"post_id,omitempty" validate:"omitempty,gt=0"`
	UserID          *int64  `json:"user_id,omitempty" validate:"omitempty,gt=0"`
	ParentCommentID *int64  `json:"parent_comment_id,omitempty" validate:"omitempty,gt=0"`
	Content         *string `json:"content" validate:"omitempty,notblank,min=2,max=5000"`
	IsDeleted       *bool   `json:"is_deleted"`
	// CreatedAt   *string `json:"created_at"`
	UpdatedAt *string `json:"updated_at" validate:"omitempty,datetime=2006-01-02,notfuture"`
	DeletedAt *string `json:"deleted_at" validate:"omitempty,datetime=2006-01-02,notfuture"`
}

type CommentSummary struct {
	ID              int64   `json:"id"`
	// PostID          int64   `json:"post_id"`
	UserID          int64   `json:"user_id"`
	// ParentCommentID int64   `json:"parent_comment_id"`
	Content         string  `json:"content"`
	// IsDeleted       bool    `json:"is_deleted"`
	CreatedAt       string  `json:"created_at"`
	// UpdatedAt       *string `json:"updated_at"`
	// DeletedAt       *string `json:"deleted_at"`
	// LikeCount       int     `json:"like_count"`
	// DislikeCount    int     `json:"dislike_count"`
	// CommentCount    int     `json:"comment_count"`
}
