# Forum

A forum backend built with Go and SQLite. Provides an HTTP API for authentication, posts, comments, reactions, and user profiles.

## Features

- User registration, login, and logout.
- Cookie-based authentication with 24-hour sessions.
- Create, read, update, and delete posts and comments.
- Post categories and nested comment replies.
- Likes and dislikes for posts and comments.
- Search, filtering, sorting, and pagination.
- User profiles and avatar uploads.
- Database initialization and optional demo data.

The frontend is not implemented yet. The registration and login pages currently return placeholders.

## Requirements

- Go 1.25 or newer (`http.NewCrossOriginProtection` is used).
- A C compiler, such as GCC.
- CGO enabled (`CGO_ENABLED=1`) for `github.com/mattn/go-sqlite3`.

A separate database server is not required.

## Getting Started

Run these commands from the project root:

```bash
go mod download
go run .
```

These commands assume the main package is in the project root. Otherwise, replace `.` with its directory.

The server runs at:

```text
http://localhost:8080
```

The SQLite database, database tables, and avatar directory are created automatically.

### Demo Data

```bash
go run . -seed
```

**Warning:** `-seed` deletes the existing database and recreates it with demo users, categories, posts, comments, and reactions.

Demo users contain placeholder password hashes and cannot log in through `/login`. Register a new user to test authentication.

Without `-seed`, the database starts empty. Categories must already exist before creating a post. There is currently no category management API, so use demo categories or add them directly to SQLite.

Demo category IDs:

| ID | Name |
| --- | --- |
| 1 | General |
| 2 | Go |
| 3 | Web Development |
| 4 | Databases |
| 5 | Frontend |
| 6 | Backend |
| 7 | Docker |
| 8 | Help |

## Configuration

Configuration is defined in `internal/config`:

| Setting | Default |
| --- | --- |
| Server address | `:8080` |
| Database path | `./database.db` |
| Avatar directory | `./uploads/avatars` |

Paths are relative to the working directory. Environment variable configuration is not implemented.

## Project Structure

| Package | Purpose |
| --- | --- |
| `internal/app` | Application initialization and startup |
| `internal/args` | Command-line flags |
| `internal/config` | Application configuration |
| `internal/database` | SQLite connection, schema, and demo data |
| `internal/routes` | HTTP routing |
| `internal/handlers` | Request validation and HTTP responses |
| `internal/service` | Application logic |
| `internal/repository` | Database operations |
| `internal/models` | Models and request structures |
| `internal/storage` | Avatar file storage |
| `internal/utils` | Password hashing and verification |
| `internal/errs` | Application errors |

## Authentication

Registration and login accept form data, not JSON.

Passwords are hashed using Argon2id. Authentication uses the `session_token` cookie with `HttpOnly` and `SameSite=Lax`. Sessions expire after 24 hours.

### Register

```bash
curl -i http://localhost:8080/register \
  --data-urlencode "email=user@example.com" \
  --data-urlencode "username=user" \
  --data-urlencode "password=secret123"
```

Email and username must be unique. Passwords must be at least 6 bytes long.

Successful registration redirects to `/login`.

### Log In

```bash
curl -i -c cookies.txt http://localhost:8080/login \
  --data-urlencode "email=user@example.com" \
  --data-urlencode "password=secret123"
```

Successful login sets the session cookie and redirects to `/`.

The `/` route is not implemented yet. Following the redirect may return `404`, but the session cookie has already been set.

Use `-b cookies.txt` for subsequent authenticated requests.

### Log Out

```bash
curl -i -b cookies.txt -c cookies.txt \
  -X POST http://localhost:8080/logout
```

## API Endpoints

Base URL: `http://localhost:8080`.

Post, comment, and reaction requests use `Content-Type: application/json`. Avatar uploads use `multipart/form-data`.

### Authentication and Profile

| Method | Endpoint | Description | Login required |
| --- | --- | --- | --- |
| GET | `/register` | Registration page placeholder | No |
| POST | `/register` | Register a user | No |
| GET | `/login` | Login page placeholder | No |
| POST | `/login` | Create a session | No |
| POST | `/logout` | End the current session | No |
| GET | `/api/me` | Get the current user's profile | Yes |
| POST | `/api/me/avatar` | Upload or replace an avatar | Yes |
| GET | `/avatars/{filename}` | Get an avatar image | No |

### Posts

| Method | Endpoint | Description | Login required |
| --- | --- | --- | --- |
| GET | `/api/posts` | List posts | For `mine` and `liked` filters |
| POST | `/api/posts` | Create a post | Yes |
| GET | `/api/posts/{id}` | Get post details | No |
| PATCH | `/api/posts/{id}` | Update your post | Yes |
| DELETE | `/api/posts/{id}` | Delete your post | Yes |
| GET | `/api/posts/{id}/comments` | List post comments | No |
| POST | `/api/posts/{id}/comments` | Add a comment to a post | Yes |
| PUT | `/api/posts/{id}/reaction` | Set a like or dislike | Yes |
| DELETE | `/api/posts/{id}/reaction` | Remove your reaction | Yes |

### Comments

