package errs

import (
	"errors"
)

var (
	ErrPostForbidden          = errors.New("you can only edit your own posts")
	ErrCommentForbidden       = errors.New("you can only edit your own comments")
	ErrPostDeleteForbidden    = errors.New("you can only delete your own posts")
	ErrCommentDeleteForbidden = errors.New("you can only delete your own comments")
	ErrPostNotFound           = errors.New("post not found")

	ErrCommentNotFound = errors.New("comment not found")

	ErrInvalidParentComment = errors.New("parent comment must belong to the same post")

	ErrInvalidPostRelations = errors.New("one or more categories not found")

	ErrInvalidRequestBody = errors.New("invalid request body")

	ErrDuplicateComment = errors.New("this comment is already posted in this thread")
)

type RelationDeleteError struct {
	Message string
}

func (e RelationDeleteError) Error() string {
	return e.Message
}
