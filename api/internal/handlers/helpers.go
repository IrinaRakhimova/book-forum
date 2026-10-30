package handlers

import (
	"math"
	"net/http"
	"strconv"
)

func parseID(w http.ResponseWriter, idStr string, errorMessage string) (int64, bool) {
	id, err := strconv.ParseInt(idStr, 10, 64)
	if err != nil || id <= 0 {
		writeError(w, http.StatusBadRequest, errorMessage)
		return 0, false
	}

	return id, true
}

func parseForce(w http.ResponseWriter, r *http.Request) (bool, bool) {
	forceStr := r.URL.Query().Get("force")
	if forceStr == "" {
		return false, true
	}

	force, err := strconv.ParseBool(forceStr)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid force parameter")
		return false, false
	}

	return force, true
}

func parsePagination(w http.ResponseWriter, r *http.Request) (page int, size int, ok bool) {
	page = 0
	size = 10

	sizeStr := r.URL.Query().Get("size")
	if sizeStr != "" {
		parsedSize, err := strconv.Atoi(sizeStr)
		if err != nil || parsedSize <= 0 {
			writeError(w, http.StatusBadRequest, "invalid size parameter")
			return 0, 0, false
		}
		if parsedSize > 100 {
			writeError(w, http.StatusBadRequest, "size must not be greater than 100")
			return 0, 0, false
		}
		size = parsedSize
	}

	pageStr := r.URL.Query().Get("page")
	if pageStr != "" {
		parsedPage, err := strconv.Atoi(pageStr)
		if err != nil ||
			parsedPage < 0 ||
			parsedPage > math.MaxInt/size {
			writeError(w, http.StatusBadRequest, "invalid page parameter")
			return 0, 0, false
		}

		page = parsedPage
	}

	return page, size, true
}
