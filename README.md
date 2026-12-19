# 🍳 Recipe Hub — Microservices + React

A full-featured recipe management application, built as microservices with a React frontend.

```
                    ┌─────────────┐
  Browser  ───────► │  frontend   │  React + nginx        :3000
                    │  (React)    │
                    └──────┬──────┘
                           │  /api , /auth
                    ┌──────▼──────────┐
                    │ security-service│  JWT + gateway       :8081
                    │   (gateway)     │
                    └──────┬──────────┘
                           │  X-User-Name / X-User-Role (internal)
                    ┌──────▼──────┐
                    │ jpa-service │  Users + Recipes CRUD   :8082 (internal only)
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │ postgres-db │                         :5432
                    └─────────────┘
```

## Screenshots

| Login | Recipe list |
|:---:|:---:|
| ![Login screen](docs/screenshots/login.png) | ![Recipe list](docs/screenshots/recipes-light.png) |
| **Recipe view + PDF export** | **Dark mode** |
| ![Recipe detail](docs/screenshots/recipe-detail.png) | ![Dark mode](docs/screenshots/recipes-dark.png) |

## Services

| Service | Port | Role |
|---|---|---|
| **frontend** | 3000 | React site (Vite). Login, browse recipes, create/edit/delete. nginx serves the build and proxies to the gateway. |
| **security-service** | 8081 | The single entry point. login → JWT, JWT validation, and forwards `/api/recipes` requests to jpa-service with the user's identity. No database. |
| **jpa-service** | 8082 (internal) | Data layer: `users` (authentication) and `recipes` (ownership-based CRUD). Exposed only on the internal network. |
| **postgres-db** | 5432 | The database. |

## Running (recommended way)

Make sure **Docker Desktop** is running, then:

```bash
docker compose up --build
```

Open the site: **http://localhost:3000**

## Demo users (seeded automatically)

| username | password | role |
|---|---|---|
| admin | admin123 | ADMIN |
| user  | user123  | USER |

Everyone sees all recipes (Recipe Hub is a shared hub) and can rate and favorite them. **Editing/deleting** is restricted to the recipe's owner or to an ADMIN (an ADMIN can edit/delete anything).

## Features

- 🔐 Login with real JWT (password verified against a BCrypt hash)
- 📝 **Registration** of new users (`/auth/register`) with automatic login right after
- 👑 Role-based permissions: ADMIN sees everything, USER sees only their own
- ✏️ Create / edit / delete recipes (owner or ADMIN only)
- 🖼️ **Recipe images** (by URL) with preview and a fallback if the image breaks
- ❤️ **Favorites** — mark favorite recipes + a "favorites only" filter
- ⭐ **Star ratings** — each user rates 1–5, showing the average + rating count (upsert, no duplicates)
- 🌙 **Dark mode** — toggles and persists in localStorage
- 📊 **Stats** in the header (total recipes / mine / favorites) + a "mine only" filter
- 👤 **User profile** with an avatar (initials + deterministic color) — stats and a list of my recipes
- 📄 **Pagination** — 9 recipes per page
- 🖨️ **Print / export to PDF** — every recipe is printable in a clean view (Save as PDF from the browser)
- 🔍 Free-text search + category filter
- 🏷️ Colorful categories, prep time, toast notifications, loading states
- 🌐 **Multi-language UI** (English / Hebrew / Spanish) with RTL support
- 🔄 Automatic logout when the token expires

## Authentication flow (how it works behind the scenes)

1. The user logs in on the frontend → `POST /auth/login`.
2. `security-service` calls `jpa-service` internally: `GET /internal/users/{username}` and receives the hash.
3. The `AuthenticationManager` compares the password against the hash (BCrypt). On success → issues a **JWT**.
4. Every `/api/recipes` request arrives with `Authorization: Bearer <token>`.
5. The gateway validates the token and forwards to `jpa-service` with `X-User-Name` and `X-User-Role`.
6. `jpa-service` trusts those headers (it's only reachable internally) and applies the ownership rules.

## Quality & tests

- ✅ **24 automated tests** (JUnit 5 + Mockito): jpa-service (19) — RecipeService, RatingService, FavoriteService, InternalUserService + context load (H2); security-service (5) — JwtUtil + context.
- ✅ **Input validation** (Jakarta Validation) — an empty title / a rating outside 1–5 return **400** with a clear message.
- ✅ **Actuator** — `GET http://localhost:8081/actuator/health` (returns `UP`).
- ✅ **CI** on GitHub Actions (`.github/workflows/ci.yml`) — builds and tests both services + the frontend on every push/PR.

Running the tests locally:
```bash
cd jpa-service && ./mvnw clean test
cd security-service && ./mvnw clean test
```

## Local development (without Docker)

Requires JDK 17. In three terminals:

```bash
# 1) Postgres (or run jpa with the local profile using H2)
cd jpa-service && ./mvnw spring-boot:run -Dspring-boot.run.profiles=local   # H2, port 8082

# 2) security-service
cd security-service && ./mvnw spring-boot:run                               # port 8081

# 3) frontend
cd frontend && npm install && npm run dev                                   # http://localhost:5173
```

(Vite has a proxy that forwards `/api` and `/auth` to 8081, so no CORS setup is needed.)

## 👩‍💻 Author

Rivky Peretz
[GitHub](https://github.com/rivky9523)
[Email](mailto:r0548551732@gmail.com)
