_This project has been created as part of the 42 curriculum by moel-oua, ctoujana, tbenzaid, yabounna, zguellou._

# Kharita

> **About this repository**
>
> - Live website: **[kharita.ma](https://kharita.ma)**. The live site has since been rebuilt in SvelteKit. This is the original version, built by the whole team with Next.js and microservices.
> - The path-finding algorithm is private. In this public version `find_paths` returns `[]`, so the path page shows no results.
> - The database comes with a small sample of schools and no user accounts.

## Description

**Kharita** ("map") is a web platform that helps students in Morocco plan their studies and careers. A student enters their diploma and the field they want to work in, and Kharita shows every path that gets them there, with eligibility checks at each step. It also shows universities and has an AI assistant for orientation questions.

**Key features**

- **Path finder:** every study path from your current diploma to a target field, checked against your grade, age and graduation year.
- **Universities:** approved universities and campuses, each with its programs.
- **AI chatbot:** answers questions about Moroccan education and careers, using RAG over a career-path dataset.
- **Accounts:** registration, login, Google OAuth, 2FA, password reset.
- **Community contributions:** visitors can propose universities and programs, which an admin reviews.
- **Admin dashboard:** admins approve or reject proposals and manage platform data.
- **Real-time notifications:** admins and users get notifications over WebSockets (Socket.IO).
- **Multilingual:** English, French and Arabic, with an RTL layout for Arabic.
- **Monitoring:** Prometheus and Grafana.

## Instructions

### Prerequisites

- Docker and Docker Compose (v2)
- `make`
- A modern web browser

### Setup

1. Clone the repository.
2. Create the `.env` files. Copy each `.env.example` to `.env` in the same folder and fill in the values:

   | File                          | Used by                                          |
   | ----------------------------- | ------------------------------------------------ |
   | `.env`                        | PostgreSQL, Grafana                              |
   | `zguellou/backend/.env`       | Auth service (JWT secrets, Google OAuth, Resend) |
   | `zguellou/communication/.env` | Notification service                             |
   | `moel-oua/.env`               | Path finder / universities API                   |
   | `tbenzaid/.env`               | Chatbot (LLM API key)                            |
   | `yabounna/.env`               | Contact & proposals API                          |
   | `ctoujana/backend/.env`       | Admin backend                                    |
   | `ctoujana/uploader/.env`      | Image uploader                                   |
   | `frontend/.env`               | Next.js frontend                                 |

3. Build and start everything:

   ```sh
   make build
   ```

4. Open **https://localhost:3000** in your browser. The certificate is self-signed, so you will need to accept the browser warning.

5. To open the admin dashboard, register an account, then run `make psql` and give it the admin role:

   ```sql
   UPDATE users SET role = 'SUPERADMIN' WHERE email = 'you@example.com';
   ```

### Make targets

| Command                 | Action                                             |
| ----------------------- | -------------------------------------------------- |
| `make build`            | Build the images and start all containers          |
| `make up` / `make down` | Start / stop the containers                        |
| `make reset`            | Delete the volumes (database included) and rebuild |
| `make psql`             | Open a `psql` shell on the database                |

### Ports (via Traefik, HTTPS)

| Port | Service                                    |
| ---- | ------------------------------------------ |
| 3000 | Frontend                                   |
| 5000 | Auth backend (zguellou)                    |
| 5001 | Path finder API (moel-oua)                 |
| 5002 | Chatbot (tbenzaid)                         |
| 5003 | Contact & proposals (yabounna)             |
| 3002 | Uploader (ctoujana)                        |
| 3003 | Admin backend (ctoujana)                   |
| 7001 | Notifications, HTTP + WebSocket (zguellou) |
| 3001 | Grafana                                    |
| 8000 | DbGate (database UI)                       |

Each service has its own README with more detail: [moel-oua](moel-oua/README.md), [ctoujana](ctoujana/README.md), [tbenzaid](tbenzaid/README.md), [yabounna](yabounna/README.md), [zguellou/communication](zguellou/communication/README.md), [zguellou/backend](zguellou/backend/README.md).

## Team Information

| Login    | Role(s)                     | Responsibilities                                                                                                                      |
| -------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| [zguellou](https://github.com/itsmeyeshua) | Developer                   | Authentication service (JWT, OAuth, 2FA, sessions) and the real-time notification service                                             |
| [moel-oua](https://github.com/mrmo7ox) | Product Owner , Developer   | Product vision, prioritizes features, and ensures the project meets user needs, Path finder algorithm, universities API, translations |
| [tbenzaid](https://github.com/talhabenzaid) | Developer                   | AI chatbot (RAG + LLM) and its frontend page                                                                                          |
| [yabounna](https://github.com/AbounnasrYoussef) | Project Manager , Developer | Facilitates team coordination and removes obstacles, Contact form and the university/program proposal API                             |
| [ctoujana](https://github.com/Charaf3334) | Technical Lead, Developer   | Oversees technical decisions and architecture, Admin dashboard backend and image uploader service                                     |

## Project Management

- **Work split:** each member owns one or two services in their own folder (`<login>/`) and their own route group in the frontend (`frontend/app/(<login>)`).
- **Tools:** Git and GitHub.
- **Communication:** Discord / WhatsApp / meetings at 1337 often.

## Technical Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS, next-intl (i18n), TanStack Query, Socket.IO client.
- **Backend:** microservices.
  - Express (Node.js): auth service and notification service (Socket.IO)
  - Flask + Peewee (Python): path finder
  - FastAPI + SQLAlchemy (Python): contact & proposals
  - FastAPI + ChromaDB + SentenceTransformers (Python): chatbot
  - NestJS + Prisma (TypeScript): admin backend and uploader
- **Database:** PostgreSQL. The data is very relational (diplomas → programs → universities → locations, plus translations), so a relational database with foreign keys and enums was the natural choice. ChromaDB is used only as the vector store for the chatbot.
- **Infrastructure:** Docker Compose, Traefik (reverse proxy + TLS), Prometheus + postgres-exporter + Grafana (monitoring), DbGate.
- **Why:** splitting into services let each member work alone in the language they knew best. Every service shares one PostgreSQL schema, and the schema is versioned as SQL migrations in `database/migrations`.

## Database Schema

The schema lives in [database/migrations](database/migrations) (plain SQL, applied in order), and seed data is in [database/seeds](database/seeds).

| Table                                                                           | Purpose / key fields                                                                                | Relations                                                                                                            |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `users`                                                                         | id, email, password hash, role (`USER` / `ADMIN` / `SUPERADMIN`), 2FA data                          | —                                                                                                                    |
| `refresh_tokens`, `blacklisted_tokens`, `password_reset_tokens`, `user_devices` | auth sessions and security                                                                          | → `users`                                                                                                            |
| `categories`, `fields`, `cities`, `job_titles`, `diplomas`                      | reference data                                                                                      | each has a `*_translations` table (en/fr/ar)                                                                         |
| `universities`                                                                  | name, type, abbreviation, `is_approved`, `submitted_by`                                             | → `users`; has `university_locations` (city, lat/lng) and `university_translations`                                  |
| `programs`                                                                      | category, required diploma, output diploma, duration, fees, age limit, entrance exam, `is_approved` | → `universities`, `categories`, `diplomas`; has `program_requirements`, `program_job_titles`, `program_translations` |
| `user_diplomas`, `user_diploma_fields`, `user_interested_categories`            | user profile                                                                                        | → `users`, `diplomas`, `fields`, `categories`, `programs`                                                            |
| `contact_messages`                                                              | name, email, message, created_at                                                                    | —                                                                                                                    |
| `notifications`, `reports`                                                      | admin notifications and user reports                                                                | → `users`                                                                                                            |

## Features List

| Feature                                                                  | Member(s) | Description                                                                     |
| ------------------------------------------------------------------------ | --------- | ------------------------------------------------------------------------------- |
| Authentication (email, Google OAuth, 2FA, password reset, device alerts) | zguellou  | Secure login with JWT access/refresh tokens and rate limiting                   |
| Real-time notifications & reports                                        | zguellou  | Socket.IO events sent to admins (new university, new report, ...)               |
| Path finder                                                              | moel-oua  | Finds study paths to a target category (algorithm not included in this version)  |
| University details                                                       | moel-oua  | Approved universities, with their programs                                      |
| AI chatbot                                                               | tbenzaid  | RAG-based assistant that streams its answers, in 3 languages                    |
| Contact form & proposals                                                 | yabounna  | Visitors send messages and propose universities and programs, saved as pending  |
| Admin dashboard                                                          | ctoujana  | Approve/reject proposals and manage platform data                               |
| Image upload                                                             | ctoujana  | Validated image upload and deletion for all services                            |
| i18n (EN/FR/AR + RTL)                                                    | All       | Every frontend page is translated                                       |

## Modules

| Module                                          | Type  | Points | Member(s)                    | How it is implemented                                                                                                                                                                                                                                                                    |
| ----------------------------------------------- | ----- | ------ | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Use a framework for frontend and backend        | Major | 2      | All                          | Next.js (App Router) for the frontend; Express, Flask, FastAPI and NestJS for the backend services                                                                                                                                                                                       |
| Real-time features (WebSockets)                 | Major | 2      | zguellou                     | Socket.IO server in `zguellou/communication`, sharing one port with the HTTP API. Sockets are authenticated with the JWT and joined to `user:<id>`, `users` or `admins` rooms; the frontend listens with `socket.io-client`                                                              |
| Use an ORM for the database                     | Minor | 1      | yabounna, moel-oua, ctoujana | Peewee models in `moel-oua/backend/models.py`, SQLAlchemy in `yabounna/backend/database.py`, Prisma (`ctoujana/backend/prisma/schema.prisma`) in the admin backend                                                                                                                       |
| A complete notification system for all creation | Minor | 1      | zguellou                     | Every creation or review (university, program, report) calls the notification service's internal `/internal/broadcast` and `/internal/notify` routes, protected by a shared secret. Notifications are saved in the `notifications` table, pushed live, and can be marked read / all read |
| Server-Side Rendering (SSR)                     | Minor | 1      | All                          | Next.js Server Components: pages and the root layout render on the server, with translations loaded server-side via `getTranslations` (next-intl). Only interactive parts are `"use client"` components                                                                                  |
| reusable components                             | Minor | 1      | All                          | Shared UI in `frontend/components` (navbar, footer, inputs, buttons, dropdown, toggle switch, cards, notifications dropdown), used across every member's pages                                                                                                                           |
| Multiple languages                              | Minor | 1      | All                          | next-intl with `messages/en.json`, `fr.json`, `ar.json` for the UI; `*_translations` tables in the database and a `lang`/`locale` parameter on every API for translated data and error messages                                                                                          |
| RTL language support                            | Minor | 1      | All                          | The root layout sets `dir="rtl"` on `<html>` for Arabic and switches to the Cairo font; layouts use Tailwind logical properties so they mirror correctly                                                                                                                                 |
| Support for additional browsers                 | Minor | 1      | All                          | Tested in Brave and Google Chrome                                                                                                                                                                                                 |
| Remote authentication (OAuth)                   | Minor | 1      | zguellou                     | Google OAuth 2.0 in the auth service: the callback creates or links the user and issues the same JWT access/refresh tokens as a normal login                                                                                                                                             |
| Advanced permissions system                     | Major | 2      | ctoujana                     | Three roles (`USER`, `ADMIN`, `SUPERADMIN`). A NestJS `AuthGuard` validates the token against the auth service, then each service checks the role: admins manage data and users, only the superadmin can create admins or change roles                                                   |
| 2FA                                             | Minor | 1      | zguellou                     | Optional 2FA by email OTP (sent with Resend), verified on `/verify-2fa` before the tokens are issued                                                                                                                                                                                     |
| Complete RAG system                             | Major | 2      | tbenzaid                     | PDF ingestion and chunking, SentenceTransformers embeddings stored in ChromaDB, top-k retrieval and question classification to reject out-of-domain questions                                                                                                                            |
| Complete LLM system interface                   | Major | 2      | tbenzaid                     | FastAPI endpoint that builds a grounded prompt from the retrieved chunks and streams the LLM answer, with per-user sessions, rate limiting and answers in 3 languages                                                                                                                    |
| Backend as microservices                        | Major | 2      | All                          | Each service has its own container and Dockerfile, routed by Traefik with TLS; services talk to each other over the internal Docker network with private URLs and shared secrets                                                                                                         |
| Monitoring (Prometheus + Grafana)               | Major | 2      | moel-oua                     | Prometheus scrapes the services and postgres-exporter; Grafana dashboards are provisioned from `infra/`                                                                                                                                                                                  |
| **Total**                                       |       | **23** |                              |                                                                                                                                                                                                                                                                                          |

## Individual Contributions

- **zguellou:** auth service (`zguellou/backend`): register/login, JWT access and refresh tokens, Google OAuth, 2FA, password reset, token blacklisting, rate limiting. Notification service (`zguellou/communication`): Express + Socket.IO on one port, admin rooms, reports. Frontend auth pages.
- **moel-oua:** path finder service (`moel-oua/backend`). The algorithm itself is private and is not included here. Also the universities API with translation fallback, and the path and university frontend pages.
- **tbenzaid:** chatbot (`tbenzaid/backend`): PDF ingestion, chunking, embeddings, question classification, grounded prompts, per-user sessions, streaming, rate limiting. Chatbot frontend page, plus the privacy and terms pages.
- **yabounna:** contact & proposals service (`yabounna/backend`): validated multilingual forms, saving in one transaction, photo upload with rollback, admin-only message listing. The home page in the frontend.
- **ctoujana:** admin backend (`ctoujana/backend`) with Prisma, the uploader service with MIME/size/magic-byte checks, and the admin dashboard frontend.

**Challenges:**

### moel-oua: the methodology of path finder how to connect and create the base of the algorithm.

### tbenzaid: the problem was in my rag system that i get output of out of domain questions.

### ctoujana + zguellou : we had a problem with uploader service being exposed, we set a private key so only services with that private key can communicate with it.

### yabounna: just users can abuse my contact endpoint to send unlimited data to my server so i added a rate limiter.

## Resources

- [Next.js](https://nextjs.org/docs), [React](https://react.dev), [next-intl](https://next-intl.dev)
- [Express](https://expressjs.com), [Socket.IO](https://socket.io/docs/v4/), [NestJS](https://docs.nestjs.com), [Prisma](https://www.prisma.io/docs)
- [FastAPI](https://fastapi.tiangolo.com), [Flask](https://flask.palletsprojects.com), [Peewee](https://docs.peewee-orm.com), [SQLAlchemy](https://docs.sqlalchemy.org)
- [ChromaDB](https://docs.trychroma.com), [SentenceTransformers](https://www.sbert.net)
- [PostgreSQL](https://www.postgresql.org/docs/), [Docker](https://docs.docker.com), [Traefik](https://doc.traefik.io/traefik/), [Prometheus](https://prometheus.io/docs/), [Grafana](https://grafana.com/docs/)
- Auth RFCs: [RFC 7519 (JWT)](https://www.rfc-editor.org/rfc/rfc7519), [RFC 6749 (OAuth 2.0)](https://www.rfc-editor.org/rfc/rfc6749), [RFC 6455 (WebSocket)](https://www.rfc-editor.org/rfc/rfc6455)

### How AI was used

We used AI tools mainly for **debugging** (understanding errors and finding the cause of bugs) and **optimization** (reviewing slow queries and code we had already written). The architecture, the features and the final code were designed, written and reviewed by the team, and css styling.

## License

All rights reserved. The code is public so it can be read and reviewed. See [LICENSE](LICENSE).
