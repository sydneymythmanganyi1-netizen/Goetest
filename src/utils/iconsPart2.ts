export type ExtendedIconCategory =
  | 'Money'
  | 'Treasury'
  | 'Justice'
  | 'Human Emotions'
  | 'Politics'
  | 'Security'
  | 'Intelligence'
  | 'Defence'
  | 'Food'
  | 'Health'
  | 'Education'
  | 'Media & Heritage'
  | 'Diplomacy & Treaties'
  | 'Industry & Energy'
  | 'Royalty & Heraldry'
  | 'Science & Space'
  | 'Transport & Logistics'
  | 'Society & Civic';

export interface Part2IconDef {
  id: string;
  label: string;
  category: ExtendedIconCategory;
  svgPath: string;
}

const BESPOKE_ICONS: Part2IconDef[] = [
  // MONEY BAG & TREASURY EXPANSION
  {
    id: 'mon_bag_money',
    label: 'Bag of Money',
    category: 'Money',
    svgPath:
      '<path d="M9 5h6l-1.2 2.5h-3.6L9 5z"/><path d="M10.2 7.5C6.5 9 5 12.5 5 16a5 5 0 0 0 5 5h4a5 5 0 0 0 5-5c0-3.5-1.5-7-5.2-8.5"/><path d="M12 11v6"/><path d="M14 12.5c0-.8-.9-1.5-2-1.5s-2 .6-2 1.4.9 1.3 2 1.6 2 .7 2 1.5-.9 1.5-2 1.5-2-.7-2-1.5"/>',
  },
  {
    id: 'mon_bribe_sack',
    label: 'Secret Cash Sack',
    category: 'Money',
    svgPath:
      '<path d="M8 4h8l-1.5 3h-5L8 4z"/><path d="M9.5 7C6 9 4.5 13 5 17a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4c.5-4-1-8-4.5-10"/><circle cx="12" cy="14" r="2.5"/><path d="M12 11.5v5"/>',
  },
  {
    id: 'mon_double_bag',
    label: 'Treasury Sacks',
    category: 'Treasury',
    svgPath:
      '<path d="M6 7h4l-.8 2H6.8L6 7z"/><path d="M6.8 9C4.5 10.5 3.5 13 4 16.5A2.5 2.5 0 0 0 6.5 19h3A2.5 2.5 0 0 0 12 16.5C12.5 13 11.5 10.5 9.2 9"/><path d="M14 9h4l-.8 2h-2.4L14 9z"/><path d="M14.8 11c-2.3 1.5-3.3 4-2.8 7.5A2.5 2.5 0 0 0 14.5 21h3a2.5 2.5 0 0 0 2.5-2.5c.5-3.5-.5-6-2.8-7.5"/>',
  },
  {
    id: 'mon_cash_case',
    label: 'Cash Briefcase',
    category: 'Money',
    svgPath:
      '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M12 11v5"/><path d="M14 12.2c0-.7-.9-1.2-2-1.2s-2 .5-2 1.2 1 1.2 2 1.4 2 .6 2 1.3-.9 1.3-2 1.3-2-.5-2-1.2"/>',
  },
  {
    id: 'mon_gold_bars',
    label: 'Gold Bullion',
    category: 'Treasury',
    svgPath:
      '<path d="M4 19l2-5h5l2 5H4z"/><path d="M11 19l2-5h5l2 5h-9z"/><path d="M7.5 12l2-5h5l2 5h-9z"/>',
  },
  {
    id: 'mon_diamond',
    label: 'Crown Diamond',
    category: 'Money',
    svgPath:
      '<path d="M6 4h12l4 5-10 12L2 9l4-5z"/><path d="M2 9h20"/><path d="M12 21l-3-12 3-5 3 5-3 12z"/>',
  },
  {
    id: 'mon_safe_vault',
    label: 'Treasury Vault',
    category: 'Treasury',
    svgPath:
      '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="4"/><path d="M12 8v8"/><path d="M8 12h8"/><path d="M19 8v2"/><path d="M19 14v2"/>',
  },
  {
    id: 'mon_tax_scroll',
    label: 'Tax Ledger',
    category: 'Treasury',
    svgPath:
      '<path d="M6 3h10l3 3v15H6z"/><path d="M16 3v3h3"/><path d="M9 10h6"/><path d="M9 14h6"/><path d="M9 18h4"/>',
  },
  {
    id: 'mon_bond',
    label: 'Sovereign Bond',
    category: 'Treasury',
    svgPath:
      '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="16" cy="12" r="2.5"/><path d="M6 10h6"/><path d="M6 14h4"/><path d="M16 14.5v3.5l-1.5-1-1.5 1v-3.5"/>',
  },
  {
    id: 'mon_coin_tower',
    label: 'Coin Reserve',
    category: 'Money',
    svgPath:
      '<ellipse cx="12" cy="6" rx="6" ry="2.5"/><path d="M6 6v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6"/><path d="M6 10v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4"/><path d="M6 14v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4"/>',
  },

  // DEFENCE, ARMS, ORDNANCE & STRATEGIC DETERRENCE
  {
    id: 'def_pistol',
    label: 'Service Pistol',
    category: 'Defence',
    svgPath:
      '<path d="M3 7h17v4h-8l-1 4-2 6H5l2-9H3V7z"/><path d="M11 11h2.5a1.5 1.5 0 0 1 0 3H11"/>',
  },
  {
    id: 'def_revolver',
    label: 'Officer Revolver',
    category: 'Defence',
    svgPath:
      '<path d="M3 8h18v3H11l-1 3-3 7H4l3-9H3V8z"/><circle cx="10.5" cy="9.5" r="2.2"/><path d="M9 14h2"/>',
  },
  {
    id: 'def_assault_rifle',
    label: 'Assault Rifle',
    category: 'Defence',
    svgPath:
      '<path d="M2 12l3-2h13l4 1v2h-4l-2 4h-2l1-4h-3l-2 5H8l1-5H5l-3 3v-4z"/><path d="M11 7h5v3h-5z"/><path d="M14 14l1 5h-2l-1-5"/>',
  },
  {
    id: 'def_sniper_rifle',
    label: 'Precision Rifle',
    category: 'Defence',
    svgPath:
      '<path d="M2 13h19v2H10l-3 4H3l2-4H2v-2z"/><path d="M8 9h7v2H8z"/><path d="M10 11v2"/><path d="M13 11v2"/><path d="M16 15l1 4M18 15l-1 4"/>',
  },
  {
    id: 'def_smg',
    label: 'Submachine Carbine',
    category: 'Defence',
    svgPath:
      '<path d="M4 9h14l3 1v2h-3v3h-3v-3H9l-1 6H5l1-6H4V9z"/><path d="M11 12v7h2v-7"/><path d="M13 7h3v2h-3z"/>',
  },
  {
    id: 'def_shotgun',
    label: 'Tactical Shotgun',
    category: 'Defence',
    svgPath:
      '<path d="M2 11h19v2H9l-4 5H2l2-5H2v-2z"/><path d="M11 13h5v2h-5z"/>',
  },
  {
    id: 'def_bomb_aerial',
    label: 'Aerial Bomb',
    category: 'Defence',
    svgPath:
      '<path d="M14 4l6 6-2 2-4-4-2 2 1 3-4 4a4.5 4.5 0 0 1-6.4-6.4l4-4 3 1 2-2-4-4 2-2z"/><path d="M16 2l6 6"/>',
  },
  {
    id: 'def_bomb_round',
    label: 'Ordnance Bomb',
    category: 'Defence',
    svgPath:
      '<circle cx="10" cy="14" r="6"/><path d="M14 10l2-2"/><path d="M16 6l2-2"/><path d="M19 4l2 1"/><path d="M15 3l1 2"/><path d="M8 12a2 2 0 0 1 2-2"/>',
  },
  {
    id: 'def_nuke_warhead',
    label: 'Nuclear Warhead',
    category: 'Defence',
    svgPath:
      '<path d="M12 2l4 6v7l2 4H6l2-4V8l4-6z"/><path d="M8 10h8"/><path d="M10 14h4"/><path d="M6 19l-2 2"/><path d="M18 19l2 2"/>',
  },
  {
    id: 'def_nuke_cloud',
    label: 'Atomic Deterrence',
    category: 'Defence',
    svgPath:
      '<path d="M7 10a5 5 0 0 1 10 0c2 0 3 1.5 3 3s-1.5 2-3 2H7c-1.5 0-3-.5-3-2s1-3 3-3z"/><path d="M10 15v5h4v-5"/><path d="M6 21h12"/><path d="M9 17h6"/>',
  },
  {
    id: 'def_radiation',
    label: 'Nuclear Hazard',
    category: 'Defence',
    svgPath:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 10L9 5a7 7 0 0 1 6 0l-3 5z"/><path d="M10.3 13l-4.8 2a7 7 0 0 0 3 5.2l1.8-7.2z"/><path d="M13.7 13l1.8 7.2a7 7 0 0 0 3-5.2l-4.8-2z"/>',
  },
  {
    id: 'def_missile',
    label: 'Ballistic Missile',
    category: 'Defence',
    svgPath:
      '<path d="M12 2c3 3 4 7 4 12l3 4h-4v3h-6v-3H5l3-4c0-5 1-9 4-12z"/><circle cx="12" cy="10" r="1.5"/>',
  },
  {
    id: 'def_grenade',
    label: 'Field Grenade',
    category: 'Defence',
    svgPath:
      '<rect x="7" y="9" width="10" height="12" rx="4"/><path d="M9 9V6h6v3"/><path d="M12 6V4h4l1 2"/><circle cx="17.5" cy="7.5" r="1.5"/><path d="M7 13h10"/><path d="M7 17h10"/><path d="M12 9v12"/>',
  },
  {
    id: 'def_cannon',
    label: 'Artillery Cannon',
    category: 'Defence',
    svgPath:
      '<path d="M4 11l14-5 1.5 3.5-13 5.5z"/><circle cx="9" cy="16" r="4"/><circle cx="9" cy="16" r="1"/><path d="M13 17l7 3"/>',
  },
  {
    id: 'def_tank',
    label: 'Armored Tank',
    category: 'Defence',
    svgPath:
      '<path d="M8 10h8l2 3H6l2-3z"/><path d="M16 11h6v2h-6"/><rect x="3" y="13" width="18" height="6" rx="3"/><circle cx="7" cy="16" r="1"/><circle cx="12" cy="16" r="1"/><circle cx="17" cy="16" r="1"/>',
  },
  {
    id: 'def_jet',
    label: 'Fighter Jet',
    category: 'Defence',
    svgPath:
      '<path d="M12 2l2 6 7 4v2l-7-1v5l3 2v2l-5-1-5 1v-2l3-2v-5l-7 1v-2l7-4 2-6z"/>',
  },
  {
    id: 'def_drone',
    label: 'Recon Drone',
    category: 'Defence',
    svgPath:
      '<rect x="9" y="9" width="6" height="6" rx="1"/><path d="M4 4l5 5M20 4l-5 5M4 20l5-5M20 20l-5-5"/><circle cx="4" cy="4" r="2"/><circle cx="20" cy="4" r="2"/><circle cx="4" cy="20" r="2"/><circle cx="20" cy="20" r="2"/>',
  },
  {
    id: 'def_submarine',
    label: 'Submarine Fleet',
    category: 'Defence',
    svgPath:
      '<path d="M3 14c0-2.5 3-4 9-4s9 1.5 9 4-3 4-9 4-9-1.5-9-4z"/><path d="M10 10V7h4v3"/><path d="M12 7V4h2"/><path d="M2 14h1"/>',
  },
  {
    id: 'def_warship',
    label: 'Naval Cruiser',
    category: 'Defence',
    svgPath:
      '<path d="M2 16h20l-2 4H4l-2-4z"/><path d="M6 16v-4h10v4"/><path d="M9 12V8h4v4"/><path d="M11 8V5"/><path d="M17 13h3"/>',
  },
  {
    id: 'def_ammo',
    label: 'Ammunition Belt',
    category: 'Defence',
    svgPath:
      '<path d="M6 8l1-4 1 4v11H6V8z"/><path d="M11 8l1-4 1 4v11h-2V8z"/><path d="M16 8l1-4 1 4v11h-2V8z"/><path d="M4 13h16"/>',
  },
  {
    id: 'def_radar',
    label: 'Defense Radar',
    category: 'Defence',
    svgPath:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/><circle cx="15" cy="15" r="1"/>',
  },
  {
    id: 'def_bunker',
    label: 'Command Bunker',
    category: 'Defence',
    svgPath:
      '<path d="M3 19l3-10h12l3 10H3z"/><path d="M7 13h10"/><path d="M10 19v-3h4v3"/>',
  },
  {
    id: 'def_gasmask',
    label: 'CBRN Mask',
    category: 'Defence',
    svgPath:
      '<path d="M6 10a6 6 0 0 1 12 0v3c0 3-2.5 5-6 5s-6-2-6-5v-3z"/><circle cx="9.5" cy="10.5" r="1.5"/><circle cx="14.5" cy="10.5" r="1.5"/><circle cx="12" cy="15.5" r="2.2"/>',
  },
  {
    id: 'def_helmet',
    label: 'Combat Helmet',
    category: 'Defence',
    svgPath:
      '<path d="M4 14a8 8 0 0 1 16 0v2H4v-2z"/><path d="M2 16h20"/><path d="M8 16l2 5M16 16l-2 5"/>',
  },
  {
    id: 'def_landmine',
    label: 'Perimeter Mine',
    category: 'Defence',
    svgPath:
      '<path d="M4 17h16l-2-4H6l-2 4z"/><path d="M9 13v-2h6v2"/><path d="M12 11V8"/><path d="M4 20h16"/>',
  },

  // DIPLOMACY, INDUSTRY, ROYALTY, SCIENCE, TRANSPORT, CIVIC BESPOKE
  {
    id: 'dip_treaty',
    label: 'Peace Treaty',
    category: 'Diplomacy & Treaties',
    svgPath:
      '<path d="M5 3h11l3 3v15H5z"/><path d="M8 8h8"/><path d="M8 12h8"/><circle cx="15" cy="17" r="2.5"/><path d="M14 19l-1 3 2-1 2 1-1-3"/>',
  },
  {
    id: 'dip_olive',
    label: 'Olive Branch',
    category: 'Diplomacy & Treaties',
    svgPath:
      '<path d="M4 20C10 16 15 10 19 4"/><path d="M9 15c-3 0-4-2-4-4 2 0 4 1 4 4z"/><path d="M13 11c-3 0-4-2-4-4 2 0 4 1 4 4z"/><path d="M16 8c0-3 2-4 4-4 0 2-1 4-4 4z"/>',
  },
  {
    id: 'dip_handshake',
    label: 'State Alliance',
    category: 'Diplomacy & Treaties',
    svgPath:
      '<path d="M3 12l4-4 4 3 3-3 7 4-4 5-5-2-4 3-5-6z"/>',
  },
  {
    id: 'dip_embassy',
    label: 'Foreign Embassy',
    category: 'Diplomacy & Treaties',
    svgPath:
      '<path d="M3 21h18"/><path d="M5 21V9l7-4 7 4v12"/><path d="M9 21v-7h6v7"/><path d="M12 5V2h4l-1 1.5L16 5h-4"/>',
  },
  {
    id: 'ind_factory',
    label: 'Heavy Industry',
    category: 'Industry & Energy',
    svgPath:
      '<path d="M2 20h20V9l-5 3V9l-5 3V9l-5 3V4H2v16z"/><path d="M6 16h2M11 16h2M16 16h2"/>',
  },
  {
    id: 'ind_oil',
    label: 'Oil Derrick',
    category: 'Industry & Energy',
    svgPath:
      '<path d="M8 21L12 3l4 18"/><path d="M6 21h12"/><path d="M9.5 14h5"/><path d="M10.5 9h3"/><path d="M3 8l18-3"/>',
  },
  {
    id: 'ind_reactor',
    label: 'Nuclear Plant',
    category: 'Industry & Energy',
    svgPath:
      '<path d="M4 20c2-5 2-10 1-14h6c-1 4-1 9 1 14"/><path d="M12 20c2-5 2-10 1-14h6c-1 4-1 9 1 14"/><path d="M2 20h20"/>',
  },
  {
    id: 'ind_wind',
    label: 'Wind Turbine',
    category: 'Industry & Energy',
    svgPath:
      '<path d="M12 12v9"/><path d="M8 21h8"/><path d="M12 12L7 4"/><path d="M12 12l8 2"/><path d="M12 12l-5 6"/>',
  },
  {
    id: 'roy_scepter',
    label: 'Royal Scepter',
    category: 'Royalty & Heraldry',
    svgPath:
      '<path d="M5 19L16 8"/><circle cx="18" cy="6" r="2.5"/><path d="M15 4l1 1M20 9l-1-1"/><circle cx="5" cy="19" r="1.5"/>',
  },
  {
    id: 'roy_orb',
    label: 'Sovereign Orb',
    category: 'Royalty & Heraldry',
    svgPath:
      '<circle cx="12" cy="14" r="6"/><path d="M6 14h12"/><path d="M12 8V3"/><path d="M10 5h4"/>',
  },
  {
    id: 'roy_throne',
    label: 'Monarch Throne',
    category: 'Royalty & Heraldry',
    svgPath:
      '<path d="M7 20V5l5-2 5 2v15"/><path d="M5 14h14v4H5z"/><path d="M7 20h10"/>',
  },
  {
    id: 'sci_rocket',
    label: 'Space Launch',
    category: 'Science & Space',
    svgPath:
      '<path d="M12 2c3 3 4 7 4 11l-4 4-4-4c0-4 1-8 4-11z"/><path d="M8 13l-3 3v3l3-2"/><path d="M16 13l3 3v3l-3-2"/><circle cx="12" cy="9" r="1.5"/>',
  },
  {
    id: 'sci_satellite',
    label: 'Orbital Satellite',
    category: 'Science & Space',
    svgPath:
      '<rect x="9" y="9" width="6" height="6" rx="1"/><path d="M3 7l6 3M21 17l-6-3M3 13l4-4 2 2-4 4zM15 13l4-4 2 2-4 4z"/>',
  },
  {
    id: 'sci_atom',
    label: 'Atomic Research',
    category: 'Science & Space',
    svgPath:
      '<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(-45 12 12)"/>',
  },
  {
    id: 'trn_train',
    label: 'National Rail',
    category: 'Transport & Logistics',
    svgPath:
      '<rect x="5" y="3" width="14" height="14" rx="2"/><path d="M5 11h14"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/><path d="M8 17l-2 4M16 17l2 4"/>',
  },
  {
    id: 'trn_ship',
    label: 'Cargo Freighter',
    category: 'Transport & Logistics',
    svgPath:
      '<path d="M3 15l2 5h14l2-5H3z"/><path d="M6 15V9h5v6"/><path d="M13 15v-4h5v4"/><path d="M2 21h20"/>',
  },
  {
    id: 'soc_ballot',
    label: 'Ballot Box',
    category: 'Society & Civic',
    svgPath:
      '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M9 9V4h6v5"/><path d="M8 12h8"/>',
  },
  {
    id: 'soc_protest',
    label: 'Strike Placard',
    category: 'Society & Civic',
    svgPath:
      '<rect x="5" y="4" width="14" height="9" rx="1"/><path d="M12 13v8"/><path d="M8 8h8"/>',
  },
];

