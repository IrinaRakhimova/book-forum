package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"
	"forum/internal/errs"
	"forum/internal/models"
)

func (r *PostRepository) postExists(ctx context.Context, id int64) error {
	query := `SELECT id FROM posts WHERE id = ?;`

	var postID int64
	err := r.db.QueryRowContext(ctx, query, id).Scan(&postID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return errs.ErrPostNotFound
		}
		return err
	}

	return nil
}

func (r *PostRepository) postExistsTx(ctx context.Context, tx *sql.Tx, id int64) error {
	query := `SELECT id FROM posts WHERE id = ?;`

	var postID int64

	err := tx.QueryRowContext(ctx, query, id).Scan(&postID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return errs.ErrPostNotFound
		}
		return err
	}

	return nil
}

func (r *PostRepository) postExistsAndNotDeletedTx(ctx context.Context, tx *sql.Tx, id int64) error {
	query := `SELECT id FROM posts WHERE id = ? AND is_deleted = 0;`

	var postID int64

	err := tx.QueryRowContext(ctx, query, id).Scan(&postID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return errs.ErrPostNotFound
		}
		return err
	}

	return nil
}

func (r *PostRepository) getPostByID(ctx context.Context, id int64) (models.Post, error) {
	query := `
		SELECT id, user_id, title, content, is_deleted, created_at, updated_at, deleted_at 
		FROM posts 
		WHERE id = ?;
	`

	row := r.db.QueryRowContext(ctx, query, id) // returns a single row
	post := models.Post{}

	err := row.Scan(&post.ID, &post.UserID, &post.Title, &post.Content, &post.IsDeleted, &post.CreatedAt, &post.UpdatedAt, &post.DeletedAt)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.Post{}, errs.ErrPostNotFound
		}

		return models.Post{}, err
	}

	err = r.loadPostRelations(ctx, &post)
	if err != nil {
		return models.Post{}, err
	}

	return post, nil
}

func (r *PostRepository) loadPostRelations(ctx context.Context, post *models.Post) error {
	categoryIDs, err := r.getCategoryIDsByPostID(ctx, post.ID)
	if err != nil {
		return err
	}

	likeCount, dislikeCount, err := r.getReactionCountsByPostID(ctx, post.ID)
	if err != nil {
		return err
	}

	commentCount, err := r.getCommentCountByPostID(ctx, post.ID)
	if err != nil {
		return err
	}

	post.CategoryIDs = categoryIDs
	post.LikeCount = likeCount
	post.DislikeCount = dislikeCount
	post.CommentCount = commentCount

	return nil
}

func (r *PostRepository) getCategoryIDsByPostID(ctx context.Context, postID int64) ([]int64, error) {
	query := `
		SELECT category_id 
		FROM post_categories 
		WHERE post_id = ?;
	`

	rows, err := r.db.QueryContext(ctx, query, postID) // returns a set of rows
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	categoryIDs := make([]int64, 0)

	for rows.Next() {
		var categoryID int64

		err = rows.Scan(&categoryID)
		if err != nil {
			return nil, err
		}

		categoryIDs = append(categoryIDs, categoryID)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return categoryIDs, nil
}

func (r *PostRepository) getReactionCountsByPostID(ctx context.Context, postID int64) (int, int, error) {
	query := `
		SELECT 
			COUNT(CASE WHEN is_like = 1 THEN 1 END),
			COUNT(CASE WHEN is_like = 0 THEN 1 END)
		FROM post_reactions
		WHERE post_id = ?;
	`

	var likes int
	var dislikes int

	err := r.db.QueryRowContext(ctx, query, postID).Scan(&likes, &dislikes) // returns a single row
	if err != nil {
		return 0, 0, err
	}

	return likes, dislikes, nil
}

func (r *PostRepository) getCommentCountByPostID(ctx context.Context, postID int64) (int, error) {
	query := `
		SELECT COUNT(*) 
		FROM comments 
		WHERE post_id = ?;
	`

	var total int

	err := r.db.QueryRowContext(ctx, query, postID).Scan(&total)
	if err != nil {
		return 0, err
	}

	return total, nil
}

func (r *PostRepository) getDetailedPostByID(ctx context.Context, id int64) (models.PostDetails, error) {
	query := `
		SELECT id, user_id, title, content, is_deleted, created_at, updated_at, deleted_at 
		FROM posts 
		WHERE id = ?;
	`

	row := r.db.QueryRowContext(ctx, query, id) // returns a single row
	post := models.PostDetails{}

	err := row.Scan(&post.ID, &post.UserID, &post.Title, &post.Content, &post.IsDeleted, &post.CreatedAt, &post.UpdatedAt, &post.DeletedAt)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.PostDetails{}, errs.ErrPostNotFound
		}

		return models.PostDetails{}, err
	}

	categories, err := r.getCategoriesByPostID(ctx, id)
	if err != nil {
		return models.PostDetails{}, err
	}
	comments, err := r.getCommentsByPostID(ctx, id)
	if err != nil {
		return models.PostDetails{}, err
	}

	post.Categories = categories
	post.Comments = comments

	return post, nil
}

