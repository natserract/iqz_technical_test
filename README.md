# IQZ Technical Test

Manage products, adjust stock, and record sales orders that consume stock.

This repo has a Go API in `backend/` and a Vite React app in `frontend/`. Local Docker is the default way to run the stack. `docker-compose.yml` bind-mounts source so backend and frontend changes reload. `docker-compose.prod.yml` is for production images only.

## Requirements

- Docker with Compose, for the default local and production stacks
- For a host-native run: Go 1.24+, Node 22, pnpm, PostgreSQL, [sqlc](https://docs.sqlc.dev/), [goose](https://github.com/pressly/goose), and [Air](https://github.com/air-verse/air)

## Setup

From the repository root, copy the env files you need:

```bash
cp .env.example .env
cp .env.prod.example .env.prod
cp backend/.env.example backend/.env
```

| File | Used by |
| --- | --- |
| `.env` | Local Docker Compose |
| `.env.prod` | Production Docker Compose |
| `backend/.env` | Host-native backend (`./dev.sh`, `make`) |

Edit `.env.prod` before a production deploy. Replace `POSTGRES_PASSWORD=change-me` and set `SENTRY_DSN` if you use Sentry.

Local Compose uses `POSTGRES_HOST=db`. Host-native backend uses `POSTGRES_HOST=localhost`.

## Run with local Docker

This is the local development path. Compose starts Postgres, runs migrations, then starts the API and frontend with file watching.

```bash
cp .env.example .env
docker compose up --build
```

Then open:

- Frontend: http://localhost:5173
- API: http://localhost:3002
- Health check: http://localhost:3002/health

Edits under `backend/` reload through Air. Edits under `frontend/` reload through Vite HMR. Rebuild only when a Dockerfile, lockfile, or dependency changes.

Stop the stack:

```bash
docker compose down
```

## Migrations

Migration files live in `backend/schema/postgres/migrations`.

Local and production Compose run pending migrations automatically before the API starts.

To apply new migration files on a running local stack:

```bash
docker compose run --rm migrate
```

To create a migration, add a goose SQL file in that directory, for example `backend/schema/postgres/migrations/20261219120000_products.sql`:

```sql
-- +goose Up
-- +goose StatementBegin
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE IF EXISTS products;
-- +goose StatementEnd
```

For a host-native database on `localhost:5432`:

```bash
createdb iqz
cd backend
make migrate-up
make migrate-down
```

`make migrate-up` and `make migrate-down` use `postgresql://postgres:postgres@localhost:5432/iqz`.

## Production Docker

```bash
cp .env.prod.example .env.prod
docker compose -f docker-compose.prod.yml --env-file .env.prod up --build -d
```

Production Compose builds baked images. The API runs the compiled binary. The frontend is a static nginx build. Source is not bind-mounted.

The same local URLs apply unless you change `BACKEND_PORT` or `FRONTEND_PORT` in `.env.prod`.

Stop production:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod down
```

## Host-native local run

Use this when you want the API and frontend on the host instead of in Docker. Postgres must already be running on `localhost:5432`.

```bash
cp backend/.env.example backend/.env
createdb iqz
cd backend
go mod tidy
make migrate-up
cd ../frontend
pnpm install
cd ..
./dev.sh
```

`./dev.sh` starts Air for the backend and Vite for the frontend. You can also run them separately:

```bash
cd backend && make dev-api
cd frontend && pnpm dev
```

## Backend codegen and tests

From `backend/`:

```bash
make sqlc
make test
```

`make sqlc` regenerates Go from `schema/postgres/queries` and the migration schema.

Backend layout, module registration, and more API notes are in [backend/README.md](backend/README.md).