// Parametric Combinatorial SVG Icon Generator for 540+ additional distinct strategy emblems
const MODIFIERS: Array<{ key: string; suffix: string; glyph: string }> = [
  { key: 'star', suffix: 'Star', glyph: '<path d="M12 7l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L9 9.3l2-.3z"/>' },
  { key: 'plus', suffix: 'Surge', glyph: '<path d="M12 8v5M9.5 10.5h5"/>' },
  { key: 'minus', suffix: 'Cut', glyph: '<path d="M9.5 10.5h5"/>' },
  { key: 'check', suffix: 'Verified', glyph: '<path d="M9 11l2 2 4-4"/>' },
  { key: 'alert', suffix: 'Alert', glyph: '<path d="M12 8v3M12 13.5h.01"/>' },
  { key: 'lock', suffix: 'Classified', glyph: '<rect x="9.5" y="10.5" width="5" height="4" rx=".8"/><path d="M10.5 10.5V9a1.5 1.5 0 0 1 3 0v1.5"/>' },
  { key: 'crown', suffix: 'Royal', glyph: '<path d="M8.5 13l1-4 2.5 2 2.5-2 1 4z"/>' },
  { key: 'cross', suffix: 'Aid', glyph: '<path d="M11 8h2v2h2v2h-2v2h-2v-2H9v-2h2z"/>' },
  { key: 'bolt', suffix: 'Rapid', glyph: '<path d="M13 7l-3 4h3l-1 4 3-4h-3z"/>' },
  { key: 'arrowup', suffix: 'Growth', glyph: '<path d="M12 14V8M9.5 10.5L12 8l2.5 2.5"/>' },
  { key: 'arrowdn', suffix: 'Decline', glyph: '<path d="M12 8v6M9.5 11.5L12 14l2.5-2.5"/>' },
  { key: 'target', suffix: 'Target', glyph: '<circle cx="12" cy="11" r="2.5"/><path d="M12 7.5v1.5M12 13v1.5M8.5 11H10M14 11h1.5"/>' },
  { key: 'bars', suffix: 'Rank', glyph: '<path d="M9 13l3-2 3 2M9 10l3-2 3 2"/>' },
  { key: 'wave', suffix: 'Signal', glyph: '<path d="M9 12a3 3 0 0 1 6 0M10.5 13.5a1.5 1.5 0 0 1 3 0"/>' },
  { key: 'eye', suffix: 'Watch', glyph: '<path d="M8.5 11s1.5-2.2 3.5-2.2 3.5 2.2 3.5 2.2-1.5 2.2-3.5 2.2-3.5-2.2-3.5-2.2z"/>' },
];

