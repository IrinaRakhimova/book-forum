package database

import (
	"database/sql"
	_ "embed"
	"log"
)

// OpenDB opens a connection to the SQLite database and initializes its schema
func OpenDB(dbPath string) (*sql.DB, error) {
	// connect to the SQLite database
	db, err := sql.Open("sqlite3", dbPath + "?_parseTime=true")
	if err != nil {
		return nil, err
	}

	if err := db.Ping(); err != nil {
		db.Close()
		return nil, err
	}

	// Enable foreign key constraints so ON DELETE CASCADE works in SQLite
	if _, err := db.Exec("PRAGMA foreign_keys = ON"); err != nil {
		db.Close()
		return nil, err
	}

	log.Println("Connected to the SQLite database successfully.")

	if err = InitSchema(db); err != nil {
		db.Close()
		return nil, err
	}

	log.Println("Database schema initialized successfully.")

	return db, nil
}

//go:embed schema.sql
var schemaSQL string

// InitSchema creates database tables if they do not already exist
func InitSchema(database *sql.DB) error {
	_, err := database.Exec(schemaSQL)
	return err
}

//go:embed seed.sql
var seedSQL string

// SeedData fills the database with mock data
func SeedData(database *sql.DB) error {
	_, err := database.Exec(seedSQL)
	return err
}