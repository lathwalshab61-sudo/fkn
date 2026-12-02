/**
 * Forensic Knowledge Network (FKN) — Client Controller
 * Powers navigation, accessibility, modals, live backend telemetry,
 * regional statistics dashboard, emergency reporting, and academy quiz.
 */
(function () {
  'use strict';

  const ROUTE_MAP = {
    '/': 'home-hub',
    '/home': 'home-hub',
    '/home-hub': 'home-hub',
    '/forensic-academy': 'forensic-academy',
    '/crime-statistics-area-dashboard': 'crime-statistics-area-dashboard',
    '/emergency-helplines': 'emergency-helplines',
    '/news-wire-safety-advisories': 'news-wire-safety-advisories'
  };

  // ---------- Toast & Modal Infrastructure ----------

  function ensureToastContainer() {
    let container = document.getElementById('fkn-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'fkn-toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = 'success', durationMs = 4000) {
    const container = ensureToastContainer();
    const toast = document.createElement('div');
    toast.className = `fkn-toast fkn-toast--${type}`;
    const icon = type === 'error' ? 'error' : 'verified';
    const iconColor = type === 'error' ? '#ffb4ab' : '#00e5ff';

    toast.innerHTML = `
      <span class="material-symbols-outlined" style="font-size:18px;color:${iconColor};flex-shrink:0;">${icon}</span>
      <div style="flex:1;line-height:1.4;">${escapeHtml(message)}</div>
      <button type="button" aria-label="Close notification" style="background:none;border:none;color:#849396;cursor:pointer;padding:0;line-height:1;">
        <span class="material-symbols-outlined" style="font-size:16px;">close</span>
      </button>
    `;

    toast.querySelector('button').addEventListener('click', () => toast.remove());
    container.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, durationMs);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function openCustomModal({ title, icon = 'shield', ref = 'FKN // SYSTEM', bodyHtml, footerHtml = '' }) {
    let backdrop = document.getElementById('fkn-global-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'fkn-global-modal';
      backdrop.className = 'fkn-modal-backdrop hidden';
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeCustomModal();
      });
      document.body.appendChild(backdrop);
    }

    backdrop.innerHTML = `
      <div class="bg-surface-container rounded-xl max-w-2xl w-full p-space-lg shadow-2xl relative border border-outline-variant/30 max-h-[90vh] flex flex-col">
        <div class="flex items-center justify-between pb-space-sm border-b border-outline-variant/30">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-primary">${escapeHtml(icon)}</span>
            <h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">${escapeHtml(title)}</h3>
          </div>
          <button type="button" id="fkn-modal-close-btn" class="text-on-surface-variant hover:text-on-surface p-1 rounded">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>
        <div class="py-space-md overflow-y-auto space-y-space-sm font-body-md text-body-md text-on-surface-variant flex-1">
          ${bodyHtml}
        </div>
        <div class="pt-space-sm border-t border-outline-variant/30 flex flex-wrap items-center justify-between gap-2">
          <span class="font-code-sm text-code-sm text-outline">${escapeHtml(ref)}</span>
          <div class="flex items-center gap-2">${footerHtml}<button type="button" id="fkn-modal-dismiss-btn" class="px-4 py-1.5 rounded bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md">CLOSE</button></div>
        </div>
      </div>
    `;

    backdrop.classList.remove('hidden');
    backdrop.querySelector('#fkn-modal-close-btn').addEventListener('click', closeCustomModal);
    backdrop.querySelector('#fkn-modal-dismiss-btn').addEventListener('click', closeCustomModal);
  }

  function closeCustomModal() {
    const backdrop = document.getElementById('fkn-global-modal');
    if (backdrop) backdrop.classList.add('hidden');
  }

  // ---------- Reusable Domain Modals ----------

  function openGlobalSearchModal(initialQuery = '') {
    openCustomModal({
      title: 'FKN Cross-Network Intelligence Search',
      icon: 'search',
      ref: 'API // GET /api/search',
      bodyHtml: `
        <div class="flex gap-2">
          <input id="fkn-global-search-input" type="text" value="${escapeHtml(initialQuery)}"
            placeholder="Search city, precinct, advisory, helpline, or forensic topic..."
            class="flex-1 bg-surface-container-lowest text-on-surface px-3 py-2.5 rounded font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary-container" />
          <button id="fkn-global-search-go" type="button"
            class="px-4 py-2 rounded bg-primary-container text-on-primary-container font-label-md text-label-md uppercase font-bold">
            Search
          </button>
        </div>
        <div id="fkn-global-search-results" class="mt-3 space-y-2 max-h-72 overflow-y-auto">
          <p class="text-code-sm font-code-sm text-outline">Type a keyword (e.g., Chicago, cyber, DNA, Dallas, 1930) to query live backend records.</p>
        </div>
      `
    });

    const input = document.getElementById('fkn-global-search-input');
    const goBtn = document.getElementById('fkn-global-search-go');
    const resultsEl = document.getElementById('fkn-global-search-results');

    async function runSearch() {
      const q = input.value.trim();
      resultsEl.innerHTML = '<p class="text-code-sm font-code-sm text-primary">Querying FKN backend index...</p>';
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (!data.results || data.results.length === 0) {
          resultsEl.innerHTML = '<p class="text-code-sm font-code-sm text-error">No matching intelligence records found.</p>';
          return;
        }
        resultsEl.innerHTML = data.results
          .map(
            (r) => `
            <a href="${escapeHtml(r.route)}" class="block p-3 rounded bg-surface-container-low hover:bg-surface-container-high transition-colors">
              <div class="flex items-center justify-between gap-2">
                <span class="font-headline-sm text-[14px] text-on-surface font-semibold">${escapeHtml(r.title)}</span>
                <span class="px-2 py-0.5 rounded bg-surface-container-highest text-primary font-label-tag text-label-tag uppercase">${escapeHtml(r.type)}</span>
              </div>
              <div class="font-code-sm text-code-sm text-on-surface-variant mt-0.5">${escapeHtml(r.subtitle)}</div>
            </a>
          `
          )
          .join('');
      } catch (err) {
        resultsEl.innerHTML = '<p class="text-code-sm font-code-sm text-error">Backend search service unreachable.</p>';
      }
    }

    goBtn.addEventListener('click', runSearch);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runSearch();
    });
    if (initialQuery) runSearch();
    setTimeout(() => input.focus(), 50);
  }

  function openIncidentReportModal() {
    openCustomModal({
      title: 'File Verified Incident / Advisory Report',
      icon: 'campaign',
      ref: 'INTAKE // POST /api/reports',
      bodyHtml: `
        <p class="text-body-sm font-body-sm text-on-surface-variant">
          For life-threatening emergencies in progress, dial <strong>911 / 112</strong> immediately. Use this encrypted intake form to log cyber fraud, suspicious spoofing, or non-emergency community incidents.
        </p>
        <form id="fkn-incident-form" class="space-y-3 pt-2">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-label-tag text-label-tag uppercase text-on-surface-variant mb-1">Category</label>
              <select name="category" class="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded font-body-sm">
                <option>Cyber Fraud / AI Voice Spoofing</option>
                <option>SMS Phishing / Scam Domain</option>
                <option>Vehicle Tampering / Property</option>
                <option>Community Safety Hazard</option>
                <option>Missing / Vulnerable Person Tip</option>
              </select>
            </div>
            <div>
              <label class="block font-label-tag text-label-tag uppercase text-on-surface-variant mb-1">Severity</label>
              <select name="severity" class="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded font-body-sm">
                <option value="HIGH">HIGH — Urgent Financial/Safety Risk</option>
                <option value="MEDIUM" selected>MEDIUM — Active Investigation Lead</option>
                <option value="LOW">LOW — Informational Notice</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block font-label-tag text-label-tag uppercase text-on-surface-variant mb-1">Jurisdiction / Location</label>
            <input name="location" type="text" required placeholder="e.g., Metropolitan District 04, 4th & Pike"
              class="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded font-body-sm" />
          </div>
          <div>
            <label class="block font-label-tag text-label-tag uppercase text-on-surface-variant mb-1">Incident Details</label>
            <textarea name="description" rows="3" required minlength="5" placeholder="Include timestamps, VoIP caller ID, vehicle plate, or observed evidence..."
              class="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded font-body-sm"></textarea>
          </div>
          <div>
            <label class="block font-label-tag text-label-tag uppercase text-on-surface-variant mb-1">Contact Email / Phone (Optional)</label>
            <input name="contact" type="text" placeholder="Leave blank to remain anonymous"
              class="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded font-body-sm" />
          </div>
          <div id="fkn-incident-status" class="text-code-sm font-code-sm"></div>
          <button type="submit" class="w-full py-2.5 rounded bg-error text-on-error font-label-md text-label-md uppercase font-bold hover:opacity-90">
            Transmit Encrypted Report
          </button>
        </form>
      `
    });

    const form = document.getElementById('fkn-incident-form');
    const statusEl = document.getElementById('fkn-incident-status');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = Object.fromEntries(fd.entries());
      statusEl.innerHTML = '<span class="text-primary">Transmitting to FKN intake ledger...</span>';
      try {
        const res = await fetch('/api/reports', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Submission failed');
        statusEl.innerHTML = `<span class="text-primary">Logged! Reference ID: <strong>${escapeHtml(data.report.referenceId)}</strong></span>`;
        showToast(`Incident logged (${data.report.referenceId})`, 'success');
        form.reset();
      } catch (err) {
        statusEl.innerHTML = `<span class="text-error">${escapeHtml(err.message)}</span>`;
        showToast(err.message, 'error');
      }
    });
  }

  function openTipModal(defaultBureau = 'Anonymous Tip Matrix') {
    openCustomModal({
      title: 'Anonymous Encrypted Tip Matrix',
      icon: 'enhanced_encryption',
      ref: 'PGP-INGRESS // POST /api/tips',
      bodyHtml: `
        <p class="text-body-sm font-body-sm text-on-surface-variant">
          No IP addresses or browser fingerprints are retained. Tips are hashed with SHA-256 and routed to the designated investigative bureau.
        </p>
        <form id="fkn-tip-form" class="space-y-3 pt-2">
          <div>
            <label class="block font-label-tag text-label-tag uppercase text-on-surface-variant mb-1">Target Bureau</label>
            <input name="bureau" type="text" value="${escapeHtml(defaultBureau)}" required
              class="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded font-body-sm" />
          </div>
          <div>
            <label class="block font-label-tag text-label-tag uppercase text-on-surface-variant mb-1">Subject / Case Ref</label>
            <input name="subject" type="text" required placeholder="e.g., Missing Minor Tip or Scam Domain Lead"
              class="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded font-body-sm" />
          </div>
          <div>
            <label class="block font-label-tag text-label-tag uppercase text-on-surface-variant mb-1">Tip Details</label>
            <textarea name="details" rows="3" required minlength="5" placeholder="Describe sighting, location, or evidence artifact..."
              class="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded font-body-sm"></textarea>
          </div>
          <div id="fkn-tip-status" class="text-code-sm font-code-sm"></div>
          <button type="submit" class="w-full py-2.5 rounded bg-primary-container text-on-primary-container font-label-md text-label-md uppercase font-bold">
            Submit Encrypted Tip
          </button>
        </form>
      `
    });

    const form = document.getElementById('fkn-tip-form');
    const statusEl = document.getElementById('fkn-tip-status');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(form).entries());
      statusEl.innerHTML = '<span class="text-primary">Hashing & transmitting tip...</span>';
      try {
        const res = await fetch('/api/tips', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Tip submission failed');
        statusEl.innerHTML = `<span class="text-primary">Received! Receipt: <strong>${escapeHtml(data.tip.tipId)}</strong></span>`;
        showToast(`Anonymous tip transmitted (${data.tip.tipId})`, 'success');
        form.reset();
      } catch (err) {
        statusEl.innerHTML = `<span class="text-error">${escapeHtml(err.message)}</span>`;
      }
    });
  }

  function openSubscribeModal(defaultJurisdiction = 'Metropolitan District 04') {
    openCustomModal({
      title: 'Configure Verified Neighborhood Alerts',
      icon: 'notifications_active',
      ref: 'DISPATCH // POST /api/subscribe',
      bodyHtml: `
        <form id="fkn-modal-subscribe-form" class="space-y-3">
          <div>
            <label class="block font-label-tag text-label-tag uppercase text-on-surface-variant mb-1">Mobile Number or Work Email</label>
            <input name="contact" type="text" required placeholder="analyst@agency.org or +1-206-555-0199"
              class="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded font-body-sm" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-label-tag text-label-tag uppercase text-on-surface-variant mb-1">Coverage Radius</label>
              <select name="radius" class="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded font-body-sm">
                <option>1-Mile Radius (Strict)</option>
                <option selected>District-Wide (5 Miles)</option>
                <option>Regional Cyber & Major Crimes Only</option>
              </select>
            </div>
            <div>
              <label class="block font-label-tag text-label-tag uppercase text-on-surface-variant mb-1">Jurisdiction</label>
              <input name="jurisdiction" type="text" value="${escapeHtml(defaultJurisdiction)}"
                class="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded font-body-sm" />
            </div>
          </div>
          <div id="fkn-modal-sub-status" class="text-code-sm font-code-sm"></div>
          <button type="submit" class="w-full py-2.5 rounded bg-primary-container text-on-primary-container font-label-md text-label-md uppercase font-bold">
            Activate Alert Feed
          </button>
        </form>
      `
    });

    const form = document.getElementById('fkn-modal-subscribe-form');
    const statusEl = document.getElementById('fkn-modal-sub-status');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const res = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Subscription failed');
        statusEl.innerHTML = `<span class="text-primary">Subscription Active (${escapeHtml(data.subscription.id)})</span>`;
        showToast('Neighborhood alert subscription activated', 'success');
      } catch (err) {
        statusEl.innerHTML = `<span class="text-error">${escapeHtml(err.message)}</span>`;
      }
    });
  }

  // ---------- Global Initialization ----------

  function initNavigation() {
    const activeSlug = ROUTE_MAP[window.location.pathname] || 'home-hub';

    document.querySelectorAll('[data-path]').forEach((el) => {
      const targetPath = el.getAttribute('data-path');
      if (!targetPath) return;

      el.setAttribute('href', '/' + targetPath);
      el.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = '/' + targetPath;
      });

      if (el.closest('nav[data-active-classes]')) {
        const nav = el.closest('nav[data-active-classes]');
        const activeClasses = (nav.getAttribute('data-active-classes') || '').split(' ').filter(Boolean);
        if (targetPath === activeSlug) {
          el.setAttribute('aria-current', 'page');
          el.classList.add(...activeClasses);
          el.classList.remove('text-on-surface-variant');
        } else {
          el.removeAttribute('aria-current');
          el.classList.remove(...activeClasses);
          el.classList.add('text-on-surface-variant');
        }
      }
    });

    // Inject Mobile Menu Button on standard top headers when nav is hidden below xl
    const header = document.querySelector('header');
    const desktopNav = header ? header.querySelector('nav[data-active-classes]') : null;
    if (header && desktopNav) {
      const actionBar = desktopNav.parentElement.querySelector('div:last-child');
      if (actionBar && !document.getElementById('fkn-mobile-menu-btn')) {
        const btn = document.createElement('button');
        btn.id = 'fkn-mobile-menu-btn';
        btn.type = 'button';
        btn.className = 'xl:hidden p-2 rounded bg-surface-container-high text-on-surface hover:text-primary flex items-center justify-center';
        btn.setAttribute('aria-label', 'Toggle navigation menu');
        btn.innerHTML = '<span class="material-symbols-outlined text-[20px]">menu</span>';
        actionBar.appendChild(btn);

        const drawer = document.createElement('div');
        drawer.id = 'fkn-mobile-drawer';
        drawer.className = 'hidden xl:hidden bg-surface-container-low border-t border-outline-variant/30 px-space-md py-space-sm space-y-1';
        drawer.innerHTML = `
          <a href="/home-hub" class="block px-3 py-2 rounded text-body-sm font-body-sm ${activeSlug === 'home-hub' ? 'bg-surface-container-high text-primary font-semibold' : 'text-on-surface-variant'}">Home Hub</a>
          <a href="/forensic-academy" class="block px-3 py-2 rounded text-body-sm font-body-sm ${activeSlug === 'forensic-academy' ? 'bg-surface-container-high text-primary font-semibold' : 'text-on-surface-variant'}">Forensic Academy</a>
          <a href="/crime-statistics-area-dashboard" class="block px-3 py-2 rounded text-body-sm font-body-sm ${activeSlug === 'crime-statistics-area-dashboard' ? 'bg-surface-container-high text-primary font-semibold' : 'text-on-surface-variant'}">Crime Statistics & Dashboard</a>
          <a href="/emergency-helplines" class="block px-3 py-2 rounded text-body-sm font-body-sm ${activeSlug === 'emergency-helplines' ? 'bg-surface-container-high text-primary font-semibold' : 'text-on-surface-variant'}">Emergency Helplines</a>
          <a href="/news-wire-safety-advisories" class="block px-3 py-2 rounded text-body-sm font-body-sm ${activeSlug === 'news-wire-safety-advisories' ? 'bg-surface-container-high text-primary font-semibold' : 'text-on-surface-variant'}">News Wire & Advisories</a>
        `;
        header.appendChild(drawer);
        btn.addEventListener('click', () => drawer.classList.toggle('hidden'));
      }
    }
  }

  function initGlobalHeaderAndFooter() {
    // 1. Advisory Banner Dismissal
    const dismissBtn = document.querySelector('button[aria-label="Dismiss alert"]');
    if (dismissBtn) {
      const banner = dismissBtn.closest('.bg-error-container');
      if (banner && sessionStorage.getItem('fkn_banner_dismissed') === '1') {
        banner.classList.add('hidden');
      }
      dismissBtn.addEventListener('click', () => {
        if (banner) banner.classList.add('hidden');
        sessionStorage.setItem('fkn_banner_dismissed', '1');
      });
    }

    // 2. Top "Search Area" or "Search Jurisdiction" button
    document.querySelectorAll('header button').forEach((btn) => {
      const txt = btn.textContent || '';
      if (txt.includes('Search Area') || txt.includes('Search Jurisdiction')) {
        btn.addEventListener('click', () => openGlobalSearchModal());
      }
    });

    // 3. Dashboard header notification & help icons
    document.querySelectorAll('header span.material-symbols-outlined').forEach((icon) => {
      const name = icon.textContent.trim();
      if (name === 'notifications') {
        icon.addEventListener('click', () => {
          openCustomModal({
            title: 'Active Telemetry Notifications',
            icon: 'notifications',
            ref: 'NOC // REAL-TIME FEED',
            bodyHtml: `
              <div class="space-y-2">
                <div class="p-3 rounded bg-error-container/20 border-l-2 border-error">
                  <div class="font-code-sm text-code-sm text-error font-bold">CRITICAL // AI Voice Spoofing Alert</div>
                  <p class="text-body-sm mt-1">Verify wire callbacks out-of-band. View full brief in News Wire.</p>
                </div>
                <div class="p-3 rounded bg-surface-container-low">
                  <div class="font-code-sm text-code-sm text-primary font-bold">SYNC // NIBRS Telemetry Updated</div>
                  <p class="text-body-sm mt-1">All 5 metro regional datasets reconciled with cryptographic checksums.</p>
                </div>
              </div>
            `,
            footerHtml: '<a href="/news-wire-safety-advisories" class="px-4 py-1.5 rounded bg-primary-container text-on-primary-container font-label-md text-label-md font-bold">OPEN NEWS WIRE</a>'
          });
        });
      } else if (name === 'help') {
        icon.addEventListener('click', () => {
          openCustomModal({
            title: 'FKN Platform Help & Data Standards',
            icon: 'help',
            ref: 'DOC // ISO-17025 & NIBRS',
            bodyHtml: `
              <p>The Forensic Knowledge Network (FKN) provides verified crime telemetry, accredited forensic science pedagogy, and direct emergency directories.</p>
              <ul class="list-disc list-inside space-y-1 text-body-sm">
                <li><strong>Area Search:</strong> Query any supported district (District 04, Chicago, Downtown, King County, Dallas).</li>
                <li><strong>Exports:</strong> Export telemetry directly as CSV or GeoJSON via the Crime Statistics Dashboard.</li>
                <li><strong>Quick Exit:</strong> Press <kbd class="px-1.5 py-0.5 bg-surface-container rounded">ESC</kbd> twice rapidly on the Helplines page to leave safely.</li>
              </ul>
            `
          });
        });
      }
    });

    // 4. Footer Accessibility Toggles (Persisted)
    if (localStorage.getItem('fkn_high_contrast') === '1') {
      document.body.classList.add('fkn-high-contrast');
    }
    if (localStorage.getItem('fkn_large_text') === '1') {
      document.documentElement.classList.add('fkn-large-text');
    }

    document.querySelectorAll('footer button').forEach((btn) => {
      const txt = btn.textContent || '';
      if (txt.includes('High Contrast')) {
        btn.addEventListener('click', () => {
          const active = document.body.classList.toggle('fkn-high-contrast');
          localStorage.setItem('fkn_high_contrast', active ? '1' : '0');
          showToast(active ? 'High Contrast mode enabled' : 'High Contrast mode disabled');
        });
      } else if (txt.includes('Text Size')) {
        btn.addEventListener('click', () => {
          const active = document.documentElement.classList.toggle('fkn-large-text');
          localStorage.setItem('fkn_large_text', active ? '1' : '0');
          showToast(active ? 'Increased text size enabled' : 'Standard text size restored');
        });
      }
    });

    // 5. Footer Navigation & Protocol Modals
    const footerNavTargets = {
      'Forensic Case Library': '/forensic-academy',
      'National Crime Statistics': '/crime-statistics-area-dashboard',
      'Ballistic & Bio Evidence Standards': '/forensic-academy',
      'Chain of Custody Protocol': '/emergency-helplines'
    };
    document.querySelectorAll('footer li').forEach((li) => {
      const key = li.textContent.trim();
      if (footerNavTargets[key]) {
        li.addEventListener('click', () => {
          window.location.href = footerNavTargets[key];
        });
      }
    });

    document.querySelectorAll('footer span').forEach((sp) => {
      const txt = sp.textContent.trim();
      if (['Privacy Protocol', 'Evidence Disclosure', 'Chain of Trust'].includes(txt)) {
        sp.classList.add('cursor-pointer', 'hover:text-primary', 'transition-colors');
        sp.addEventListener('click', () => {
          openCustomModal({
            title: txt,
            icon: 'verified_user',
            ref: 'FKN // GOVERNANCE CHARTER',
            bodyHtml: `
              <p><strong>${escapeHtml(txt)}:</strong> FKN operates under strict zero-tracking public safety privacy standards. Anonymous tips and advisory subscriptions are hashed and stored strictly for operational dispatch.</p>
              <p class="mt-2">All forensic explanations follow Daubert/Frye evidentiary criteria, ISO/IEC 17025 lab standards, and FBI UCR/NIBRS open reporting schemas.</p>
            `
          });
        });
      }
    });
  }

  async function syncBackendHealth() {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) return;
      const data = await res.json();
      const tsEl = document.getElementById('liveTimestamp');
      if (tsEl && data.timestamp) {
        tsEl.innerText = data.timestamp.replace('T', ' ').substring(0, 19) + ' UTC';
      }
    } catch (_) {
      // Silent fail if offline
    }
  }

  // ---------- Page 1: Home Hub Controller ----------

  function initHomeHub() {
    const searchInput = document.getElementById('precinctSearchInput');
    const searchBtn = document.getElementById('searchBtn');
    if (!searchInput) return;

    async function lookupArea(areaName) {
      if (!areaName) return;
      try {
        const res = await fetch(`/api/stats?area=${encodeURIComponent(areaName)}`);
        const data = await res.json();
        if (data.success && data.region) {
          const areaEl = document.getElementById('currentAreaName');
          const reportedEl = document.getElementById('statReported');
          const indexEl = document.getElementById('statIndex');
          if (areaEl) areaEl.innerText = data.region.area;
          if (reportedEl) reportedEl.innerText = data.region.metrics.gross.toLocaleString();
          if (indexEl) indexEl.innerText = data.region.patrolIndex;
          showToast(`Telemetry loaded for ${data.region.area}`);
        }
      } catch (err) {
        showToast('Could not fetch regional stats from backend', 'error');
      }
    }

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && searchInput.value.trim()) {
        lookupArea(searchInput.value.trim());
      }
    });
    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        if (searchInput.value.trim()) lookupArea(searchInput.value.trim());
      });
    }

    // Make the 4 Core Infrastructure Pillar cards interactive links
    const pillarRoutes = {
      'Forensic Science Academy': '/forensic-academy',
      'Local Crime Heatmap & Stats': '/crime-statistics-area-dashboard',
      'Verified Incident News Wire': '/news-wire-safety-advisories',
      'Practical Prevention Guides': '/emergency-helplines'
    };
    document.querySelectorAll('h3').forEach((h3) => {
      const title = h3.textContent.trim();
      const target = pillarRoutes[title];
      if (target) {
        const card = h3.closest('.group');
        if (card) {
          card.classList.add('cursor-pointer');
          card.addEventListener('click', () => {
            window.location.href = target;
          });
        }
      }
    });
  }

  // ---------- Page 2: Crime Statistics Dashboard Controller ----------

  function initCrimeDashboard() {
    const queryInput = document.querySelector('input[placeholder*="Enter city, district"]');
    if (!queryInput) return;

    let currentScope = 'Last 30 Days';
    let currentArea = new URLSearchParams(window.location.search).get('area') || queryInput.value;
    let currentRegionData = null;
    let dayMode = 'day';

    // Locate key sections inside Dashboard
    const scopeButtons = Array.from(document.querySelectorAll('.inline-flex button')).filter((b) =>
      ['Last 30 Days', 'Q3 2024', 'Year-to-Date', '5-Year Trend'].includes(b.textContent.trim())
    );

    const kpiCards = document.querySelectorAll('.grid.grid-cols-1.sm\\:grid-cols-2.xl\\:grid-cols-4 > div');
    const breakdownContainer = document.querySelector('.space-y-space-sm');
    const breakdownCountLabel = Array.from(document.querySelectorAll('span')).find((s) =>
      s.textContent.includes('Active Records')
    );

    const mapWrapper = document.querySelector('[data-location]')?.closest('.relative.w-full.rounded');
    const mapBtns = Array.from(document.querySelectorAll('button')).filter((b) =>
      ['Overlay: Precinct Borders', 'Export CSV / GeoJSON', 'Recalibrate Pin', 'Launch Fullscreen GIS Workbench', 'Configure Alerts'].some((t) =>
        b.textContent.includes(t)
      )
    );

    const dayNightButtons = Array.from(document.querySelectorAll('button')).filter(
      (b) => b.textContent.includes('Daytime') || b.textContent.includes('Night')
    );

    function buildTrendSvgPaths(points) {
      // points is array of 12 numbers ~ 30..135 (lower y = higher in SVG viewbox 700x160)
      const stepX = 700 / (points.length - 1);
      const coords = points.map((y, i) => [Math.round(i * stepX), y]);
      const linePath = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x},${y}`).join(' ');
      const areaPath = `${linePath} L 700,160 L 0,160 Z`;
      return { linePath, areaPath };
    }

    function renderRegion(region, scopeName) {
      currentRegionData = region;
      const m = region.metrics;
      queryInput.value = region.area;

      // Update KPI Card 1 (Gross Volume)
      if (kpiCards[0]) {
        const valEl = kpiCards[0].querySelector('.font-headline-xl');
        const badgeEl = kpiCards[0].querySelector('span.bg-surface-container-high');
        const baseEl = kpiCards[0].querySelector('.pt-2 span:first-child');
        const rankEl = kpiCards[0].querySelector('.pt-2 span:last-child');
        if (valEl) valEl.textContent = m.gross.toLocaleString();
        if (badgeEl) badgeEl.innerHTML = `<span class="material-symbols-outlined text-[14px]">arrow_downward</span> ${escapeHtml(m.yoy)} YoY`;
        if (baseEl) baseEl.textContent = `Baseline: ${m.baseline.toLocaleString()} prev.`;
        if (rankEl) rankEl.textContent = `Rank: ${region.rank}`;
      }

      // Update KPI Card 2 (Ratio)
      if (kpiCards[1]) {
        const valEl = kpiCards[1].querySelector('.font-headline-xl');
        const badgeEl = kpiCards[1].querySelector('span.bg-surface-container-high');
        const bars = kpiCards[1].querySelectorAll('.h-2 > div');
        const propLbl = kpiCards[1].querySelector('.pt-2 span:first-child');
        const violLbl = kpiCards[1].querySelector('.pt-2 span:last-child');
        if (valEl) valEl.textContent = `${m.propertyPct}:${m.violentPct}`;
        if (badgeEl) badgeEl.textContent = `${m.propertyPct}% Non-Violent`;
        if (bars[0]) bars[0].style.width = `${m.propertyPct}%`;
        if (bars[1]) bars[1].style.width = `${m.violentPct}%`;
        if (propLbl) propLbl.innerHTML = `<span class="w-2 h-2 rounded-full bg-secondary"></span>Property: ${m.propertyCount.toLocaleString()}`;
        if (violLbl) violLbl.innerHTML = `<span class="w-2 h-2 rounded-full bg-error"></span>Violent: ${m.violentCount.toLocaleString()}`;
      }

      // Update KPI Card 3 (Clearance)
      if (kpiCards[2]) {
        const valEl = kpiCards[2].querySelector('.font-headline-xl');
        const bar = kpiCards[2].querySelector('.h-2 > div');
        if (valEl) valEl.textContent = `${region.clearanceRate}%`;
        if (bar) bar.style.width = `${region.clearanceRate}%`;
      }

      // Update KPI Card 4 (Dispatch)
      if (kpiCards[3]) {
        const valEl = kpiCards[3].querySelector('.font-headline-xl');
        const prioEl = kpiCards[3].querySelector('.pt-1 span:last-child');
        const unitsEl = kpiCards[3].querySelector('.pt-2 span:first-child');
        if (valEl) valEl.textContent = region.dispatchAvgMinutes;
        if (prioEl) prioEl.textContent = `Priority 1: ${region.priority1Minutes}m | Priority 2: ${region.priority2Minutes}m`;
        if (unitsEl) unitsEl.textContent = `Active Patrol Units: ${region.activeUnits}`;
      }

      // Update Trend Chart SVG
      const trendSvg = document.querySelector('svg[viewbox="0 0 700 160"]');
      if (trendSvg && Array.isArray(m.trend)) {
        const paths = trendSvg.querySelectorAll('path');
        const { linePath, areaPath } = buildTrendSvgPaths(m.trend);
        if (paths[1]) paths[1].setAttribute('d', areaPath);
        if (paths[2]) paths[2].setAttribute('d', linePath);
      }

      // Update Breakdown Matrix
      if (breakdownCountLabel) {
        breakdownCountLabel.textContent = `N = ${m.gross.toLocaleString()} Active Records (${scopeName})`;
      }
      if (breakdownContainer && Array.isArray(region.categories)) {
        const rows = breakdownContainer.children;
        region.categories.forEach((cat, i) => {
          if (!rows[i]) return;
          const labelSpan = rows[i].querySelector('span.text-on-surface');
          const statSpan = rows[i].querySelector('span.font-code-sm');
          const barDiv = rows[i].querySelector('.h-2 > div');
          if (labelSpan) {
            const icon = labelSpan.querySelector('.material-symbols-outlined')?.outerHTML || '';
            labelSpan.innerHTML = `${icon} ${escapeHtml(cat.name)}`;
          }
          if (statSpan) {
            const deltaClass = cat.delta.startsWith('+') ? 'text-error' : 'text-primary-fixed-dim';
            statSpan.innerHTML = `${cat.count.toLocaleString()} cases (${cat.pct}%) <span class="${deltaClass}">[${escapeHtml(cat.delta)}]</span>`;
          }
          if (barDiv) barDiv.style.width = `${cat.pct}%`;
        });
      }

      // Update Density Map metadata
      updateDensityOverlay();

      // Update Precinct HQ panel
      const hqTitle = Array.from(document.querySelectorAll('h3')).find((h) => h.textContent.includes('Precinct'));
      if (hqTitle && hqTitle.closest('.bg-surface-container-low')) {
        const panel = hqTitle.closest('.bg-surface-container-low');
        hqTitle.textContent = region.precinct;
        const addrSpan = panel.querySelector('.font-headline-sm.text-\\[15px\\]');
        if (addrSpan) addrSpan.textContent = region.address;
        const directEl = panel.querySelector('.text-primary.font-bold.tracking-wider');
        if (directEl) directEl.textContent = region.directPhone;
        const nonEmEl = panel.querySelector('.text-on-surface.font-bold.tracking-wider');
        if (nonEmEl) nonEmEl.textContent = region.nonEmergencyPhone;
        const liaisonName = panel.querySelector('.text-\\[13px\\]');
        const liaisonRole = panel.querySelector('.text-\\[11px\\]');
        const liaisonMail = panel.querySelector('a[href^="mailto:"]');
        if (liaisonName) liaisonName.textContent = region.liaison.name;
        if (liaisonRole) liaisonRole.textContent = region.liaison.role;
        if (liaisonMail) liaisonMail.setAttribute('href', `mailto:${region.liaison.email}`);
      }
    }

    function updateDensityOverlay() {
      if (!currentRegionData) return;
      const d = dayMode === 'night' ? currentRegionData.density.night : currentRegionData.density.day;
      if (mapWrapper) {
        const badges = mapWrapper.querySelectorAll('.top-2.left-2 span');
        if (badges[0]) badges[0].textContent = d.sectorLabel;
        if (badges[1]) badges[1].textContent = `GRID: ${currentRegionData.coordinates}`;
        const parentCard = mapWrapper.parentElement;
        const labels = parentCard.querySelectorAll('.mt-space-md span.font-code-sm');
        if (labels[0]) labels[0].textContent = d.high;
        if (labels[1]) labels[1].textContent = d.low;
      }
    }

    async function fetchAndRender(area, scope) {
      try {
        const res = await fetch(`/api/stats?area=${encodeURIComponent(area)}&scope=${encodeURIComponent(scope)}`);
        const data = await res.json();
        if (data.success && data.region) {
          currentArea = data.region.area;
          renderRegion(data.region, data.scope);
        }
      } catch (err) {
        showToast('Failed to load crime statistics from backend', 'error');
      }
    }

    // Wire Temporal Scope buttons
    scopeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        scopeButtons.forEach((b) => {
          b.classList.remove('bg-surface-container-highest', 'text-primary', 'font-semibold');
          b.classList.add('text-on-surface-variant');
        });
        btn.classList.add('bg-surface-container-highest', 'text-primary', 'font-semibold');
        btn.classList.remove('text-on-surface-variant');
        currentScope = btn.textContent.trim();
        fetchAndRender(queryInput.value.trim(), currentScope);
        showToast(`Scope switched to ${currentScope}`);
      });
    });

    // Wire Query Input Enter + Tune Icon
    queryInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        fetchAndRender(queryInput.value.trim(), currentScope);
        showToast('Jurisdiction telemetry updated');
      }
    });

    const tuneBtn = queryInput.closest('.bg-surface-container-lowest')?.querySelector('button');
    if (tuneBtn) {
      tuneBtn.addEventListener('click', () => {
        openCustomModal({
          title: 'Select Verified Metro Jurisdiction',
          icon: 'tune',
          ref: 'GEO-CAD // JURISDICTIONS',
          bodyHtml: `
            <p class="text-body-sm mb-2">Choose a pre-calibrated NIBRS jurisdiction to inspect live telemetry:</p>
            <div class="space-y-2">
              ${[
                'Metropolitan District 04 (Central Downtown & Tech Corridor)',
                'Chicago Metro - 1st District',
                'Downtown Precinct - Zone 4',
                'King County Regional Area',
                'Dallas Central Division'
              ]
                .map(
                  (name) =>
                    `<button type="button" data-pick-area="${escapeHtml(name)}" class="w-full text-left px-3 py-2.5 rounded bg-surface-container-low hover:bg-surface-container-high text-on-surface font-code-sm text-code-sm flex items-center justify-between"><span>${escapeHtml(name)}</span><span class="material-symbols-outlined text-primary text-[16px]">arrow_forward</span></button>`
                )
                .join('')}
            </div>
          `
        });
        document.querySelectorAll('[data-pick-area]').forEach((b) => {
          b.addEventListener('click', () => {
            const area = b.getAttribute('data-pick-area');
            closeCustomModal();
            fetchAndRender(area, currentScope);
            showToast(`Loaded ${area}`);
          });
        });
      });
    }

    // Wire Map & Toolbar Buttons
    mapBtns.forEach((btn) => {
      const txt = btn.textContent;
      if (txt.includes('Overlay: Precinct Borders')) {
        btn.addEventListener('click', () => {
          if (!mapWrapper) return;
          let overlay = mapWrapper.querySelector('.fkn-precinct-overlay');
          if (overlay) {
            overlay.remove();
            btn.classList.remove('ring-1', 'ring-primary-container', 'text-primary');
            showToast('Precinct border overlay hidden');
          } else {
            overlay = document.createElement('div');
            overlay.className = 'fkn-precinct-overlay';
            mapWrapper.appendChild(overlay);
            btn.classList.add('ring-1', 'ring-primary-container', 'text-primary');
            showToast('Precinct border overlay enabled');
          }
        });
      } else if (txt.includes('Export CSV / GeoJSON')) {
        btn.addEventListener('click', () => {
          const areaParam = encodeURIComponent(currentArea);
          const scopeParam = encodeURIComponent(currentScope);
          openCustomModal({
            title: 'Export Audited Crime Telemetry',
            icon: 'download',
            ref: 'EXPORT // NIBRS OPEN SCHEMA',
            bodyHtml: `
              <p class="text-body-sm">Download verified records for <strong>${escapeHtml(currentArea)}</strong> (${escapeHtml(currentScope)}):</p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <a href="/api/export/stats?format=csv&area=${areaParam}&scope=${scopeParam}" download
                  class="p-4 rounded bg-surface-container-low hover:bg-surface-container-high text-center block border border-outline-variant/30">
                  <span class="material-symbols-outlined text-primary text-[28px]">table_chart</span>
                  <div class="font-headline-sm text-on-surface mt-1">CSV Spreadsheet</div>
                  <div class="font-code-sm text-code-sm text-on-surface-variant">Excel & R compatible</div>
                </a>
                <a href="/api/export/stats?format=geojson&area=${areaParam}&scope=${scopeParam}" download
                  class="p-4 rounded bg-surface-container-low hover:bg-surface-container-high text-center block border border-outline-variant/30">
                  <span class="material-symbols-outlined text-secondary text-[28px]">public</span>
                  <div class="font-headline-sm text-on-surface mt-1">GeoJSON Vector</div>
                  <div class="font-code-sm text-code-sm text-on-surface-variant">QGIS / ArcGIS compatible</div>
                </a>
              </div>
            `
          });
        });
      } else if (txt.includes('Recalibrate Pin')) {
        btn.addEventListener('click', () => {
          fetchAndRender(queryInput.value.trim(), currentScope);
          showToast('Cadastral pin recalibrated via backend telemetry');
        });
      } else if (txt.includes('Launch Fullscreen GIS Workbench')) {
        btn.addEventListener('click', () => {
          const d = currentRegionData;
          openCustomModal({
            title: `GIS Tactical Workbench — ${d ? d.precinct : 'Precinct 04'}`,
            icon: 'map',
            ref: d ? `GRID // ${d.coordinates}` : 'GRID // ACTIVE',
            bodyHtml: `
              <div class="relative w-full h-64 rounded overflow-hidden bg-surface-container-lowest">
                <div class="w-full h-full bg-cover bg-center" style="background-image:url('https://lh3.googleusercontent.com/aida-public/AB6AXuDTtsklVForLeAQsLVYqRZCM1U9dcm_wQ5vQ2edn-gakBjfkoyVd0xZs_gOteHBUeaAH-AcxEGrAX6pUVxlgDJWjQSEIseoERY8CE4yr_cLpsVP_w4-ftsgQhOTp7l-4SRif56oPnk87UR7h9bxq7j000Mn7KFREbAIzHcStlDBbfKmBLAZ5QVy3yrGRVB0Rb7c6_ElxZj9fzGYg8knSvlobE9vBzMfx0GWCWZAw3U')"></div>
                <div class="fkn-precinct-overlay"></div>
              </div>
              <div class="grid grid-cols-2 gap-3 pt-2 font-code-sm text-code-sm">
                <div class="p-3 rounded bg-surface-container-low">
                  <div class="text-outline uppercase text-[10px]">High Density Cluster</div>
                  <div class="text-on-surface font-bold">${escapeHtml(d ? d.density[dayMode].high : 'Transit Hub Square')}</div>
                </div>
                <div class="p-3 rounded bg-surface-container-low">
                  <div class="text-outline uppercase text-[10px]">Low Density Belt</div>
                  <div class="text-on-surface font-bold">${escapeHtml(d ? d.density[dayMode].low : 'Tech Waterfront')}</div>
                </div>
              </div>
            `,
            footerHtml: `<a href="/api/export/stats?format=geojson&area=${encodeURIComponent(currentArea)}" download class="px-4 py-1.5 rounded bg-primary-container text-on-primary-container font-label-md text-label-md font-bold">DOWNLOAD GEOJSON</a>`
          });
        });
      } else if (txt.includes('Configure Alerts')) {
        btn.addEventListener('click', () => openSubscribeModal(currentArea));
      }
    });

    // Wire Day/Night toggle
    dayNightButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        dayNightButtons.forEach((b) => {
          b.classList.remove('bg-surface-container-highest', 'text-primary', 'font-semibold');
          b.classList.add('text-on-surface-variant');
        });
        btn.classList.add('bg-surface-container-highest', 'text-primary', 'font-semibold');
        btn.classList.remove('text-on-surface-variant');
        dayMode = btn.textContent.includes('Night') ? 'night' : 'day';
        updateDensityOverlay();
        showToast(`Switched spatial cluster view to ${dayMode === 'night' ? 'Nighttime (18-06h)' : 'Daytime (06-18h)'}`);
      });
    });

    // Wire NIBRS Spec & OpenGov API links + CALL 911 NOW
    document.querySelectorAll('a').forEach((a) => {
      const txt = a.textContent.trim();
      if (txt.includes('NIBRS Spec') || txt.includes('OpenGov API')) {
        a.addEventListener('click', (e) => {
          e.preventDefault();
          openCustomModal({
            title: 'FKN OpenGov & NIBRS API Schema',
            icon: 'api',
            ref: 'REST API // v2.0.0',
            bodyHtml: `
              <p class="text-body-sm">Query audited forensic crime datasets programmatically from the FKN backend:</p>
              <pre class="bg-surface-container-lowest p-3 rounded text-primary font-code-sm overflow-x-auto">GET /api/stats?area=District+04&amp;scope=Last+30+Days
GET /api/export/stats?format=csv&amp;area=Chicago
GET /api/export/stats?format=geojson&amp;area=Dallas</pre>
            `,
            footerHtml: '<a href="/api/stats" target="_blank" class="px-4 py-1.5 rounded bg-primary-container text-on-primary-container font-label-md text-label-md font-bold">OPEN LIVE JSON</a>'
          });
        });
      } else if (txt === 'CALL 911 NOW') {
        a.setAttribute('href', '/emergency-helplines');
      }
    });

    fetchAndRender(currentArea, currentScope);
  }

  // ---------- Page 3: Emergency Helplines Controller ----------

  function initEmergencyHelplines() {
    const grid = document.getElementById('helpline-cards-grid');
    if (!grid) return;

    // 1. Share button feedback toast
    grid.querySelectorAll('button').forEach((btn) => {
      if ((btn.getAttribute('title') || '').includes('Copy')) {
        btn.addEventListener('click', () => {
          showToast('IC3 Secure Portal link copied to clipboard');
        });
      }
      if (btn.textContent.includes('Tip Report')) {
        btn.addEventListener('click', () => openTipModal('Child Helpline & Missing Exploitation Bureau'));
      }
    });

    // 2. Download SOP Field Kit button
    document.querySelectorAll('button').forEach((btn) => {
      if (btn.textContent.includes('Download SOP Field Kit')) {
        btn.addEventListener('click', () => {
          window.location.href = '/api/downloads/sop-kit';
          showToast('Downloading Forensic Evidence Preservation SOP Field Kit');
        });
      }
    });

    // 3. Quick Exit Shortcut (ESC x2 within 800ms)
    let lastEsc = 0;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const now = Date.now();
        if (now - lastEsc < 800) {
          window.location.replace('https://www.google.com');
        }
        lastEsc = now;
      }
    });
  }

  // ---------- Page 4: Forensic Academy Controller ----------

  function initForensicAcademy() {
    const searchEl = document.getElementById('academy-search');
    if (!searchEl) return;

    // Override alert()-based inspectCellTower with clean inline telemetry readout
    window.inspectCellTower = function () {
      const dot = document.getElementById('crime-scene-dot');
      const alertBox = document.getElementById('cell-alert');
      if (dot) dot.classList.toggle('animate-ping');
      if (alertBox) {
        alertBox.classList.remove('hidden');
        alertBox.innerHTML = '<strong>TIMING ADVANCE TELEMETRY:</strong> Handset propagation delay = 4.8 microseconds. Corroborates sector distance between 1,200m and 1,440m from Antenna Tower 9104 (not pinpoint room GPS).';
      }
      showToast('Cell Tower Timing Advance vector computed');
    };

    // Inject Certification Quiz Trigger into Academy Hero
    const heroContainer = searchEl.closest('.relative.z-10');
    if (heroContainer && !document.getElementById('fkn-start-quiz-btn')) {
      const quizBar = document.createElement('div');
      quizBar.className = 'pt-2 flex flex-wrap items-center gap-3';
      quizBar.innerHTML = `
        <button id="fkn-start-quiz-btn" type="button"
          class="px-4 py-2 rounded bg-surface-container-highest hover:bg-primary-container hover:text-on-primary-container text-primary font-code-sm text-code-sm uppercase tracking-wider font-semibold transition-all flex items-center gap-2">
          <span class="material-symbols-outlined text-[16px]">quiz</span>
          <span>Take Forensic Standards Knowledge Check</span>
        </button>
      `;
      heroContainer.appendChild(quizBar);
      quizBar.querySelector('#fkn-start-quiz-btn').addEventListener('click', openAcademyQuizModal);
    }
  }

  async function openAcademyQuizModal() {
    try {
      const res = await fetch('/api/academy');
      const data = await res.json();
      const questions = data.quiz || [];
      if (!questions.length) return;

      const questionsHtml = questions
        .map(
          (q, idx) => `
          <div class="p-3 rounded bg-surface-container-low space-y-2">
            <div class="font-headline-sm text-[14px] text-on-surface font-semibold">${idx + 1}. ${escapeHtml(q.question)}</div>
            <div class="space-y-1.5">
              ${q.options
                .map(
                  (opt, oIdx) => `
                <label class="flex items-start gap-2 text-body-sm text-on-surface-variant hover:text-on-surface cursor-pointer">
                  <input type="radio" name="${escapeHtml(q.id)}" value="${oIdx}" required class="mt-1 accent-cyan-400" />
                  <span>${escapeHtml(opt)}</span>
                </label>
              `
                )
                .join('')}
            </div>
            <div id="quiz-exp-${escapeHtml(q.id)}" class="text-code-sm font-code-sm hidden"></div>
          </div>
        `
        )
        .join('');

      openCustomModal({
        title: 'Forensic Standards Knowledge Check',
        icon: 'school',
        ref: 'ACADEMY // ISO-17025 CERTIFICATION',
        bodyHtml: `
          <form id="fkn-academy-quiz-form" class="space-y-3">
            ${questionsHtml}
            <div id="fkn-quiz-summary" class="text-code-sm font-code-sm"></div>
            <button type="submit" class="w-full py-2.5 rounded bg-primary-container text-on-primary-container font-label-md text-label-md uppercase font-bold">
              Grade Assessment
            </button>
          </form>
        `
      });

      const form = document.getElementById('fkn-academy-quiz-form');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const answers = {};
        for (const [k, v] of fd.entries()) {
          answers[k] = Number(v);
        }
        const gradeRes = await fetch('/api/academy/quiz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ answers })
        });
        const graded = await gradeRes.json();
        graded.results.forEach((r) => {
          const exp = document.getElementById(`quiz-exp-${r.id}`);
          if (exp) {
            exp.classList.remove('hidden');
            exp.className = `text-code-sm font-code-sm mt-1 p-2 rounded bg-surface-container-lowest ${r.correct ? 'text-primary' : 'text-error'}`;
            exp.textContent = `${r.correct ? '✓ Correct:' : '✗ Incorrect:'} ${r.explanation}`;
          }
        });
        const sumEl = document.getElementById('fkn-quiz-summary');
        sumEl.innerHTML = `<div class="p-3 rounded bg-surface-container text-on-surface font-bold">Score: ${graded.score}/${graded.total} (${graded.percentage}%) — ${graded.passed ? 'CERTIFIED PASS' : 'REVIEW RECOMMENDED'}</div>`;
        showToast(`Assessment graded: ${graded.score}/${graded.total} (${graded.percentage}%)`);
      });
    } catch (err) {
      showToast('Could not load Academy quiz from backend', 'error');
    }
  }

  // ---------- Page 5: News Wire & Safety Advisories Controller ----------

  function initNewsWire() {
    const filterTabs = document.getElementById('filterTabs');
    if (!filterTabs) return;

    const articles = Array.from(document.querySelectorAll('main article'));
    const categoryTags = ['police forensic', 'cyber urgent', 'forensic', 'community', 'urgent police'];
    articles.forEach((art, idx) => {
      if (categoryTags[idx]) art.setAttribute('data-category', categoryTags[idx]);
    });

    const displayCounter = Array.from(document.querySelectorAll('span')).find((s) =>
      s.textContent.includes('DISPLAYING')
    );

    let advisoriesCache = [];
    fetch('/api/advisories')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.data)) advisoriesCache = d.data;
      })
      .catch(() => {});

    // 1. Category Filter Tabs
    filterTabs.querySelectorAll('.filter-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const cat = tab.getAttribute('data-category') || 'all';
        let visible = 0;
        articles.forEach((art) => {
          const cats = art.getAttribute('data-category') || '';
          const show = cat === 'all' || cats.includes(cat);
          art.classList.toggle('hidden', !show);
          if (show) visible++;
        });
        if (displayCounter) {
          displayCounter.textContent = `DISPLAYING ${visible} OF ${articles.length} VERIFIED ENTRIES`;
        }
      });
    });

    // 2. Jurisdiction Select + Refresh Sync button
    const jurSelect = document.getElementById('jurisdictionSelect');
    const syncBtn = jurSelect?.parentElement?.querySelector('button[title="Refresh local feed"]');
    async function refreshAdvisories() {
      const jur = jurSelect ? jurSelect.value : '';
      try {
        const res = await fetch(`/api/advisories?jurisdiction=${encodeURIComponent(jur)}`);
        const data = await res.json();
        if (data.success) {
          advisoriesCache = data.data;
          showToast(`Synced ${data.total} verified advisories for ${jur}`);
        }
      } catch (_) {
        showToast('Could not sync advisories feed', 'error');
      }
    }
    if (jurSelect) jurSelect.addEventListener('change', refreshAdvisories);
    if (syncBtn) syncBtn.addEventListener('click', refreshAdvisories);

    // 3. Article Detail Links ("View Full Telemetry", "Domain Blocklist & IoCs", "Read Forensic Breakdown")
    articles.forEach((art, idx) => {
      art.querySelectorAll('a').forEach((link) => {
        const txt = link.textContent.trim();
        if (txt.includes('Download Checklist')) {
          link.setAttribute('href', '/api/downloads/cpted-checklist');
          link.setAttribute('download', '');
          link.addEventListener('click', () => showToast('Downloading CPTED Safety Checklist'));
        } else if (
          txt.includes('View Full Telemetry') ||
          txt.includes('Domain Blocklist') ||
          txt.includes('Read Forensic Breakdown')
        ) {
          link.addEventListener('click', (e) => {
            e.preventDefault();
            const title = art.querySelector('h4')?.textContent.trim() || 'Investigative Bulletin';
            const adv = advisoriesCache[idx + 1] || advisoriesCache[idx] || {};
            const iocsHtml = Array.isArray(adv.iocs)
              ? `<div class="bg-surface-container-lowest p-3 rounded font-code-sm text-code-sm space-y-1"><div class="text-primary font-bold uppercase mb-1">Verified Indicators &amp; Telemetry:</div>${adv.iocs
                  .map((i) => `<div class="text-on-surface">• ${escapeHtml(i)}</div>`)
                  .join('')}</div>`
              : '';
            openCustomModal({
              title,
              icon: 'satellite_alt',
              ref: adv.caseRef || 'FKN // AUDIT LEDGER',
              bodyHtml: `
                <p class="text-on-surface">${escapeHtml(adv.details || art.querySelector('p')?.textContent.trim() || '')}</p>
                ${iocsHtml}
              `
            });
          });
        }
      });
    });

    // 4. File Emergency Incident Report button
    document.querySelectorAll('button').forEach((btn) => {
      if (btn.textContent.includes('File Emergency Incident Report')) {
        btn.addEventListener('click', openIncidentReportModal);
      }
    });

    // 5. Submit PGP Tip link
    document.querySelectorAll('a').forEach((a) => {
      if (a.textContent.includes('Submit PGP Tip')) {
        a.addEventListener('click', (e) => {
          e.preventDefault();
          openTipModal('Anonymous PGP Tip Matrix');
        });
      }
    });

    // 6. Pagination buttons (Previous Batch / Load Next Advisories)
    let page = 1;
    document.querySelectorAll('button').forEach((btn) => {
      const txt = btn.textContent.trim();
      if (txt === 'Previous Batch' || txt === 'Load Next Advisories') {
        btn.addEventListener('click', async () => {
          page = txt === 'Load Next Advisories' ? Math.min(2, page + 1) : Math.max(1, page - 1);
          const res = await fetch(`/api/advisories?page=${page}&limit=4`);
          const data = await res.json();
          const pageLabel = btn.parentElement.querySelector('span');
          if (pageLabel) pageLabel.textContent = `Page ${data.page} of ${data.totalPages}`;
          showToast(`Loaded advisory batch ${data.page} of ${data.totalPages} (${data.count} items)`);
        });
      }
    });

    // 7. Wire Subscription Form to real Backend POST /api/subscribe
    const oldSubForm = document.getElementById('subscribeForm');
    if (oldSubForm) {
      const newSubForm = oldSubForm.cloneNode(true);
      oldSubForm.parentNode.replaceChild(newSubForm, oldSubForm);

      newSubForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const contactInput = newSubForm.querySelector('input');
        const radiusSelect = newSubForm.querySelector('select');
        const submitBtn = newSubForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;

        submitBtn.innerHTML = '<span class="material-symbols-outlined text-[18px] animate-spin">refresh</span> Subscribing...';
        try {
          const res = await fetch('/api/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contact: contactInput ? contactInput.value.trim() : '',
              radius: radiusSelect ? radiusSelect.value : 'District-Wide (5 Miles)',
              jurisdiction: jurSelect ? jurSelect.value : 'Metropolitan District 04'
            })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Failed to subscribe');

          submitBtn.innerHTML = '<span class="material-symbols-outlined text-[18px]">done</span> Subscription Active';
          submitBtn.classList.remove('bg-primary-container', 'text-on-primary-container');
          submitBtn.classList.add('bg-primary', 'text-on-primary');
          showToast(`Alert feed activated (${data.subscription.id})`);
          newSubForm.reset();
        } catch (err) {
          submitBtn.innerHTML = originalText;
          showToast(err.message, 'error');
          return;
        }

        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.classList.add('bg-primary-container', 'text-on-primary-container');
          submitBtn.classList.remove('bg-primary', 'text-on-primary');
        }, 3000);
      });
    }
  }

  // ---------- Boot ----------

  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initGlobalHeaderAndFooter();
    syncBackendHealth();

    initHomeHub();
    initCrimeDashboard();
    initEmergencyHelplines();
    initForensicAcademy();
    initNewsWire();
  });
})();
