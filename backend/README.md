# IQZ Technical Test Backend

Go API skeleton based on the mini-evv-logger service layout: Uber fx, Hertz, pgx, sqlc, goose, and Air.

## Requirements

- Go 1.24+
- PostgreSQL
- [sqlc](https://docs.sqlc.dev/)
- [goose](https://github.com/pressly/goose)
- [air](https://github.com/air-verse/air) for hot reload

## Setup

From `backend/`:

```bash
cp .env.example .env
go mod tidy
```

For a production host process, copy `.env.prod.example` to `.env` and fill in the database host and password.

Create the database:

```bash
createdb iqz
```

Generate sqlc code and migrate:

```bash
make sqlc
make migrate-up
```

## Running

```bash
make dev-api   # air hot reload
make run-api   # go run
```

To start backend and frontend together, from the repository root:

```bash
./dev.sh
```

From the repository root, local Docker uses bind mounts so backend and frontend changes reload:

```bash
cp .env.example .env
docker compose up --build
```

Production Docker uses baked images:

```bash
cp .env.prod.example .env.prod
docker compose -f docker-compose.prod.yml --env-file .env.prod up --build
```

The API listens on `http://localhost:3002`. Health check: `GET /health`.

Local CORS includes the Vite frontend origin `http://localhost:5173`.

## Layout

- `app/` composition root and shared HTTP routes
- `config/` application config and env JSON
- `pkg/` shared infrastructure
- `internal/` feature modules
- `schema/` goose migrations, SQL queries, and sqlc output

Add a feature module under `internal/<feature>/` with `*_fx.go`, mediator configuration, and endpoints, then register it in `app.RegisterFeatureModules()`.

## Tests

```bash
make test
```

Integration tests that use `pkg/testutil` require Docker.
