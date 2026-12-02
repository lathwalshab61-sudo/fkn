const test = require('node:test');
const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');

process.env.NODE_ENV = 'test';

const { createServer, PAGE_ROUTES } = require('../server');

function invokeFrontend(method, urlPath) {
  return new Promise((resolve, reject) => {
    const server = createServer();
    const req = new PassThrough();
    req.method = method;
    req.url = urlPath;
    req.headers = { host: 'localhost:3030' };

    let statusCode = 200;
    let headers = {};
    const chunks = [];

    const res = new PassThrough();
    res.headersSent = false;
    res.writeHead = (code, hdrs = {}) => {
      statusCode = code;
      headers = hdrs;
      res.headersSent = true;
    };
    const origEnd = res.end.bind(res);
    res.end = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      origEnd();
      resolve({
        statusCode,
        headers,
        body: Buffer.concat(chunks).toString('utf8')
      });
    };
    res.on('data', (chunk) => chunks.push(chunk));
    res.on('error', reject);

    server.emit('request', req, res);
    req.end();
  });
}

test('All FKN portal HTML routes return 200 with injected assets', async () => {
  for (const route of Object.keys(PAGE_ROUTES)) {
    const res = await invokeFrontend('GET', route);
    assert.equal(res.statusCode, 200, `Expected 200 for ${route}`);
    assert.match(res.body, /fkn-enhancements\.css/);
    assert.match(res.body, /fkn-client\.js/);
    assert.match(res.body, /<title>FKN —/);
  }
});

test('Public static JS and CSS assets are served cleanly', async () => {
  const jsRes = await invokeFrontend('GET', '/public/js/fkn-client.js');
  assert.equal(jsRes.statusCode, 200);
  assert.match(jsRes.headers['Content-Type'], /application\/javascript/);
  assert.match(jsRes.body, /initCrimeDashboard/);

  const cssRes = await invokeFrontend('GET', '/public/css/fkn-enhancements.css');
  assert.equal(cssRes.statusCode, 200);
  assert.match(cssRes.headers['Content-Type'], /text\/css/);
  assert.match(cssRes.body, /fkn-high-contrast/);
});

test('Directory traversal and unknown routes return 404', async () => {
  const travRes = await invokeFrontend('GET', '/public/../server.js');
  assert.equal(travRes.statusCode, 404);

  const missingRes = await invokeFrontend('GET', '/nonexistent-route-xyz');
  assert.equal(missingRes.statusCode, 404);
  assert.match(missingRes.body, /Route Not Found/);
});
