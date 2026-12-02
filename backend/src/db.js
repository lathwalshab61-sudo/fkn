const fs = require('fs');
const path = require('path');
const seed = require('./data/seed');
const { loadEnv } = require('./utils/env');

loadEnv();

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

let mongoClient = null;
let mongoDb = null;
let dbState = {
  engine: 'local-json',
  connected: false,
  dbName: process.env.MONGODB_DB_NAME || 'fkn_portal',
  cluster: null,
  lastError: null
};

// ---------- Local JSON Fallback Helpers ----------

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_PERSISTENT_STATE, null, 2), 'utf8');
  }
}

function readLocalState() {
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

function writeLocalState(state) {
  ensureStore();
  fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), 'utf8');
}

// ---------- MongoDB Atlas Connection & Seeding ----------

function extractClusterHost(uri) {
  const match = String(uri || '').match(/@([^/?]+)/);
  return match ? match[1] : 'atlas-cluster';
}

async function seedCollectionIfEmpty(db, name, docs) {
  if (!docs || docs.length === 0) return;
  const col = db.collection(name);
  const count = await col.countDocuments();
  if (count === 0) {
    await col.insertMany(docs.map((d) => ({ ...d })));
    console.log(`[DB] Seeded collection '${name}' (${docs.length} documents)`);
  }
}

async function initDatabase() {
  loadEnv();
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || 'fkn_portal';

  if (process.env.NODE_ENV === 'test' || !uri) {
    dbState = {
      engine: 'local-json',
      connected: false,
      dbName,
      cluster: null,
      lastError: process.env.NODE_ENV === 'test' ? 'Test mode uses isolated local JSON store' : 'MONGODB_URI not set'
    };
    return dbState;
  }

  try {
    const { MongoClient } = require('mongodb');
    mongoClient = new MongoClient(uri, {
      serverSelectionTimeoutMS: 6000,
      connectTimeoutMS: 6000
    });
    await mongoClient.connect();
    mongoDb = mongoClient.db(dbName);
    await mongoDb.command({ ping: 1 });

    // Seed core collections if empty
    await seedCollectionIfEmpty(mongoDb, 'regions', seed.regions);
    await seedCollectionIfEmpty(mongoDb, 'helplines', seed.helplines);
    await seedCollectionIfEmpty(mongoDb, 'advisories', seed.advisories);
    await seedCollectionIfEmpty(mongoDb, 'academy_disciplines', seed.academy.disciplines);
    await seedCollectionIfEmpty(mongoDb, 'academy_quiz', seed.academy.quiz);
    await seedCollectionIfEmpty(mongoDb, 'reports', DEFAULT_PERSISTENT_STATE.reports);

    // Ensure indexes
    await mongoDb.collection('regions').createIndex({ id: 1 }, { unique: true });
    await mongoDb.collection('helplines').createIndex({ id: 1 }, { unique: true });
    await mongoDb.collection('advisories').createIndex({ id: 1 }, { unique: true });
    await mongoDb.collection('reports').createIndex({ createdAt: -1 });
    await mongoDb.collection('tips').createIndex({ receivedAt: -1 });
    await mongoDb.collection('subscriptions').createIndex({ subscribedAt: -1 });

    dbState = {
      engine: 'mongodb-atlas',
      connected: true,
      dbName,
      cluster: extractClusterHost(uri),
      lastError: null
    };
    console.log(`[DB] Connected to MongoDB Atlas (${dbState.cluster}/${dbName})`);
    return dbState;
  } catch (err) {
    mongoDb = null;
    if (mongoClient) {
      try {
        await mongoClient.close();
      } catch (_) {}
      mongoClient = null;
    }
    dbState = {
      engine: 'local-json',
      connected: false,
      dbName,
      cluster: extractClusterHost(uri),
      lastError: err.message
    };
    console.warn(`[DB] MongoDB Atlas connection failed (${err.message}); falling back to local JSON store.`);
    return dbState;
  }
}

async function closeDatabase() {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = null;
    mongoDb = null;
    dbState.connected = false;
  }
}

function getDatabaseStatus() {
  return { ...dbState };
}

// ---------- Data Access Methods ----------

async function getRegions() {
  if (mongoDb) {
    return mongoDb.collection('regions').find({}, { projection: { _id: 0 } }).toArray();
  }
  return seed.regions;
}

async function findRegion(query) {
  const regions = await getRegions();
  if (!query) return regions[0] || seed.regions[0];
  const q = String(query).trim().toLowerCase();
  return (
    regions.find((r) => {
      if (r.id.toLowerCase() === q) return true;
      if (r.area.toLowerCase().includes(q)) return true;
      return Array.isArray(r.aliases) && r.aliases.some((alias) => q.includes(alias) || alias.includes(q));
    }) || null
  );
}