| Method | Endpoint | Description | Login required |
| --- | --- | --- | --- |
| POST | `/api/comments` | Create a comment using `post_id` | Yes |
| GET | `/api/comments/{id}` | Get a comment | No |
| PATCH | `/api/comments/{id}` | Update your comment | Yes |
| DELETE | `/api/comments/{id}` | Delete your comment | Yes |
| PUT | `/api/comments/{id}/reaction` | Set a like or dislike | Yes |
| DELETE | `/api/comments/{id}/reaction` | Remove your reaction | Yes |

User IDs for write operations are taken from the session, not from the request body.

## Filtering, Sorting, and Pagination

`GET /api/posts` supports:

| Parameter | Description | Default |
| --- | --- | --- |
| `page` | Zero-based page number | `0` |
| `size` | Page size, from 1 to 100 | `10` |
| `filter` | `all`, `mine`, or `liked` | `all` |
| `user_id` | Filter by author | None |
| `category` | Filter by category ID; may be repeated | None |
| `title` | Search within titles, up to 30 characters | None |
| `sort` | `id`, `created_at`, `like_count`, or `comment_count` | `created_at` |
| `order` | `asc` or `desc` | `desc` |

- `mine` returns the current user's posts.
- `liked` returns posts liked by the current user.
- `user_id` cannot be combined with `mine` or `liked`.
- Multiple categories match posts belonging to **any** of the specified categories.
- Different filter types are combined.

Example:

```bash
curl "http://localhost:8080/api/posts?category=2&category=3&title=Go&sort=like_count&order=desc&page=0&size=10"
```

Post comment lists support the same pagination and sorting parameters. For comments, `comment_count` means the number of direct replies.

List responses contain `items` and `pagination`:

```json
{
  "items": [],
  "pagination": {
    "page": 0,
    "size": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

## Request Examples

### Create a Post

Requires existing categories:

```bash
curl -b cookies.txt http://localhost:8080/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My first post",
    "content": "Hello, forum!",
    "category_ids": [1, 2]
  }'
```

### Update a Post

Only provide fields you want to change. Providing `category_ids` replaces the previous category assignments.

```bash
curl -b cookies.txt -X PATCH http://localhost:8080/api/posts/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated title"}'
```

### Add a Comment

```bash
curl -b cookies.txt http://localhost:8080/api/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{"content":"Thanks for sharing!"}'
```

To reply to a comment, also provide `parent_comment_id`. The parent must be a non-deleted comment belonging to the same post.

### Set a Reaction

```bash
curl -b cookies.txt -X PUT http://localhost:8080/api/posts/1/reaction \
  -H "Content-Type: application/json" \
  -d '{"is_like":true}'
```

Use `false` for a dislike. Each user has at most one reaction per post or comment. Setting another reaction replaces the previous one.

### Upload an Avatar

```bash
curl -b cookies.txt http://localhost:8080/api/me/avatar \
  -F "avatar=@avatar.png"
```

Avatar requirements:

- JPEG or PNG.
- Maximum file size: 2 MiB.
- Maximum dimensions: 2048 × 2048 pixels.
- Maximum total upload request size: 3 MiB.

Images are re-encoded as PNG and stored with generated UUID filenames. The response contains `avatar_url`.

## Validation and Deletion

- Post title: 2–100 characters.
- Post and comment content: 2–5000 characters.
- Blank text is rejected.
- Posts require at least one existing category.
- Category IDs must be positive and unique.
- Identical active comments by the same user under the same parent in the same post are rejected.
- Users can edit and delete only their own posts and comments.

Posts are soft-deleted and excluded from post lists.

Comments with replies are soft-deleted to preserve the thread. Comments without replies are permanently deleted.

Soft-deleted records may still be returned by detail and comment-list endpoints. Their original content is not automatically hidden.

## Responses and Errors

Common status codes:

| Code | Meaning |
| --- | --- |
| `200` | Successful read or update |
| `201` | Post or comment created |
| `204` | Successful deletion or reaction change |
| `303` | Authentication redirect |
| `400` | Invalid request |
| `401` | Missing or invalid session |
| `403` | Operation not permitted |
| `404` | Resource not found |
| `405` | Method not allowed |
| `409` | Duplicate registration data or comment |
| `413` | Avatar upload too large |
| `415` | Unsupported avatar format |
| `500` | Server error |

API handler errors generally use this format:

```json
{
  "error": "Error message"
}
```

Authentication and some routing errors return plain text instead.

## Commands for Docker

1) Build: sudo docker build -t forum-api ./api
2) Run: 
- Temporary database—deleted when the container stops
sudo docker run --rm -p 8080:8080 forum-api

- Keep the database between runs
sudo docker run --rm -p 8080:8080 \
  --mount source=forum-data,target=/data \
  --workdir /data \
  forum-api

## Development

```bash
go test ./...
go vet ./...
go build -o forum .
```

## Current Limitations

- No complete frontend or category management API.
- Schema initialization creates missing tables but does not migrate existing tables.
- Cross-origin request protection is currently applied only to avatar uploads.
- Session cookies do not currently use the `Secure` flag.
- Replacing an avatar currently leaves the previous file on disk because the cleanup code passes the username instead of the old avatar filename.
