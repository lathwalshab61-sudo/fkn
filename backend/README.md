# FKN Backend API Service

Zero-dependency Node.js REST API powering the **Forensic Knowledge Network (FKN)** portal.

## Architecture

```
backend/
├── data/
│   └── store.json          # Persistent JSON ledger (auto-generated on first run)
├── src/
│   ├── data/
│   │   └── seed.js         # Empirical datasets (regions, helplines, advisories, academy)
│   ├── routes/
│   │   └── api.js          # REST route handlers & file download endpoints
│   ├── utils/
│   │   └── http.js         # JSON, download, security headers, and body parser helpers
│   └── db.js               # Persistent store read/write and query helpers
├── tests/
│   └── api.test.js         # Automated integration tests (node:test)
├── package.json
└── server.js               # HTTP server entry point (Port 5055)
```

## Endpoints

- `GET /api/health` — Live node telemetry, uptime, and ledger metrics
- `GET /api/stats?area=...&scope=...` — Regional crime telemetry and temporal scopes (`Last 30 Days`, `Q3 2024`, `Year-to-Date`, `5-Year Trend`)
- `GET /api/export/stats?format=csv|geojson&area=...&scope=...` — Downloadable CSV or GeoJSON export
- `GET /api/helplines?category=...&q=...` — Filtered emergency helpline directory
- `GET /api/advisories?category=...&jurisdiction=...&q=...&page=1&limit=5` — Paginated, filtered safety advisories
- `GET /api/academy` — Forensic discipline modules & certification quiz questions
- `POST /api/academy/quiz` — Quiz grading endpoint
- `GET /api/search?q=...` — Cross-portal search across jurisdictions, advisories, helplines, and academy modules
- `GET|POST /api/reports` — Incident report intake and listing
- `GET|POST /api/tips` — Anonymous encrypted PGP tip submission
- `GET|POST /api/subscribe` — Neighborhood alert subscription
- `GET /api/downloads/sop-kit` — Download Evidence Preservation SOP Field Kit
- `GET /api/downloads/cpted-checklist` — Download Community CPTED Safety Checklist

## Commands

```bash
npm start   # Start backend on port 5055
npm test    # Run backend API test suite
```
