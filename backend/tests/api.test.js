const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { PassThrough } = require('node:stream');

const tempStorePath = path.join(os.tmpdir(), `fkn-test-store-${Date.now()}.json`);
process.env.FKN_STORE_PATH = tempStorePath;
process.env.NODE_ENV = 'test';

const { routeApiRequest } = require('../src/routes/api');

function invokeRoute(method, urlPath, bodyObj = null) {
  return new Promise((resolve, reject) => {
    const req = new PassThrough();
    req.method = method;
    req.url = urlPath;
    req.headers = { host: 'localhost:5055', 'content-type': 'application/json' };

    let statusCode = 200;
    let headers = {};
    const chunks = [];

    const res = {
      headersSent: false,
      writeHead(code, hdrs = {}) {
        statusCode = code;
        headers = hdrs;
        this.headersSent = true;
      },
      end(chunk) {
        if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        const rawBody = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try {
          json = JSON.parse(rawBody);
        } catch (_) {
          json = null;
        }
        resolve({ statusCode, headers, rawBody, json });
      }
    };

    const parsedUrl = new URL(urlPath, 'http://localhost:5055');
    routeApiRequest(req, res, parsedUrl).catch(reject);

    if (bodyObj !== null) {
      req.end(JSON.stringify(bodyObj));
    } else {
      req.end();
    }
  });
}

test.after(() => {
  if (fs.existsSync(tempStorePath)) {
    fs.unlinkSync(tempStorePath);
  }
});

test('GET /api/health returns online status and metrics', async () => {
  const res = await invokeRoute('GET', '/api/health');
  assert.equal(res.statusCode, 200);
  assert.equal(res.json.status, 'online');
  assert.ok(res.json.timestamp);
  assert.ok(res.json.metrics);
});

test('GET /api/stats supports region matching and temporal scope', async () => {
  const res = await invokeRoute('GET', '/api/stats?area=Chicago&scope=Year-to-Date');
  assert.equal(res.statusCode, 200);
  assert.equal(res.json.success, true);
  assert.equal(res.json.region.id, 'chi-01');
  assert.equal(res.json.scope, 'Year-to-Date');
  assert.equal(res.json.region.metrics.gross, 12180);
});

test('GET /api/export/stats exports CSV and GeoJSON', async () => {
  const csvRes = await invokeRoute('GET', '/api/export/stats?format=csv&area=dallas');
  assert.equal(csvRes.statusCode, 200);
  assert.match(csvRes.headers['Content-Disposition'], /attachment; filename="fkn-dallas-central-statistics\.csv"/);
  assert.match(csvRes.rawBody, /Area,Scope,Category/);

  const geoRes = await invokeRoute('GET', '/api/export/stats?format=geojson&area=dallas');
  assert.equal(geoRes.statusCode, 200);
  assert.equal(geoRes.json.type, 'FeatureCollection');
  assert.ok(geoRes.json.features.length >= 2);
});

test('GET /api/helplines filters by category and query', async () => {
  const res = await invokeRoute('GET', '/api/helplines?category=cyber');
  assert.equal(res.statusCode, 200);
  assert.equal(res.json.count, 1);
  assert.equal(res.json.data[0].id, 'hl-cyber');
});

test('GET /api/advisories supports category filtering and pagination', async () => {
  const res = await invokeRoute('GET', '/api/advisories?category=cyber&page=1&limit=2');
  assert.equal(res.statusCode, 200);
  assert.equal(res.json.success, true);
  assert.ok(res.json.count <= 2);
  assert.ok(res.json.total >= 2);
});

test('POST /api/academy/quiz grades answers accurately', async () => {
  const res = await invokeRoute('POST', '/api/academy/quiz', {
    answers: { q1: 1, q2: 1, q3: 1, q4: 1 }
  });
  assert.equal(res.statusCode, 200);
  assert.equal(res.json.score, 4);
  assert.equal(res.json.percentage, 100);
  assert.equal(res.json.passed, true);
});

test('POST /api/reports, /api/tips, and /api/subscribe persist and validate', async () => {
  const badReport = await invokeRoute('POST', '/api/reports', { description: 'no' });
  assert.equal(badReport.statusCode, 400);

  const reportRes = await invokeRoute('POST', '/api/reports', {
    category: 'Cyber Fraud',
    location: 'District 04',
    severity: 'HIGH',
    description: 'Suspicious spoofed wire transfer attempt via VoIP.'
  });
  assert.equal(reportRes.statusCode, 201);
  assert.match(reportRes.json.report.referenceId, /^FKN-INC-/);

  const tipRes = await invokeRoute('POST', '/api/tips', {
    bureau: 'Missing Persons Unit',
    subject: 'Vehicle Sighting',
    details: 'Observed matching vehicle plate northbound near 42nd St.'
  });
  assert.equal(tipRes.statusCode, 201);
  assert.match(tipRes.json.tip.tipId, /^PGP-TIP-/);

  const subRes = await invokeRoute('POST', '/api/subscribe', {
    contact: 'analyst@fkn.example',
    radius: '1-Mile Radius (Strict)'
  });
  assert.equal(subRes.statusCode, 201);
  assert.equal(subRes.json.subscription.contact, 'analyst@fkn.example');
});

test('GET /api/downloads serves SOP Field Kit and CPTED Checklist', async () => {
  const sopRes = await invokeRoute('GET', '/api/downloads/sop-kit');
  assert.equal(sopRes.statusCode, 200);
  assert.match(sopRes.rawBody, /OFFLINE EVIDENCE PRESERVATION/);

  const cptedRes = await invokeRoute('GET', '/api/downloads/cpted-checklist');
  assert.equal(cptedRes.statusCode, 200);
  assert.match(cptedRes.rawBody, /CPTED COMMUNITY SAFETY CHECKLIST/);
});

test('Unknown endpoint returns 404 JSON', async () => {
  const res = await invokeRoute('GET', '/api/nonexistent');
  assert.equal(res.statusCode, 404);
  assert.equal(res.json.success, false);
});
