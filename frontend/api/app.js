const { handleRequest } = require('../server');

module.exports = (req, res) => {
  const parsed = new URL(req.url || '/', 'http://localhost');
  const forwardedPath = parsed.searchParams.get('__fkn_path');

  if (parsed.pathname === '/api/app.js' || parsed.pathname === '/api/app') {
    parsed.searchParams.delete('__fkn_path');
    const qs = parsed.searchParams.toString();
    const cleanPath = (forwardedPath || '').replace(/^\/+/, '');
    req.url = '/' + cleanPath + (qs ? `?${qs}` : '');
  }

  return handleRequest(req, res);
};
