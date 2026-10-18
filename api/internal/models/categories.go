package models

/* <-- CATEGORY --> */
type Category struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`
}

type CategoryDetails struct {
	ID      int64   `json:"id"`
	Name    string  `json:"name"`
	PostIDs []int64 `json:"post_ids"`
}

type CreateCategoryRequest struct {
	Name string `json:"name" validate:"required,notblank,min=2,max=100"`
}

type UpdateCategoryRequest struct {
	Name *string `json:"name" validate:"omitempty,notblank,min=2,max=100"`
}
