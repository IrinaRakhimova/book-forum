package repository

import (
	"context"
	"database/sql"
	"forum/internal/models"
	"strings"
)

type PostRepository struct {
	db *sql.DB
}

func NewPostRepository(db *sql.DB) *PostRepository {
	return &PostRepository{
		db: db,
	}
}

func (r *PostRepository) GetAll(ctx context.Context, page, size int) ([]models.Post, error) {
	offset := page * size

	query := `
		SELECT id, user_id, title, content, is_deleted, created_at, updated_at, deleted_at 
		FROM posts
		ORDER BY id
		LIMIT ? OFFSET ?;
	`

	rows, err := r.db.QueryContext(ctx, query, size, offset) // returns a set of rows
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	posts := make([]models.Post, 0)

	for rows.Next() {
		var post models.Post

		err := rows.Scan(&post.ID, &post.UserID, &post.Title, &post.Content, &post.IsDeleted, &post.CreatedAt, &post.UpdatedAt, &post.DeletedAt)
		if err != nil {
			return nil, err
		}

		err = r.loadPostRelations(ctx, &post)
		if err != nil {
			return nil, err
		}

		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return posts, nil
}

func (r *PostRepository) GetByCategoryIDs(ctx context.Context, categoryIDs []string, page, size int) ([]models.Post, error) {
	offset := page * size

	query := `
		SELECT DISTINCT 
			p.id, 
			p.user_id, 
			p.title, 
			p.content, 
			p.is_deleted, 
			p.created_at, 
			p.updated_at, 
			p.deleted_at 
		FROM posts p
		JOIN post_categories pc ON pc.post_id = p.id
		WHERE pc.category_id IN (` + strings.Join(categoryIDs, ",") +`)
		ORDER BY id
		LIMIT ? OFFSET ?;
	`

	rows, err := r.db.QueryContext(ctx, query, size, offset) // returns a set of rows
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	posts := make([]models.Post, 0)

	for rows.Next() {
		var post models.Post

		err := rows.Scan(&post.ID, &post.UserID, &post.Title, &post.Content, &post.IsDeleted, &post.CreatedAt, &post.UpdatedAt, &post.DeletedAt)
		if err != nil {
			return nil, err
		}

		err = r.loadPostRelations(ctx, &post)
		if err != nil {
			return nil, err
		}

		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return posts, nil
}

func (r *PostRepository) CountAll(ctx context.Context) (int, error) {
	query := `
		SELECT COUNT(*)
		FROM posts
		ORDER BY id;
	`

	var total int

	err := r.db.QueryRowContext(ctx, query).Scan(&total) // returns a single row
	if err != nil {
		return 0, err
	}

	return total, nil
}

func (r *PostRepository) CountAllByCategoryIDs(ctx context.Context, categoryIDs []string) (int, error) {
	query := `
		SELECT COUNT(DISTINCT p.id)
		FROM posts p
		JOIN post_categories pc ON pc.post_id = p.id
		WHERE pc.category_id IN (` + strings.Join(categoryIDs, ",") + `);
	`

	var total int

	err := r.db.QueryRowContext(ctx, query).Scan(&total) // returns a single row
	if err != nil {
		return 0, err
	}

	return total, nil
}
