import {
  Character,
  CodexCategory,
  CodexEntry,
  GameProject,
  LocationItem,
  WorldSystemsConfig,
} from '../types/game';
import { uid } from './storage';

const FIRST_NAMES = [
  'Aurelia', 'Cassian', 'Valeria', 'Henrik', 'Mireille', 'Kieran', 'Soren',
  'Nadia', 'Thaddeus', 'Linnea', 'Bastian', 'Corinne', 'Octavian', 'Freya',
  'Dominic', 'Sabine', 'Leander', 'Esme', 'Gideon', 'Helena', 'Alaric', 'Isolde',
];
const LAST_NAMES = [
  'Vance', 'Kovacs', 'Montfort', 'Lindqvist', 'Serrano', 'Ashworth', 'Delacroix',
  'Richter', 'Solis', 'Kestrel', 'Moreau', 'Haldane', 'Castellano', 'Thorne',
  'Belmont', 'Volkov', 'Mendoza', 'Cromwell', 'Aethel', 'Bauer',
];
const TITLES = [
  'Minister of Interior', 'Chancellor of the Exchequer', 'Chief Justice',
  'Director of Intelligence', 'Lord High Steward', 'Field Marshal',
  'Parliamentary Whip', 'Secretary for Foreign Affairs', 'Speaker of the House',
  'Governor of the Central Bank', 'Inspector General', 'Royal Envoy',
];
const BILL_PREFIXES = [
  'Public Order &', 'National Fiscal', 'Constitutional Reform &',
  'Emergency Security &', 'Crown Prerogative &', 'Industrial Reconstruction &',
  'Electoral Integrity &', 'Civil Liberties &', 'Sovereign Defense &',
];
const BILL_SUFFIXES = [
  'Oversight Act', 'Stabilization Bill', 'Modernization Charter',
  'Transparency Decree', 'Preparedness Mandate', 'Taxation Covenant',
  'Sovereignty Statute', 'Reorganization Order',
];
const HEADLINES = [
  'CABINET FACES SHARP DIVISION OVER EMERGENCY BUDGET',
  'PARLIAMENTARY WHIPS SCRAMBLE AHEAD OF MIDNIGHT VOTE',
  'LEAKED MEMO TRIGGERS MARKET VOLATILITY IN THE CAPITAL',
  'REGIONAL GOVERNORS DEMAND CONSTITUTIONAL CONCESSIONS',
  'SUPREME TRIBUNAL SIGNALS SCRUTINY OF EXECUTIVE DECREES',
  'DIPLOMATIC ENVOYS CONVOKE EMERGENCY TRADE SUMMIT',
  'LABOUR FEDERATIONS THREATEN GENERAL STRIKE BY FRIDAY',
  'INTELLIGENCE BRIEFING HINTS AT QUIET FACTIONS IN THE ARMY',
];

export function generateProceduralName(): string {
  const f = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const l = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  return `${f} ${l}`;
}

export function generateProceduralTitle(): string {
  return TITLES[Math.floor(Math.random() * TITLES.length)];
}

export function generateProceduralBillTitle(): string {
  const a = BILL_PREFIXES[Math.floor(Math.random() * BILL_PREFIXES.length)];
  const b = BILL_SUFFIXES[Math.floor(Math.random() * BILL_SUFFIXES.length)];
  return `The ${a} ${b}`;
}

export function generateProceduralHeadline(): string {
  return HEADLINES[Math.floor(Math.random() * HEADLINES.length)];
}

export interface StoryAuditReport {
  totalPages: number;
  totalWords: number;
  estimatedMinutes: number;
  unreachablePageNumbers: number[];
  deadEndPageNumbers: number[];
  brokenTargets: Array<{ pageNumber: number; detail: string }>;
  unusedVariableNames: string[];
  characterLineCounts: Array<{ name: string; lines: number }>;
}

