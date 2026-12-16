import { MapRegionItem, WorldMapDef } from '../types/game';

export interface CuratedAreaImage {
  id: string;
  label: string;
  terrain: string;
  imageUrl: string;
}

export const CURATED_AREA_IMAGES: CuratedAreaImage[] = [
  {
    id: 'area_capital_plaza',
    label: 'Capital Boulevard & Rotunda',
    terrain: 'Metropolitan Urban Basin',
    imageUrl: '/src/assets/images/area_capital_plaza_1797337882789.jpg',
  },
  {
    id: 'area_industrial_valley',
    label: 'Northern Foundry & Coal Valley',
    terrain: 'Highland Industrial Valley',
    imageUrl: '/src/assets/images/area_industrial_valley_1797337882333.jpg',
  },
  {
    id: 'area_coastal_harbor',
    label: 'Deepwater Naval & Trade Harbor',
    terrain: 'Coastal Cliffs & Strait',
    imageUrl: '/src/assets/images/area_coastal_harbor_1797337880383.jpg',
  },
  {
    id: 'area_border_fortress',
    label: 'Mountain Frontier Citadel',
    terrain: 'Alpine Mountain Pass',
    imageUrl: '/src/assets/images/area_border_fortress_1797337883152.jpg',
  },
  {
    id: 'area_agrarian_heartland',
    label: 'Golden River Heartland',
    terrain: 'Fertile Alluvial Plains',
    imageUrl: '/src/assets/images/area_agrarian_heartland_1797337883882.jpg',
  },
  {
    id: 'area_royal_palace',
    label: 'Emerald Coast Sovereign Palace',
    terrain: 'Mediterranean Peninsula',
    imageUrl: '/src/assets/images/area_royal_palace_1797337881168.jpg',
  },
];

