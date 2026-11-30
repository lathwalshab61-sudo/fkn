# Forensic Knowledge Network (FKN)

A fullstack public safety, forensic telemetry, and crisis prevention portal. The **Forensic Knowledge Network (FKN)** bridges forensic science, crime awareness, and community safety by providing verified local crime statistics, educational forensic modules, emergency assistance directories, and real-time security advisories.

---

## 📁 Repository Structure

```
fn/
├── backend/                               # REST API service & endpoints
│   ├── package.json                       # Backend scripts & config
│   ├── README.md                          # Backend notes
│   └── server.js                          # Node.js API server (Port 5001)
├── frontend/                              # Web application & UI components
│   ├── package.json                       # Frontend scripts & config
│   ├── server.js                          # Web server & backend proxy (Port 3000)
│   └── stitch_forensic_knowledge_network_portal/
│       ├── crime_statistics_area_dashboard_fkn/    # Crime statistics dashboard
│       ├── emergency_helpline_directory_fkn/       # Emergency contacts directory
│       ├── fkn_home_hub_public_safety_portal/      # Main Home Hub portal
│       ├── forensic_knowledge_academy_fkn/         # Forensic academy modules
│       ├── forensic_knowledge_network/             # Design specs & design system
│       └── news_wire_safety_advisories_fkn/        # Real-time advisories & news
├── .gitignore                             # Git ignore rules
├── package.json                           # Root scripts to run services
├── README.md                              # Project documentation
└── start.js                               # Concurrent runner for frontend & backend
```

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- npm (v9+)

### Running Frontend and Backend Together
To launch both services simultaneously:

```bash
npm start
```

- **Frontend Application:** [http://localhost:3000](http://localhost:3000)
- **Backend API Server:** [http://localhost:5001](http://localhost:5001)

### Running Services Independently

You can also run either service separately:

```bash
# Run only the Backend API (Port 5001)
npm run backend

# Run only the Frontend Server (Port 3000)
npm run frontend
```

---

## 🌐 Portal Pages & Routes

The frontend web server handles clean routing and proxies all `/api/*` requests to the backend:

| Page / Feature | URL Route | Description |
| :--- | :--- | :--- |
| **Home Hub** | `/` or `/home` | Central dashboard with telemetry, search, and core feeds |
| **Forensic Academy** | `/forensic-academy` | Interactive modules (Fingerprint Ridge Analysis, Digital Forensics, Chain of Custody) |
| **Crime Statistics** | `/crime-statistics-area-dashboard` | Area-wise incident metrics, crime telemetry, and clearance rates |
| **Emergency Helplines** | `/emergency-helplines` | Verified emergency contact directory (911/112, Cyber Fraud, Crisis lines) |
| **News Wire & Advisories** | `/news-wire-safety-advisories` | Real-time threat advisories, alerts, and law enforcement bulletins |

---

## 📡 Backend API Endpoints

The backend provides RESTful JSON endpoints with built-in CORS support:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Network node telemetry, system health, and timestamp |
| `GET` | `/api/stats` | Regional crime statistics and clearance rate records |
| `GET` | `/api/helplines` | Emergency contacts, hotlines, and crisis support numbers |
| `GET` | `/api/advisories` | Verified public safety advisories and threat bulletins |
| `GET` | `/api/academy` | Educational courses, syllabus, and forensic case studies |
| `GET` | `/api/search?q=<query>` | Search crime statistics and records by region or category |
| `POST` | `/api/subscribe` | Subscribe email to verified advisory alerts |

---

## 🎨 Technology Stack

- **Frontend:** HTML5, Tailwind CSS, Material Symbols, Space Grotesk & Inter typography, responsive web layout.
- **Backend:** Node.js HTTP REST API service with automated CORS handling and zero external dependencies.
- **Orchestration:** Built-in concurrent process runner (`start.js`) for seamless development.

---

## 📄 License

Scientific and Public Safety Educational License.
