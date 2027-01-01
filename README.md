# cohort-10-mern-21334-rimsha
Cohort 10 — MERN (NodeJS+ReactJS) assignment for Rimsha Asad

## Notes App

A full-stack notes application with user accounts and rich text notes.

- **Frontend:** React, React Router, Quill, built with Vite
- **Backend:** Node.js, Express, MySQL, JWT authentication, Pino logging
- **Testing:** Mocha and Chai (backend), Jest and Testing Library (frontend)
- **Code quality:** SonarQube

## Features

- Sign up, log in and log out
- Create, edit, delete and search rich text notes
- Sort notes by date or title
- Export notes to a JSON file and import them again

## Getting started

You need Node.js 22.12 or newer, and MySQL 8 (or Docker).

### 1. Database

With Docker:

```bash
docker compose up -d mysql
```

Or use a MySQL server you already have.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # set DB_PASSWORD and JWT_SECRET
npm run db:init        # creates the database and tables
npm run dev            # http://localhost:5000
```

With the Docker database, `DB_PASSWORD` is `notes_dev_password`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

The dev server forwards `/api` requests to the backend.

## Tests

```bash
cd backend && npm test
cd frontend && npm test
```

Both print a coverage report and write `coverage/lcov.info`.

## SonarQube

1. `docker compose --profile quality up -d sonarqube`
2. Open http://localhost:9000, set a new admin password and create a token.
3. Run both test suites so the coverage reports exist.
4. From the project root, run the scanner with `SONAR_TOKEN` set:

```bash
npx @sonar/scan -Dsonar.host.url=http://localhost:9000
```

The default "Sonar way" quality profile covers the JavaScript code.

## API

All `/api/notes` routes and `logout` / `me` need an `Authorization: Bearer <token>` header.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/logout` | Record a logout |
| GET | `/api/auth/me` | Current user's profile |
| GET | `/api/notes?q=` | List or search notes |
| GET | `/api/notes/:id` | Get one note |
| POST | `/api/notes` | Create a note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note |
| POST | `/api/notes/import` | Import up to 100 notes |

## Project structure

```
backend/src    routes → controllers → services → repositories
frontend/src   pages, components, context, api
```

## Git workflow

Work is done on feature branches and merged through pull requests.
