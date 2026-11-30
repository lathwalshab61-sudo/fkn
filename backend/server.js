const http = require('http');

const PORT = process.env.PORT || 5055;

// Mock database for Forensic Knowledge Network
const db = {
  health: {
    status: 'online',
    node: 'SYS.NODE // ACTIVE FEED 09',
    defcon: 'LEVEL 4 // STABLE',
    telemetry: 'Real-time aggregation active',
    timestamp: new Date().toISOString()
  },
  stats: [
    { id: 1, region: 'Metro North', category: 'Cyber Fraud', cases: 1420, trend: '-4.2%', clearanceRate: '78%' },
    { id: 2, region: 'Metro South', category: 'Property Offenses', cases: 890, trend: '-8.1%', clearanceRate: '85%' },
    { id: 3, region: 'Central District', category: 'Violent Crime', cases: 210, trend: '-12.5%', clearanceRate: '92%' },
    { id: 4, region: 'Eastern Suburbs', category: 'Identity Theft', cases: 640, trend: '+2.0%', clearanceRate: '69%' }
  ],
  helplines: [
    { name: 'Emergency Dispatch (Police / Fire / EMS)', number: '911 / 112', type: 'Primary Emergency', available: '24/7' },
    { name: 'Cyber Crime Reporting Helpline', number: '1930 / 1-877-382-4357', type: 'Cyber Security', available: '24/7' },
    { name: 'National Crisis Text Line', number: 'Text HOME to 741741', type: 'Mental Health & Crisis', available: '24/7' },
    { name: 'Women & Child Safety Helpline', number: '1091 / 1098', type: 'Protection & Safety', available: '24/7' },
    { name: 'National Poison Control Center', number: '1-800-222-1222', type: 'Medical / Toxicology', available: '24/7' }
  ],
  advisories: [
    {
      id: 'ADV-2025-09',
      level: 'CRITICAL',
      title: 'National Cyber Fraud Alert on AI Voice Spoofing',
      date: '2025-05-18',
      summary: 'Scammers utilizing deepfake voice clones of family members requesting urgent wire transfers.',
      verifiedBy: 'National Cyber Investigative Directorate'
    },
    {
      id: 'ADV-2025-08',
      level: 'ELEVATED',
      title: 'Vehicle Identification & VIN Tampering Safeguards',
      date: '2025-05-12',
      summary: 'Guidance on verifying chemical acid restoration marks during secondary automobile purchases.',
      verifiedBy: 'State Forensics Ballistics & Transport Unit'
    },
    {
      id: 'ADV-2025-07',
      level: 'INFORMATIONAL',
      title: 'NIST Standards for Mobile Flash Forensic Extraction',
      date: '2025-05-01',
      summary: 'Updated NIST SP 800-101 guidelines for SQLite WAL journal verification in evidentiary proceedings.',
      verifiedBy: 'Digital Evidence Integrity Lab'
    }
  ],
  academy: [
    {
      id: 'FKN-101',
      title: 'The Fingerprint Loop: ACE-V Ridge Analysis',
      category: 'Physical Evidence',
      duration: '45 mins',
      difficulty: 'Beginner'
    },
    {
      id: 'FKN-201',
      title: 'Digital Footprints: NAND Flash & SQLite WAL Recovery',
      category: 'Digital Forensics',
      duration: '60 mins',
      difficulty: 'Intermediate'
    },
    {
      id: 'FKN-301',
      title: 'Chain of Custody & Cryptographic Hashing (FRE 901)',
      category: 'Legal Procedures',
      duration: '35 mins',
      difficulty: 'Advanced'
    }
  ]
};

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data, null, 2));
}

const server = http.createServer((req, res) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  console.log(`[BACKEND] ${req.method} ${pathname}`);

  if (pathname === '/' || pathname === '/api') {
    sendJSON(res, 200, {
      message: 'Forensic Knowledge Network (FKN) API Server',
      version: '1.0.0',
      endpoints: [
        '/api/health',
        '/api/stats',
        '/api/helplines',
        '/api/advisories',
        '/api/academy',
        '/api/search?q=...'
      ]
    });
  } else if (pathname === '/api/health') {
    sendJSON(res, 200, { ...db.health, timestamp: new Date().toISOString() });
  } else if (pathname === '/api/stats') {
    sendJSON(res, 200, { success: true, count: db.stats.length, data: db.stats });
  } else if (pathname === '/api/helplines') {
    sendJSON(res, 200, { success: true, count: db.helplines.length, data: db.helplines });
  } else if (pathname === '/api/advisories') {
    sendJSON(res, 200, { success: true, count: db.advisories.length, data: db.advisories });
  } else if (pathname === '/api/academy') {
    sendJSON(res, 200, { success: true, count: db.academy.length, data: db.academy });
  } else if (pathname === '/api/search') {
    const query = (parsedUrl.searchParams.get('q') || '').toLowerCase();
    const matches = db.stats.filter(s => 
      s.region.toLowerCase().includes(query) || s.category.toLowerCase().includes(query)
    );
    sendJSON(res, 200, { success: true, query, results: matches });
  } else if (pathname === '/api/subscribe' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = body ? JSON.parse(body) : {};
        sendJSON(res, 201, {
          success: true,
          message: 'Subscribed to verified safety advisories.',
          email: payload.email || 'anonymous'
        });
      } catch (e) {
        sendJSON(res, 400, { success: false, error: 'Invalid JSON payload' });
      }
    });
  } else {
    sendJSON(res, 404, { error: 'Endpoint not found', path: pathname });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[BACKEND] Server running on http://localhost:${PORT}`);
});
