# YABOUNNA Contribution to ft_transcendence

This readme file summarizes the backend part of Kharita I worked on: the service behind the contact form and the community proposals of universities and programs. It is built with FastAPI and Python.

## yabounna-backend

The backend service that lets any visitor contribute to Kharita. It receives contact messages and user proposals of new universities and programs, validates them, and stores them in the shared PostgreSQL database as **pending** (`is_approved = false`), so that an administrator can review and approve them from the admin dashboard. It uses SQLAlchemy to connect to the PostgreSQL database.

**Tech stack:** FastAPI, Python 3.12, Uvicorn, Pydantic, SQLAlchemy, psycopg 3, httpx, PostgreSQL

**Authentication:**

- Submitting a contact message or a proposal does **not** require an account.
- If the request carries a valid JWT issued by `zguellou-backend`, the proposal records who submitted it (`submitted_by`); otherwise it is stored anonymously.
- Reading the contact messages (`GET /contact`) is restricted to `ADMIN` and `SUPERADMIN` users: the JWT is verified by `zguellou-backend`, and any other request receives `403`.

**Responsibilities**

- Receiving and validating contact messages (name, email, message).
- Receiving and validating university proposals (name, type, abbreviation, description, campuses with city, coordinates, website and photo).
- Receiving and validating program proposals (category, diploma, university, duration, fees, age limit, diploma recognition, entrance exam, admission requirements).
- Storing each proposal in the user's language only, with `is_approved = false`, in a single database transaction (all or nothing).
- Uploading campus photos to `ctoujana-uploader`, and deleting them if the proposal fails to be saved.
- Providing the lists needed by the proposal forms (approved universities, diplomas).
- Returning clear, translated error messages (en / fr / ar) that point to the invalid field.
- Communication with other Kharita services: `zguellou-backend` (token validation) and `ctoujana-uploader` (image upload and deletion).

**Endpoints**
Method Route Description Access

`GET` `/` Service health check Public
`GET` `/health/db` Database connection check Public
`POST` `/contact` Store a contact message Public
`GET` `/contact` List contact messages, newest first Admins only
`POST` `/universities?lang=` Propose a university (multipart form with images) Public, optional JWT
`GET` `/programs/universities` List approved universities Public
`GET` `/programs/diplomas` List diplomas Public
`POST` `/programs?lang=` Propose a program Public, optional JWT
