const http = require('http');
const { loadEnv } = require('./src/utils/env');
const { SECURITY_HEADERS, sendJSON } = require('./src/utils/http');
const { routeApiRequest } = require('./src/routes/api');
const { initDatabase, closeDatabase } = require('./src/db');

loadEnv();

const DEFAULT_PORT = process.env.PORT || 5055;
let dbInitPromise = null;

function ensureDbInitialized() {
  if (!dbInitPromise) {
    dbInitPromise = initDatabase();
  }
  return dbInitPromise;
}

function createServer() {
  return http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, SECURITY_HEADERS);
      res.end();
      return;
    }

    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[BACKEND] ${req.method} ${parsedUrl.pathname}${parsedUrl.search}`);
    }

    try {
      if (process.env.NODE_ENV !== 'test') {
        await ensureDbInitialized();
      }
      await routeApiRequest(req, res, parsedUrl);
    } catch (err) {
      console.error('[BACKEND] Unhandled error:', err);
      if (!res.headersSent) {
        sendJSON(res, 500, { success: false, error: 'Internal server error' });
      }
    }
  });
}

function start() {
  const server = createServer();
  server.listen(DEFAULT_PORT, '0.0.0.0', () => {
    console.log(`[BACKEND] Server running on http://localhost:${DEFAULT_PORT}`);
    ensureDbInitialized().catch((err) => {
      console.error('[BACKEND] Background DB init error:', err.message);
    });
  });

  const shutdown = async () => {
    await closeDatabase();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

if (require.main === module) {
  start();
}

module.exports = { createServer, start };
