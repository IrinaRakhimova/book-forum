# Literary Lions frontend

This frontend matches the current Go backend. It supports:

- Reading discussions with pagination and filtering by numeric category ID.
- Displaying reaction and comment counts (read-only).
- Registration, login, and logout using the backend's session cookie.
- Viewing your own username and uploading a JPEG/PNG avatar (up to 2 MiB,
  with dimensions no greater than 2048 × 2048 pixels).

Post creation, voting, comment threads/replies, other members' profiles,
liked-post filters, bookshelf/sticky notes, biography/current-book editing,
AI features, search, trending, and demo sessions have been removed.
The backend returns category IDs and author IDs, so these are displayed
without invented category names or member information.

## Run locally

Start Go from the repository's `api` directory:

```bash
cd api
go run .
```

Open **http://localhost:8080**. Go serves the frontend assets and the existing
API at the same address, so session cookies and avatar uploads work without
a separate frontend server or CORS configuration. The API routes and their
behavior are unchanged.

Start the process from `api`: frontend files are loaded from `../frontend`.
If deploying the binary, preserve that relative directory layout. The existing
API-only Docker build does not include the sibling frontend directory; mount
or package it at `/frontend` when running that image (its working directory is
`/src`).

The existing Tailwind CDN and Google Fonts links require internet access.