function escXml(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function prng(seed: number) {
  let s = (seed || 104729) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface TerrainGeometry {
  landPaths: string[];
  highlandPaths: string[];
  mountainPeaks: Array<{ x: number; y: number; h: number; name?: string }>;
  rivers: string[];
  lakes: Array<{ cx: number; cy: number; rx: number; ry: number; rot: number }>;
  forests: Array<{ cx: number; cy: number; r: number }>;
  roads: string[];
  borders: string[];
  seaColor: string;
  seaDeep: string;
  landBase: string;
  landShelf: string;
  highlandFill: string;
  forestFill: string;
  riverStroke: string;
}

function getPalette(mapType: WorldMapDef['mapType']) {
  if (mapType === 'naval') {
    return {
      seaColor: '#1B384C',
      seaDeep: '#122838',
      landBase: '#D9D0B8',
      landShelf: '#23475E',
      highlandFill: '#C2B799',
      forestFill: '#6A8363',
      riverStroke: '#3B7EA1',
    };
  }
  if (mapType === 'strategic') {
    return {
      seaColor: '#1E293B',
      seaDeep: '#0F172A',
      landBase: '#CBD5C0',
      landShelf: '#273549',
      highlandFill: '#9EA894',
      forestFill: '#4C644F',
      riverStroke: '#38BDF8',
    };
  }
  // Topographic Atlas (Suzerain/Rizia warm archival relief)
  return {
    seaColor: '#6D8C9E',
    seaDeep: '#567588',
    landBase: '#E4DAC2',
    landShelf: '#87A5B5',
    highlandFill: '#C9B795',
    forestFill: '#7C936E',
    riverStroke: '#4D7D99',
  };
}

function buildTerrainGeometry(map: WorldMapDef): TerrainGeometry {
  const palette = getPalette(map.mapType);
  const rand = prng(map.seed || 42);
  const preset = map.terrainPreset || 'peninsula';

  let landPaths: string[] = [];
  let highlandPaths: string[] = [];
  let mountainPeaks: Array<{ x: number; y: number; h: number }> = [];
  let rivers: string[] = [];
  let lakes: Array<{ cx: number; cy: number; rx: number; ry: number; rot: number }> = [];
  let forests: Array<{ cx: number; cy: number; r: number }> = [];
  let roads: string[] = [];
  let borders: string[] = [];

  if (preset === 'archipelago') {
    landPaths = [
      'M14,26 Q26,14 42,20 Q49,30 40,44 Q24,48 14,38 Z',
      'M52,18 Q72,10 86,26 Q90,46 72,54 Q56,48 52,32 Z',
      'M26,56 Q48,52 60,68 Q56,86 34,88 Q18,80 20,66 Z',
      'M68,62 Q84,58 90,72 Q84,88 68,84 Q62,74 68,62 Z',
    ];
    highlandPaths = [
      'M60,22 Q74,18 81,28 Q78,40 65,38 Z',
      'M30,63 Q44,60 49,71 Q41,80 29,76 Z',
    ];
    mountainPeaks = [
      { x: 68, y: 27, h: 4.5 },
      { x: 74, y: 31, h: 3.8 },
      { x: 27, y: 29, h: 3.4 },
      { x: 38, y: 70, h: 4.1 },
    ];
    rivers = [
      'M69,28 Q64,38 56,44',
      'M39,70 Q45,76 53,82',
      'M27,29 Q24,38 20,42',
    ];
    lakes = [{ cx: 36, cy: 72, rx: 3.5, ry: 2.2, rot: -15 }];
    roads = [
      'M29,31 L54,40 M42,72 L73,74',
    ];
    borders = [
      'M47,12 Q49,50 48,90',
    ];
  } else if (preset === 'heartland') {
    landPaths = [
      'M4,6 Q96,6 96,94 L4,94 Z',
    ];
    highlandPaths = [
      'M8,10 Q32,8 48,22 Q36,34 12,30 Z',
      'M66,12 Q92,10 94,38 Q78,42 64,28 Z',
      'M10,72 Q28,66 36,86 L8,90 Z',
    ];
    mountainPeaks = [
      { x: 18, y: 17, h: 4.6 },
      { x: 27, y: 21, h: 4.2 },
      { x: 35, y: 16, h: 3.7 },
      { x: 78, y: 20, h: 4.8 },
      { x: 85, y: 27, h: 4.0 },
    ];
    rivers = [
      'M20,20 Q34,34 48,46 T60,76 T74,94',
      'M78,22 Q66,36 52,48',
      'M18,74 Q36,64 56,66',
    ];
    lakes = [
      { cx: 52, cy: 52, rx: 5.2, ry: 3.1, rot: 20 },
      { cx: 30, cy: 48, rx: 3.2, ry: 2.0, rot: -12 },
    ];
    roads = [
      'M20,46 Q48,48 82,44',
      'M48,18 Q50,52 46,88',
      'M22,74 L50,50 L78,76',
    ];
    borders = [
      'M10,46 Q24,38 38,44 Q46,34 62,36 Q78,28 92,38',
    ];
  } else if (preset === 'borderlands') {
    landPaths = [
      'M6,10 Q54,6 92,14 Q95,62 84,88 Q42,95 10,82 Q4,46 6,10 Z',
    ];
    highlandPaths = [
      'M14,14 Q52,10 86,20 Q80,36 54,32 Q24,36 12,24 Z',
      'M62,48 Q86,44 88,72 Q70,78 58,64 Z',
    ];
    mountainPeaks = [
      { x: 24, y: 20, h: 5.0 },
      { x: 36, y: 18, h: 5.4 },
      { x: 48, y: 22, h: 4.8 },
      { x: 64, y: 21, h: 4.5 },
      { x: 76, y: 24, h: 4.9 },
      { x: 74, y: 58, h: 4.2 },
    ];
    rivers = [
      'M36,22 Q40,42 46,58 T38,88',
      'M66,24 Q60,44 50,56',
    ];
    lakes = [{ cx: 46, cy: 60, rx: 4.4, ry: 2.4, rot: 14 }];
    roads = [
      'M16,64 Q44,54 80,62',
      'M46,24 L46,84',
    ];
    borders = [
      'M8,32 Q36,28 52,32 T92,28',
    ];
  } else if (preset === 'capital_basin') {
    landPaths = [
      'M8,12 Q60,8 92,16 L94,82 Q52,92 10,84 Z',
    ];
    highlandPaths = [
      'M12,14 Q36,12 40,28 L12,32 Z',
      'M68,16 Q90,18 90,42 L70,38 Z',
    ];
    mountainPeaks = [
      { x: 22, y: 20, h: 4.1 },
      { x: 78, y: 26, h: 4.3 },
    ];
    rivers = [
      'M14,48 Q38,44 50,52 T88,60',
      'M46,12 Q48,32 50,52',
    ];
    lakes = [{ cx: 52, cy: 52, rx: 6.5, ry: 3.4, rot: -8 }];
    roads = [
      'M50,52 L16,38 M50,52 L84,38 M50,52 L22,78 M50,52 L82,78 M50,52 L50,14',
    ];
    borders = [
      'M34,36 Q50,32 66,38 Q72,54 64,68 Q48,74 34,64 Z',
    ];
  } else {
    // 'peninsula' (Default Suzerain/Rizia Grand Coast & Highlands)
    landPaths = [
      'M12,14 Q38,6 68,14 Q86,20 88,40 Q82,58 72,66 Q78,80 62,88 Q40,92 26,80 Q14,68 18,52 Q8,36 12,14 Z',
      'M79,72 Q86,70 89,77 Q85,84 78,81 Z',
    ];
    highlandPaths = [
      'M20,18 Q44,12 66,22 Q62,36 40,34 Q22,32 20,18 Z',
      'M54,48 Q72,46 74,62 Q60,68 50,58 Z',
    ];
    mountainPeaks = [
      { x: 28, y: 22, h: 4.5 },
      { x: 37, y: 19, h: 5.1 },
      { x: 47, y: 23, h: 4.7 },
      { x: 57, y: 25, h: 4.0 },
      { x: 63, y: 55, h: 3.8 },
    ];
    rivers = [
      'M38,22 Q44,36 42,50 T30,78',
      'M56,27 Q52,42 58,56 T62,86',
      'M26,42 Q34,46 42,49',
    ];
    lakes = [
      { cx: 45, cy: 48, rx: 4.6, ry: 2.5, rot: -18 },
      { cx: 56, cy: 69, rx: 2.8, ry: 1.8, rot: 22 },
    ];
    roads = [
      'M24,38 Q48,44 74,40',
      'M46,24 Q48,54 44,82',
      'M28,74 L48,52 L68,74',
    ];
    borders = [
      'M14,44 Q38,40 50,48 T84,42',
      'M48,14 Q49,48 44,88',
    ];
  }

  // Deterministic forest clusters scattered cleanly
  for (let i = 0; i < 16; i++) {
    forests.push({
      cx: 18 + rand() * 64,
      cy: 18 + rand() * 62,
      r: 2.2 + rand() * 2.8,
    });
  }

  return {
    ...palette,
    landPaths,
    highlandPaths,
    mountainPeaks,
    rivers,
    lakes,
    forests,
    roads,
    borders,
  };
}

export function buildRealisticMapSvgMarkup(
  map: WorldMapDef,
  regions: MapRegionItem[],
  options?: {
    selectedRegionId?: string;
    regionUnrestOverrides?: Record<string, number>;
    focusedAreaId?: string;
    countryName?: string;
    capitalCity?: string;
    interactive?: boolean;
  },
): string {
  const geom = buildTerrainGeometry(map);
  const layers = map.layers || {
    relief: true,
    rivers: true,
    forests: true,
    roads: true,
    borders: true,
    cities: true,
  };

  const parts: string[] = [];
  parts.push(
    `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block;background:${geom.seaDeep};">`,
  );

  // Gradients & textures
  parts.push(`<defs>
    <radialGradient id="seaGrad_${escXml(map.id)}" cx="50%" cy="45%" r="72%">
      <stop offset="0%" stop-color="${geom.seaColor}"/>
      <stop offset="100%" stop-color="${geom.seaDeep}"/>
    </radialGradient>
    <filter id="landShadow_${escXml(map.id)}" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="0.6" stdDeviation="0.8" flood-color="#000000" flood-opacity="0.32"/>
    </filter>
  </defs>`);

  // Ocean or custom image backdrop
  parts.push(`<rect x="0" y="0" width="100" height="100" fill="url(#seaGrad_${escXml(map.id)})"/>`);

  if (map.mapType === 'custom_image' && map.customImageUrl) {
    parts.push(
      `<image href="${escXml(map.customImageUrl)}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice"/>`,
    );
  } else {
    // Bathymetry / coordinate graticule grid
    parts.push(`<g stroke="rgba(255,255,255,0.09)" stroke-width="0.22" fill="none">`);
    for (let g = 10; g < 100; g += 15) {
      parts.push(`<line x1="${g}" y1="0" x2="${g}" y2="100"/>`);
      parts.push(`<line x1="0" y1="${g}" x2="100" y2="${g}"/>`);
    }
    parts.push(`</g>`);

    // Continental shelf glow
    parts.push(`<g fill="none" stroke="${geom.landShelf}" stroke-width="3.4" stroke-linejoin="round" opacity="0.55">`);
    for (const p of geom.landPaths) {
      parts.push(`<path d="${p}"/>`);
    }
    parts.push(`</g>`);

    // Main Landmass
    parts.push(`<g filter="url(#landShadow_${escXml(map.id)})">`);
    for (const p of geom.landPaths) {
      parts.push(`<path d="${p}" fill="${geom.landBase}" stroke="#5C5343" stroke-width="0.55" stroke-linejoin="round"/>`);
    }
    parts.push(`</g>`);

    // Highlands / Elevation plateaus
    if (layers.relief) {
      parts.push(`<g opacity="0.72">`);
      for (const hp of geom.highlandPaths) {
        parts.push(`<path d="${hp}" fill="${geom.highlandFill}" stroke="#9C8966" stroke-width="0.3" stroke-dasharray="1.2 0.8"/>`);
      }
      parts.push(`</g>`);
    }

    // Forests / Canopy Patches
    if (layers.forests) {
      parts.push(`<g fill="${geom.forestFill}" opacity="0.34">`);
      for (const f of geom.forests) {
        parts.push(`<circle cx="${f.cx.toFixed(1)}" cy="${f.cy.toFixed(1)}" r="${f.r.toFixed(1)}"/>`);
        parts.push(`<circle cx="${(f.cx + 1.6).toFixed(1)}" cy="${(f.cy + 1.1).toFixed(1)}" r="${(f.r * 0.72).toFixed(1)}"/>`);
      }
      parts.push(`</g>`);
    }

    // Rivers & Lakes
    if (layers.rivers) {
      parts.push(`<g fill="none" stroke="${geom.riverStroke}" stroke-linecap="round" stroke-linejoin="round">`);
      for (const rv of geom.rivers) {
        parts.push(`<path d="${rv}" stroke-width="0.85" opacity="0.85"/>`);
        parts.push(`<path d="${rv}" stroke="#CBE4F5" stroke-width="0.24" opacity="0.45"/>`);
      }
      parts.push(`</g>`);
      for (const lk of geom.lakes) {
        parts.push(
          `<ellipse cx="${lk.cx}" cy="${lk.cy}" rx="${lk.rx}" ry="${lk.ry}" transform="rotate(${lk.rot} ${lk.cx} ${lk.cy})" fill="${geom.riverStroke}" stroke="#355F78" stroke-width="0.35" opacity="0.9"/>`,
        );
      }
    }

    // Provincial / Frontier Borders
    if (layers.borders) {
      parts.push(`<g fill="none" stroke="#6E5A47" stroke-width="0.45" stroke-dasharray="1.6 1.1" opacity="0.75">`);
      for (const b of geom.borders) {
        parts.push(`<path d="${b}"/>`);
      }
      parts.push(`</g>`);
    }

    // National Rail & Highway Corridors
    if (layers.roads) {
      parts.push(`<g fill="none" stroke="#473F35" stroke-width="0.52" opacity="0.72">`);
      for (const rd of geom.roads) {
        parts.push(`<path d="${rd}"/>`);
        parts.push(`<path d="${rd}" stroke="#F6F1E5" stroke-width="0.22" stroke-dasharray="1.1 1.1"/>`);
      }
      parts.push(`</g>`);
    }

    // Mountain Relief Peaks (shaded 2-tone triangles + ridgeline hachures)
    if (layers.relief) {
      parts.push(`<g>`);
      for (const m of geom.mountainPeaks) {
        const w = m.h * 0.85;
        parts.push(
          `<polygon points="${m.x},${m.y - m.h} ${m.x - w},${m.y + 1.2} ${m.x},${m.y + 1.2}" fill="#A69373"/>`,
        );
        parts.push(
          `<polygon points="${m.x},${m.y - m.h} ${m.x},${m.y + 1.2} ${m.x + w},${m.y + 1.2}" fill="#6F5F47"/>`,
        );
        parts.push(
          `<polygon points="${m.x},${m.y - m.h} ${m.x - w * 0.34},${m.y - m.h * 0.42} ${m.x + w * 0.34},${m.y - m.h * 0.42}" fill="#F4F0E6" opacity="0.88"/>`,
        );
      }
      parts.push(`</g>`);
    }
  }

  // Filter regions belonging to this map (or unassigned default)
  const visibleRegions = regions.filter((r) => !r.mapId || r.mapId === map.id);

  // Region Influence Zones & Area Pins
  for (const reg of visibleRegions) {
    const unrest = options?.regionUnrestOverrides?.[reg.id] ?? reg.unrest;
    const isSel = reg.id === options?.selectedRegionId || reg.id === options?.focusedAreaId;
    const fill =
      unrest >= 60
        ? '#DC2626'
        : reg.control === 'Military'
        ? '#7C2D12'
        : reg.control === 'Autonomous'
        ? '#0284C7'
        : unrest >= 40
        ? '#D97706'
        : '#0F766E';

    parts.push(`<g ${options?.interactive ? `data-region-id="${escXml(reg.id)}" style="cursor:pointer"` : ''}>`);
    parts.push(
      `<circle cx="${reg.x}" cy="${reg.y}" r="${reg.radius}" fill="${fill}" fill-opacity="${isSel ? '0.32' : '0.16'}" stroke="${isSel ? '#0F172A' : fill}" stroke-width="${isSel ? '1.0' : '0.45'}" stroke-dasharray="${reg.control === 'Contested' ? '1.5 1' : 'none'}"/>`,
    );
    if (layers.cities) {
      const isCapital =
        options?.capitalCity &&
        (reg.capital.toLowerCase() === options.capitalCity.toLowerCase() ||
          reg.name.toLowerCase().includes(options.capitalCity.toLowerCase()));
      if (isCapital) {
        parts.push(
          `<circle cx="${reg.x}" cy="${reg.y}" r="2.1" fill="#F59E0B" stroke="#0F172A" stroke-width="0.5"/>`,
        );
      } else {
        parts.push(
          `<circle cx="${reg.x}" cy="${reg.y}" r="1.5" fill="#0F172A" stroke="#FAF7F0" stroke-width="0.4"/>`,
        );
      }
      parts.push(
        `<rect x="${reg.x - 13}" y="${reg.y + 2.4}" width="26" height="4.4" rx="1" fill="rgba(15,23,42,0.78)"/>`,
      );
      parts.push(
        `<text x="${reg.x}" y="${reg.y + 5.4}" text-anchor="middle" font-size="2.7" font-weight="700" fill="#F8FAFC">${escXml(reg.name.slice(0, 18))}</text>`,
      );
    }
    parts.push(`</g>`);
  }

  // Cartographic Compass Rose & Map Header Plate
  parts.push(`<g transform="translate(91, 10)" opacity="0.85">
    <circle cx="0" cy="0" r="4.5" fill="rgba(15,23,42,0.55)" stroke="#E4DAC2" stroke-width="0.3"/>
    <polygon points="0,-3.6 0.9,0 0,3.6 -0.9,0" fill="#E4DAC2"/>
    <polygon points="-3.6,0 0,-0.9 3.6,0 0,0.9" fill="#C9B795"/>
    <text x="0" y="-4.9" text-anchor="middle" font-size="2.1" font-weight="700" fill="#E4DAC2">N</text>
  </g>`);

  if (options?.countryName || map.name) {
    parts.push(`<g>
      <rect x="2.5" y="90.5" width="46" height="6.8" rx="1.2" fill="rgba(15,23,42,0.82)" stroke="rgba(228,218,194,0.35)" stroke-width="0.3"/>
      <text x="4.5" y="93.7" font-size="2.4" font-weight="700" fill="#F8FAFC">${escXml((map.name || options?.countryName || 'National Atlas').slice(0, 28))}</text>
      <text x="4.5" y="96.1" font-size="1.8" fill="#CBD5E1">${escXml((options?.capitalCity ? `Capital: ${options.capitalCity}` : map.subtitle || 'Physical & Political Survey').slice(0, 34))}</text>
    </g>`);
  }

  parts.push(`</svg>`);
  return parts.join('');
}
