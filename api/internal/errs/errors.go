package errs

import (
	"errors"
)

var (
	ErrPostNotFound = errors.New("post not found")

	ErrInvalidPostRelations = errors.New("one or more categories not found")

	ErrInvalidRequestBody = errors.New("invalid request body")
)

type RelationDeleteError struct {
	Message string
}

func (e RelationDeleteError) Error() string {
	return e.Message
}
