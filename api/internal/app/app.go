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
	DB     *sql.DB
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
	commentRepo := repository.NewCommentRepository(db)
	authRepo := repository.NewAuthRepository(db)
	profileRepo := repository.NewProfileRepository(db)

	postService := service.NewPostService(postRepo, commentRepo)
	commentService := service.NewCommentService(commentRepo)
	authService := service.NewAuthService(authRepo)
	profileService := service.NewProfileService(profileRepo, avatarStorage)

	postHandler := handlers.NewPostHandler(postService, authService)
	commentHandler := handlers.NewCommentHandler(commentService, &authService)
	authHandler := handlers.NewAuthHandler(authService)
	profileHandler := handlers.NewProfileHandler(profileService, authService)

	// new repo: messages

	msgRepo := repository.NewMessageRepository(db)
	msgService := service.NewMessageService(msgRepo)
	msgHandler := handlers.NewMessageHandler(msgService, authService)

	router := routes.NewRouter(routes.Handlers{
		Post:    postHandler,
		Comment: commentHandler,
		Auth:    authHandler,
		Profile: profileHandler,
		Message: msgHandler,
	})

	return &App{
		Config: cfg,
		DB:     db,
		Router: router,
	}, nil
}

func (a *App) Run() error {
	return http.ListenAndServe(a.Config.Port, a.Router)
}
