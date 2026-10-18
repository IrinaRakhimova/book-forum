package errs

type RelationDeleteError struct {
	Message string
}

func (e RelationDeleteError) Error() string {
	return e.Message
}
