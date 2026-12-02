/**
 * Seed dataset for the Forensic Knowledge Network (FKN) Backend.
 * Provides empirical crime statistics, verified helplines, safety advisories,
 * and accredited forensic academy modules.
 */

module.exports = {
  telemetry: {
    status: 'online',
    node: 'SYS.NODE // ACTIVE FEED 09',
    defcon: 'LEVEL 4 // STABLE',
    telemetryMode: 'Real-time national aggregation active',
    activeJurisdictions: 3842,
    dnaAccuracy: '99.98%',
    avgDispatch: '4.2m',
    auditStandard: 'ISO/IEC 17025 & NIST SP 800-61'
  },

  regions: [
    {
      id: 'd04-metro',
      area: 'Metropolitan District 04 (Central Downtown & Tech Corridor)',
      aliases: ['district 04', 'downtown', 'central', 'seattle', 'metro 04', '98101', 'tech corridor'],
      precinct: 'Precinct 04 Headquarters',
      address: '510 5th Avenue South, Suite 100',
      directPhone: '(206) 555-0194',
      nonEmergencyPhone: '(206) 555-0100',
      liaison: { name: 'Capt. Marcus Vance', role: 'Community Liaison Officer // Div 4', email: 'liaison.d04@fkn.internal' },
      coordinates: '47.6062° N, 122.3321° W',
      rank: '4/12 Metro',
      patrolIndex: '8.6 / 10',
      dispatchAvgMinutes: 5.2,
      priority1Minutes: 3.4,
      priority2Minutes: 7.1,
      activeUnits: 18,
      clearanceRate: 68.4,
      nationalBenchmark: 52.8,
      scopes: {
        'Last 30 Days': { gross: 1418, baseline: 1480, yoy: '-4.2%', propertyPct: 84, violentPct: 16, propertyCount: 1191, violentCount: 227, trend: [110, 115, 85, 80, 75, 95, 70, 45, 60, 50, 40, 38] },
        'Q3 2024': { gross: 4190, baseline: 4410, yoy: '-5.0%', propertyPct: 85, violentPct: 15, propertyCount: 3562, violentCount: 628, trend: [105, 100, 92, 88, 76, 82, 74, 65, 58, 52, 48, 44] },
        'Year-to-Date': { gross: 11240, baseline: 11890, yoy: '-5.5%', propertyPct: 83, violentPct: 17, propertyCount: 9329, violentCount: 1911, trend: [118, 108, 98, 90, 82, 78, 72, 68, 60, 56, 48, 42] },
        '5-Year Trend': { gross: 58420, baseline: 64100, yoy: '-8.9%', propertyPct: 82, violentPct: 18, propertyCount: 47904, violentCount: 10516, trend: [130, 122, 114, 106, 98, 90, 84, 78, 70, 62, 54, 46] }
      },
      categories: [
        { name: 'Vehicle Tampering & Larceny', count: 512, pct: 36.1, delta: '-6.4%', color: 'bg-secondary-container' },
        { name: 'Retail & Commercial Shoplifting', count: 348, pct: 24.5, delta: '+1.2%', color: 'bg-secondary' },
        { name: 'Digital Fraud & Point-of-Sale Scams', count: 226, pct: 15.9, delta: '+4.8%', color: 'bg-primary-container' },
        { name: 'Residential Unlawful Entry', count: 174, pct: 12.3, delta: '-8.9%', color: 'bg-on-surface-variant' },
        { name: 'Aggravated & Physical Assault', count: 158, pct: 11.2, delta: '-11.3%', color: 'bg-error' }
      ],
      density: {
        day: { high: 'Transit Hub Square (4th & Pike)', low: 'Tech Waterfront Boulevard', sectorLabel: 'PRECINCT 04 SECTOR B // DAYSHIFT (06-18H)' },
        night: { high: 'Entertainment & Rail Corridor (2nd Ave)', low: 'Civic Harbor Promenade', sectorLabel: 'PRECINCT 04 SECTOR B // NIGHTWATCH (18-06H)' }
      }
    },
    {
      id: 'chi-01',
      area: 'Chicago Metro - 1st District',
      aliases: ['chicago', 'chicago metro', '1st district', '60601', 'loop'],
      precinct: '1st District Central Command',
      address: '1718 S State St, Chicago, IL',
      directPhone: '(312) 555-0148',
      nonEmergencyPhone: '(312) 555-0111',
      liaison: { name: 'Cmdr. Elena Rostova', role: 'District 01 Liaison // Tactical Ops', email: 'liaison.chi01@fkn.internal' },
      coordinates: '41.8781° N, 87.6298° W',
      rank: '3/22 Districts',
      patrolIndex: '8.8 / 10',
      dispatchAvgMinutes: 4.6,
      priority1Minutes: 3.1,
      priority2Minutes: 6.4,
      activeUnits: 24,
      clearanceRate: 71.2,
      nationalBenchmark: 52.8,
      scopes: {
        'Last 30 Days': { gross: 1418, baseline: 1510, yoy: '-6.1%', propertyPct: 81, violentPct: 19, propertyCount: 1149, violentCount: 269, trend: [115, 112, 98, 90, 84, 88, 76, 62, 58, 50, 44, 40] },
        'Q3 2024': { gross: 4320, baseline: 4590, yoy: '-5.9%', propertyPct: 80, violentPct: 20, propertyCount: 3456, violentCount: 864, trend: [112, 105, 96, 92, 85, 79, 72, 68, 60, 54, 49, 45] },
        'Year-to-Date': { gross: 12180, baseline: 12980, yoy: '-6.2%', propertyPct: 81, violentPct: 19, propertyCount: 9866, violentCount: 2314, trend: [120, 110, 102, 94, 88, 82, 75, 66, 58, 52, 46, 42] },
        '5-Year Trend': { gross: 61200, baseline: 67800, yoy: '-9.7%', propertyPct: 79, violentPct: 21, propertyCount: 48348, violentCount: 12852, trend: [135, 126, 118, 110, 100, 92, 84, 76, 68, 60, 52, 44] }
      },
      categories: [
        { name: 'Cyber & Wire Impersonation', count: 430, pct: 30.3, delta: '+2.4%', color: 'bg-primary-container' },
        { name: 'Commercial Retail Loss', count: 382, pct: 26.9, delta: '-3.1%', color: 'bg-secondary' },
        { name: 'Transit & Commuter Theft', count: 294, pct: 20.7, delta: '-7.5%', color: 'bg-secondary-container' },
        { name: 'Property & Burglary', count: 186, pct: 13.1, delta: '-9.2%', color: 'bg-on-surface-variant' },
        { name: 'Violent & Aggravated Incidents', count: 126, pct: 8.9, delta: '-12.8%', color: 'bg-error' }
      ],
      density: {
        day: { high: 'Loop Financial & Union Station', low: 'Museum Campus North', sectorLabel: 'CHICAGO 01 // DAYLIGHT CORRIDOR' },
        night: { high: 'Riverfront Transit Plaza', low: 'Grant Park Perimeter', sectorLabel: 'CHICAGO 01 // NIGHT PATROL' }
      }
    },
    {
      id: 'downtown-z4',
      area: 'Downtown Precinct - Zone 4',
      aliases: ['downtown precinct', 'zone 4', 'metro south', 'precinct 01'],
      precinct: 'Zone 4 Tactical Precinct',
      address: '240 Civic Center Plaza',
      directPhone: '(206) 555-0177',
      nonEmergencyPhone: '(206) 555-0122',
      liaison: { name: 'Lt. David K. Mercer', role: 'Zone 4 Operations Liaison', email: 'liaison.z4@fkn.internal' },
      coordinates: '47.6101° N, 122.3421° W',
      rank: '2/12 Metro',
      patrolIndex: '9.1 / 10',
      dispatchAvgMinutes: 4.1,
      priority1Minutes: 2.8,
      priority2Minutes: 5.9,
      activeUnits: 21,
      clearanceRate: 74.8,
      nationalBenchmark: 52.8,
      scopes: {
        'Last 30 Days': { gross: 892, baseline: 970, yoy: '-8.1%', propertyPct: 88, violentPct: 12, propertyCount: 785, violentCount: 107, trend: [95, 92, 84, 78, 72, 68, 64, 58, 52, 46, 40, 34] },
        'Q3 2024': { gross: 2680, baseline: 2910, yoy: '-7.9%', propertyPct: 87, violentPct: 13, propertyCount: 2332, violentCount: 348, trend: [98, 94, 88, 82, 76, 70, 64, 60, 54, 48, 42, 38] },
        'Year-to-Date': { gross: 7840, baseline: 8510, yoy: '-7.9%', propertyPct: 88, violentPct: 12, propertyCount: 6899, violentCount: 941, trend: [104, 96, 88, 82, 76, 72, 66, 60, 54, 48, 44, 36] },
        '5-Year Trend': { gross: 41200, baseline: 46800, yoy: '-12.0%', propertyPct: 86, violentPct: 14, propertyCount: 35432, violentCount: 5768, trend: [118, 110, 102, 94, 86, 80, 74, 68, 62, 54, 48, 38] }
      },
      categories: [
        { name: 'Property & Parcel Interception', count: 324, pct: 36.3, delta: '-9.4%', color: 'bg-secondary-container' },
        { name: 'Digital Point-of-Sale Fraud', count: 218, pct: 24.4, delta: '+1.8%', color: 'bg-primary-container' },
        { name: 'Commercial Shoplifting', count: 162, pct: 18.2, delta: '-5.6%', color: 'bg-secondary' },
        { name: 'Vehicle Break-Ins', count: 108, pct: 12.1, delta: '-11.0%', color: 'bg-on-surface-variant' },
        { name: 'Physical / Assault Incidents', count: 80, pct: 9.0, delta: '-14.2%', color: 'bg-error' }
      ],
      density: {
        day: { high: 'Commerce Arcade Row', low: 'Civic Botanical Park', sectorLabel: 'ZONE 4 // DAYTIME SECTOR' },
        night: { high: 'Central Ferry Terminal', low: 'Municipal Arts District', sectorLabel: 'ZONE 4 // NIGHT SECTOR' }
      }
    },
    {
      id: 'king-county',
      area: 'King County Regional Area',
      aliases: ['king county', 'king', 'regional', 'highlands'],
      precinct: 'King County Regional Taskforce',
      address: '500 4th Avenue, Seattle, WA',
      directPhone: '(206) 555-0165',
      nonEmergencyPhone: '(206) 555-0133',
      liaison: { name: 'Capt. Priya Nair', role: 'Regional Forensic Data Liaison', email: 'liaison.kc@fkn.internal' },
      coordinates: '47.5480° N, 121.9836° W',
      rank: '5/12 Metro',
      patrolIndex: '7.9 / 10',
      dispatchAvgMinutes: 6.1,
      priority1Minutes: 3.9,
      priority2Minutes: 8.2,
      activeUnits: 32,
      clearanceRate: 64.5,
      nationalBenchmark: 52.8,
      scopes: {
        'Last 30 Days': { gross: 2104, baseline: 2180, yoy: '-3.5%', propertyPct: 82, violentPct: 18, propertyCount: 1725, violentCount: 379, trend: [120, 114, 108, 100, 96, 92, 86, 80, 74, 68, 62, 54] },
        'Q3 2024': { gross: 6210, baseline: 6420, yoy: '-3.3%', propertyPct: 82, violentPct: 18, propertyCount: 5092, violentCount: 1118, trend: [118, 112, 106, 98, 92, 88, 82, 78, 72, 66, 60, 56] },
        'Year-to-Date': { gross: 18940, baseline: 19620, yoy: '-3.5%', propertyPct: 81, violentPct: 19, propertyCount: 15341, violentCount: 3599, trend: [124, 116, 108, 102, 96, 90, 84, 78, 72, 68, 62, 56] },
        '5-Year Trend': { gross: 96400, baseline: 102500, yoy: '-6.0%', propertyPct: 80, violentPct: 20, propertyCount: 77120, violentCount: 19280, trend: [132, 126, 120, 114, 108, 100, 94, 88, 80, 74, 66, 58] }
      },
      categories: [
        { name: 'Vehicle Theft & Catalytic Larceny', count: 742, pct: 35.3, delta: '-4.8%', color: 'bg-secondary-container' },
        { name: 'SMS Utility & Phishing Scams', count: 484, pct: 23.0, delta: '+6.1%', color: 'bg-primary-container' },
        { name: 'Commercial / Logistics Theft', count: 390, pct: 18.5, delta: '-2.0%', color: 'bg-secondary' },
        { name: 'Residential Burglary', count: 298, pct: 14.2, delta: '-7.4%', color: 'bg-on-surface-variant' },
        { name: 'Violent Incidents', count: 190, pct: 9.0, delta: '-9.1%', color: 'bg-error' }
      ],
      density: {
        day: { high: 'I-5 South Interchange Hub', low: 'Eastside Tech Reserve', sectorLabel: 'KING COUNTY // REGIONAL DAY' },
        night: { high: 'Regional Rail Junction', low: 'Bellevue Greenway', sectorLabel: 'KING COUNTY // REGIONAL NIGHT' }
      }
    },
    {
      id: 'dallas-central',
      area: 'Dallas Central Division',
      aliases: ['dallas', 'dallas central', '75201', 'texas'],
      precinct: 'Dallas Central Patrol Division',
      address: '334 S Hall St, Dallas, TX',
      directPhone: '(214) 555-0188',
      nonEmergencyPhone: '(214) 555-0109',
      liaison: { name: 'Sgt. Mateo Alvarez', role: 'Central Division Forensics Liaison', email: 'liaison.dal@fkn.internal' },
      coordinates: '32.7767° N, 96.7970° W',
      rank: '6/14 Divisions',
      patrolIndex: '8.4 / 10',
      dispatchAvgMinutes: 4.9,
      priority1Minutes: 3.3,
      priority2Minutes: 6.8,
      activeUnits: 20,
      clearanceRate: 66.9,
      nationalBenchmark: 52.8,
      scopes: {
        'Last 30 Days': { gross: 1640, baseline: 1715, yoy: '-4.4%', propertyPct: 83, violentPct: 17, propertyCount: 1361, violentCount: 279, trend: [112, 108, 100, 92, 86, 82, 74, 68, 62, 56, 50, 44] },
        'Q3 2024': { gross: 4820, baseline: 5040, yoy: '-4.4%', propertyPct: 83, violentPct: 17, propertyCount: 4001, violentCount: 819, trend: [114, 106, 98, 90, 84, 80, 74, 68, 60, 56, 50, 46] },
        'Year-to-Date': { gross: 14120, baseline: 14850, yoy: '-4.9%', propertyPct: 82, violentPct: 18, propertyCount: 11578, violentCount: 2542, trend: [118, 110, 104, 96, 90, 84, 78, 70, 64, 58, 52, 46] },
        '5-Year Trend': { gross: 72100, baseline: 78500, yoy: '-8.2%', propertyPct: 81, violentPct: 19, propertyCount: 58401, violentCount: 13699, trend: [128, 120, 112, 104, 96, 88, 82, 76, 68, 60, 54, 48] }
      },
      categories: [
        { name: 'Vehicle Break-In & VIN Cloning', count: 560, pct: 34.1, delta: '-5.2%', color: 'bg-secondary-container' },
        { name: 'Identity & Financial Spoofing', count: 410, pct: 25.0, delta: '+3.1%', color: 'bg-primary-container' },
        { name: 'Commercial Property Theft', count: 312, pct: 19.0, delta: '-4.1%', color: 'bg-secondary' },
        { name: 'Residential Intrusion', count: 218, pct: 13.3, delta: '-7.8%', color: 'bg-on-surface-variant' },
        { name: 'Aggravated Incidents', count: 140, pct: 8.6, delta: '-10.5%', color: 'bg-error' }
      ],
      density: {
        day: { high: 'Main Street Financial District', low: 'Arts Plaza North', sectorLabel: 'DALLAS CENTRAL // DAY SHIFT' },
        night: { high: 'Deep Ellum Transit Perimeter', low: 'Trinity River Overlook', sectorLabel: 'DALLAS CENTRAL // NIGHT SHIFT' }
      }
    }
  ],

  helplines: [
    {
      id: 'hl-cyber',
      category: 'cyber',
      dept: 'DEPT // CYBER-FIN',
      badge: 'CERTIFIED HOTLINE',
      name: 'National Cyber Financial Fraud & Identity Theft',
      description: 'Immediate financial asset freezing, crypto siphon tracking, and direct liaison with the FBI Internet Crime Complaint Center (IC3).',
      number: '1930 / 1-877-382-4357',
      dialCode: '1930',
      availability: '24/7/365 • Golden Hour Fast Track',
      portal: 'https://www.ic3.gov'
    },
    {
      id: 'hl-women',
      category: 'women',
      dept: 'DEPT // CRISIS-INTERCEPT',
      badge: '100% ANONYMOUS',
      name: 'Women’s Helpline & Domestic Safety Network',
      description: 'Confidential emergency shelter dispatch, trauma-informed counselors, multi-lingual interpreters (200+ languages), and protective order assistance.',
      number: '1091 / 1-800-799-7233',
      dialCode: '18007997233',
      smsLine: "Text 'START' to 88788",
      availability: '24/7/365 • Multilingual Support',
      portal: null
    },
    {
      id: 'hl-child',
      category: 'child',
      dept: 'BUREAU // MINOR-PROTECT',
      badge: 'AMBER SYNCED',
      name: 'Child Helpline & Missing Exploitation Bureau',
      description: 'Active runaway protection, runaway trace, AMBER Alert integration, and real-time intervention for minors experiencing immediate abuse or neglect.',
      number: '1098 / 1-800-843-5678',
      dialCode: '1098',
      availability: '24/7/365 • Zero Toll Fee',
      portal: 'https://www.missingkids.org'
    },
    {
      id: 'hl-senior',
      category: 'senior',
      dept: 'DEPT // ELDER-ADVOCACY',
      badge: 'APS CONNECTED',
      name: 'Senior Citizen Helpline & Elder Abuse Support',
      description: 'Protection against elder financial predation, conservatorship extortion, physical neglect, and immediate Adult Protective Services (APS) coordination.',
      number: '14567 / 1-800-677-1116',
      dialCode: '14567',
      availability: '24/7/365 • National & Inter-County',
      portal: null
    },
    {
      id: 'hl-disaster',
      category: 'disaster',
      dept: 'AGENCY // CIVIL-DEFENSE',
      badge: 'NDRF / FEMA NODE',
      name: 'Disaster Management & Weather Evacuation',
      description: 'Flash flood rescues, seismic event alerts, hazardous chemical spills, wildland fire perimeter updates, and immediate evacuation transport routes.',
      number: '1070 / 1077 / FEMA',
      dialCode: '1070',
      availability: '24/7/365 • Shortwave 162.4 MHz',
      portal: null
    },
    {
      id: 'hl-health',
      category: 'health',
      dept: 'TOX-LAB // BIO-CHEM',
      badge: 'SPECIALIST ON CALL',
      name: 'Poison Control & Substance Toxicology Hub',
      description: 'Instant antidotal protocols for accidental ingestion, chemical splash, synthetic opioid overdose, pediatric poisoning, and venoms.',
      number: '1-800-222-1222',
      dialCode: '18002221222',
      availability: '24/7/365 • Toxicology Specialists',
      portal: null
    },
    {
      id: 'hl-legal',
      category: 'legal',
      dept: 'CIVIL RIGHTS // JUDICIAL ACCESS',
      badge: 'CONSTITUTIONAL MANDATE',
      name: 'National Legal Services Authority & Public Defender Liaison',
      description: '24/7 free legal defense representation for detainees, crime victims without counsel, custodial interrogation rights assertion, and legal aid petitions.',
      number: '15100 / 1-800-COURT-AID',
      dialCode: '15100',
      availability: '24/7/365 • Immediate Counsel',
      portal: null
    }
  ],

  advisories: [
    {
      id: 'ADV-2025-0994-CYB',
      category: 'urgent',
      categories: ['urgent', 'cyber'],
      level: 'CRITICAL',
      jurisdiction: 'Metropolitan District 04 (Central Core)',
      source: 'Inter-Agency Financial Crimes Taskforce',
      timeAgo: '32 mins ago',
      date: '2025-05-18',
      tag: 'REGIONAL THREAT ADVISORY LEVEL 4',
      title: 'Coordinated Deepfake Audio & Real-Time Banking Impersonation Schemes Detected',
      summary: 'Adversaries are leveraging low-latency generative voice replication synthesized from public executive video briefings to demand urgent wire transfers.',
      caseRef: '#ADV-2025-0994-CYB',
      evidenceLog: 'SOP // CY-409',
      details: 'Reported losses of $1.84M across 6 filings within 48 hours via SIP spoofed VoIP trunk lines. Organizations must enforce out-of-band callbacks via corporate PBX and verbal duress challenge phrases for wires exceeding $25,000.',
      iocs: ['voip-relay-994[.]net', 'fin-verify-sec[.]org', 'SHA256: 8e91f4d20c...b71a']
    },
    {
      id: 'ADV-2025-0894-FKN',
      category: 'police',
      categories: ['police', 'forensic'],
      level: 'ELEVATED',
      jurisdiction: 'Metropolitan District 04 (Central Core)',
      source: 'Precinct 04 Technical Bureau',
      timeAgo: '14 mins ago',
      date: '2025-05-18',
      tag: 'METALLURGY',
      title: 'Precinct 04 Recovers 14 Cloned VIN Luxury Vehicles via Metallurgical Acid Etching',
      summary: 'Specialized auto-theft investigators revealed a ring stamping counterfeit VIN plates over stolen SUVs. Forensic acid restoration uncovered factory stampings.',
      caseRef: 'CASE REF // 894-FKN',
      evidenceLog: 'EVIDENCE LOG #V-771',
      details: 'Forensic metallurgists applied Fry’s Reagent (cupric chloride & hydrochloric acid) to cold-worked steel chassis rails. Plastic deformation zones beneath ground-off digits reactivated at different etch rates, restoring 100% of original OEM serial digits for court admissibility.',
      iocs: ['Chassis Zone: Right Front Strut Tower', 'Reagent: Fry’s Cupric Chloride', 'Clearance: 14 Vehicles Recovered']
    },
    {
      id: 'ADV-2025-0721-CYB',
      category: 'cyber',
      categories: ['cyber', 'urgent'],
      level: 'HIGH',
      jurisdiction: 'County-wide Joint Taskforce',
      source: 'State Cybersecurity & Infrastructure Agency',
      timeAgo: '1 hr ago',
      date: '2025-05-18',
      tag: 'FRAUD ADVISORY',
      title: 'Consumer Cyber Watch: Fake Utility Bill SMS Phishing Campaign Infiltrates King County',
      summary: 'Automated SMS blasts allege immediate electric service termination within 45 minutes unless paid via unverified digital payment portals.',
      caseRef: 'DOMAIN BLACKLIST PUBLISHED',
      evidenceLog: 'IOC HASHES: 14',
      details: 'State threat intelligence intercepted 82 lookalike scam domains registered across newly rotated bulletproof registrars within 72 hours. Citizens should never follow SMS payment links and instead log directly into verified municipal utility portals.',
      iocs: ['citypower-paynow[.]com', 'util-disconnect-notice[.]info', 'seattle-grid-billing[.]co', 'SMS Gateway ASNs: 49102, 55814']
    },
    {
      id: 'ADV-2025-0611-FOR',
      category: 'forensic',
      categories: ['forensic'],
      level: 'INFORMATIONAL',
      jurisdiction: 'State Criminal Justice Network',
      source: 'Forensic Science Institute',
      timeAgo: '3 hrs ago',
      date: '2025-05-17',
      tag: 'DNA FORENSICS',
      title: 'Forensic Milestone: 1998 Cold Case Solved Using Genetic Genealogy and Next-Gen Sequencing',
      summary: 'Degraded biological evidence preserved from a 27-year-old homicide yielded viable Single Nucleotide Polymorphism (SNP) profiles via whole-genome amplification.',
      caseRef: 'CASE CLOSED // #98-CR-1102',
      evidenceLog: 'PEER REVIEWED PROTOCOL',
      details: 'Unlike traditional 20-loci CODIS STR profiling which fails on heavily fragmented DNA (<150 bp), forensic geneticists extracted 600,000+ SNP markers using hybridization capture sequencing, triangulating a 3rd-cousin pedigree match confirmed via direct familial reference testing.',
      iocs: ['Method: Whole-Genome SNP Capture', 'Min Fragment Length: 45 bp', 'ISO/IEC 17025 Validated']
    },
    {
      id: 'ADV-2025-0540-COM',
      category: 'community',
      categories: ['community'],
      level: 'INFORMATIONAL',
      jurisdiction: 'Precinct 07 - Tech Corridor & Highlands',
      source: 'Community Crime Prevention Council',
      timeAgo: '5 hrs ago',
      date: '2025-05-17',
      tag: 'CRIME PREVENTION',
      title: 'Seasonal Public Safety Bulletin: Nighttime Lighting & Smart Parcel Locker Protocols',
      summary: 'CPTED advisory released for residential building syndicates detailing optimal lumen distribution and contactless dropbox security.',
      caseRef: 'GUIDELINES PDF (3.2 MB)',
      evidenceLog: 'COMMUNITY SOP',
      details: 'Crime Prevention Through Environmental Design (CPTED) audits show 4000K-5000K uniform LED coverage (minimum 3 foot-candles at entry thresholds) coupled with recessed parcel lockers reduces courier interception by 67%.',
      iocs: ['Target Illuminance: 3.0 fc minimum', 'CCTV Retention: 30 days minimum', 'Standard: CPTED-RES-2025']
    },
    {
      id: 'ADV-2025-0488-POL',
      category: 'urgent',
      categories: ['urgent', 'police'],
      level: 'CRITICAL',
      jurisdiction: 'Precinct 01 - Northern Waterfront',
      source: 'Metropolitan Police Bureau // Missing Persons Unit',
      timeAgo: '6 hrs ago',
      date: '2025-05-17',
      tag: 'ACTIVE SILVER ALERT',
      title: 'Public Assistance Request: Silver Alert / Vulnerable Adult Location Assistance',
      summary: 'Authorities seek citizen assistance locating 76-year-old Arthur Henderson, last observed near North 42nd St transit terminal driving a gray 2018 Subaru Forester (#7KLP92).',
      caseRef: 'OFFICIAL POLICE REF: #2024-8841',
      evidenceLog: 'SILVER ALERT ACTIVE',
      details: 'Individual experiences mild cognitive disorientation and may require scheduled blood pressure medication. If spotted, do not confront; contact Non-Emergency Dispatch at (555) 019-8841 or dial 911 with exact direction of travel.',
      iocs: ['Vehicle: 2018 Gray Subaru Forester', 'License: #7KLP92', 'Last Ping: N 42nd St Terminal']
    },
    {
      id: 'ADV-2025-0412-CYB',
      category: 'cyber',
      categories: ['cyber'],
      level: 'ELEVATED',
      jurisdiction: 'National Emergency Telemetry',
      source: 'Digital Evidence Integrity Lab',
      timeAgo: '1 day ago',
      date: '2025-05-16',
      tag: 'DIGITAL FORENSICS',
      title: 'NIST SP 800-101 Update: SQLite WAL Journal Verification in Mobile Fraud Cases',
      summary: 'Updated federal technical guidance for preserving write-ahead log artifacts during mobile phishing and financial extortion investigations.',
      caseRef: 'NIST SP 800-101 REV',
      evidenceLog: 'SHA-256 VERIFIED',
      details: 'First responders and investigators must isolate mobile devices in RF Faraday pouches prior to extraction so SQLite -wal and -shm transient journals are not overwritten by background OS telemetry.',
      iocs: ['Protocol: Faraday Isolation', 'Hash Spec: SHA-256 + SHA-512', 'Artifact: SQLite Write-Ahead Log']
    },
    {
      id: 'ADV-2025-0390-POL',
      category: 'police',
      categories: ['police', 'community'],
      level: 'INFORMATIONAL',
      jurisdiction: 'Metropolitan District 04 (Central Core)',
      source: 'Precinct 04 Patrol Command',
      timeAgo: '2 days ago',
      date: '2025-05-15',
      tag: 'TRANSIT SAFETY',
      title: 'Extended Transit Ambassador Coverage Along 3rd & Pine Light Rail Corridor',
      summary: 'Municipal transit authorities have extended uniformed safety ambassador shifts until 01:00 AM daily following commuter feedback.',
      caseRef: 'BULLETIN // TR-2025-19',
      evidenceLog: 'FIELD VERIFIED',
      details: 'High-visibility yellow Safe Zone waiting markers have been installed directly beneath 24/7 monitored high-dynamic-range cameras with direct push-button dispatch intercoms.',
      iocs: ['Hours: 17:00 - 01:00 Daily', 'Stations: 3rd & Pine, Westlake', 'Status: Active Deployment']
    }
  ],

  academy: {
    disciplines: [
      { id: 'csi-modal', code: 'CSI-01', title: "Crime Scene Investigation & Locard's Principle", category: 'physical', myth: 'Instant Scan', mythTrue: false, standard: 'ISO/IEC 17020' },
      { id: 'fingerprint-modal', code: 'FP-02', title: 'Fingerprint Science: Loops, Whorls & Latents', category: 'physical', myth: '100% Auto Match', mythTrue: false, standard: 'SWGFAST ACE-V' },
      { id: 'dna-modal', code: 'BIO-03', title: 'DNA Profiling & Touch Genomics', category: 'biological', myth: '2-Hour Lab Results', mythTrue: false, standard: 'FBI CODIS 20-Loci' },
      { id: 'digital-modal', code: 'DIG-04', title: 'Digital Forensics & Hardware Extraction', category: 'digital', myth: 'Enhance Blurry Plate', mythTrue: false, standard: 'NIST SP 800-86' },
      { id: 'toxicology-modal', code: 'CHEM-05', title: 'Forensic Toxicology & Mass Spectrometry', category: 'chemical', myth: 'Instant Bitter Almond', mythTrue: false, standard: 'SOFT/AAFS GC-MS' },
      { id: 'ballistics-modal', code: 'BAL-06', title: 'Forensic Firearms & Striation Profiling', category: 'ballistics', myth: 'Owner DB Lookup', mythTrue: false, standard: 'AFTE / NIBIN' },
      { id: 'documents-modal', code: 'DOC-07', title: 'Questioned Document Examination (QDE)', category: 'physical', myth: 'Personality Graphology', mythTrue: false, standard: 'SWGDOC / ESDA' },
      { id: 'anthropology-modal', code: 'ANTH-08', title: 'Anthropology & Forensic Odontology', category: 'biological', myth: 'Soft-Skin Bitemarks', mythTrue: false, standard: 'ABFA Standards' }
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Under the ACE-V fingerprint methodology, what does the "V" stand for?',
        options: ['Visualization', 'Verification by a second independent examiner', 'Vectoring in AFIS', 'Volatility check'],
        answerIndex: 1,
        explanation: 'AFIS generates candidate lists, but certified human verification (blind second-examiner review) is mandatory under ACE-V.'
      },
      {
        id: 'q2',
        question: 'Why must digital devices involved in active cyber extortion NEVER be rebooted before forensic intake?',
        options: [
          'Rebooting voids manufacturer warranty',
          'Volatile RAM holding active decryption keys and transient processes is wiped on power loss',
          'SQLite automatically encrypts all partitions on restart',
          'Faraday bags only work while the screen is off'
        ],
        answerIndex: 1,
        explanation: 'Ephemeral memory (RAM) loses encryption keys, active network sockets, and memory-resident malware immediately upon power loss.'
      },
      {
        id: 'q3',
        question: 'Which analytical instrument provides confirmatory toxicology identification by measuring mass-to-charge (m/z) ratios?',
        options: ['ESDA electrostatic plate', 'Gas Chromatography-Mass Spectrometry (GC-MS)', 'Cyanoacrylate chamber', 'ABFO #2 photogrammetry scale'],
        answerIndex: 1,
        explanation: 'Immunoassays are presumptive screens; GC-MS or LC-MS/MS provides courtroom-admissible confirmatory molecular identification.'
      },
      {
        id: 'q4',
        question: 'What is the primary purpose of Federal Rule of Evidence (FRE) 901 Chain of Custody?',
        options: [
          'To speed up emergency 911 dispatch times',
          'To authenticate an unbroken, tamper-evident record of seizure, transfer, and storage',
          'To allow investigators to enhance low-resolution CCTV frames',
          'To replace court testimony with automated PDF summaries'
        ],
        answerIndex: 1,
        explanation: 'FRE 901 requires authentication showing the evidence examined in court is the exact unadulterated item collected at the scene.'
      }
    ]
  }
};
