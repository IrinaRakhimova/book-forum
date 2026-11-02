package app

import (
	"database/sql"
	"forum/internal/config"
	"forum/internal/database"
	"forum/internal/handlers"
	"forum/internal/repository"
	"forum/internal/routes"
	"forum/internal/service"
	"forum/internal/storage"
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

	avatarStorage, err := storage.NewAvatarStorage(cfg.AvatarDir)
	if err != nil {
		db.Close()
		return nil, err
	}

	postRepo := repository.NewPostRepository(db)
	postService := service.NewPostService(postRepo)

	commentRepo := repository.NewCommentRepository(db)
	commentService := service.NewCommentService(commentRepo)

	authRepo := repository.NewAuthRepository(db)
	authService := service.NewAuthService(authRepo)

	postHandler := handlers.NewPostHandler(postService, authService)
	commentHandler := handlers.NewCommentHandler(commentService, &authService)
	authHandler := handlers.NewAuthHandler(authService)

	profileRepo := repository.NewProfileRepository(db)
	profileService := service.NewProfileService(profileRepo, avatarStorage)
	profileHandler := handlers.NewProfileHandler(profileService, authService)

	router := routes.NewRouter(routes.Handlers{
		Post: postHandler,
		Comment: commentHandler,
		Auth: authHandler,
		Profile: profileHandler,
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