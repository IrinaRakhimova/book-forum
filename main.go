package main

import (
	"log"
	"forum/internal/app"
	"forum/internal/args"
	"forum/internal/config"
	"forum/internal/database"
	"os"

	_ "github.com/mattn/go-sqlite3" // Driver to interact with SQLite databases
)

func main() {
	cfg := config.Load()

	useSeed := args.ParseCLI()

	if useSeed {
		if err := os.Remove(cfg.DBPath); err != nil && !os.IsNotExist(err) {
			log.Fatal(err)
		}
	}

	application, err := app.New(cfg)
	if err != nil {
		log.Fatal(err)
	}
	defer application.DB.Close()

	if useSeed {
		err = database.SeedData(application.DB)
		if err != nil {
			log.Fatal(err)
		}

		log.Println("Database seeded with mock data successfully.")
	}

	log.Println("Server started on http://localhost" + application.Config.Port)

	err = application.Run()
	if err != nil {
		log.Fatal(err)
	}
}