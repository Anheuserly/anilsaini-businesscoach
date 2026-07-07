# AMC MEP 24x7

AMC MEP 24x7 is a Next.js 16 App Router application for a search-first business, marketplace, and internet ecosystem. The current build starts with a search MVP, Appwrite-backed data access, Domain Connect planning, and a service console surface for the broader platform.

## Stack

- Next.js, React, TypeScript, Tailwind CSS
- Appwrite for database, auth, storage, and future functions
- Server route at `/api/search` for query execution and logging

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Appwrite

Create an Appwrite project, add the values from `.env.example`, and create the database/collections in [docs/appwrite-schema.md](docs/appwrite-schema.md).

The app runs without Appwrite credentials by returning fallback search results. Once credentials and collections are configured, search reads from `search_documents`, administrator business listings, provider/partner records attached to those businesses, and writes query analytics into `search_queries`.

## Useful Commands

```bash
npm run lint
npm run build
```
