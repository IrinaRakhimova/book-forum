package models

type Post struct {
	ID           int64   `json:"id"`
	UserID       int64   `json:"user_id"`
	Username     string  `json:"username,omitempty"`
	Title        string  `json:"title"`
	Content      string  `json:"content"`
	IsDeleted    bool    `json:"is_deleted"`
	CreatedAt    string  `json:"created_at"`
	UpdatedAt    *string `json:"updated_at"`
	DeletedAt    *string `json:"deleted_at"`
	CategoryIDs  []int64 `json:"category_ids"`
	LikeCount    int     `json:"like_count"`
	DislikeCount int     `json:"dislike_count"`
	CommentCount int     `json:"comment_count"`
}

type PostDetails struct {
	ID           int64            `json:"id"`
	UserID       int64            `json:"user_id"`
	Username     string           `json:"username,omitempty"`
	Title        string           `json:"title"`
	Content      string           `json:"content"`
	IsDeleted    bool             `json:"is_deleted"`
	CreatedAt    string           `json:"created_at"`
	UpdatedAt    *string          `json:"updated_at"`
	DeletedAt    *string          `json:"deleted_at"`
	Categories   []Category       `json:"categories"`
	LikeCount    int              `json:"like_count"`
	DislikeCount int              `json:"dislike_count"`
	Comments     []CommentSummary `json:"comments"`
}

type CreatePostRequest struct {
	UserID      int64   `json:"-" validate:"required,gt=0"`
	Title       string  `json:"title" validate:"required,notblank,min=2,max=100"`
	Content     string  `json:"content" validate:"required,notblank,min=2,max=5000"`
	CategoryIDs []int64 `json:"category_ids" validate:"required,unique,dive,gt=0"`
}

type UpdatePostRequest struct {
	Title       *string  `json:"title" validate:"omitempty,notblank,min=2,max=100"`
	Content     *string  `json:"content" validate:"omitempty,notblank,min=2,max=5000"`
	CategoryIDs *[]int64 `json:"category_ids" validate:"omitempty,unique,dive,gt=0"`
}