async function getHelplines() {
  if (mongoDb) {
    return mongoDb.collection('helplines').find({}, { projection: { _id: 0 } }).toArray();
  }
  return seed.helplines;
}

async function getAdvisories() {
  if (mongoDb) {
    return mongoDb.collection('advisories').find({}, { projection: { _id: 0 } }).toArray();
  }
  return seed.advisories;
}

async function getAcademy() {
  if (mongoDb) {
    const [disciplines, quiz] = await Promise.all([
      mongoDb.collection('academy_disciplines').find({}, { projection: { _id: 0 } }).toArray(),
      mongoDb.collection('academy_quiz').find({}, { projection: { _id: 0 } }).toArray()
    ]);
    return { disciplines, quiz };
  }
  return seed.academy;
}

async function getReports() {
  if (mongoDb) {
    return mongoDb.collection('reports').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
  }
  return readLocalState().reports;
}

async function addReport(report) {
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

  if (mongoDb) {
    await mongoDb.collection('reports').insertOne({ ...entry });
    return entry;
  }

  const state = readLocalState();
  state.reports.unshift(entry);
  writeLocalState(state);
  return entry;
}

async function getTips() {
  if (mongoDb) {
    return mongoDb.collection('tips').find({}, { projection: { _id: 0 } }).sort({ receivedAt: -1 }).toArray();
  }
  return readLocalState().tips;
}

async function addTip(tip) {
  const entry = {
    tipId: `PGP-TIP-${Math.floor(100000 + Math.random() * 900000)}`,
    bureau: String(tip.bureau || 'General Anonymous Matrix').trim(),
    subject: String(tip.subject || 'Public Safety Lead').trim(),
    details: String(tip.details || '').trim(),
    encryptedHash: `sha256:${Buffer.from(`${Date.now()}-${Math.random()}`).toString('hex').slice(0, 32)}`,
    receivedAt: new Date().toISOString()
  };

  if (mongoDb) {
    await mongoDb.collection('tips').insertOne({ ...entry });
    return entry;
  }

  const state = readLocalState();
  state.tips.unshift(entry);
  writeLocalState(state);
  return entry;
}

async function getSubscriptionsCount() {
  if (mongoDb) {
    return mongoDb.collection('subscriptions').countDocuments();
  }
  return readLocalState().subscriptions.length;
}

async function addSubscription(sub) {
  const entry = {
    id: `SUB-${Math.floor(10000 + Math.random() * 90000)}`,
    contact: String(sub.contact || sub.email || '').trim(),
    radius: String(sub.radius || 'District-Wide (5 Miles)').trim(),
    jurisdiction: String(sub.jurisdiction || 'Metropolitan District 04').trim(),
    subscribedAt: new Date().toISOString()
  };

  if (mongoDb) {
    await mongoDb.collection('subscriptions').insertOne({ ...entry });
    return entry;
  }

  const state = readLocalState();
  state.subscriptions.unshift(entry);
  writeLocalState(state);
  return entry;
}

async function recordQuizSubmission() {
  if (mongoDb) {
    const res = await mongoDb.collection('meta').findOneAndUpdate(
      { _id: 'counters' },
      { $inc: { quizSubmissions: 1 } },
      { upsert: true, returnDocument: 'after' }
    );
    return res?.quizSubmissions || 1;
  }

  const state = readLocalState();
  state.quizSubmissions += 1;
  writeLocalState(state);
  return state.quizSubmissions;
}

async function getStatsCounters() {
  if (mongoDb) {
    const [reportsLogged, anonymousTipsReceived, activeAlertSubscriptions, metaDoc] = await Promise.all([
      mongoDb.collection('reports').countDocuments(),
      mongoDb.collection('tips').countDocuments(),
      mongoDb.collection('subscriptions').countDocuments(),
      mongoDb.collection('meta').findOne({ _id: 'counters' })
    ]);
    return {
      reportsLogged,
      anonymousTipsReceived,
      activeAlertSubscriptions,
      academyQuizzesCompleted: metaDoc?.quizSubmissions || 0
    };
  }

  const state = readLocalState();
  return {
    reportsLogged: state.reports.length,
    anonymousTipsReceived: state.tips.length,
    activeAlertSubscriptions: state.subscriptions.length,
    academyQuizzesCompleted: state.quizSubmissions
  };
}

module.exports = {
  seed,
  initDatabase,
  closeDatabase,
  getDatabaseStatus,
  getRegions,
  findRegion,
  getHelplines,
  getAdvisories,
  getAcademy,
  getReports,
  addReport,
  getTips,
  addTip,
  getSubscriptionsCount,
  addSubscription,
  recordQuizSubmission,
  getStatsCounters
};