export function analyzeStoryGraph(project: GameProject): StoryAuditReport {
  const pageIds = new Set(project.pages.map((p) => p.id));
  const visited = new Set<string>();
  const queue: string[] = [];

  if (project.startPageId && pageIds.has(project.startPageId)) {
    queue.push(project.startPageId);
    visited.add(project.startPageId);
  } else if (project.pages[0]) {
    queue.push(project.pages[0].id);
    visited.add(project.pages[0].id);
  }

  while (queue.length > 0) {
    const currId = queue.shift()!;
    const page = project.pages.find((p) => p.id === currId);
    if (!page) continue;

    const neighbors: string[] = [];
    if (page.nextPageId) neighbors.push(page.nextPageId);
    if (page.mergeBackPageId) neighbors.push(page.mergeBackPageId);
    page.delayedRedirects.forEach((d) => neighbors.push(d.targetPageId));
    page.choices.forEach((c) => {
      if (c.targetPageId) neighbors.push(c.targetPageId);
      if (c.consequencePageId) neighbors.push(c.consequencePageId);
      if (c.mergeBackPageId) neighbors.push(c.mergeBackPageId);
      c.delayedRedirects.forEach((d) => neighbors.push(d.targetPageId));
    });

    for (const n of neighbors) {
      if (pageIds.has(n) && !visited.has(n)) {
        visited.add(n);
        queue.push(n);
      }
    }
  }

  const unreachablePageNumbers = project.pages
    .filter((p) => !visited.has(p.id))
    .map((p) => p.pageNumber);

  const deadEndPageNumbers = project.pages
    .filter(
      (p) =>
        p.choices.length === 0 &&
        !p.nextPageId &&
        !p.mergeBackPageId &&
        p.delayedRedirects.length === 0,
    )
    .map((p) => p.pageNumber);

  const brokenTargets: Array<{ pageNumber: number; detail: string }> = [];
  for (const p of project.pages) {
    if (p.nextPageId && !pageIds.has(p.nextPageId)) {
      brokenTargets.push({ pageNumber: p.pageNumber, detail: 'Missing next page target' });
    }
    p.choices.forEach((c) => {
      if (c.targetPageId && !pageIds.has(c.targetPageId)) {
        brokenTargets.push({
          pageNumber: p.pageNumber,
          detail: `Choice "${c.label}" targets deleted page`,
        });
      }
      if (c.isConsequenceFlow && c.consequencePageId && !pageIds.has(c.consequencePageId)) {
        brokenTargets.push({
          pageNumber: p.pageNumber,
          detail: `Choice "${c.label}" has missing consequence page`,
        });
      }
    });
  }

  let totalWords = 0;
  const charCounts: Record<string, number> = {};
  for (const p of project.pages) {
    for (const l of p.lines) {
      totalWords += l.text.trim() ? l.text.trim().split(/\s+/).length : 0;
      if (l.kind === 'character' && l.characterId) {
        charCounts[l.characterId] = (charCounts[l.characterId] || 0) + 1;
      }
    }
  }

  const usedVarIds = new Set<string>();
  const scanCond = (c?: { source?: string; targetId?: string }) => {
    if (c?.source === 'variable' && c.targetId) usedVarIds.add(c.targetId);
  };
  const scanEff = (e?: { targetType?: string; targetId?: string }) => {
    if (e?.targetType === 'variable' && e.targetId) usedVarIds.add(e.targetId);
  };
  project.pages.forEach((p) => {
    p.delayedRedirects.forEach((d) => scanCond(d.condition));
    p.choices.forEach((c) => {
      c.effects.forEach(scanEff);
      scanCond(c.lockCondition);
      scanCond(c.hideCondition);
      c.delayedRedirects.forEach((d) => scanCond(d.condition));
    });
  });
  project.popups.forEach((pop) => {
    pop.approveEffects?.forEach(scanEff);
    pop.denyEffects?.forEach(scanEff);
    pop.pressOptions?.forEach((opt) => opt.effects?.forEach(scanEff));
    pop.contractTerms?.forEach((t) => {
      t.acceptEffects?.forEach(scanEff);
      t.strikeEffects?.forEach(scanEff);
    });
    pop.reportVariableIds?.forEach((id) => usedVarIds.add(id));
  });
  (project.prologue.startingPresets || []).forEach((pr) => pr.effects?.forEach(scanEff));
  (project.thresholdRules || []).forEach((r) => scanCond(r.condition));
  (project.playerCharacter.conditionalClauses || []).forEach((cl) => scanCond(cl.condition));
  (project.codexEntries || []).forEach((e) => scanCond(e.unlockCondition));
  (project.locations || []).forEach((l) => l.alerts?.forEach((al) => scanCond(al.condition)));
  (project.worldSystems?.mapRegions || []).forEach((r) => r.alerts?.forEach((al) => scanCond(al.condition)));
  (project.worldSystems?.achievements || []).forEach((a) => scanCond(a.condition));
  (project.worldSystems?.endings || []).forEach((e) => scanCond(e.condition));
  (project.bottomDock?.tabs || []).forEach((t) => t.variableIds?.forEach((id) => usedVarIds.add(id)));

  const unusedVariableNames = project.variables
    .filter((v) => !v.showInHeader && !usedVarIds.has(v.id))
    .map((v) => v.name);

  const characterLineCounts = project.characters
    .map((c) => ({ name: c.name, lines: charCounts[c.id] || 0 }))
    .sort((a, b) => b.lines - a.lines);

  return {
    totalPages: project.pages.length,
    totalWords,
    estimatedMinutes: Math.max(1, Math.round(totalWords / 180)),
    unreachablePageNumbers,
    deadEndPageNumbers,
    brokenTargets,
    unusedVariableNames,
    characterLineCounts,
  };
}

