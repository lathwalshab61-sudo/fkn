const fs = require('fs');
const path = require('path');
const seed = require('./data/seed');

const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_PATH = process.env.FKN_STORE_PATH || path.join(DATA_DIR, 'store.json');

const DEFAULT_PERSISTENT_STATE = {
  reports: [
    {
      referenceId: 'FKN-INC-2025-1042',
      category: 'Cyber Fraud / Voice Spoofing',
      location: 'Metropolitan District 04',
      severity: 'HIGH',
      description: 'Attempted executive wire impersonation call reported by municipal contractor.',
      contact: 'security@civic-partner.example',
      status: 'ROUTED TO IC3 LIAISON',
      createdAt: '2025-05-18T12:15:00.000Z'
    }
  ],
  tips: [],
  subscriptions: [],
  quizSubmissions: 0
};

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_PERSISTENT_STATE, null, 2), 'utf8');
  }
}

function readState() {
  ensureStore();
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
      tips: Array.isArray(parsed.tips) ? parsed.tips : [],
      subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
      quizSubmissions: typeof parsed.quizSubmissions === 'number' ? parsed.quizSubmissions : 0
    };
  } catch (err) {
    return { ...DEFAULT_PERSISTENT_STATE };
  }
}

function writeState(state) {
  ensureStore();
  fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), 'utf8');
}

function findRegion(query) {
  if (!query) return seed.regions[0];
  const q = String(query).trim().toLowerCase();
  return (
    seed.regions.find((r) => {
      if (r.id.toLowerCase() === q) return true;
      if (r.area.toLowerCase().includes(q)) return true;
      return r.aliases.some((alias) => q.includes(alias) || alias.includes(q));
    }) || null
  );
}

function addReport(report) {
  const state = readState();
  const entry = {
    referenceId: `FKN-INC-${new Date().getUTCFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    category: String(report.category || 'General Safety Incident').trim(),
    location: String(report.location || 'Unspecified Jurisdiction').trim(),
    severity: String(report.severity || 'MEDIUM').toUpperCase(),
    description: String(report.description || '').trim(),
    contact: report.contact ? String(report.contact).trim() : 'Anonymous',
    status: 'LOGGED // CHAIN-OF-CUSTODY QUEUED',
    createdAt: new Date().toISOString()
  };
  state.reports.unshift(entry);
  writeState(state);
  return entry;
}

function addTip(tip) {
  const state = readState();
  const entry = {
    tipId: `PGP-TIP-${Math.floor(100000 + Math.random() * 900000)}`,
    bureau: String(tip.bureau || 'General Anonymous Matrix').trim(),
    subject: String(tip.subject || 'Public Safety Lead').trim(),
    details: String(tip.details || '').trim(),
    encryptedHash: `sha256:${Buffer.from(`${Date.now()}-${Math.random()}`).toString('hex').slice(0, 32)}`,
    receivedAt: new Date().toISOString()
  };
  state.tips.unshift(entry);
  writeState(state);
  return entry;
}

function addSubscription(sub) {
  const state = readState();
  const entry = {
    id: `SUB-${Math.floor(10000 + Math.random() * 90000)}`,
    contact: String(sub.contact || sub.email || '').trim(),
    radius: String(sub.radius || 'District-Wide (5 Miles)').trim(),
    jurisdiction: String(sub.jurisdiction || 'Metropolitan District 04').trim(),
    subscribedAt: new Date().toISOString()
  };
  state.subscriptions.unshift(entry);
  writeState(state);
  return entry;
}

function recordQuizSubmission() {
  const state = readState();
  state.quizSubmissions += 1;
  writeState(state);
  return state.quizSubmissions;
}

module.exports = {
  seed,
  readState,
  findRegion,
  addReport,
  addTip,
  addSubscription,
  recordQuizSubmission
};
