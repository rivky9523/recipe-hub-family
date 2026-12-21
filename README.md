# 🍳 Recipe Hub — Microservices + React

A family recipe site for collecting, sharing and printing recipes, built as microservices with a React frontend. Available in Hebrew and English.

**🌐 Live site: https://recipehub-60f04b.onrender.com**

> The site runs on a free hosting plan, so the servers go to sleep after about 15 minutes without visitors. The first visit after that can take a minute or two; after that it is fast.

```
                    ┌──────────────────┐
  Browser  ───────► │     frontend     │  React (Vite)            :3000
                    └────────┬─────────┘
                             │  /api , /auth
                    ┌────────▼─────────┐
                    │ security-service │  JWT + gateway           :8081
                    └────────┬─────────┘
                             │  X-User-Name / X-User-Role / X-Internal-Key
                    ┌────────▼─────────┐
                    │   jpa-service    │  Users, recipes, images  :8082
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │    PostgreSQL    │  Docker locally, Neon in the cloud
                    └──────────────────┘
```

## Screenshots

| Home / login | Recipe list |
|:---:|:---:|
| ![Login screen](docs/screenshots/login.jpg) | ![Recipe list](docs/screenshots/recipes-light.jpg) |
| **Recipe view** | **Browsing a category** |
| ![Recipe detail](docs/screenshots/recipe-detail.jpg) | ![Stews category](docs/screenshots/stews-category.jpg) |
| **Comments feed** | **Dark mode** |
| ![Comments feed](docs/screenshots/comments.jpg) | ![Dark mode](docs/screenshots/recipes-dark.jpg) |
| **Managing users (admin)** | **Recipe booklet** |
| ![Managing users](docs/screenshots/users.jpg) | ![Recipe booklet: cover and contents](docs/screenshots/booklet.jpg) |

The category screen is from the live site; the other screens use sample data. [Photo credits](docs/screenshots/CREDITS.md)

## Features

