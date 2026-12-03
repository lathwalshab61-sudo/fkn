const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const DEFAULT_PORT = process.env.PORT || 3030;
const BACKEND_PORT = process.env.BACKEND_PORT || 5055;
const BASE_DIR = path.join(__dirname, 'stitch_forensic_knowledge_network_portal');
const PUBLIC_DIR = path.join(__dirname, 'public');

const PAGE_ROUTES = {
  '/': {
    file: path.join(BASE_DIR, 'fkn_home_hub_public_safety_portal', 'code.html'),
    title: 'FKN — Home Hub & Public Safety Portal'
  },
  '/home': {
    file: path.join(BASE_DIR, 'fkn_home_hub_public_safety_portal', 'code.html'),
    title: 'FKN — Home Hub & Public Safety Portal'
  },
  '/home-hub': {
    file: path.join(BASE_DIR, 'fkn_home_hub_public_safety_portal', 'code.html'),
    title: 'FKN — Home Hub & Public Safety Portal'
  },
  '/forensic-academy': {
    file: path.join(BASE_DIR, 'forensic_knowledge_academy_fkn', 'code.html'),
    title: 'FKN — Forensic Knowledge Academy'
  },
  '/crime-statistics-area-dashboard': {
    file: path.join(BASE_DIR, 'crime_statistics_area_dashboard_fkn', 'code.html'),
    title: 'FKN — Crime Statistics & Area Dashboard'
  },
  '/emergency-helplines': {
    file: path.join(BASE_DIR, 'emergency_helpline_directory_fkn', 'code.html'),
    title: 'FKN — Emergency Helpline Directory'
  },
  '/news-wire-safety-advisories': {
    file: path.join(BASE_DIR, 'news_wire_safety_advisories_fkn', 'code.html'),
    title: 'FKN — Verified News Wire & Safety Advisories'
  }
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

function enhanceHtml(html, title) {
  let out = html;
  const headAssets = `<title>${title}</title><link rel="stylesheet" href="/public/css/fkn-enhancements.css" />`;
  if (out.includes('</head>')) {
    out = out.replace('</head>', `${headAssets}</head>`);
  }
  const clientScript = `<script src="/public/js/fkn-client.js" defer></script>`;
  if (out.includes('</body>')) {
    out = out.replace('</body>', `${clientScript}</body>`);
  }
  return out;
}

function normalizeRequestUrl(req) {
  const rawUrl = req.url || '/';
  const parsed = new URL(rawUrl, `http://${req.headers?.host || 'localhost'}`);
  const forwardedPath = parsed.searchParams.get('__fkn_path');

  if (forwardedPath !== null) {
    parsed.searchParams.delete('__fkn_path');
    const qs = parsed.searchParams.toString();
    const cleanPath = forwardedPath.replace(/^\/+/, '');
    req.url = '/' + cleanPath + (qs ? `?${qs}` : '');
    return new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
  }

  if (parsed.pathname === '/api/app.js' || parsed.pathname === '/api/app' || parsed.pathname.startsWith('/api/app/')) {
    const stripped = parsed.pathname.replace(/^\/api\/app(\.js)?/, '') || '/';
    const qs = parsed.searchParams.toString();
    req.url = (stripped.startsWith('/') ? stripped : '/' + stripped) + (qs ? `?${qs}` : '');
    return new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
  }

  return parsed;
}

function getBackendTarget() {
  const configured = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || '').trim();
  if (configured) {
    const parsed = new URL(configured);
    return {
      protocol: parsed.protocol,
      hostname: parsed.hostname,
      port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
      basePath: parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, ''),
      isRemote: true
    };
  }
  return {
    protocol: 'http:',
    hostname: '127.0.0.1',
    port: BACKEND_PORT,
    basePath: '',
    isRemote: false
  };
}

