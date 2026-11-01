package models

type PostSort struct {
	Field string
	Order string
}

type PostListOptions struct {
	CategoryIDs []int64
	UserID      int64
	Search      string
	Sort        PostSort
	Page        int
	Size        int
}
