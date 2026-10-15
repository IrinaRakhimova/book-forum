package handlers

import (
	"errors"
	"fmt"
	"forum/internal/errs"
	"net/http"

	"github.com/go-playground/validator/v10"
)

func handleError(w http.ResponseWriter, err error, defaultMessage string) {
	var validationErrs validator.ValidationErrors
	var relationDeleteError errs.RelationDeleteError

	switch {
	case errors.As(err, &validationErrs):
		writeError(w, http.StatusBadRequest, defaultMessage)
	case errors.As(err, &relationDeleteError):
		writeError(w, http.StatusBadRequest, err.Error())
	default:
		writeError(w, http.StatusInternalServerError, fmt.Sprintf("internal server error: %s", defaultMessage))
	}
}

