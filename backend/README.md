# EventHub Backend

Backend API for **EventHub**, the event registration and digital ticketing platform (Intango TSS DSE, Group 5 / Team Echo).

A modular Node.js backend built with Express, TypeScript, Drizzle ORM and MySQL, with structured error handling, Docker support, and Swagger documentation.

---

## Tech Stack

* Node.js, Express, TypeScript
* MySQL with Drizzle ORM (`mysql2` driver)
* Zod validation, JWT authentication, `bcryptjs` password hashing
* `qrcode` and `pdfkit` for tickets
* Docker & Docker Compose
* Swagger UI
* Jest, ESLint

---

## Quick Start

```bash
npm install
cp .env.example .env.development    # then edit the values
npm run db:generate                 # generate SQL migrations from src/db/schemas
npm run db:migrate                  # apply migrations
npm run dev
```

* API base URL: `http://localhost:3000/api/v1`
* Health check: `http://localhost:3000/health`
* Swagger UI: `http://localhost:3000/api/documentation`

### Authentication

The authentication API is available at `/api/auth` and `/api/v1/auth`:

* `POST /api/auth/register` and `POST /api/auth/login` return access and refresh tokens.
* `POST /api/auth/refresh` exchanges a refresh token; the submitted token is invalidated.
* `POST /api/auth/logout` revokes the submitted refresh token.
* `POST /api/auth/change-password` and `GET /api/auth/me` require `Authorization: Bearer <accessToken>`.

Registration creates attendee accounts only. Refresh-token hashes are stored in MySQL;
configure separate `JWT_SECRET` and `JWT_REFRESH_SECRET` values in production.
Access tokens default to 15 minutes and refresh tokens to 7 days.

### With Docker (API + MySQL)

Set the host in `DATABASE_URL` to `db`, then:

```bash
npm install            # creates package-lock.json (needed by the Docker build)
docker compose up --build
```

---

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start with auto-reload (nodemon) |
| `npm run build` / `npm start` | Compile and run |
| `npm test` | Run Jest |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run db:generate` | Generate migrations from the schema |
| `npm run db:migrate` | Apply migrations |
| `npm run db:push` | Push schema directly (development only) |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run seed` | Seed **fictional** data |
| `npm run gen:module <name>` | Generate a module from `_blueprint` |

---

## Project Structure

```
├── __tests__/                     # Unit & integration tests
├── src
│   ├── config/                    # cors.ts, env.ts, swagger-doc.ts
│   ├── db/                        # Database layer
│   │   ├── schemas/               # Drizzle table definitions (*.schema.ts)
│   │   ├── index.ts               # MySQL pool + Drizzle client
│   │   └── seed.ts                # Fictional seed data
│   ├── middlewares/               # error.middleware.ts
│   ├── modules/                   # Feature modules
│   │   └── _blueprint/            # Template used by gen:module
│   ├── shared/
│   │   ├── constants/             # roles.ts, statuses.ts
│   │   └── services/              # Cross-module services
│   ├── types/                     # Global types (db.t.ts)
│   ├── utils/
│   │   ├── errors/                # AppError, errorCodes, helpers
│   │   ├── api-response.ts        # Standard success responses
│   │   ├── async-handler.ts       # Async controller wrapper
│   │   ├── qr.ts                  # QR code generation
│   │   └── ticket-reference.ts    # Unpredictable ticket references
│   ├── app.ts                     # Express app
│   ├── app_routes.ts              # Route aggregation (/api/v1)
│   └── server.ts                  # Entry point
├── Dockerfile
├── compose.yaml                   # API + MySQL
├── drizzle.config.ts
├── eslint.config.ts
├── jest.config.js
├── nodemon.json
├── scaffold.js                    # Module generator
└── tsconfig.json
```

---

## Architecture

Feature-based modular architecture. Each module in `src/modules/<name>/` has:

* `routes` → Express route definitions
* `controller` → HTTP layer
* `service` → Business logic
* `repo` → Database access (the only layer that runs Drizzle queries)
* `types` / `utils` → Zod schemas, types, helpers

### Planned EventHub modules

Generate them all (folders are plural, files are singular):

```bash
for m in auth users organizers categories events registrations tickets checkin staff reports admin; do npm run gen:module $m; done
```

| Module | Responsibility |
|--------|----------------|
| `auth` | Register, login, logout, password change |
| `users` | Profiles, account management |
| `organizers` | Organizer profiles, admin approval, suspension |
| `categories` | Event categories (admin managed) |
| `events` | Create, edit, publish, cancel, public search and filters |
| `registrations` | Register, cancel, capacity and duplicate rules |
| `tickets` | Ticket generation, QR codes, PDF download |
| `checkin` | Verify tickets, check in attendees |
| `staff` | Assign check-in staff to events |
| `reports` | Attendance reports, CSV export |
| `admin` | Platform monitoring, audit logs |

Register each generated module in `src/app_routes.ts` (examples are in the file).

---

## Configuration

* **Environment**: `src/config/env.ts` loads `.env.<NODE_ENV>` (for example `.env.development`) and validates it with Zod. In production, variables come from the platform.
* **CORS**: `src/config/cors.ts`, origins set per environment in `.env`.
* **Swagger**: `src/config/swagger-doc.ts`. Document endpoints with `@swagger` comments in each module's `*.routes.ts` file.
* **Database**: `src/db/index.ts` (connection), `src/db/schemas/` (tables), `drizzle.config.ts` (migrations output in `src/db/migrations/`, commit them).

---

## Error Handling

Central system in `src/utils/errors/`:

* `AppError.ts` → custom error class
* `errorCodes.ts` → all error codes, including EventHub rules (`EVENT_FULL`, `DUPLICATE_REGISTRATION`, `REGISTRATION_CLOSED`, `TICKET_ALREADY_USED`, `TICKET_WRONG_EVENT`, ...)
* `error.middleware.ts` → global handler, registered last in `app.ts`

Use `asyncHandler` for async controllers and `ApiResponse` for consistent success responses.

```ts
throw new AppError(ERROR_CODES.EVENT_FULL);
```

---

## Project Rules (from the brief)

* Passwords are hashed (`bcryptjs`); never store plain text.
* Authorization is enforced **on the server** for every protected route (role, ownership, assigned event).
* Roles and statuses come from `src/shared/constants`, shared by schemas and validation.
* Ticket references are unpredictable (`generateTicketReference`). QR codes hold only that reference, never personal data.
* Ticket validity comes from the database, not from the QR code.
* Event capacity and check-in must be enforced inside **transactions with row locking** so simultaneous requests cannot exceed capacity or check in one ticket twice:

  ```ts
  await db.transaction(async (tx) => {
    const [event] = await tx.select().from(events).where(eq(events.id, id)).for("update");
    // count active registrations, then insert only if capacity allows
  });
  ```

* MySQL has no `.returning()`: use `.$returningId()` on inserts.
* Use fictional attendee data only. Never commit `.env.*` files, passwords, or tokens.

---

## Testing

Tests live in `__tests__/` (or next to the code as `*.test.ts`):

```bash
npm test
```

Critical scenarios to cover: duplicate registration, capacity under concurrent requests, double check-in, ticket from another event, cancelled tickets, and access to other users' tickets.