**Adding recipes**
- ✏️ Create, edit and delete recipes (owner or admin only)
- 📄 **Import from Word (.docx)** — detects the title, ingredients, instructions, prep time, category and source, and saves automatically. One file can hold [several recipes](#importing-from-word)
- 📷 **Photo upload** from a computer or phone (shrunk in the browser before upload), or an image link. An admin can add matching stock photos (linked from Wikimedia Commons) to recipes that have none, from the user menu
- 👵 **"Whose recipe is it?"** — every recipe can credit its source, such as "Grandma Rachel", separately from the user who uploaded it
- 🏷️ Categories: breads, cakes, cookies, desserts, chocolates, salads, stews — plus your own custom categories

**Finding recipes**
- 🧺 **"What's in my kitchen?"** — type the ingredients you have and get matching recipes
- 🔍 Free-text search, and filters by category and by source
- ❤️ Favorites and ⭐ 1–5 star ratings
- 💬 **Comments** on every recipe, plus a feed of the latest comments across the site

**Printing**
- 📚 **Recipe booklet** — export the recipes on screen as a booklet with a cover, a table of contents and a page per recipe
- 🖨️ Print a single recipe, or save it as PDF from the browser

**Users and moderation**
- 🔐 Registration and login with JWT (passwords hashed with BCrypt)
- ✅ **Admin approval** — recipes from regular users are published only after an admin approves them, and so are their comments
- 👥 **Managing users** — the admin sees everyone who registered, with their number of recipes and comments, and can block or delete an account

**Interface**
- 🌐 Hebrew (right-to-left) and English
- 🌙 Dark mode, and a layout that adapts to phones

## Who can do what

| | Regular user | Admin |
|---|:---:|:---:|
| See published recipes, rate and favorite them | ✅ | ✅ |
| Add recipes | ✅ waits for approval | ✅ published immediately |
| Edit / delete | own recipes only; an edit needs approval again | all recipes |
| Comment on recipes | ✅ waits for approval | ✅ published immediately |
| Delete comments | own comments only | all comments |
| See recipes awaiting approval | own recipes only | all, in the "For approval" tab |
| Approve / reject | ❌ | ✅ |
| See registered users, block / delete them | ❌ | ✅ |

New registrations always create a regular user. These rules are enforced on the server, not only in the interface.

## Importing from Word

The importer looks for headings such as `Ingredients:` / `מצרכים:` and `Instructions:` / `אופן הכנה:`. Lines such as `Recipe by:` / `המתכון של:` and `Category:` / `קטגוריה:` are recognized too.

One file can hold many recipes, even without any headings. The importer looks at each line (amount, ingredient, action or dish name) to find where a recipe starts, separates ingredients from instructions, and picks a category. This runs entirely in the browser.

When a file holds several recipes, a review screen opens before anything is saved. There you can fix names and categories, join recipes, or split one at any line. The site also points out recipes you saved earlier that look like several joined together, and opens the same screen to split them.

The detection is most reliable when recipe titles are in bold, or when there is an empty line, a page break or a `---` line between recipes.

## Running locally

Make sure **Docker Desktop** is running, then:

```bash
docker compose up --build
```

Open **http://localhost:3000**. These demo users are created automatically, **for local use only**:

| username | password | role |
|---|---|---|
| admin | admin123 | ADMIN |
| user  | user123  | USER |

## Services

| Service | Port | Role |
|---|---|---|
| **frontend** | 3000 | React 18 + Vite. Locally, nginx serves the build and proxies to the gateway. |
| **security-service** | 8081 | Spring Boot 4.1. The entry point: login, registration, JWT validation, and forwarding requests with the user's identity. Has no database. |
| **jpa-service** | 8082 | Spring Boot 3.5. All the data and permission rules. Not exposed outside the Docker network locally. |
| **postgres-db** | 5432 | PostgreSQL 15. Not exposed outside the Docker network. |

### How a request is authenticated

1. `POST /auth/login` reaches `security-service`, which fetches the user from `jpa-service` and checks the password against the BCrypt hash.
2. On success it returns a JWT, valid for 7 days. When it expires, the site returns to the login screen with a message.
3. Requests to `/api/recipes` carry `Authorization: Bearer <token>`. Recipe photos are the exception: they are public, because an `<img>` tag cannot send a token.
4. The gateway validates the token and forwards the request with `X-User-Name` and `X-User-Role`.
5. `jpa-service` trusts those headers only from the gateway: locally it is reachable only on the internal network, and in the cloud every request must include the shared secret `X-Internal-Key`.

## Cloud deployment (Render + Neon)

[`render.yaml`](render.yaml) defines the whole setup on free plans: a static site and two Docker services on Render, with a PostgreSQL database on Neon. Every push to `main` deploys automatically.

1. Create a Neon project and copy its connection string.
2. In Render, choose **New → Blueprint** and select this repository.
3. Fill in `DATABASE_URL` and `ADMIN_PASSWORD`, then deploy.

If Render assigns different addresses, update `JPA_SERVICE_URL`, `ALLOWED_ORIGINS`, `VITE_API_URL` and `VITE_DATA_URL`.

| Variable | Service | Purpose |
|---|---|---|
| `DATABASE_URL` | jpa | Connection string from Neon. Entered in Render, never committed |
| `ADMIN_PASSWORD` | jpa | Password given to the `admin` user when it is first created. Entered in Render, never committed |
| `SEED_DEMO_DATA` | jpa | `false` in the cloud: no demo user or demo recipes |
| `INTERNAL_API_KEY` | jpa + security | Shared secret between the services, generated by Render |
| `JWT_SECRET` | security | Signs the tokens, generated by Render |
| `JPA_SERVICE_URL` | security | Address of `jpa-service` |
| `ALLOWED_ORIGINS` | security | Site address allowed to call the API (CORS) |
| `VITE_API_URL`, `VITE_DATA_URL` | frontend | Service addresses, set at build time |

## Tests

39 automated tests (JUnit 5 + Mockito): 34 in `jpa-service` and 5 in `security-service`. They require JDK 17:

```bash
cd jpa-service && ./mvnw clean test
cd security-service && ./mvnw clean test
```

## Local development without Docker

Requires JDK 17 and Node.js. In three terminals, from the project folder:

```bash
# 1) jpa-service with a local H2 database, port 8082
cd jpa-service && ./mvnw spring-boot:run -Dspring-boot.run.profiles=local

# 2) security-service, port 8081
cd security-service && ./mvnw spring-boot:run

# 3) frontend, http://localhost:5173
cd frontend && npm install && npm run dev
```

Vite forwards `/api` and `/auth` to port 8081, so no CORS setup is needed.

## 👩‍💻 Author

Rivka Peretz
[GitHub](https://github.com/rivky9523)
[Email](mailto:r0548551732@gmail.com)
