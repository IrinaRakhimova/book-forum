package models

type SortOptions struct {
	Field string
	Order string
}

type PostListOptions struct {
	CategoryIDs []int64
	UserID      int64
	Search      string
	Sort        SortOptions
	Page        int
	Size        int
}

type CommentListOptions struct {
	PostID          int64
	// ParentCommentID int64
	// UserID          int64
	// Search          string
	Sort            SortOptions
	Page            int
	Size            int
}