export function parseBulkCsvRows(
  rawText: string,
  target: 'characters' | 'locations' | 'codex',
): {
  characters: Character[];
  locations: LocationItem[];
  codexEntries: CodexEntry[];
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const characters: Character[] = [];
  const locations: LocationItem[] = [];
  const codexEntries: CodexEntry[] = [];

  for (const line of lines) {
    const cols = line.split(',').map((c) => c.trim());
    if (!cols[0] || cols[0].toLowerCase() === 'name' || cols[0].toLowerCase() === 'title') {
      continue;
    }
    if (target === 'characters') {
      const genderRaw = (cols[2] || '').toLowerCase();
      characters.push({
        id: uid('char'),
        name: cols[0],
        role: cols[1] || 'State Official',
        gender: genderRaw === 'male' ? 'Male' : 'Female',
        extraDetails: cols[3] || 'Imported via CSV.',
        folder: cols[4] || 'General',
        colorBg: '#1E293B',
        colorText: '#F8FAFC',
        colorAccent: '#D97706',
        status: 'Active',
        canBeReassigned: true,
        canBeFired: true,
        stats: { Loyalty: Number(cols[5]) || 60 },
      });
    } else if (target === 'locations') {
      const lvl = cols[1] as LocationItem['level'];
      locations.push({
        id: uid('loc'),
        name: cols[0],
        level: ['Province', 'City', 'Building', 'Country'].includes(lvl) ? lvl : 'Province',
        scope: cols[2]?.toLowerCase() === 'other' ? 'other_country' : 'this_country',
        description: cols[3] || 'Imported territory.',
      });
    } else {
      codexEntries.push({
        id: uid('cdx'),
        title: cols[0],
        category: (cols[1] as CodexCategory) || 'Lore',
        content: cols[2] || 'Imported codex record.',
        visible: true,
        amendments: [],
      });
    }
  }

  return { characters, locations, codexEntries };
}

export function buildStoryBibleHtml(project: GameProject): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pagesHtml = [...project.pages]
    .sort((a, b) => a.pageNumber - b.pageNumber)
    .map((p) => {
      const linesHtml = p.lines
        .map((l) => {
          if (l.kind === 'narrator') {
            return `<p class="narrator">${esc(l.text)}</p>`;
          }
          const ch = project.characters.find((c) => c.id === l.characterId);
          return `<p class="speech"><strong>${esc(ch?.name || 'Speaker')}</strong>${l.emotion && l.emotion !== 'neutral' ? ` <em>(${esc(l.emotion)})</em>` : ''}: ${esc(l.text)}</p>`;
        })
        .join('');
      const choicesHtml = p.choices
        .map((c) => {
          const target = project.pages.find((pg) => pg.id === c.targetPageId);
          return `<li><strong>${esc(c.label)}</strong> &rarr; Page #${target?.pageNumber || '?'}</li>`;
        })
        .join('');
      return `<section class="page"><h2>Page #${p.pageNumber}${p.isConsequencePage ? ' [Consequence]' : ''}</h2>${linesHtml}${choicesHtml ? `<ul>${choicesHtml}</ul>` : ''}</section>`;
    })
    .join('');

  const castHtml = project.characters
    .map((c) => `<li><strong>${esc(c.name)}</strong> — ${esc(c.role)} (${esc(c.status)})</li>`)
    .join('');

  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(project.name)} — Story Bible</title><style>body{font-family:Georgia,serif;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.6;color:#1c1917}h1{border-bottom:2px solid #1c1917;padding-bottom:8px}h2{margin-top:28px;font-size:18px;color:#44403c}.page{border-top:1px solid #e7e5e4;padding-top:12px}.narrator{font-style:italic;color:#44403c}.speech{margin:6px 0}ul{background:#fafaf9;padding:10px 28px;border-radius:6px}</style></head><body><h1>${esc(project.name)} — Story Bible &amp; Script</h1><p>By ${esc(project.author || 'Author')} &middot; ${project.pages.length} Pages &middot; ${project.characters.length} Characters</p><h2>Dramatis Personae</h2><ul>${castHtml}</ul>${pagesHtml}</body></html>`;
}

export interface WorldPackPreset {
  id: string;
  name: string;
  subtitle: string;
  apply: (base: GameProject) => GameProject;
}