function proxyToBackend(req, res) {
  const target = getBackendTarget();

  if (process.env.VERCEL && !target.isRemote) {
    res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(
      JSON.stringify({
        success: false,
        error: 'BACKEND_URL environment variable is not configured on Vercel.',
        hint: 'Add BACKEND_URL (your Render backend URL) in Vercel Project Settings -> Environment Variables.'
      })
    );
    return;
  }

  const transport = target.protocol === 'https:' ? https : http;
  const hostHeader = target.port === 443 || target.port === 80 ? target.hostname : `${target.hostname}:${target.port}`;
  const headers = { ...req.headers, host: hostHeader };
  delete headers['content-length'];

  const options = {
    protocol: target.protocol,
    hostname: target.hostname,
    port: target.port,
    path: `${target.basePath}${req.url}`,
    method: req.method,
    headers,
    timeout: 12000
  };

  const proxyReq = transport.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on('timeout', () => {
    proxyReq.destroy();
    if (!res.headersSent) {
      res.writeHead(504, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Backend request timed out' }));
    }
  });

  proxyReq.on('error', (err) => {
    console.error(`[FRONTEND] Proxy error to backend: ${err.message}`);
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Backend service unavailable', details: err.message }));
    }
  });

  if (req.readableEnded) {
    if (req.body !== undefined && req.body !== null) {
      const payload = typeof req.body === 'string' || Buffer.isBuffer(req.body) ? req.body : JSON.stringify(req.body);
      proxyReq.write(payload);
    }
    proxyReq.end();
  } else {
    req.pipe(proxyReq);
  }
}

function serveSafeStatic(res, rootDir, relPath) {
  const safeRoot = path.resolve(rootDir);
  const resolved = path.resolve(safeRoot, `.${path.sep}${relPath}`);
  if (!resolved.startsWith(safeRoot) || !fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    return false;
  }

  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  if (ext === '.html') {
    fs.readFile(resolved, 'utf8', (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Server Error');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(enhanceHtml(content, 'Forensic Knowledge Network (FKN)'));
    });
  } else {
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(resolved).pipe(res);
  }
  return true;
}

function handleRequest(req, res) {
  const parsedUrl = normalizeRequestUrl(req);
  const pathname = parsedUrl.pathname;

  if (process.env.NODE_ENV !== 'test') {
    console.log(`[FRONTEND] ${req.method} ${pathname}${parsedUrl.search}`);
  }

  if (pathname.startsWith('/api/') || pathname === '/api') {
    proxyToBackend(req, res);
    return;
  }

  if (pathname.startsWith('/public/')) {
    const rel = pathname.slice('/public/'.length);
    if (serveSafeStatic(res, PUBLIC_DIR, rel)) {
      return;
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Asset not found');
    return;
  }

  const routeConfig = PAGE_ROUTES[pathname];
  if (routeConfig) {
    fs.readFile(routeConfig.file, 'utf8', (err, content) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading page: ' + err.message);
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(enhanceHtml(content, routeConfig.title));
    });
    return;
  }

  const trimmedPath = pathname.replace(/^\/+/, '');
  if (trimmedPath && serveSafeStatic(res, BASE_DIR, trimmedPath)) {
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`
    <!DOCTYPE html>
    <html lang="en" class="dark">
    <head><meta charset="utf-8"/><title>404 — FKN Route Not Found</title></head>
    <body style="background:#0e141c;color:#dde3ee;font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;">
      <div style="text-align:center;max-width:480px;padding:2rem;background:#161c24;border-radius:12px;">
        <p style="color:#00e5ff;font-family:monospace;font-size:12px;letter-spacing:2px;">SYS.NODE // 404 NOT FOUND</p>
        <h1 style="margin:0.5rem 0;">Route Not Found</h1>
        <p style="color:#bac9cc;font-size:14px;">The requested portal endpoint (${pathname}) does not exist.</p>
        <a href="/home" style="display:inline-block;margin-top:1rem;padding:0.6rem 1.2rem;background:#00e5ff;color:#00363d;text-decoration:none;font-weight:700;border-radius:6px;">Return to Home Hub</a>
      </div>
    </body>
    </html>
  `);
}

function createServer() {
  return http.createServer(handleRequest);
}

if (require.main === module) {
  const server = createServer();
  server.listen(DEFAULT_PORT, '0.0.0.0', () => {
    console.log(`[FRONTEND] Server running on http://localhost:${DEFAULT_PORT}`);
    const target = getBackendTarget();
    console.log(`[FRONTEND] Proxying /api/* requests to ${target.protocol}//${target.hostname}:${target.port}`);
  });
}

handleRequest.createServer = createServer;
handleRequest.handleRequest = handleRequest;
handleRequest.PAGE_ROUTES = PAGE_ROUTES;
module.exports = handleRequest;
