# Database (MySQL)

This folder contains database container setup and schema initialization scripts.

## Contents
- `Dockerfile`: MySQL image setup for local development
- `init-scripts/create-tables.sql`: schema bootstrap script

## Local Usage
The database service is started via root `docker-compose.yml`.

```bash
docker compose up --build db
```

Default local port: `3306`

## Environment Variables
Provided from root `.env` / `docker-compose.yml`:
- `MYSQL_ROOT_PASSWORD`
- `MYSQL_DATABASE`

## Notes
- Keep SQL scripts idempotent when possible.
- Do not commit production credentials.
