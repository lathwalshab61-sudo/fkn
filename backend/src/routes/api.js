const db = require('../db');
const { sendJSON, sendDownload, parseJSONBody } = require('../utils/http');

async function handleStatsExport(res, parsedUrl) {
  const format = (parsedUrl.searchParams.get('format') || 'csv').toLowerCase();
  const areaQuery = parsedUrl.searchParams.get('area') || '';
  const scope = parsedUrl.searchParams.get('scope') || 'Last 30 Days';
  const regions = await db.getRegions();
  const region = (await db.findRegion(areaQuery)) || regions[0];
  const scopeData = region.scopes[scope] || region.scopes['Last 30 Days'];

  if (format === 'geojson') {
    const geojson = {
      type: 'FeatureCollection',
      metadata: {
        generatedAt: new Date().toISOString(),
        source: 'Forensic Knowledge Network (FKN) Open Telemetry',
        area: region.area,
        scope
      },
      features: [
        {
          type: 'Feature',
          properties: {
            id: region.id,
            area: region.area,
            precinct: region.precinct,
            grossIncidents: scopeData.gross,
            yoyDelta: scopeData.yoy,
            clearanceRate: region.clearanceRate,
            patrolIndex: region.patrolIndex,
            dispatchAvgMinutes: region.dispatchAvgMinutes
          },
          geometry: {
            type: 'Point',
            coordinates: [-122.3321, 47.6062]
          }
        },
        ...region.categories.map((cat, idx) => ({
          type: 'Feature',
          properties: {
            category: cat.name,
            cases: cat.count,
            sharePercent: cat.pct,
            yoyDelta: cat.delta
          },
          geometry: {
            type: 'Point',
            coordinates: [-122.3321 + idx * 0.004, 47.6062 + idx * 0.003]
          }
        }))
      ]
    };
    sendDownload(
      res,
      `fkn-${region.id}-telemetry.geojson`,
      'application/geo+json; charset=utf-8',
      JSON.stringify(geojson, null, 2)
    );
    return;
  }

  const lines = [
    ['Area', 'Scope', 'Category', 'Cases', 'Share_Percent', 'YoY_Delta', 'Clearance_Rate', 'Patrol_Index'].join(',')
  ];
  region.categories.forEach((cat) => {
    lines.push(
      [
        `"${region.area.replace(/"/g, '""')}"`,
        `"${scope}"`,
        `"${cat.name.replace(/"/g, '""')}"`,
        cat.count,
        cat.pct,
        cat.delta,
        `${region.clearanceRate}%`,
        `"${region.patrolIndex}"`
      ].join(',')
    );
  });

  sendDownload(res, `fkn-${region.id}-statistics.csv`, 'text/csv; charset=utf-8', lines.join('\n'));
}

