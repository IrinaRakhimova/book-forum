package handlers

import (
	"encoding/json"
	"errors"
	"fmt"
	"forum/internal/errs"
	"io"
	"net/http"

	"github.com/go-playground/validator/v10"
)

func handleError(w http.ResponseWriter, err error) {
	var validationErrs validator.ValidationErrors
	var relationDeleteError errs.RelationDeleteError

	switch {

	case errors.Is(err, errs.ErrCommentNotFound):
		writeError(w, http.StatusNotFound, errs.ErrCommentNotFound.Error())
	case errors.Is(err, errs.ErrInvalidParentComment):
		writeError(w, http.StatusBadRequest, errs.ErrInvalidParentComment.Error())
	case errors.Is(err, errs.ErrDuplicateComment):
		writeError(w, http.StatusConflict, errs.ErrDuplicateComment.Error())
	case errors.Is(err, errs.ErrCommentForbidden):
		writeError(w, http.StatusForbidden, errs.ErrCommentForbidden.Error())
	case errors.Is(err, errs.ErrCommentDeleteForbidden):
		writeError(w, http.StatusForbidden, errs.ErrCommentDeleteForbidden.Error())

	case errors.Is(err, errs.ErrPostNotFound):
		writeError(w, http.StatusNotFound, errs.ErrPostNotFound.Error())
	case errors.Is(err, errs.ErrInvalidPostRelations):
		writeError(w, http.StatusBadRequest, errs.ErrInvalidPostRelations.Error())
	case errors.Is(err, errs.ErrPostDeleteForbidden):
		writeError(w, http.StatusForbidden, errs.ErrPostDeleteForbidden.Error())
	case errors.Is(err, errs.ErrPostForbidden):
		writeError(w, http.StatusForbidden, errs.ErrPostForbidden.Error())

	case errors.Is(err, errs.ErrInvalidRequestBody):
		message := err.Error()

		var typeErr *json.UnmarshalTypeError
		var syntaxErr *json.SyntaxError

		switch {
		case errors.As(err, &typeErr):
			switch typeErr.Field {
			case "category_ids":
				message = "Field category_ids must be an array of integers"
			case "title", "content":
				message = fmt.Sprintf(
					"Field %s must be a string",
					typeErr.Field,
				)
			default:
				message = "Invalid value type in JSON"
			}

		case errors.As(err, &syntaxErr),
			errors.Is(err, io.ErrUnexpectedEOF):
			message = "Invalid JSON: check brackets, quotes, and commas"

		case errors.Is(err, io.EOF):
			message = "Request body must not be empty"
		}

		writeError(w, http.StatusBadRequest, fmt.Sprintf("%s", message))
	case errors.As(err, &validationErrs):
		writeError(w, http.StatusBadRequest, err.Error())
	case errors.As(err, &relationDeleteError):
		writeError(w, http.StatusBadRequest, err.Error())
	default:
		writeError(w, http.StatusInternalServerError, fmt.Sprintf("internal server error: %s", err))
	}
}
