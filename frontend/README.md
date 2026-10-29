# Forum frontend

From the repository root, run `docker compose up --build`, then open
http://localhost:8080. The frontend uses nginx to serve static files and proxy
API, authentication, and avatar requests to the unchanged Go backend on the same
origin. Database and uploaded avatars persist in the `forum-data` volume.

The UI supports the backend's existing routes:

- Paginated discussions: `GET /api/posts?page=0&size=10`
- Category filtering: `GET /api/posts?category=ID` (category IDs are displayed on posts)
- Registration and login: URL-encoded `POST /register` and `POST /login`
- Logout: `POST /logout`
- Current profile: `GET /api/me`
- Avatar upload: multipart `POST /api/me/avatar`, field `avatar`

Registration returns to sign-in; login restores the profile using the session
cookie. Errors are shown without simulated success or local demo data.

The backend exposes category IDs rather than category names or a category list,
and author IDs rather than author profiles. These IDs are displayed as supplied.
Likes, dislikes, and comment counts are read-only. Post creation, voting,
comment threads/replies, other members' profiles, liked/owned post filters,
AI features, notes, book shelves, biographies, and profile editing beyond avatar
uploads have been removed because they have no backend routes.

The discussion list and your profile are separate views. After signing in, use
**Your profile** to open your username and avatar settings. **Back to discussions**,
the header navigation, or the logo returns to the forum with its filters and page preserved.