function handleDownloads(res, pathname) {
  if (pathname === '/api/downloads/sop-kit') {
    const content = [
      '========================================================================',
      'FORENSIC KNOWLEDGE NETWORK (FKN) // STANDARD FORENSIC PROCEDURE SOP-01',
      'OFFLINE EVIDENCE PRESERVATION & SCENE INTEGRITY FIELD KIT',
      '========================================================================',
      `Generated UTC: ${new Date().toISOString()}`,
      '',
      '1. SECURE LIFE FIRST (PHASE: PHYSICAL SAFEGUARD)',
      '   - Ensure immediate personal safety. Move to a locked, well-lit perimeter.',
      '   - Dial 911 (US/CA) or 112 (EU) immediately for active threats.',
      '',
      '2. DO NOT TOUCH OR ALTER SCENE (PHASE: PHYSICAL TRACE INTEGRITY)',
      '   - Never sweep glass, launder clothing, wipe surfaces, or pick up casings.',
      '   - Restrict access to a single entry/exit corridor to prevent cross-transfer.',
      '',
      '3. DIGITAL VOLATILITY FREEZE (PHASE: EPHEMERAL RAM PRESERVATION)',
      '   - In cyber extortion/fraud, DO NOT reboot or shut down active systems.',
      '   - Photograph active ransom/scam screens using a separate camera device.',
      '   - Isolate mobile devices from RF signals (Airplane Mode / Faraday pouch).',
      '',
      '4. COGNITIVE IMPRINT & TIMESTAMP LOGGING',
      '   - Minute-by-minute timeline: _______________________________________',
      '   - Suspect descriptors / footwear / voice cues: _____________________',
      '   - Vehicle plate / make / direction of travel: ______________________',
      '',
      '5. CHAIN OF CUSTODY & FIR / INCIDENT REFERENCE (FRE RULE 901)',
      '   - Lead Officer Name & Badge ID: ____________________________________',
      '   - Official Incident / FIR Number: __________________________________',
      '   - Evidence Seal / SHA-256 Hash Reference: __________________________',
      '========================================================================'
    ].join('\n');
    sendDownload(res, 'fkn-evidence-preservation-sop-kit.txt', 'text/plain; charset=utf-8', content);
    return true;
  }

  if (pathname === '/api/downloads/cpted-checklist') {
    const content = [
      '========================================================================',
      'FORENSIC KNOWLEDGE NETWORK (FKN) // CPTED COMMUNITY SAFETY CHECKLIST',
      'CRIME PREVENTION THROUGH ENVIRONMENTAL DESIGN (STANDARD CPTED-RES-2025)',
      '========================================================================',
      `Generated UTC: ${new Date().toISOString()}`,
      '',
      '[ ] Perimeter Lighting: Uniform 4000K-5000K LED fixtures at >= 3.0 foot-candles',
      '[ ] Blind Corner Mitigation: Trim hedges < 3ft, tree canopies > 7ft clear',
      '[ ] Smart Parcel Lockers: Recessed, PIN/QR-verified contactless dropboxes',
      '[ ] CCTV Coverage: 1080p+ HDR at entry doors with 30-day encrypted retention',
      '[ ] Access Control: Self-closing deadlatches & anti-shim strike plates',
      '[ ] Transit Safe Zones: Use illuminated transit ambassador waiting markers',
      '========================================================================'
    ].join('\n');
    sendDownload(res, 'fkn-cpted-safety-checklist.txt', 'text/plain; charset=utf-8', content);
    return true;
  }

  return false;
}

