# Forensic Knowledge Network (FKN)

A fullstack public safety, forensic telemetry, and crisis prevention portal. The **Forensic Knowledge Network (FKN)** bridges forensic science, crime awareness, and community safety by providing verified local crime statistics, educational forensic modules, emergency assistance directories, and real-time security advisories.

---

## 📁 Repository Structure

```
fn/
├── backend/                               # REST API service & persistent ledger
│   ├── src/
│   │   ├── data/seed.js                   # Empirical regions, helplines, advisories, academy quiz
│   │   ├── routes/api.js                  # REST endpoints, exports & downloads
│   │   ├── utils/http.js                  # HTTP JSON, download & security helpers
│   │   └── db.js                          # Persistent JSON store manager
│   ├── tests/api.test.js                  # Backend integration tests
│   ├── package.json
│   ├── README.md
│   └── server.js                          # Node.js API server (Port 5055)
├── frontend/                              # Web server, proxy & interactive client
│   ├── public/
│   │   ├── css/fkn-enhancements.css       # Accessibility, toast, modal & overlay styles
│   │   └── js/fkn-client.js               # Unified controllers for all 5 portal pages
│   ├── stitch_forensic_knowledge_network_portal/
│   │   ├── crime_statistics_area_dashboard_fkn/
│   │   ├── emergency_helpline_directory_fkn/
│   │   ├── fkn_home_hub_public_safety_portal/
│   │   ├── forensic_knowledge_academy_fkn/
│   │   ├── forensic_knowledge_network/DESIGN.md
│   │   └── news_wire_safety_advisories_fkn/
│   ├── tests/server.test.js               # Frontend routing & security tests
│   ├── package.json
│   ├── README.md
│   └── server.js                          # Web server & /api proxy (Port 3030)
├── .gitignore
├── package.json                           # Root scripts (start, test, backend, frontend)
├── README.md
└── start.js                               # Concurrent runner for frontend & backend
```

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- MongoDB Atlas URI configured in `.env` (see `.env.example`)

### Setup & Running Together
```bash
# Install backend dependencies (MongoDB driver)
npm install --prefix backend

# Launch both Backend (Atlas-connected) and Frontend together
npm start
```

- **Frontend Application:** [http://localhost:3030](http://localhost:3030)
- **Backend API Server:** [http://localhost:5055](http://localhost:5055)

### Running Tests & Individual Services
```bash
# Run full backend + frontend automated test suite
npm test

# Run only the Backend API (Port 5055)
npm run backend

# Run only the Frontend Server (Port 3030)
npm run frontend
```

---

## 🌐 Portal Pages & Routes

| Page / Feature | URL Route | Key Interactive Capabilities |
| :--- | :--- | :--- |
| **Home Hub** | `/` or `/home` | Live area telemetry lookup, quick search pills, advisory modal, courtroom science spotlights |
| **Forensic Academy** | `/forensic-academy` | 8 interactive lab dossiers, fiber/cell-tower simulation, graded certification quiz |
| **Crime Statistics** | `/crime-statistics-area-dashboard` | 5 metro jurisdictions, 4 temporal scopes, Day/Night heat cluster toggle, Precinct Border overlay, GIS modal, CSV & GeoJSON export |
| **Emergency Helplines** | `/emergency-helplines` | Live category/keyword filter, anonymous tip reporting, SOP Field Kit download, `ESC` x2 Quick Exit |
| **News Wire & Advisories** | `/news-wire-safety-advisories` | Category & jurisdiction filters, pagination, IoC telemetry modals, Incident Report intake, PGP tips, Alert subscription |

---

## 📡 Backend API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Node telemetry, uptime, and ledger counters |
| `GET` | `/api/stats?area=...&scope=...` | Regional crime statistics across 4 temporal scopes |
| `GET` | `/api/export/stats?format=csv\|geojson` | Downloadable CSV or GeoJSON crime telemetry |
| `GET` | `/api/helplines?category=...&q=...` | Filtered emergency helpline directory |
| `GET` | `/api/advisories?category=...&jurisdiction=...&page=1` | Paginated & filtered verified safety advisories |
| `GET` | `/api/academy` | Forensic academy modules & quiz questions |
| `POST` | `/api/academy/quiz` | Grades quiz answers and returns detailed explanations |
| `GET` | `/api/search?q=...` | Cross-portal search across regions, advisories, helplines & academy |
| `GET \| POST` | `/api/reports` | Log & inspect encrypted incident reports |
| `GET \| POST` | `/api/tips` | Submit & track anonymous PGP tips |
| `GET \| POST` | `/api/subscribe` | Subscribe to verified neighborhood safety alerts |
| `GET` | `/api/downloads/sop-kit` | Download Offline Evidence Preservation SOP Field Kit |
| `GET` | `/api/downloads/cpted-checklist` | Download CPTED Community Safety Checklist |

---

## 📄 License

Scientific and Public Safety Educational License.