func (r *PostRepository) getCategoriesByPostID(ctx context.Context, postID int64) ([]models.Category, error) {
	query := `
		SELECT c.id, c.name 
		FROM categories c
		JOIN post_categories pc ON c.id = pc.category_id
		WHERE pc.post_id = ?;
	`

	rows, err := r.db.QueryContext(ctx, query, postID) // returns a set of rows
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	categories := make([]models.Category, 0)

	for rows.Next() {
		var category models.Category

		err = rows.Scan(&category.ID, &category.Name)
		if err != nil {
			return nil, err
		}

		categories = append(categories, category)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return categories, nil
}

func (r *PostRepository) getCommentsByPostID(ctx context.Context, postID int64) ([]models.CommentSummary, error) {
	query := `
		SELECT c.id, c.user_id, c.content, c.created_at
		FROM comments c
		WHERE c.post_id = ?;
	`

	rows, err := r.db.QueryContext(ctx, query, postID) // returns a set of rows
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	comments := make([]models.CommentSummary, 0)

	for rows.Next() {
		var comment models.CommentSummary

		err = rows.Scan(&comment.ID, &comment.UserID, &comment.Content, &comment.CreatedAt)
		if err != nil {
			return nil, err
		}

		comments = append(comments, comment)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return comments, nil
}

func (r *PostRepository) validatePostRelations(ctx context.Context, tx *sql.Tx, categoryIDs []int64) error {
	return validateRelationIDs(ctx, tx, `SELECT COUNT(*) FROM categories WHERE id IN (%s);`, categoryIDs)
}

func validateRelationIDs(ctx context.Context, tx *sql.Tx, queryTemplate string, ids []int64) error {
	if len(ids) == 0 {
		return nil
	}

	args := make([]any, len(ids))
	for i, id := range ids {
		args[i] = id
	}

	placeholders := strings.TrimSuffix(strings.Repeat("?,", len(ids)), ",")
	query := fmt.Sprintf(queryTemplate, placeholders)

	var count int
	if err := tx.QueryRowContext(ctx, query, args...).Scan(&count); err != nil {
		return err
	}
	if count != len(ids) {
		return errs.ErrInvalidPostRelations
	}

	return nil
}

func (r *PostRepository) insertPostRelations(ctx context.Context, tx *sql.Tx, postID int64, categoryIDs []int64) error {
	// Add links between the post and its categories.
	err := r.insertPostCategories(ctx, tx, postID, categoryIDs)
	if err != nil {
		return err
	}

	return nil
}

func (r *PostRepository) insertPostCategories(ctx context.Context, tx *sql.Tx, postID int64, categoryIDs []int64) error {
	insertPostActorQuery := `
		INSERT INTO post_categories (post_id, category_id)
		VALUES (?, ?);
	`
	for _, categoryID := range categoryIDs {
		_, err := tx.ExecContext(ctx, insertPostActorQuery, postID, categoryID)
		if err != nil {
			return fmt.Errorf("failed to insert post category relation: %w", err)
		}
	}

	return nil
}

func (r *PostRepository) replacePostCategories(ctx context.Context, tx *sql.Tx, postID int64, categoryIDs []int64) error {
	deletePostCategoriesQuery := `
		DELETE FROM post_categories
		WHERE post_id = ?;
	`

	_, err := tx.ExecContext(ctx, deletePostCategoriesQuery, postID)
	if err != nil {
		return err
	}

	// Add new links between the post and its actors.
	return r.insertPostCategories(ctx, tx, postID, categoryIDs)
}

func buildPostOrderBy(sort models.SortOptions) (string, error) {
	var field string

	switch sort.Field {
	case "", "created_at":
		field = "p.created_at"

	case "id":
		field = "p.id"

	case "like_count":
		field = `(
			SELECT COUNT(*) 
			FROM post_reactions pr 
			WHERE pr.post_id = p.id
				AND pr.is_like = 1
		)`

	case "comment_count":
		field = `(
			SELECT COUNT(*) 
			FROM comments c 
			WHERE c.post_id = p.id
		)`

	default:
		return "", fmt.Errorf("unsupported post sort field: %q", sort.Field)
	}

	var order string

	switch sort.Order {
	case "", "desc":
		order = "DESC"

	case "asc":
		order = "ASC"

	default:
		return "", fmt.Errorf("unsupported post sort order: %q", sort.Order)
	}

	orderBy := field + " " + order

	if field != "p.id" {
		orderBy += ", p.id " + order
	}

	return orderBy, nil
}

func buildPostWhere(options models.PostListOptions) (string, []any) {
	conditions := []string{"p.is_deleted = FALSE"}
	args := make([]any, 0)

	if options.UserID != 0 {
		conditions = append(conditions, "p.user_id = ?")
		args = append(args, options.UserID)
	}

	if options.Search != "" {
		conditions = append(conditions, "p.title LIKE ?")
		args = append(args, "%"+options.Search+"%")
	}

	if len(options.CategoryIDs) > 0 {
		placeholders := make([]string, len(options.CategoryIDs))

		for i, id := range options.CategoryIDs {
			placeholders[i] = "?"
			args = append(args, id)
		}

		conditions = append(conditions, `
			EXISTS (
				SELECT 1
				FROM post_categories pc
				WHERE pc.post_id = p.id
				  AND pc.category_id IN (`+strings.Join(placeholders, ", ")+`)
			)
		`)
	}

	if len(conditions) == 0 {
		return "", args
	}

	return "WHERE " + strings.Join(conditions, " AND "), args
}

func buildCommentOrderBy(sort models.SortOptions) (string, error) {
	var field string

	switch sort.Field {
	case "", "created_at":
		field = "c.created_at"

	case "id":
		field = "c.id"

	case "like_count":
		field = `(
			SELECT COUNT(*) 
			FROM comment_reactions cr 
			WHERE cr.comment_id = c.id 
				AND cr.is_like = 1
		)`

	case "comment_count":
		field = `(
			SELECT COUNT(*) 
			FROM comments replies
			WHERE replies.parent_comment_id = c.id
		)`

	default:
		return "", fmt.Errorf("unsupported comment sort field: %q", sort.Field)
	}

	var order string

	switch sort.Order {
	case "", "desc":
		order = "DESC"

	case "asc":
		order = "ASC"

	default:
		return "", fmt.Errorf("unsupported comment sort order: %q", sort.Order)
	}

	orderBy := field + " " + order

	if field != "c.id" {
		orderBy += ", c.id " + order
	}

	return orderBy, nil
}

func (r *PostRepository) loadCommentRelations(ctx context.Context, comment *models.Comment) error {
	likeCount, dislikeCount, err := r.getReactionCountsByCommentID(ctx, comment.ID)
	if err != nil {
		return err
	}

	commentCount, err := r.getCommentCountByCommentID(ctx, comment.ID)
	if err != nil {
		return err
	}

	comment.LikeCount = likeCount
	comment.DislikeCount = dislikeCount
	comment.CommentCount = commentCount

	return nil
}

func (r *PostRepository) getReactionCountsByCommentID(ctx context.Context, commentID int64) (int, int, error) {
	query := `
		SELECT 
			COUNT(CASE WHEN is_like = 1 THEN 1 END),
			COUNT(CASE WHEN is_like = 0 THEN 1 END)
		FROM comment_reactions
		WHERE comment_id = ?;
	`

	var likes int
	var dislikes int

	err := r.db.QueryRowContext(ctx, query, commentID).Scan(&likes, &dislikes) // returns a single row
	if err != nil {
		return 0, 0, fmt.Errorf("count comment reactions: %w", err)
	}

	return likes, dislikes, nil
}

func (r *PostRepository) getCommentCountByCommentID(ctx context.Context, commentID int64) (int, error) {
	query := `
		SELECT COUNT(*) 
		FROM comments 
		WHERE parent_comment_id = ?;
	`

	var total int

	err := r.db.QueryRowContext(ctx, query, commentID).Scan(&total)
	if err != nil {
		return 0, err
	}

	return total, nil
}

func (r *PostRepository) getCommentByID(ctx context.Context, id int64) (models.Comment, error) {
	query := `
		SELECT 
			id, 
			post_id,
			user_id, 
			parent_comment_id,
			content, 
			is_deleted, 
			created_at, 
			updated_at, 
			deleted_at 
		FROM comments
		WHERE id = ?;
	`

	row := r.db.QueryRowContext(ctx, query, id)
	
	comment := models.Comment{}

	err := row.Scan(
		&comment.ID, 
		&comment.PostID, 
		&comment.UserID, 
		&comment.ParentCommentID, 
		&comment.Content, 
		&comment.IsDeleted, 
		&comment.CreatedAt, 
		&comment.UpdatedAt, 
		&comment.DeletedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return models.Comment{}, errs.ErrCommentNotFound
		}
		return models.Comment{}, fmt.Errorf("scan comment: %w", err)
	}

	if err := r.loadCommentRelations(ctx, &comment); err != nil {
		return models.Comment{}, fmt.Errorf("load relations for comment %d: %w", comment.ID, err)
	}

	return comment, nil
}