interface FamilyBlueprint {
  prefix: string;
  title: string;
  category: ExtendedIconCategory;
  frame: string;
}

const FAMILIES: FamilyBlueprint[] = [
  { prefix: 'mny_bag', title: 'Capital Fund', category: 'Money', frame: '<path d="M9 4h6l-1 2.2h-4L9 4z"/><path d="M10 6.2C6 8 4.5 12 4.5 16A4.5 4.5 0 0 0 9 20.5h6a4.5 4.5 0 0 0 4.5-4.5c0-4-1.5-8-5.5-9.8"/>' },
  { prefix: 'trs_seal', title: 'Treasury Charter', category: 'Treasury', frame: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 17h16"/>' },
  { prefix: 'def_shield', title: 'Defense Command', category: 'Defence', frame: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/>' },
  { prefix: 'def_patch', title: 'Regiment Patch', category: 'Defence', frame: '<path d="M5 4h14v10l-7 7-7-7V4z"/>' },
  { prefix: 'sec_badge', title: 'Security Unit', category: 'Security', frame: '<path d="M12 2l3 3h4v4l3 3-3 3v4h-4l-3 3-3-3H5v-4l-3-3 3-3V5h4l3-3z"/>' },
  { prefix: 'int_dossier', title: 'Intel File', category: 'Intelligence', frame: '<path d="M4 5h6l2 2h8v12H4z"/>' },
  { prefix: 'jus_tablet', title: 'Statute Code', category: 'Justice', frame: '<path d="M6 4h12v16H6z"/><path d="M6 17h12"/>' },
  { prefix: 'pol_chamber', title: 'Ministry Mandate', category: 'Politics', frame: '<path d="M4 19h16"/><path d="M6 19V7l6-4 6 4v12"/>' },
  { prefix: 'dip_crest', title: 'Envoy Crest', category: 'Diplomacy & Treaties', frame: '<circle cx="12" cy="11.5" r="8.5"/><path d="M6 18l-2 3M18 18l2 3"/>' },
  { prefix: 'ind_plant', title: 'Industrial Sector', category: 'Industry & Energy', frame: '<path d="M4 19V8l5-4h6l5 4v11H4z"/>' },
  { prefix: 'roy_herald', title: 'Royal Escutcheon', category: 'Royalty & Heraldry', frame: '<path d="M5 5h14v8c0 4-3 7-7 8-4-1-7-4-7-8V5z"/>' },
  { prefix: 'sci_lab', title: 'Research Module', category: 'Science & Space', frame: '<polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5"/>' },
  { prefix: 'trn_route', title: 'Logistics Corridor', category: 'Transport & Logistics', frame: '<rect x="3" y="5" width="18" height="13" rx="3"/><path d="M7 20h10"/>' },
  { prefix: 'soc_forum', title: 'Civic Assembly', category: 'Society & Civic', frame: '<path d="M4 5h16v11H9l-5 4V5z"/>' },
  { prefix: 'hlt_med', title: 'Medical Bureau', category: 'Health', frame: '<rect x="4" y="4" width="16" height="16" rx="4"/>' },
  { prefix: 'edu_acad', title: 'Academy Seal', category: 'Education', frame: '<path d="M3 8l9-4 9 4-9 4-9-4z"/><path d="M6 10v7l6 3 6-3v-7"/>' },
  { prefix: 'fod_grain', title: 'Agrarian Board', category: 'Food', frame: '<path d="M12 3c4.5 2.5 7 6 7 10a7 7 0 0 1-14 0c0-4 2.5-7.5 7-10z"/>' },
  { prefix: 'med_press', title: 'Broadcast Bureau', category: 'Media & Heritage', frame: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 20h8"/>' },
  { prefix: 'emo_face', title: 'Public Mood', category: 'Human Emotions', frame: '<circle cx="12" cy="11.5" r="8.5"/>' },
  { prefix: 'mny_coin', title: 'Currency Issue', category: 'Money', frame: '<circle cx="12" cy="11.5" r="7.5"/><circle cx="12" cy="11.5" r="5.5"/>' },
  { prefix: 'def_ord', title: 'Ordnance Division', category: 'Defence', frame: '<polygon points="12,3 20,12 12,21 4,12"/>' },
  { prefix: 'dip_flag', title: 'Treaty Banner', category: 'Diplomacy & Treaties', frame: '<path d="M5 20V4h14l-2.5 4L19 12H5"/>' },
  { prefix: 'ind_grid', title: 'Power Grid Node', category: 'Industry & Energy', frame: '<rect x="5" y="4" width="14" height="16" rx="1"/><path d="M3 12h2M19 12h2"/>' },
  { prefix: 'roy_banner', title: 'Dynasty Standard', category: 'Royalty & Heraldry', frame: '<path d="M6 3h12v14l-6 4-6-4V3z"/>' },
  { prefix: 'sci_orbit', title: 'Orbital Program', category: 'Science & Space', frame: '<circle cx="12" cy="11.5" r="6"/><path d="M3 16c4-3 14-3 18-7"/>' },
  { prefix: 'trn_port', title: 'Maritime Port', category: 'Transport & Logistics', frame: '<circle cx="12" cy="11" r="7.5"/><path d="M4 20h16"/>' },
  { prefix: 'soc_ward', title: 'Municipal Ward', category: 'Society & Civic', frame: '<polygon points="12,3 19,8 17,19 7,19 5,8"/>' },
  { prefix: 'pol_bloc', title: 'Coalition Wing', category: 'Politics', frame: '<rect x="4" y="4" width="16" height="14" rx="2"/><path d="M8 20h8"/>' },
  { prefix: 'int_cipher', title: 'Cipher Desk', category: 'Intelligence', frame: '<polygon points="7,4 17,4 21,12 17,20 7,20 3,12"/>' },
  { prefix: 'jus_gavel', title: 'Tribunal Bench', category: 'Justice', frame: '<path d="M4 6h16v11H4z"/><path d="M9 20h6"/>' },
  { prefix: 'trs_vault', title: 'Central Bank', category: 'Treasury', frame: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v2M12 18.5v2"/>' },
  { prefix: 'sec_guard', title: 'Border Patrol', category: 'Security', frame: '<path d="M4 6l8-3 8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z"/>' },
  { prefix: 'mny_ledger', title: 'Fiscal Account', category: 'Money', frame: '<path d="M5 4h14v16H5z"/><path d="M9 4v16"/>' },
  { prefix: 'def_radar_unit', title: 'Air Defense Wing', category: 'Defence', frame: '<circle cx="12" cy="12" r="8"/><path d="M12 4v3M12 17v3M4 12h3M17 12h3"/>' },
  { prefix: 'dip_summit', title: 'Summit Accord', category: 'Diplomacy & Treaties', frame: '<path d="M3 10l9-6 9 6v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-7z"/>' },
  { prefix: 'ind_forge', title: 'Steelworks', category: 'Industry & Energy', frame: '<path d="M4 20h16l-2-12H6L4 20z"/>' },
];

const GENERATED_PART2_ICONS: Part2IconDef[] = FAMILIES.flatMap((fam) =>
  MODIFIERS.map((mod) => ({
    id: `${fam.prefix}_${mod.key}`,
    label: `${fam.title}: ${mod.suffix}`,
    category: fam.category,
    svgPath: `${fam.frame}${mod.glyph}`,
  })),
);

export const ICON_PART2_LIBRARY: Part2IconDef[] = [
  ...BESPOKE_ICONS,
  ...GENERATED_PART2_ICONS,
];
