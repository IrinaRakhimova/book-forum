# Forum

Run `docker compose up --build` and open http://localhost:8080.

The Go backend retains its existing API and authentication behavior. The frontend
serves the supported forum, authentication, profile, and avatar features through
a same-origin nginx proxy. Database and avatar files persist in a Docker volume.

See [frontend/README.md](frontend/README.md) for supported features and endpoints,
and [api/README.md](api/README.md) for standalone backend Docker commands.
