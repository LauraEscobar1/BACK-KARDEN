# BACKEND-KARDEN

Phase 2 provides the initial persistent data model for songs and playlists with PostgreSQL, Swagger, and demo seed data.

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file based on `.env.example`.

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=karden_music
DB_USER=postgres
DB_PASSWORD=postgres
```

## Database Setup

Create the PostgreSQL database manually, then run the SQL script:

```sql
\i src/database/schema.sql
```

After the schema is created, seed the demo songs:

```bash
npm run seed
```

## Run

Development:

```bash
npm run dev
```

Production build:

```bash
npm run build
npm start
```

## Swagger

Open:

`http://localhost:3000/api-docs`

## Available Endpoints

- `GET /api/health`
- `GET /api/health/db`
- `GET /api/songs`
- `GET /api/songs/:id`
- `POST /api/songs`
- `GET /api/playlists`
- `GET /api/playlists/:id`
- `POST /api/playlists`
- `PATCH /api/playlists/:id`
- `DELETE /api/playlists/:id`
