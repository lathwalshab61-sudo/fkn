const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3030;
const BACKEND_PORT = process.env.BACKEND_PORT || 5055;
const BASE_DIR = path.join(__dirname, 'stitch_forensic_knowledge_network_portal');

const ROUTES = {
  '/': path.join(BASE_DIR, 'fkn_home_hub_public_safety_portal', 'code.html'),
  '/home': path.join(BASE_DIR, 'fkn_home_hub_public_safety_portal', 'code.html'),
  '/home-hub': path.join(BASE_DIR, 'fkn_home_hub_public_safety_portal', 'code.html'),
  '/forensic-academy': path.join(BASE_DIR, 'forensic_knowledge_academy_fkn', 'code.html'),
  '/crime-statistics-area-dashboard': path.join(BASE_DIR, 'crime_statistics_area_dashboard_fkn', 'code.html'),
  '/emergency-helplines': path.join(BASE_DIR, 'emergency_helpline_directory_fkn', 'code.html'),
  '/news-wire-safety-advisories': path.join(BASE_DIR, 'news_wire_safety_advisories_fkn', 'code.html')
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

// Client script injected into served HTML to enable seamless navigation and backend integration
const INJECTED_SCRIPT = `
<script>
  // Seamless client-side navigation for [data-path] links
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-path]').forEach(el => {
      el.addEventListener('click', (e) => {
        const path = el.getAttribute('data-path');
        if (path) {
          e.preventDefault();
          window.location.href = '/' + path;
        }
      });
    });

    // Check backend telemetry
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        const tsEl = document.getElementById('liveTimestamp');
        if (tsEl && data.timestamp) {
          tsEl.innerText = data.timestamp.replace('T', ' ').substring(0, 19) + ' UTC';
        }
        console.log('[FKN Frontend] Backend connected successfully:', data);
      })
      .catch(err => console.warn('[FKN Frontend] Backend not reachable yet:', err));
  });
</script>
`;

function proxyToBackend(req, res) {
  const options = {
    hostname: '127.0.0.1',
    port: BACKEND_PORT,
    path: req.url,
    method: req.method,
    headers: req.headers
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (err) => {
    console.error(`[FRONTEND] Proxy error to backend: ${err.message}`);
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Backend service unavailable', details: err.message }));
  });

  req.pipe(proxyReq);
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  console.log(`[FRONTEND] ${req.method} ${pathname}`);

  // Proxy /api requests to backend
  if (pathname.startsWith('/api')) {
    proxyToBackend(req, res);
    return;
  }

  // Check known route mappings
  if (ROUTES[pathname]) {
    fs.readFile(ROUTES[pathname], 'utf8', (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading page: ' + err.message);
        return;
      }
      // Inject client navigation & telemetry script before closing body
      const modifiedContent = content.replace('</body>', `${INJECTED_SCRIPT}</body>`);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(modifiedContent);
    });
    return;
  }

  // Attempt static file resolution in BASE_DIR or frontend directory
  let filePath = path.join(BASE_DIR, pathname);
  if (!fs.existsSync(filePath)) {
    filePath = path.join(__dirname, pathname);
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    if (ext === '.html') {
      fs.readFile(filePath, 'utf8', (err, content) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          res.end('Server Error');
          return;
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content.replace('</body>', `${INJECTED_SCRIPT}</body>`));
      });
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      fs.createReadStream(filePath).pipe(res);
    }
  } else {
    // Fallback to Home Hub
    fs.readFile(ROUTES['/'], 'utf8', (err, content) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content.replace('</body>', `${INJECTED_SCRIPT}</body>`));
    });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[FRONTEND] Server running on http://localhost:${PORT}`);
  console.log(`[FRONTEND] Proxying /api/* requests to backend on port ${BACKEND_PORT}`);
});