export function createDefaultWorldSystems(project?: Partial<GameProject>): WorldSystemsConfig {
  const firstParty = project?.organisations?.find((o) => o.orgType === 'Political Party');
  const firstChar = project?.characters?.[0];
  return {
    calendar: {
      enabled: true,
      startYear: 1978,
      startMonth: 1,
      daysPerPage: 14,
      termLengthMonths: 48,
      termLabel: 'First Mandate',
    },
    stability: {
      militaryPressure: 28,
      parliamentPressure: 42,
      palacePressure: 20,
      streetPressure: 34,
      martialLawEnabled: false,
    },
    mapsEnabled: true,
    countryProfile: {
      countryName: 'Republic of Aurelia',
      officialTitle: 'The Sovereign Republic of Aurelia',
      capitalCity: 'Kestrelburg',
      governmentType: 'Parliamentary Republic',
      headOfState: firstChar?.name || 'President Aurelian',
      headOfStateTitle: 'Head of State',
      headOfGovernment: project?.playerCharacter?.defaultName || 'Chancellor Vale',
      headOfGovernmentTitle: 'Chancellor / Head of Government',
      deputyHeadOfState: 'Elena Voros',
      deputyHeadOfStateTitle: 'Vice President',
      deputyHeadOfGovernment: 'Marcus Sterling',
      deputyHeadOfGovernmentTitle: 'Deputy Chancellor',
      additionalLeaders: [
        { id: 'ldr_treasury', title: 'Lord High Treasurer', name: 'Minister Kestrel' },
      ],
      currencyName: 'Sovereign Mark',
      currencyCode: 'SVM',
      reserveCurrencyName: 'Global Reserve Unit',
      reserveCurrencyCode: 'GRU',
      reserveCurrencyColor: '#0F766E',
      exchangeRateToReserve: 1.42,
      gdpBillions: 412.8,
      gdpGrowthPct: 2.4,
      populationMillions: 38.4,
      inflationPct: 4.1,
      unemploymentPct: 6.8,
      debtToGdpPct: 54.2,
      areaSqKm: 418500,
      literacyPct: 91.5,
      treasuryReserves: '18.6B SVM',
      keyExports: 'Coal, Heavy Steel, Precision Rail, Grain',
    },
    maps: [
      {
        id: 'map_national',
        name: 'National Topographic Atlas',
        subtitle: 'Physical Relief, Rivers & Provinces',
        mapType: 'topographic',
        terrainPreset: 'peninsula',
        seed: 1978,
        layers: {
          relief: true,
          rivers: true,
          forests: true,
          roads: true,
          borders: true,
          cities: true,
        },
      },
      {
        id: 'map_northern_front',
        name: 'Northern Frontier & Mining Basin',
        subtitle: 'Border Defense & Industrial Rail Grid',
        mapType: 'strategic',
        terrainPreset: 'borderlands',
        seed: 4412,
        layers: {
          relief: true,
          rivers: true,
          forests: true,
          roads: true,
          borders: true,
          cities: true,
        },
      },
      {
        id: 'map_naval_east',
        name: 'Eastern Sea & Admiralty Chart',
        subtitle: 'Strait Shipping Lanes & Royal Harbors',
        mapType: 'naval',
        terrainPreset: 'archipelago',
        seed: 7709,
        layers: {
          relief: true,
          rivers: true,
          forests: false,
          roads: true,
          borders: true,
          cities: true,
        },
      },
    ],
    mapRegions: [
      {
        id: 'reg_cap',
        mapId: 'map_national',
        name: 'Capital District',
        capital: 'Kestrelburg',
        x: 50,
        y: 46,
        radius: 15,
        unrest: 26,
        loyalty: 74,
        gdpShare: 34,
        control: 'Government',
        dominantPartyId: firstParty?.id,
        imageUrl: '/src/assets/images/area_capital_plaza_1797337882789.jpg',
        terrainType: 'Alluvial River Basin',
        climate: 'Temperate Continental',
        populationMillions: 8.6,
        keySite: 'The Pale Rotunda & Supreme Tribunal',
        description: 'Seat of the Assembly, ministries, central reserve vaults, and metropolitan tramways.',
      },
      {
        id: 'reg_north',
        mapId: 'map_national',
        name: 'Northern Ironlands',
        capital: 'Valdenmark',
        x: 34,
        y: 24,
        radius: 14,
        unrest: 48,
        loyalty: 51,
        gdpShare: 24,
        control: 'Contested',
        imageUrl: '/src/assets/images/area_industrial_valley_1797337882333.jpg',
        terrainType: 'Alpine Foothills & Coal Seams',
        climate: 'Cold Highland',
        populationMillions: 9.2,
        keySite: 'Valdenmark Foundry & Rail Junction',
        description: 'Heavy metallurgical heartland fueling the state railway, prone to trade-union strikes.',
      },
      {
        id: 'reg_east',
        mapId: 'map_national',
        name: 'Eastern Coastline',
        capital: 'Port Valen',
        x: 74,
        y: 38,
        radius: 13,
        unrest: 19,
        loyalty: 79,
        gdpShare: 22,
        control: 'Government',
        imageUrl: '/src/assets/images/area_coastal_harbor_1797337880383.jpg',
        terrainType: 'Deepwater Rocky Strait',
        climate: 'Maritime Mild',
        populationMillions: 7.4,
        keySite: 'Port Valen Admiralty Docks',
        description: 'Primary maritime gateway housing the commercial merchant fleet and first cruiser squadron.',
      },
      {
        id: 'reg_south',
        mapId: 'map_national',
        name: 'Southern Border Marches',
        capital: 'Vanguardia',
        x: 52,
        y: 74,
        radius: 14,
        unrest: 62,
        loyalty: 40,
        gdpShare: 12,
        control: 'Military',
        imageUrl: '/src/assets/images/area_border_fortress_1797337883152.jpg',
        terrainType: 'Rugged Mountain Passes',
        climate: 'Wind-Swept Alpine',
        populationMillions: 4.8,
        keySite: 'Ironspire Border Citadel',
        description: 'Heavily fortified mountain frontier patrolled by the Third Armored Corps.',
      },
      {
        id: 'reg_west',
        mapId: 'map_national',
        name: 'Western Agrarian Belt',
        capital: 'Oakhaven',
        x: 24,
        y: 62,
        radius: 12,
        unrest: 31,
        loyalty: 66,
        gdpShare: 8,
        control: 'Autonomous',
        imageUrl: '/src/assets/images/area_agrarian_heartland_1797337883882.jpg',
        terrainType: 'Fertile Wheat Plains',
        climate: 'Warm Steppe Valley',
        populationMillions: 8.4,
        keySite: 'Oakhaven Provincial Granaries',
        description: 'Breadbasket of the nation producing grain, timber, and livestock along the western river.',
      },
    ],
    cabinetSeats: [
      { id: 'cab_1', seatLabel: 'Interior & Police', characterId: project?.characters?.[0]?.id, faction: 'Centrist Guard', loyalty: 72, leakRisk: 18 },
      { id: 'cab_2', seatLabel: 'Treasury & Mint', characterId: project?.characters?.[1]?.id, faction: 'Fiscal Hawks', loyalty: 64, leakRisk: 25 },
      { id: 'cab_3', seatLabel: 'Defense Staff', characterId: project?.characters?.[2]?.id, faction: 'General Staff', loyalty: 58, leakRisk: 14 },
      { id: 'cab_4', seatLabel: 'Foreign Affairs', characterId: project?.characters?.[3]?.id, faction: 'Diplomatic Corps', loyalty: 69, leakRisk: 22 },
      { id: 'cab_5', seatLabel: 'Justice & Courts', faction: 'Reform Caucus', loyalty: 61, leakRisk: 30 },
    ],
    courtJustices: [
      { id: 'jus_1', name: 'Chief Justice Orlov', seatTitle: 'Presiding Chair', leaning: 'Constitutionalist', loyalty: 65 },
      { id: 'jus_2', name: 'Justice Linnea Falk', seatTitle: 'Civil Liberties Bench', leaning: 'Reformist', loyalty: 55 },
      { id: 'jus_3', name: 'Justice Marcus Thorne', seatTitle: 'Crown Prerogative Bench', leaning: 'Loyalist', loyalty: 78 },
      { id: 'jus_4', name: 'Justice Helena Vance', seatTitle: 'Commerce & Treasury', leaning: 'Traditionalist', loyalty: 60 },
      { id: 'jus_5', name: 'Justice Soren Kestrel', seatTitle: 'Security Tribunal', leaning: 'Loyalist', loyalty: 70 },
    ],
    budgetLines: [
      { id: 'bud_def', department: 'Defense & Arms', allocationPct: 24, iconId: 'def_shield_star' },
      { id: 'bud_hlt', department: 'Public Health', allocationPct: 18, iconId: 'hlt_med_cross' },
      { id: 'bud_edu', department: 'Education & Science', allocationPct: 16, iconId: 'edu_acad_star' },
      { id: 'bud_int', department: 'Intelligence & Police', allocationPct: 14, iconId: 'int_dossier_eye' },
      { id: 'bud_inf', department: 'Industry & Rail', allocationPct: 18, iconId: 'ind_factory' },
      { id: 'bud_dbt', department: 'Debt & Reserve', allocationPct: 10, iconId: 'mon_bag_money' },
    ],
    foreignNations: [
      { id: 'nat_1', name: 'Republic of Valen', government: 'Parliamentary Republic', relation: 45, treatyStatus: 'Trade Pact', flagColor: '#1D4ED8', notes: 'Key maritime trade partner.' },
      { id: 'nat_2', name: 'Vossk Empire', government: 'Autocratic Monarchy', relation: -35, treatyStatus: 'Sanctioned', flagColor: '#991B1B', notes: 'Amassing armor along the southern marches.' },
      { id: 'nat_3', name: 'Nordmark Federation', government: 'Social Democracy', relation: 68, treatyStatus: 'Allied', flagColor: '#047857', notes: 'Provides energy loans and diplomatic backing.' },
    ],
    blackFiles: [
      {
        id: 'bf_1',
        codeName: 'OPERATION WINTERGLASS',
        subject: 'Offshore Treasury Transfers',
        classification: 'TOP SECRET',
        intelCost: 15,
        redactedSummary: 'Three senior ministers routed emergency grain subsidies through [REDACTED] before the winter freeze.',
        revealedContent: 'Bank ledgers trace 4.2M Marks from the Agricultural Board to a private holding firm controlled by the Northern Governor.',
        unlockedByDefault: false,
      },
      {
        id: 'bf_2',
        codeName: 'FILE NIGHTINGALE',
        subject: 'Garrison Barracks Signals',
        classification: 'BLACK FILE',
        intelCost: 25,
        redactedSummary: 'Encrypted midnight dispatches intercepted between [REDACTED] and the 3rd Armored Division.',
        revealedContent: 'Officers in the Southern Marches are rehearsing a contingency lockdown if Parliament cuts defense allocations below 18%.',
        unlockedByDefault: false,
      },
    ],
    dynastyMembers: [
      { id: 'dyn_1', name: 'Sovereign Aldous IV', title: 'Reigning Monarch', generation: 1, claimStrength: 92, status: 'Reigning' },
      { id: 'dyn_2', name: 'Princess Isolde', title: 'Crown Heir', generation: 2, claimStrength: 78, status: 'Heir' },
      { id: 'dyn_3', name: 'Duke Cassian', title: 'Lord Protector', generation: 2, claimStrength: 54, status: 'Regent' },
    ],
    constitutionalClauses: [
      {
        id: 'con_exec_decree',
        articleNumber: 'Article IV',
        title: 'Executive Decree Authority',
        category: 'Executive',
        currentText: 'Executive decrees require cabinet countersignature and may be struck down by the High Court within 30 days.',
        proposedText: 'Executive decrees carry immediate force of law without judicial suspension during declared national emergencies.',
        requiredMajorityPct: 60,
        amendedCount: 0,
      },
      {
        id: 'con_court_veto',
        articleNumber: 'Article IX',
        title: 'High Court Judicial Review',
        category: 'Judiciary',
        currentText: 'The Supreme Court holds lifetime tenure and absolute power to nullify parliamentary statutes.',
        proposedText: 'Justices serve 12-year terms and judicial vetoes may be overridden by a 60% parliamentary supermajority.',
        requiredMajorityPct: 67,
        amendedCount: 0,
      },
      {
        id: 'con_assembly_terms',
        articleNumber: 'Article XII',
        title: 'Cabinet & Officeholder Confirmation',
        category: 'Legislature',
        currentText: 'The Head of State appoints ministers unilaterally, subject to a simple motion of no confidence.',
        proposedText: 'Cabinet ministers and intelligence chiefs require formal confirmation by the National Assembly.',
        requiredMajorityPct: 50,
        amendedCount: 0,
      },
      {
        id: 'con_crown_reserve',
        articleNumber: 'Article XVII',
        title: 'Emergency Armed Forces Mandate',
        category: 'Crown',
        currentText: 'Deployment of regular army divisions on domestic soil requires joint approval of Parliament and the Defense Council.',
        proposedText: 'The Commander-in-Chief may deploy armed forces domestically for 60 days prior to legislative review.',
        requiredMajorityPct: 67,
        amendedCount: 0,
      },
    ],
    nationalFlag: {
      countryName: 'The Sovereign Republic',
      motto: 'ORDER, JUSTICE & PROSPERITY',
      layout: 'tricolor_h',
      primaryColor: '#0F172A',
      secondaryColor: '#FAF7F0',
      accentColor: '#B45309',
      emblemIconId: 'pol_crown',
    },
    banknoteDesign: {
      currencyName: 'Sovereign Mark',
      currencyCode: 'SVM',
      denomination: '100',
      paperColor: '#F3EFE0',
      inkColor: '#1E293B',
      featuredFigureName: firstChar?.name || 'Founding Sovereign',
      sealIconId: 'mon_bag_money',
      serialPrefix: 'SV-1978',
    },
    endings: [
      {
        id: 'end_1',
        title: 'The Iron Sovereign',
        subtitle: 'You consolidated sweeping authority and silenced opposition across the capital.',
        tone: 'Authoritarian',
        badgeIconId: 'def_shield_crown',
        condition: { source: 'variable', targetId: project?.variables?.[0]?.id || 'v_treasury', op: 'gte', value: 70 },
      },
      {
        id: 'end_2',
        title: 'Constitutional Architect',
        subtitle: 'You steered the state through crisis while strengthening courts and parliament.',
        tone: 'Reform',
        badgeIconId: 'jus_scales',
        condition: { source: 'variable', targetId: project?.variables?.[1]?.id || 'v_approval', op: 'gte', value: 65 },
      },
    ],
    achievements: [
      {
        id: 'ach_1',
        title: 'Full Coffers',
        description: 'End a decision cycle with high treasury reserves.',
        iconId: 'mon_bag_money',
        condition: { source: 'variable', targetId: project?.variables?.[0]?.id || 'v_treasury', op: 'gte', value: 80 },
      },
      {
        id: 'ach_2',
        title: 'Voice of the Square',
        description: 'Maintain strong public approval through national turmoil.',
        iconId: 'emo_crown_happy',
        condition: { source: 'variable', targetId: project?.variables?.[1]?.id || 'v_approval', op: 'gte', value: 75 },
      },
    ],
    playerExperience: {
      ironmanMode: false,
      showChoiceToneHints: true,
      soundEffectsEnabled: true,
      defaultReadingTheme: 'editorial',
      exportPaperSkin: 'parchment',
    },
  };
}

