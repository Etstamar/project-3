# Vacations

Full-stack vacation management system for Project 3.

- Database: MySQL
- Backend: Node.js, Express, TypeScript
- Frontend: React, TypeScript

GitHub: https://github.com/Etstamar/project-3

## Run with Docker

Create a `.env` file in the project root:

```
OPENAI_API_KEY=your-openai-key
```

Then start the whole system:

```
docker compose up -d --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- MySQL: localhost:3306

## Demo accounts

- Admin: `admin@vacations.com` / `Admin1`
- User: `user@vacations.com` / `User1`

## Local development

1. Start MySQL (`docker compose up -d mysql`) or use a local MySQL server.
2. Import `Database/schema.sql` and `Database/seed.sql`.
3. Copy `Backend/.env.example` to `Backend/.env` and fill in the values.
4. In `Backend`: `npm install` then `npm run dev`.
5. In `Frontend`: `npm install` then `npm run dev`.

Do not commit API keys. Keep `OPENAI_API_KEY` in `.env` files only.
