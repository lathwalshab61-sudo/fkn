const http = require('http');
const { SECURITY_HEADERS, sendJSON } = require('./src/utils/http');
const { routeApiRequest } = require('./src/routes/api');

const DEFAULT_PORT = process.env.PORT || 5055;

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
      await routeApiRequest(req, res, parsedUrl);
    } catch (err) {
      console.error('[BACKEND] Unhandled error:', err);
      if (!res.headersSent) {
        sendJSON(res, 500, { success: false, error: 'Internal server error' });
      }
    }
  });
}

if (require.main === module) {
  const server = createServer();
  server.listen(DEFAULT_PORT, '0.0.0.0', () => {
    console.log(`[BACKEND] Server running on http://localhost:${DEFAULT_PORT}`);
  });
}

module.exports = { createServer };
