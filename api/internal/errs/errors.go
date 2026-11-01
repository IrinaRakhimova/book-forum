package errs

import (
	"errors"
)

var (
	ErrPostForbidden = errors.New("you can only edit your own posts")
	ErrPostDeleteForbidden = errors.New("you can only delete your own posts")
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
