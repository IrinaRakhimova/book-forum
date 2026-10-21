package app

import (
	"database/sql"
	"forum/internal/config"
	"forum/internal/database"
	"forum/internal/handlers"
	"forum/internal/repository"
	"forum/internal/routes"
	"forum/internal/service"
	"net/http"
)

type App struct {
	Config config.Config
	DB *sql.DB
	Router *http.ServeMux
}

func New(cfg config.Config) (*App, error) {
	db, err := database.OpenDB(cfg.DBPath)
	if err != nil {
		return nil, err
	}

	postRepo := repository.NewPostRepository(db)
	postService := service.NewPostService(postRepo)
	postHandler := handlers.NewPostHandler(postService)

	authRepo := repository.NewAuthRepository(db)
	authService := service.NewAuthService(authRepo)
	authHandler := handlers.NewAuthHandler(authService)

	router := routes.NewRouter(routes.Handlers{
		Post: postHandler,
		Auth: authHandler,
	})

	return &App{
		Config: cfg,
		DB: db,
		Router: router,
	}, nil
}

func (a *App) Run() error {
	return http.ListenAndServe(a.Config.Port, a.Router)
}