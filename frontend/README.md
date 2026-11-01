# Forum frontend

From the repository root, run `docker compose up --build`, then open
http://localhost:8080. The frontend uses nginx to serve static files and proxy
API, authentication, and avatar requests to the unchanged Go backend on the same
origin. Database and uploaded avatars persist in the `forum-data` volume.

The UI supports the backend's existing routes:

- Paginated discussions: `GET /api/posts?page=0&size=10`
- Category filtering: `GET /api/posts?category=ID` (category IDs are displayed on posts)
- Multiple categories use repeated parameters, such as `?category=1&category=2`.
- Page size can be set to 10, 25, 50, or 100 discussions using the filter form.
- Discussion details, category names, and existing comments: `GET /api/posts/{id}`
- Create discussions when signed in: JSON `POST /api/posts`
- Edit your own discussions: JSON `PATCH /api/posts/{id}`
- Registration and login: URL-encoded `POST /register` and `POST /login`
- Logout: `POST /logout`
- Current profile: `GET /api/me`
- Avatar upload: multipart `POST /api/me/avatar`, field `avatar`

Registration returns to sign-in; login restores the profile using the session
cookie. Errors are shown without simulated success or local demo data.

The discussion list exposes category IDs; discussion details provide category
names and buttons for filtering. The editor accepts existing category IDs because
there is no category-list endpoint. Author IDs are displayed as supplied.
Likes, dislikes, and comments are read-only. Voting,
comment submission/replies, other members' profiles, liked/owned post filters,
AI features, notes, book shelves, biographies, and profile editing beyond avatar
uploads have been removed because they have no backend routes.

Use **Start a discussion** to publish a title, body, and categories. Use **Read
discussion** to view comments and **Edit discussion** on your own posts to update
the title, body, or categories. Failed saves keep your draft in the editor.
The API requires a valid session for creating and editing discussions, derives
the author from that session, and rejects edits by anyone other than the author.
Creation requests must omit `user_id`.

The discussion list and your profile are separate views. After signing in, use
**Your profile** to open your username and avatar settings. **Back to discussions**,
the header navigation, or the logo returns to the forum with its filters and page preserved.
