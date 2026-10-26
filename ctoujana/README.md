# CTOUJANA Contribution to ft_transcendence

This readme file summarizes the parts of Kharita I worked on: the admin backend and the image upload service. Both services are built with NestJS and TypeScript.

## ctoujana-backend

The main backend service that powers the admin dashboard. It is the entry point for Kharita administrators, handling authentication, authorization, and the management operations exposed to the admin interface. It uses Prisma ORM to connect to the PostgreSQL database.

**Tech stack:** NestJS, TypeScript, Prisma ORM, PostgreSQL

**Authentication:** Only requests carrying a valid JWT issued by `zguellou-backend` are allowed through.

**Responsibilities**

- Admin authentication and access control (JWT validation)
- Accepting or rejecting submitted universities/programs.
- Management of Kharita data (users, universities, programs, jobs, diplomas).
- Communication with other Kharita services: `zguellou-backend` and `zguellou-communication`.

## ctoujana-uploader

The service responsible for handling all image uploads and deletions on Kharita. It receives, validates, and stores images, then makes them available to the other services and the frontend. It also handles removing images when they are no longer needed.

**Tech stack:** NestJS, TypeScript

**Authentication:** Only requests with a valid `x-uploader-key` header are accepted.

**Responsibilities**

- Receiving and validating image uploads (MimeType, size, magic bytes).
- Storing files and returning their access URLs.
- Deleting images on request.
- Serving as the single upload and deletion entry point for Kharita.
