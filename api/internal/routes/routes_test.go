package routes

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"forum/internal/handlers"
)

func TestFrontendRoutes(t *testing.T) {
	// Match the documented working directory used by `go run .`.
	t.Chdir("../..")
	router := NewRouter(Handlers{Profile: &handlers.ProfileHandler{}})
	for _, tc := range []struct {
		path     string
		status   int
		contains string
	}{
		{"/", http.StatusOK, "Recent discussions"},
		{"/app.js", http.StatusOK, "/api/me/avatar"},
		{"/styles.css", http.StatusOK, "discussion-card"},
		{"/README.md", http.StatusNotFound, ""},
		{"/genevive.js", http.StatusNotFound, ""},
		{"/api/missing", http.StatusNotFound, ""},
	} {
		t.Run(tc.path, func(t *testing.T) {
			r := httptest.NewRequest(http.MethodGet, tc.path, nil)
			w := httptest.NewRecorder()
			router.ServeHTTP(w, r)
			if w.Code != tc.status || !strings.Contains(w.Body.String(), tc.contains) {
				t.Fatalf("GET %s: status %d, expected %d with %q", tc.path, w.Code, tc.status, tc.contains)
			}
		})
	}
	w := httptest.NewRecorder()
	router.ServeHTTP(w, httptest.NewRequest(http.MethodPost, "/api/posts", nil))
	if w.Code != http.StatusMethodNotAllowed {
		t.Fatalf("existing POST /api/posts behavior changed: %d", w.Code)
	}
}
