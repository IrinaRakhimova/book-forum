# Forum frontend

Run `docker compose up --build` from the repository root and open
http://localhost:8080. nginx serves the frontend and proxies backend requests
on the same origin. The Docker volume retains database and avatar files.

## Supported features

- Paginated discussions using `GET /api/posts?page=0&size=10`.
- Combined title, category, and author filters using `title`, repeated `category`
  parameters, and `user_id`. Signed-in users can select **My Created Posts**.
- Latest and most-commented ordering using `sort=created_at` or
  `sort=comment_count`, with `order=desc`.
- Read existing comments and category names using `GET /api/posts/{id}`.
- Read-only post like/dislike totals from the discussion list.
- Create discussions using JSON `POST /api/posts` with `title`, `content`, and
  `category_ids`. Failed saves keep the draft.
- Register and sign in using URL-encoded `POST /register` and `POST /login`.
  Sign out using `POST /logout`; restore the session using `GET /api/me`.
- View your username and avatar; upload JPEG/PNG avatars using multipart
  `POST /api/me/avatar`, field `avatar` (2 MiB, maximum 2048 × 2048 pixels).

Category controls accept existing numeric IDs because the backend has no category
list endpoint. Post details display category names and filter buttons. Authors
are shown by user ID because the post responses do not provide usernames.

The frontend contains no demo accounts or posts, simulated login, voting or reply
controls, liked-post filters, AI features, reading shelves, notes, biographies,
reading-status fields, avatar URL editing, or other-member profiles. These have
no matching backend routes. Failed requests display an error instead of local
success. Post detail reaction counts are not used because the backend currently
returns zero there even when list counts are nonzero.

## Backend features not exposed in the frontend

- Editing a post (`PATCH /api/posts/{id}`).
- Deleting a post (`DELETE /api/posts/{id}`, with owner authorization).
- Additional sort fields/directions and adjustable page size.

The separate title-search endpoint is covered by the combined list filter in the
UI. Like-count sorting is intentionally not offered because the backend currently
queries a nonexistent `likes` table for that option.
