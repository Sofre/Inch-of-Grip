# Inch of Grip

An independent motorsport journal focused on opinion, evidence, and the details behind performance.

## Backend API

The modular NestJS API lives in [`backend/`](./backend) and uses MongoDB through Mongoose. It has an `articles` module for article creation, editing, listing, lookup, and deletion. Article `content` is stored as structured JSON blocks, while `createdAt` and `publishedAt` are MongoDB dates.

### Run locally

1. Install the API dependencies: `cd backend` then `npm install`.
2. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string.
3. Start the API with `npm run start:dev`.

The API listens on port `3000` by default, serves routes under `/api`, and allows the Vite app at `http://localhost:5173` by default. Configure `PORT` and `CORS_ORIGIN` as needed.

### Article endpoints

- `POST /api/articles` — create an article
- `GET /api/articles` — list articles
- `GET /api/articles?status=published` — list published articles for the public website
- `GET /api/articles?status=published&type=f1` (or `type=motogp`) — list published stories for one championship
- `GET /api/articles/:slug` — fetch an article by slug
- `PATCH /api/articles/:slug` — update an article
- `DELETE /api/articles/:slug` — delete an article

Send the article fields shown below; `createdAt` and `publishedAt` accept ISO date strings (or `publishedAt: null`). `content` is an array of structured JSON objects.

```json
{
  "title": "Understanding Aerodynamics",
  "slug": "understanding-aerodynamics",
  "content": [],
  "coverImage": "https://images.unsplash.com/photo-...",
  "category": "Engineering",
  "type": "f1",
  "tags": ["aerodynamics", "motorsport"],
  "status": "draft",
  "author": "admin",
  "createdAt": "2026-12-07",
  "publishedAt": null
}
```

Use `/admin` for the editorial dashboard, `/admin/articles/new` to create stories, and edit or delete articles from the dashboard. The editor supports draft and publish actions, Formula 1 or MotoGP classification, reorderable content blocks, a live responsive preview, and four reusable layouts. Each article stores its presentation settings independently from its content. Public stories are available at `/articles`; championship filters and the homepage's recent three-story section use the article type.

The API is a development foundation: endpoints are not authenticated yet. Add admin authentication and authorization before exposing it publicly, especially because list and write routes include drafts.

