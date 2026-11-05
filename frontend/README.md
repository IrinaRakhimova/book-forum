# Forum frontend

Run `docker compose up --build` from the repository root and open
http://localhost:8080. nginx serves the frontend and proxies backend requests
on the same origin. Database and avatar files persist in the Docker volume.

## Supported features

- Paginated discussions from `GET /api/posts`.
- Title, category ID, and author ID filters; latest and most-commented ordering.
- Authenticated **My Created Posts** and **My Liked Posts** filters.
- Create, edit, and delete discussions using the backend API.
- Paginated comments, replies using `parent_comment_id`, editing and deletion.
- Set a like or dislike, or remove a reaction, on posts and comments.
- Registration, login, logout, and session restoration through `GET /api/me`.
- Your username and avatar, with JPEG/PNG avatar upload (up to 2 MiB,
  maximum 2048 × 2048 pixels).
- A local light/dark theme preference.

All forum data comes from the backend. Failed requests display errors and do not
create local copies or claim a successful save. Drafts remain available after
failed post/comment creation.

Category controls accept existing numeric IDs because there is no category-list
endpoint. Post details display category names returned by the server. The default
schema initializes categories 1–8 on a fresh database; use the actual database IDs
for an existing installation. Other authors are displayed by user ID because post
and comment responses do not include usernames or avatars.

The backend does not return the current user's reaction on each resource, so the
UI offers explicit Like, Dislike, and Remove reaction actions without claiming a
selected state. Each action is persisted through its reaction endpoint.

Unsupported prototype features have been removed: private messages and simulated
replies, AI librarian features, book metadata and shopping links, shelves, sticky
notes, biographies, reading status, invented ranks and membership dates, arbitrary
avatar URLs, other-member profiles, demo login, seeded frontend content, and local
fallback posts/comments/reactions. No backend code is changed by this cleanup.
