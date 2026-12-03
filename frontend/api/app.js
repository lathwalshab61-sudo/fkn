const { handleRequest } = require('../server');

module.exports = (req, res) => {
  const rawUrl = req.url || '/';
  const parsed = new URL(rawUrl, 'http://localhost');
  const forwardedPath = parsed.searchParams.get('__fkn_path');

  if (forwardedPath !== null) {
    parsed.searchParams.delete('__fkn_path');
    const qs = parsed.searchParams.toString();
    const cleanPath = forwardedPath.replace(/^\/+/, '');
    req.url = '/' + cleanPath + (qs ? `?${qs}` : '');
  } else if (parsed.pathname === '/api/app.js' || parsed.pathname === '/api/app' || parsed.pathname.startsWith('/api/app/')) {
    const stripped = parsed.pathname.replace(/^\/api\/app(\.js)?/, '') || '/';
    const qs = parsed.searchParams.toString();
    req.url = (stripped.startsWith('/') ? stripped : '/' + stripped) + (qs ? `?${qs}` : '');
  }

  if (typeof res.setHeader === 'function') {
    res.setHeader('X-FKN-Raw-Url', rawUrl);
    res.setHeader('X-FKN-Resolved-Url', req.url);
  }

  return handleRequest(req, res);
};