async function routeApiRequest(req, res, parsedUrl) {
  const pathname = parsedUrl.pathname;

  if (pathname === '/' || pathname === '/api') {
    sendJSON(res, 200, {
      message: 'Forensic Knowledge Network (FKN) API Server',
      version: '2.0.0',
      database: db.getDatabaseStatus(),
      endpoints: [
        'GET /api/health',
        'GET /api/stats?area=...&scope=...',
        'GET /api/export/stats?format=csv|geojson&area=...&scope=...',
        'GET /api/helplines?category=...&q=...',
        'GET /api/advisories?category=...&jurisdiction=...&q=...&page=1&limit=5',
        'GET /api/academy',
        'POST /api/academy/quiz',
        'GET /api/search?q=...',
        'GET|POST /api/reports',
        'GET|POST /api/tips',
        'GET|POST /api/subscribe',
        'GET /api/downloads/sop-kit',
        'GET /api/downloads/cpted-checklist'
      ]
    });
    return;
  }

  if (pathname === '/api/health' && req.method === 'GET') {
    const metrics = await db.getStatsCounters();
    sendJSON(res, 200, {
      ...db.seed.telemetry,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      database: db.getDatabaseStatus(),
      metrics
    });
    return;
  }

  if (pathname === '/api/stats' && req.method === 'GET') {
    const areaParam = parsedUrl.searchParams.get('area') || '';
    const scopeParam = parsedUrl.searchParams.get('scope') || 'Last 30 Days';
    const allRegions = await db.getRegions();
    const matched = (await db.findRegion(areaParam)) || allRegions[0];
    const activeScope = matched.scopes[scopeParam] ? scopeParam : 'Last 30 Days';
    const scopeMetrics = matched.scopes[activeScope];

    sendJSON(res, 200, {
      success: true,
      query: areaParam || matched.area,
      scope: activeScope,
      region: {
        id: matched.id,
        area: matched.area,
        precinct: matched.precinct,
        address: matched.address,
        directPhone: matched.directPhone,
        nonEmergencyPhone: matched.nonEmergencyPhone,
        liaison: matched.liaison,
        coordinates: matched.coordinates,
        rank: matched.rank,
        patrolIndex: matched.patrolIndex,
        dispatchAvgMinutes: matched.dispatchAvgMinutes,
        priority1Minutes: matched.priority1Minutes,
        priority2Minutes: matched.priority2Minutes,
        activeUnits: matched.activeUnits,
        clearanceRate: matched.clearanceRate,
        nationalBenchmark: matched.nationalBenchmark,
        metrics: scopeMetrics,
        categories: matched.categories,
        density: matched.density
      },
      availableRegions: allRegions.map((r) => ({
        id: r.id,
        area: r.area,
        gross30d: r.scopes['Last 30 Days'].gross,
        yoy: r.scopes['Last 30 Days'].yoy,
        clearanceRate: `${r.clearanceRate}%`,
        patrolIndex: r.patrolIndex
      }))
    });
    return;
  }

  if (pathname === '/api/export/stats' && req.method === 'GET') {
    await handleStatsExport(res, parsedUrl);
    return;
  }

  if (pathname === '/api/helplines' && req.method === 'GET') {
    const category = (parsedUrl.searchParams.get('category') || 'all').toLowerCase();
    const q = (parsedUrl.searchParams.get('q') || '').trim().toLowerCase();
    const helplines = await db.getHelplines();

    const filtered = helplines.filter((item) => {
      const catOk = category === 'all' || item.category === category;
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.number.toLowerCase().includes(q) ||
        item.dept.toLowerCase().includes(q);
      return catOk && qOk;
    });

    sendJSON(res, 200, {
      success: true,
      count: filtered.length,
      data: filtered
    });
    return;
  }

  if (pathname === '/api/advisories' && req.method === 'GET') {
    const category = (parsedUrl.searchParams.get('category') || 'all').toLowerCase();
    const jurisdiction = (parsedUrl.searchParams.get('jurisdiction') || '').trim().toLowerCase();
    const q = (parsedUrl.searchParams.get('q') || '').trim().toLowerCase();
    const page = Math.max(1, parseInt(parsedUrl.searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(25, Math.max(1, parseInt(parsedUrl.searchParams.get('limit') || '10', 10) || 10));

    const advisories = await db.getAdvisories();
    const filtered = advisories.filter((item) => {
      const catOk =
        category === 'all' ||
        item.category === category ||
        (Array.isArray(item.categories) && item.categories.includes(category));
      const jurOk =
        !jurisdiction ||
        jurisdiction === 'all' ||
        item.jurisdiction.toLowerCase().includes(jurisdiction) ||
        jurisdiction.includes('national');
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.caseRef.toLowerCase().includes(q);
      return catOk && jurOk && qOk;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const items = filtered.slice(start, start + limit);

    sendJSON(res, 200, {
      success: true,
      total,
      page: safePage,
      limit,
      totalPages,
      count: items.length,
      data: items
    });
    return;
  }

  if (pathname === '/api/academy' && req.method === 'GET') {
    const academy = await db.getAcademy();
    sendJSON(res, 200, {
      success: true,
      count: academy.disciplines.length,
      data: academy.disciplines,
      quiz: academy.quiz.map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options
      }))
    });
    return;
  }

  if (pathname === '/api/academy/quiz' && req.method === 'POST') {
    try {
      const payload = await parseJSONBody(req);
      const answers = payload.answers || {};
      const academy = await db.getAcademy();
      const results = academy.quiz.map((q) => {
        const selected = typeof answers[q.id] === 'number' ? answers[q.id] : parseInt(answers[q.id], 10);
        const correct = selected === q.answerIndex;
        return {
          id: q.id,
          correct,
          selectedIndex: Number.isNaN(selected) ? null : selected,
          correctIndex: q.answerIndex,
          explanation: q.explanation
        };
      });

      const score = results.filter((r) => r.correct).length;
      const total = results.length;
      const submissionsCount = await db.recordQuizSubmission();

      sendJSON(res, 200, {
        success: true,
        score,
        total,
        percentage: Math.round((score / total) * 100),
        passed: score >= Math.ceil(total * 0.75),
        submissionsCount,
        results
      });
    } catch (err) {
      sendJSON(res, 400, { success: false, error: 'Invalid quiz submission payload' });
    }
    return;
  }

  if (pathname === '/api/search' && req.method === 'GET') {
    const q = (parsedUrl.searchParams.get('q') || '').trim().toLowerCase();
    const [allRegions, allAdvisories, allHelplines, academy] = await Promise.all([
      db.getRegions(),
      db.getAdvisories(),
      db.getHelplines(),
      db.getAcademy()
    ]);

    const regions = allRegions
      .filter(
        (r) =>
          !q ||
          r.area.toLowerCase().includes(q) ||
          r.precinct.toLowerCase().includes(q) ||
          (Array.isArray(r.aliases) && r.aliases.some((a) => a.includes(q)))
      )
      .map((r) => ({
        type: 'jurisdiction',
        id: r.id,
        title: r.area,
        subtitle: `${r.scopes['Last 30 Days'].gross} incidents (30d) • Clearance ${r.clearanceRate}%`,
        route: `/crime-statistics-area-dashboard?area=${encodeURIComponent(r.id)}`
      }));

    const advisories = allAdvisories
      .filter((a) => !q || a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q))
      .map((a) => ({
        type: 'advisory',
        id: a.id,
        title: a.title,
        subtitle: `${a.level} • ${a.source}`,
        route: '/news-wire-safety-advisories'
      }));

    const helplines = allHelplines
      .filter((h) => !q || h.name.toLowerCase().includes(q) || h.description.toLowerCase().includes(q))
      .map((h) => ({
        type: 'helpline',
        id: h.id,
        title: h.name,
        subtitle: h.number,
        route: '/emergency-helplines'
      }));

    const academyMatches = academy.disciplines
      .filter((d) => !q || d.title.toLowerCase().includes(q) || d.category.toLowerCase().includes(q))
      .map((d) => ({
        type: 'academy',
        id: d.id,
        title: d.title,
        subtitle: `${d.code} • ${d.standard}`,
        route: '/forensic-academy'
      }));

    const results = [...regions, ...advisories, ...helplines, ...academyMatches];
    sendJSON(res, 200, {
      success: true,
      query: q,
      count: results.length,
      results
    });
    return;
  }

  if (pathname === '/api/reports') {
    if (req.method === 'GET') {
      const reports = await db.getReports();
      sendJSON(res, 200, { success: true, count: reports.length, data: reports });
      return;
    }
    if (req.method === 'POST') {
      try {
        const payload = await parseJSONBody(req);
        if (!payload.description || String(payload.description).trim().length < 5) {
          sendJSON(res, 400, {
            success: false,
            error: 'Incident description is required (minimum 5 characters).'
          });
          return;
        }
        const created = await db.addReport(payload);
        sendJSON(res, 201, {
          success: true,
          message: 'Incident report logged into encrypted FKN intake queue.',
          report: created
        });
      } catch (err) {
        sendJSON(res, 400, { success: false, error: 'Invalid JSON payload' });
      }
      return;
    }
  }

  if (pathname === '/api/tips') {
    if (req.method === 'GET') {
      const tips = await db.getTips();
      sendJSON(res, 200, { success: true, count: tips.length, data: tips });
      return;
    }
    if (req.method === 'POST') {
      try {
        const payload = await parseJSONBody(req);
        if (!payload.details || String(payload.details).trim().length < 5) {
          sendJSON(res, 400, {
            success: false,
            error: 'Tip details are required (minimum 5 characters).'
          });
          return;
        }
        const created = await db.addTip(payload);
        sendJSON(res, 201, {
          success: true,
          message: 'Anonymous tip encrypted and transmitted to liaison bureau.',
          tip: created
        });
      } catch (err) {
        sendJSON(res, 400, { success: false, error: 'Invalid JSON payload' });
      }
      return;
    }
  }

  if (pathname === '/api/subscribe') {
    if (req.method === 'GET') {
      const count = await db.getSubscriptionsCount();
      sendJSON(res, 200, { success: true, count });
      return;
    }
    if (req.method === 'POST') {
      try {
        const payload = await parseJSONBody(req);
        const contact = String(payload.contact || payload.email || '').trim();
        if (!contact || contact.length < 4) {
          sendJSON(res, 400, {
            success: false,
            error: 'Please provide a valid mobile number or email address.'
          });
          return;
        }
        const created = await db.addSubscription(payload);
        sendJSON(res, 201, {
          success: true,
          message: 'Subscribed to verified neighborhood safety advisories.',
          subscription: created
        });
      } catch (err) {
        sendJSON(res, 400, { success: false, error: 'Invalid JSON payload' });
      }
      return;
    }
  }

  if (req.method === 'GET' && handleDownloads(res, pathname)) {
    return;
  }

  sendJSON(res, 404, { success: false, error: 'Endpoint not found', path: pathname });
}

module.exports = { routeApiRequest };
