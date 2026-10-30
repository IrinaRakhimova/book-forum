package repository

import (
	"context"
	"database/sql"
	"fmt"
	"forum/internal/errs"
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

func (r *PostRepository) Create(ctx context.Context, post models.CreatePostRequest) (models.Post, error) {
	// Start a transaction so all inserts are saved or rolled back together.
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return models.Post{}, err
	}

	// Roll back the transaction if any error happens before Commit.
	defer tx.Rollback()

	if err := r.validatePostRelations(ctx, tx, post.CategoryIDs); err != nil {
		return models.Post{}, err
	}

	// Insert the main post data into the posts table.
	query := `
		INSERT INTO posts (
			user_id, 
			title, 
			content,
			is_deleted,
			created_at,
			updated_at,
			deleted_at
		) 
		VALUES (?, ?, ?, 0, CURRENT_TIMESTAMP, NULL, NULL);
	`

	result, err := tx.ExecContext(
		ctx,
		query,
		post.UserID,
		post.Title,
		post.Content,
	)
	if err != nil {
		return models.Post{}, err
	}

	// Get the ID of the post that was just created.
	postID, err := result.LastInsertId()
	if err != nil {
		return models.Post{}, err
	}

	err = r.insertPostRelations(ctx, tx, postID, post.CategoryIDs)
	if err != nil {
		return models.Post{}, err
	}

	// Save all changes made inside the transaction.
	err = tx.Commit()
	if err != nil {
		return models.Post{}, err
	}

	// Return the created post from the database.
	return r.getPostByID(ctx, postID)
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

func (r *PostRepository) GetByCategoryIDs(ctx context.Context, categoryIDs []int64, page, size int) ([]models.Post, error) {
	if len(categoryIDs) == 0 {
		return []models.Post{}, nil
	}

	offset := page * size

	queryTemplate := `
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
		WHERE pc.category_id IN (%s)
		ORDER BY id
		LIMIT ? OFFSET ?;
	`

	placeholders := strings.TrimSuffix(strings.Repeat("?,", len(categoryIDs)), ",")
	query := fmt.Sprintf(queryTemplate, placeholders)

	args := make([]any, 0, len(categoryIDs)+2)

	for _, categoryID := range categoryIDs {
		args = append(args, categoryID)
	}

	args = append(args, size, offset)

	rows, err := r.db.QueryContext(ctx, query, args...) // returns a set of rows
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

	if err := rows.Close(); err != nil {
		return nil, err
	}

	return posts, nil
}

func (r *PostRepository) GetByID(ctx context.Context, id int64) (models.PostDetails, error) {
	post, err := r.getDetailedPostByID(ctx, id)
	if err != nil {
		return models.PostDetails{}, err
	}

	return post, nil
}

func (r *PostRepository) Update(ctx context.Context, post models.UpdatePostRequest, id int64) (models.Post, error) {
	// Start a transaction so all changes are saved or rolled back together.
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return models.Post{}, err
	}

	// Roll back the transaction if any error happens before Commit.
	defer tx.Rollback()

	err = r.postExistsAndNotDeletedTx(ctx, tx, id)
	if err != nil {
		return models.Post{}, err
	}

	// Validate the new categories before changing the post
	if post.CategoryIDs != nil {
		if err := r.validatePostRelations(ctx, tx, *post.CategoryIDs); err != nil {
			return models.Post{}, err
		}
	}

	// Update the data and the timestamp (updated_at) even if only the categories are changed
	if post.Title != nil || post.Content != nil || post.CategoryIDs != nil {
		query := `
			UPDATE posts 
			SET 
				title = COALESCE(?, title), 
				content = COALESCE(?, content), 
				updated_at = COALESCE(CURRENT_TIMESTAMP, updated_at)
			WHERE id = ?;
		`

		_, err := tx.ExecContext(ctx, query, post.Title, post.Content, id)
		if err != nil {
			fmt.Println(err)
			return models.Post{}, err
		}
	}

	// If categoryIds is provided, replace old category relations with new ones.
	if post.CategoryIDs != nil {
		err = r.replacePostCategories(ctx, tx, id, *post.CategoryIDs)
		if err != nil {
			return models.Post{}, err
		}
	}

	// Save all changes made inside the transaction.
	if err := tx.Commit(); err != nil {
		return models.Post{}, err
	}

	return r.getPostByID(ctx, id)
}

func (r *PostRepository) Delete(ctx context.Context, id int64, force bool) error {
	post, err := r.getPostByID(ctx, id)
	if err != nil {
		return err
	}

	if !force && (len(post.CategoryIDs) > 0) {
		return errs.RelationDeleteError{
			Message: fmt.Sprintf(
				"cannot delete post '%s' because it has %d associated categories",
				post.Title, len(post.CategoryIDs),
			),
		}
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if force {
		if _, err = tx.ExecContext(ctx, `DELETE FROM post_categories WHERE post_id = ?;`, id); err != nil {
			return err
		}
	}

	query := `DELETE FROM posts WHERE id = ?;`

	result, err := tx.ExecContext(ctx, query, id)
	if err != nil {
		return err
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return errs.ErrPostNotFound
	}

	return tx.Commit()
}

func (r *PostRepository) GetByTitle(ctx context.Context, title string, page, size int) ([]models.Post, error) {
	offset := page * size

	query := `
		SELECT id, user_id, title, content, is_deleted, created_at, updated_at, deleted_at 
		FROM posts 
		WHERE title LIKE ? 
		ORDER BY id
		LIMIT ? OFFSET ?;
	`
	// Wrap the title search term with wildcards for partial matching.
	searchPattern := "%" + title + "%"

	rows, err := r.db.QueryContext(ctx, query, searchPattern, size, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	posts := make([]models.Post, 0)

	for rows.Next() {
		var post models.Post

		if err := rows.Scan(&post.ID, &post.UserID, &post.Title, &post.Content, &post.IsDeleted, &post.CreatedAt, &post.UpdatedAt, &post.DeletedAt); err != nil {
			return nil, err
		}
		if err := r.loadPostRelations(ctx, &post); err != nil {
			return nil, err
		}
		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return posts, rows.Err()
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

func (r *PostRepository) CountAllByCategoryIDs(ctx context.Context, categoryIDs []int64) (int, error) {
	queryTemplate := `
		SELECT COUNT(DISTINCT p.id)
		FROM posts p
		JOIN post_categories pc ON pc.post_id = p.id
		WHERE pc.category_id IN (%s);
	`

	placeholders := strings.TrimSuffix(strings.Repeat("?,", len(categoryIDs)), ",")
	query := fmt.Sprintf(queryTemplate, placeholders)

	args := make([]any, 0, len(categoryIDs))

	for _, categoryID := range categoryIDs {
		args = append(args, categoryID)
	}

	var total int

	err := r.db.QueryRowContext(ctx, query, args...).Scan(&total) // returns a single row
	if err != nil {
		return 0, err
	}

	return total, nil
}

func (r *PostRepository) CountByTitle(ctx context.Context, title string) (int, error) {
	query := `
		SELECT COUNT(*) 
		FROM posts 
		WHERE title LIKE ?;
	`

	searchPattern := "%" + title + "%"

	var total int

	err := r.db.QueryRowContext(ctx, query, searchPattern).Scan(&total)

	return total, err
}
