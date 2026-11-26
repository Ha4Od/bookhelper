# bookhelper

A REST API for writing books. You create a book, split it into chapters and keep notes on its characters.
The API counts the words in every chapter and in the whole book.

Built with NestJS and MongoDB. A Next.js frontend is planned on top of it: the screens are designed
(see [Wireframes](#wireframes)), the implementation has not started yet.

## What it does

- Register, log in, log out. The JWT is stored in an httpOnly cookie.
- Books, chapters and characters. Every user sees only their own.
- Chapters have a position inside a book. Two chapters of one book can't have the same position.
- The word count of a chapter is calculated when it is saved. The book's total word count and number of chapters
  are recalculated whenever a chapter is added, changed or deleted.
- Deleting a book also deletes its chapters and characters.

## Stack

**API:** NestJS, TypeScript, MongoDB 8, Mongoose, JWT, Argon2, class-validator, `@nestjs/event-emitter`  
**Frontend:** Next.js, React, Tailwind CSS  
**Tooling:** pnpm workspaces, oxlint, Prettier

## How it works

- **Routes are protected by default.** `AuthGuard` is registered globally. The public routes (register, login, logout)
  are marked with a custom `@Public()` decorator. Controllers get the logged-in user through `@CurrentUser()`.
- **The token is in an httpOnly, `SameSite=Lax` cookie**, so JavaScript on the page can't read it.
- **Login doesn't reveal which e-mails are registered.** Passwords are hashed with Argon2id. If the e-mail doesn't
  exist, the password is still checked against a dummy hash, so the response and its timing are the same as for
  a wrong password.
- **Ownership is checked in the database query** (`{ _id, userId }`). Someone else's book returns `404`,
  the same as a book that doesn't exist.
- **Cascade delete through events.** `BookService` emits `book.deleted`, and the chapter and character services
  delete their documents when they receive it. The book module doesn't import the other two.
- **Counters are stored on the book.** `wordCount` and `chapterCount` are recalculated with an aggregation after
  every chapter change, so listing books doesn't count anything.
- **Validation and errors.** A global `ValidationPipe` with `whitelist: true` drops unknown fields.
  A custom exception filter turns MongoDB duplicate-key errors into `409 Conflict`.
- **Shared types.** Response DTOs live in `packages/shared` and are used by both the API and the frontend.

## API

Everything except `/auth/*` needs the `access-token` cookie that `POST /auth/login` sets.

| Method | Route | |
| --- | --- | --- |
| `POST` | `/auth/register` | Create an account: `name`, `email`, `password`, `nickname` |
| `POST` | `/auth/login` | Log in, sets the cookie |
| `POST` | `/auth/logout` | Remove the cookie |
| `GET` | `/user/me` | Current user |
| `PATCH` | `/user/me` | Change `name` or `nickname` |
| `POST` | `/book` | Create a book |
| `GET` | `/book` | My books |
| `GET` | `/book/:id` | One book with `wordCount` and `chapterCount` |
| `PATCH` | `/book/:id` | Rename a book |
| `DELETE` | `/book/:id` | Delete a book with its chapters and characters |
| `POST` | `/chapter` | Create a chapter: `bookId`, `title`, `order`, `text` |
| `GET` | `/chapter?bookId=` | Chapters of a book, without their text |
| `GET` | `/chapter/:id` | One chapter with its text |
| `PATCH` | `/chapter/:id` | Change title, position or text |
| `DELETE` | `/chapter/:id` | Delete a chapter |
| `POST` | `/character` | Create a character: `bookId`, `name`, `role`, `description` |
| `GET` | `/character?bookId=` | Characters of a book |
| `GET` | `/character/:id` | One character |
| `PATCH` | `/character/:id` | Change a character |
| `DELETE` | `/character/:id` | Delete a character |

<details>
<summary>Example with curl</summary>

```bash
curl -X POST localhost:3000/auth/register -H 'Content-Type: application/json' \
  -d '{"name":"Ada","email":"ada@example.com","password":"correct-horse-battery","nickname":"ada"}'

# the cookie is saved to cookies.txt
curl -X POST localhost:3000/auth/login -c cookies.txt -H 'Content-Type: application/json' \
  -d '{"email":"ada@example.com","password":"correct-horse-battery"}'

curl -X POST localhost:3000/book -b cookies.txt -H 'Content-Type: application/json' \
  -d '{"title":"My novel"}'

curl -X POST localhost:3000/chapter -b cookies.txt -H 'Content-Type: application/json' \
  -d '{"bookId":"<book id>","title":"Chapter one","order":1,"text":"It was a dark and stormy night"}'

# wordCount: 7, chapterCount: 1
curl localhost:3000/book/<book id> -b cookies.txt
```

</details>

## Running it locally

You need Node.js 24 (see `.nvmrc`), pnpm and a running MongoDB (a local installation or a free
MongoDB Atlas cluster).

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
```

Fill in `apps/api/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/bookhelper   # or your Atlas connection string
PORT=3000
JWT_SECRET=<any long random string>
NODE_ENV=development
```

```bash
pnpm --filter @bookhelper/api start:dev     # API on http://localhost:3000
pnpm --filter @bookhelper/web dev           # frontend on http://localhost:3001
```

Lint and format: `pnpm --filter @bookhelper/api lint`, `pnpm --filter @bookhelper/api format`.

## Project structure

```text
apps/
  api/                  NestJS API
    src/
      auth/             login, register, AuthGuard, @Public, @CurrentUser
      user/
      book/
      chapter/
      character/
      common/           word counter, shared types
      config/           MongoDB and JWT config
      exception-filters/
  web/                  Next.js frontend
packages/
  shared/               DTO types used by api and web
docs/                   wireframes
```

## Wireframes

| Login | Register | My books |
| --- | --- | --- |
| ![Login](docs/img.png) | ![Register](docs/img_1.png) | ![My books](docs/img_2.png) |

| Profile | Book editor | Character |
| --- | --- | --- |
| ![Profile](docs/img_3.png) | ![Book editor](docs/img_4.png) | ![Character](docs/img_5.png) |

## Roadmap

- [ ] Frontend based on the wireframes
- [ ] Unit and e2e tests
- [ ] CI with GitHub Actions
- [ ] Swagger / OpenAPI docs
- [ ] Docker: Dockerfile for the API, Docker Compose with MongoDB for local development
- [ ] Deployment
