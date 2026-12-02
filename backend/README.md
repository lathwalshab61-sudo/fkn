# FKN Backend API Service

Node.js REST API powering the **Forensic Knowledge Network (FKN)** portal, backed by **MongoDB Atlas** with automatic collection seeding and local JSON fallback for offline resilience/tests.

## Architecture

```
backend/
├── src/
│   ├── data/seed.js        # Empirical datasets (regions, helplines, advisories, academy)
│   ├── routes/api.js       # Async REST route handlers & file download endpoints
│   ├── utils/
│   │   ├── env.js          # .env configuration loader
│   │   └── http.js         # JSON, download, security headers, and body parser helpers
│   └── db.js               # MongoDB Atlas client, index setup, seeding & JSON fallback
├── tests/
│   └── api.test.js         # Automated integration tests (node:test)
├── package.json
└── server.js               # HTTP server entry point (Port 5055)
```

## Database Setup

1. Copy `.env.example` to `.env` in the project root and set `MONGODB_URI` and `MONGODB_DB_NAME`.
2. Install dependencies:
   ```bash
   npm install --prefix backend
   ```
3. On startup, the backend connects to MongoDB Atlas, creates indexes, and seeds the following collections if empty:
   - `regions`
   - `helplines`
   - `advisories`
   - `academy_disciplines` & `academy_quiz`
   - `reports`, `tips`, `subscriptions`, `meta`

## Commands

```bash
npm start   # Start backend on port 5055
npm test    # Run backend API test suite
```
