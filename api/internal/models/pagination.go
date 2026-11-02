package models

type Pagination struct {
	Page       int `json:"page"`
	Size       int `json:"size"`
	Total      int `json:"total"`
	TotalPages int `json:"totalPages"`
}

func NewPagination(page, size, total int) Pagination {
	totalPages := 0

	if size > 0 {
		totalPages = (total + size - 1) / size
	}

	return Pagination{
		Page:       page,
		Size:       size,
		Total:      total,
		TotalPages: totalPages,
	}
}

type PaginationJSONData interface {
	Post | Comment
}

type PaginatedResponse[T PaginationJSONData] struct {
	Items      []T        `json:"items"`
	Pagination Pagination `json:"pagination"`
}