export const WORLD_PACK_PRESETS: WorldPackPreset[] = [
  {
    id: 'pack_coldwar',
    name: '1970s Cold War Republic',
    subtitle: 'Nuclear brinkmanship, intelligence black files, and tense coalition parliaments.',
    apply: (base) => {
      const ws = createDefaultWorldSystems(base);
      ws.calendar = { ...ws.calendar, startYear: 1974, termLabel: 'Cold War Mandate' };
      ws.nationalFlag = { ...ws.nationalFlag, countryName: 'People’s Free Republic', motto: 'VIGILANCE & DÉTENTE', primaryColor: '#1E293B', secondaryColor: '#E2E8F0', accentColor: '#DC2626', emblemIconId: 'def_nuke_cloud' };
      ws.banknoteDesign = { ...ws.banknoteDesign, currencyName: 'Republic Ruble', currencyCode: 'RPR', denomination: '500', serialPrefix: 'CW-74' };
      ws.countryProfile = {
        countryName: 'People’s Free Republic',
        officialTitle: 'People’s Free Republic of Nordland',
        capitalCity: 'Severgrad',
        governmentType: 'Presidential Cold-War Republic',
        headOfState: base.playerCharacter.defaultName || 'President',
        headOfStateTitle: 'President & Head of State',
        headOfGovernment: 'Premier Volkov',
        headOfGovernmentTitle: 'State Chancellor',
        deputyHeadOfState: 'Vice President Kolar',
        deputyHeadOfStateTitle: 'Deputy Head of State',
        deputyHeadOfGovernment: 'Deputy Premier Orlov',
        deputyHeadOfGovernmentTitle: 'Deputy Chancellor',
        additionalLeaders: [],
        currencyName: 'Republic Ruble',
        currencyCode: 'RPR',
        reserveCurrencyName: 'Global Reserve Unit',
        reserveCurrencyCode: 'GRU',
        reserveCurrencyColor: '#0F766E',
        exchangeRateToReserve: 2.15,
        gdpBillions: 528.4,
        gdpGrowthPct: 3.1,
        populationMillions: 52.7,
        inflationPct: 5.4,
        unemploymentPct: 4.2,
        debtToGdpPct: 41.8,
        areaSqKm: 612000,
        literacyPct: 94.0,
        treasuryReserves: '29.4B RPR',
        keyExports: 'Machinery, Uranium, Heavy Arms, Timber',
      };
      return { ...base, specialDecisions: { ...base.specialDecisions, regimePreset: 'Presidential Republic' }, worldSystems: ws };
    },
  },
  {
    id: 'pack_monarchy',
    name: 'Constitutional Monarchy in Crisis',
    subtitle: 'Succession struggles, royal decrees, noble factions, and parliament reform.',
    apply: (base) => {
      const ws = createDefaultWorldSystems(base);
      ws.calendar = { ...ws.calendar, startYear: 1922, termLabel: 'Royal Jubilee Reign' };
      ws.nationalFlag = { ...ws.nationalFlag, countryName: 'Kingdom of Valoria', motto: 'CROWN, LAW & REALM', layout: 'nordic', primaryColor: '#450A0A', secondaryColor: '#FDE68A', accentColor: '#991B1B', emblemIconId: 'roy_scepter' };
      ws.banknoteDesign = { ...ws.banknoteDesign, currencyName: 'Royal Sovereign', currencyCode: 'RSG', denomination: '50', serialPrefix: 'CR-22' };
      ws.countryProfile = {
        countryName: 'Kingdom of Valoria',
        officialTitle: 'United Crown of Valoria & Rizia',
        capitalCity: 'Valenport',
        governmentType: 'Constitutional Crown',
        headOfState: 'Sovereign Aldous IV',
        headOfStateTitle: 'Monarch & Head of State',
        headOfGovernment: base.playerCharacter.defaultName || 'Lord Chancellor',
        headOfGovernmentTitle: 'Lord Chancellor',
        deputyHeadOfState: 'Crown Regent Lyra',
        deputyHeadOfStateTitle: 'Regent / Deputy Head of State',
        deputyHeadOfGovernment: 'Vice Chancellor Corvus',
        deputyHeadOfGovernmentTitle: 'Deputy Chancellor',
        additionalLeaders: [],
        currencyName: 'Royal Sovereign',
        currencyCode: 'RSG',
        reserveCurrencyName: 'Global Reserve Unit',
        reserveCurrencyCode: 'GRU',
        reserveCurrencyColor: '#B45309',
        exchangeRateToReserve: 0.85,
        gdpBillions: 284.6,
        gdpGrowthPct: 1.8,
        populationMillions: 26.9,
        inflationPct: 3.2,
        unemploymentPct: 7.4,
        debtToGdpPct: 68.5,
        areaSqKm: 312400,
        literacyPct: 86.2,
        treasuryReserves: '12.1B RSG',
        keyExports: 'Vintage Wine, Natural Gas, Gold Bullion, Marble',
      };
      ws.mapRegions = ws.mapRegions.map((r, i) =>
        i === 0 ? { ...r, imageUrl: '/src/assets/images/area_royal_palace_1797337881168.jpg', capital: 'Valenport', keySite: 'Palace of Emerald Arches' } : r,
      );
      return { ...base, specialDecisions: { ...base.specialDecisions, regimePreset: 'Absolute Monarchy', canKillCharacter: true }, worldSystems: ws };
    },
  },
  {
    id: 'pack_citystate',
    name: 'Syndicate City-State',
    subtitle: 'Corporate oligarchs, offshore vaults, black-budget intelligence, and street protests.',
    apply: (base) => {
      const ws = createDefaultWorldSystems(base);
      ws.calendar = { ...ws.calendar, startYear: 2042, termLabel: 'Directorate Quarter' };
      ws.nationalFlag = { ...ws.nationalFlag, countryName: 'Free Port of Meridian', motto: 'COMMERCE ABOVE ALL', layout: 'canton', primaryColor: '#064E3B', secondaryColor: '#ECFDF5', accentColor: '#D97706', emblemIconId: 'mon_bag_money' };
      ws.banknoteDesign = { ...ws.banknoteDesign, currencyName: 'Meridian Credit', currencyCode: 'MRC', denomination: '1000', serialPrefix: 'MR-42' };
      ws.countryProfile = {
        countryName: 'Free Port of Meridian',
        officialTitle: 'Corporate Directorate of Meridian',
        capitalCity: 'Meridian Harbor',
        governmentType: 'Corporate Directorate',
        headOfState: base.playerCharacter.defaultName || 'Chief Director',
        headOfStateTitle: 'Chief Director (Head of State)',
        headOfGovernment: 'Executive Chancellor Lin',
        headOfGovernmentTitle: 'Executive Chancellor',
        deputyHeadOfState: 'Vice Director Thorne',
        deputyHeadOfStateTitle: 'Deputy Director',
        deputyHeadOfGovernment: 'Sub-Chancellor Vane',
        deputyHeadOfGovernmentTitle: 'Deputy Chancellor',
        additionalLeaders: [],
        currencyName: 'Meridian Credit',
        currencyCode: 'MRC',
        reserveCurrencyName: 'Global Reserve Unit',
        reserveCurrencyCode: 'GRU',
        reserveCurrencyColor: '#0F766E',
        exchangeRateToReserve: 0.72,
        gdpBillions: 690.5,
        gdpGrowthPct: 4.9,
        populationMillions: 9.8,
        inflationPct: 2.3,
        unemploymentPct: 3.5,
        debtToGdpPct: 28.0,
        areaSqKm: 4820,
        literacyPct: 98.4,
        treasuryReserves: '84.0B MRC',
        keyExports: 'Semiconductors, Maritime Banking, LNG, Logistics',
      };
      return { ...base, specialDecisions: { ...base.specialDecisions, regimePreset: 'One-Party Directorate' }, worldSystems: ws };
    },
  },
];
