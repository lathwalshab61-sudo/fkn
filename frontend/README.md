# FKN Frontend Web Application

Web server, backend API proxy, and client-side interactive controllers for the **Forensic Knowledge Network (FKN)** portal.

## Structure

```
frontend/
├── public/
│   ├── css/
│   │   └── fkn-enhancements.css                 # Accessibility, toast, overlay, and modal styles
│   └── js/
│       └── fkn-client.js                        # Unified client controllers & API integration
├── stitch_forensic_knowledge_network_portal/    # 5 core portal views & DESIGN.md
├── tests/
│   └── server.test.js                           # Frontend route & security tests
├── package.json
└── server.js                                    # HTTP server + /api proxy (Port 3030)
```

## Commands

```bash
npm start   # Start frontend on port 3030
npm test    # Run frontend server tests
```
