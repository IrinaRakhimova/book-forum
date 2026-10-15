package handlers

import (
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/go-playground/validator/v10"
)

func validateNotBlank(fl validator.FieldLevel) bool {
	return strings.TrimSpace(fl.Field().String()) != ""
}

func validateNotFutureDate(fl validator.FieldLevel) bool {
	dateStr := fl.Field().String()

	birthDate, err := time.Parse("2006-01-02", dateStr)
	if err != nil {
		return false
	}

	today := time.Now().Truncate(24 * time.Hour)

	return !birthDate.After(today)
}

func formatValidationError(err error) string {
	var validationErrors validator.ValidationErrors

	if !errors.As(err, &validationErrors) {
		return err.Error()
	}

	messages := make([]string, 0, len(validationErrors))

	for _, fieldErr := range validationErrors {
		field := fieldErr.Field()

		switch fieldErr.Tag() {
		case "required":
			messages = append(messages, fmt.Sprintf("%s is required", field))
		case "notblank":
			messages = append(messages, fmt.Sprintf("%s cannot be empty", field))
		case "min":
			messages = append(messages, fmt.Sprintf("%s must be at least %s characters long", field, fieldErr.Param()))
		case "max":
			messages = append(messages, fmt.Sprintf("%s must be at most %s characters long", field, fieldErr.Param()))
		case "datetime":
			messages = append(messages, fmt.Sprintf("%s must be in format YYYY-MM-DD", field))
		case "notfuture":
			messages = append(messages, fmt.Sprintf("%s cannot be in the future", field))
		case "unique":
			messages = append(messages, fmt.Sprintf("%s must contain unique values", field))
		case "gt":
			messages = append(messages, fmt.Sprintf("%s must be greater than 0", field))
		default:
			messages = append(messages, fmt.Sprintf("%s is invalid", field))
		}
	}

	return strings.Join(messages, "; ")
}
