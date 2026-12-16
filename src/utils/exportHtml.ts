import { GameProject } from '../types/game';
import { BUILTIN_ICON_LIBRARY } from './icons';
import { urlToDataUrl } from './storage';

function escapeScriptSafeJson(obj: unknown): string {
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

export async function buildStandaloneHtml(project: GameProject): Promise<string> {
  // Inline all image assets as DataURLs so exported HTML is 100% offline-ready
  const cloned: GameProject = JSON.parse(JSON.stringify(project));
  if (cloned.coverImage) {
    cloned.coverImage = (await urlToDataUrl(cloned.coverImage)) || cloned.coverImage;
  }
  if (cloned.playerCharacter?.imageUrl) {
    cloned.playerCharacter.imageUrl =
      (await urlToDataUrl(cloned.playerCharacter.imageUrl)) ||
      cloned.playerCharacter.imageUrl;
  }
  for (const ch of cloned.characters || []) {
    if (ch.imageUrl) {
      ch.imageUrl = (await urlToDataUrl(ch.imageUrl)) || ch.imageUrl;
    }
  }
  for (const pg of cloned.pages || []) {
    if (pg.backgroundImageUrl) {
      pg.backgroundImageUrl =
        (await urlToDataUrl(pg.backgroundImageUrl)) || pg.backgroundImageUrl;
    }
  }
  for (const org of cloned.organisations) {
    if (org.logoUrl) {
      org.logoUrl = (await urlToDataUrl(org.logoUrl)) || org.logoUrl;
    }
  }
  for (const v of cloned.variables) {
    if (v.customIconUrl) {
      v.customIconUrl = (await urlToDataUrl(v.customIconUrl)) || v.customIconUrl;
    }
  }
  for (const ci of cloned.customIcons) {
    if (ci.imageUrl) {
      ci.imageUrl = (await urlToDataUrl(ci.imageUrl)) || ci.imageUrl;
    }
  }
  for (const pop of cloned.popups) {
    if (pop.customSealUrl) {
      pop.customSealUrl = (await urlToDataUrl(pop.customSealUrl)) || pop.customSealUrl;
    }
    if (pop.sceneBackgroundImageUrl) {
      pop.sceneBackgroundImageUrl =
        (await urlToDataUrl(pop.sceneBackgroundImageUrl)) ||
        pop.sceneBackgroundImageUrl;
    }
    if (pop.newspaperImageUrl) {
      pop.newspaperImageUrl =
        (await urlToDataUrl(pop.newspaperImageUrl)) || pop.newspaperImageUrl;
    }
    if (pop.newspaperColumns) {
      for (const col of pop.newspaperColumns) {
        if (col.imageUrl) {
          col.imageUrl = (await urlToDataUrl(col.imageUrl)) || col.imageUrl;
        }
      }
    }
  }
  for (const loc of cloned.locations || []) {
    if (loc.imageUrl) {
      loc.imageUrl = (await urlToDataUrl(loc.imageUrl)) || loc.imageUrl;
    }
  }
  if (cloned.worldSystems) {
    if (cloned.worldSystems.nationalFlag?.customEmblemUrl) {
      cloned.worldSystems.nationalFlag.customEmblemUrl =
        (await urlToDataUrl(cloned.worldSystems.nationalFlag.customEmblemUrl)) ||
        cloned.worldSystems.nationalFlag.customEmblemUrl;
    }
    if (cloned.worldSystems.nationalFlag?.coatOfArmsUrl) {
      cloned.worldSystems.nationalFlag.coatOfArmsUrl =
        (await urlToDataUrl(cloned.worldSystems.nationalFlag.coatOfArmsUrl)) ||
        cloned.worldSystems.nationalFlag.coatOfArmsUrl;
    }
    for (const reg of cloned.worldSystems.mapRegions || []) {
      if (reg.imageUrl) {
        reg.imageUrl = (await urlToDataUrl(reg.imageUrl)) || reg.imageUrl;
      }
    }
    for (const mp of cloned.worldSystems.maps || []) {
      if (mp.customImageUrl) {
        mp.customImageUrl = (await urlToDataUrl(mp.customImageUrl)) || mp.customImageUrl;
      }
    }
  }

  const iconSvgMap: Record<string, string> = {};
  for (const ic of BUILTIN_ICON_LIBRARY) {
    iconSvgMap[ic.id] = ic.svgPath;
  }

  const titleSafe = (cloned.name || 'Political Game').replace(/</g, '&lt;');
  const paperSkin = cloned.worldSystems?.playerExperience?.exportPaperSkin || 'parchment';
  const skinBg =
    paperSkin === 'broadsheet'
      ? '#FFFFFF'
      : paperSkin === 'typewriter'
      ? '#FAF8F1'
      : paperSkin === 'executive'
      ? '#ECEAE2'
      : '#F4F2EC';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>${titleSafe}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: ${
    paperSkin === 'typewriter'
      ? 'ui-monospace, Menlo, Consolas, monospace'
      : '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
  }; background: ${skinBg}; color: #0F172A; min-height: 100vh; display: flex; flex-direction: column; }
  .font-display { font-family: "Palatino Linotype", "Book Antiqua", Georgia, serif; }
  .mono { font-family: ui-monospace, Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
  .profile-bar { width: 100%; border: 0; border-bottom: 1px solid #1E293B; background: #020617; color: #F1F5F9; padding: 6px 14px; display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 12px; cursor: pointer; text-align: left; }
  .profile-bar:hover { background: #0F172A; }
  header.ph { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; border-bottom: 1px solid; }
  .ph-btn { min-width: 40px; min-height: 40px; border: 0; background: transparent; color: inherit; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; font-size: 16px; }
  .ph-btn:hover { background: rgba(255,255,255,0.12); }
  .ph-stats { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px 18px; flex: 1; font-size: 13px; }
  .ph-stat { display: inline-flex; flex-direction: column; align-items: center; gap: 2px; }
  .ph-stat-row { display: inline-flex; align-items: center; gap: 5px; }
  .var-bar { width: 76px; height: 4px; border-radius: 99px; background: rgba(255,255,255,0.18); overflow: hidden; }
  .var-bar-light { width: 100%; height: 5px; border-radius: 99px; background: #E2E8F0; overflow: hidden; margin-top: 4px; }
  .var-fill { height: 100%; border-radius: 99px; transition: width 0.25s ease; }
  .story-stage { position: relative; flex: 1; display: flex; flex-direction: column; transition: background 0.3s ease; }
  .story-stage.atmos-tv_news { background: linear-gradient(135deg, #020617, #172554, #0F172A); color: #F1F5F9; }
  .story-stage.atmos-newsroom { background: linear-gradient(135deg, #1C1917, #0F172A, #451A03); color: #F5F5F4; }
  .story-stage.atmos-press { background: linear-gradient(135deg, #020617, #1E1B4B, #0F172A); color: #F1F5F9; }
  .story-stage.atmos-crisis { background: linear-gradient(135deg, #4C0519, #020617, #450A0A); color: #FFF1F2; }
  .story-stage.atmos-ceremonial { background: linear-gradient(135deg, #451A03, #1C1917, #020617); color: #FFFBEB; }
  .story-stage.atmos-bunker { background: #0F172A; color: #F1F5F9; }
  .story-stage.atmos-protest { background: linear-gradient(180deg, #0F172A, #1C1917, #4C0519); color: #F5F5F4; }
  .story-stage.atmos-palace { background: linear-gradient(180deg, #451A03, #1C1917, #0C0A09); color: #FFFBEB; }
  .story-stage.atmos-parliament { background: linear-gradient(180deg, #022C22, #0F172A, #020617); color: #ECFDF5; }
  .story-bg-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; z-index: 0; }
  .story-bg-scrim { position: absolute; inset: 0; background: rgba(2, 6, 23, 0.65); pointer-events: none; z-index: 1; }
  main.story { position: relative; z-index: 2; flex: 1; width: 100%; max-width: 680px; margin: 0 auto; padding: 20px 16px 32px; display: flex; flex-direction: column; gap: 14px; cursor: pointer; user-select: none; }
  .narrator { padding: 6px 4px; font-family: "Palatino Linotype", Georgia, serif; font-size: 16px; line-height: 1.65; color: #292524; }
  .narrator.dark-backdrop { color: #F5F5F4; text-shadow: 0 1px 2px rgba(0,0,0,0.45); }
  .char-card { padding: 14px; border-radius: 16px; border: 1px solid; display: flex; align-items: flex-start; gap: 12px; box-shadow: 0 1px 2px rgba(0,0,0,0.06); }
  .monogram-btn { width: 46px; height: 46px; border-radius: 12px; border: 2px solid; padding: 0; background: rgba(0,0,0,0.22); cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 15px; color: inherit; overflow: hidden; }
  footer.game-foot { position: sticky; bottom: 0; z-index: 20; background: rgba(244,242,236,0.96); backdrop-filter: blur(8px); border-top: 1px solid #D6D3CD; padding: 10px 12px; }
  .foot-inner { max-width: 680px; margin: 0 auto; display: flex; flex-direction: column; gap: 8px; }
  .choice-btn { width: 100%; min-height: 44px; padding: 10px 14px; border-radius: 12px; border: 1px solid #D6D3CD; background: #fff; color: #0F172A; text-align: left; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; font-weight: 600; }
  .choice-btn:hover:not(:disabled) { background: #0F172A; color: #fff; border-color: #0F172A; }
  .choice-btn:disabled { background: #E7E5E4; color: #78716C; cursor: not-allowed; }
  .foot-alerts { display: flex; gap: 6px; overflow-x: auto; padding-top: 6px; border-top: 1px solid #E7E5E4; }
  .alert-btn { flex: 1; min-width: 72px; min-height: 38px; padding: 6px 8px; border-radius: 8px; border: 1px solid #D6D3CD; background: #fff; color: #1E293B; font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap; }
  .bottom-dock { background: #020617; color: #F1F5F9; border-top: 1px solid #1E293B; padding: 8px 12px; }
  .bottom-dock-inner { max-width: 680px; margin: 0 auto; display: flex; gap: 6px; overflow-x: auto; }
  .dock-btn { flex: 1; min-width: 64px; min-height: 38px; padding: 6px 10px; border-radius: 8px; border: 0; background: #0F172A; color: #CBD5E1; font-size: 12px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; white-space: nowrap; }
  .dock-btn.active { background: #B45309; color: #FFFFFF; }
  .modal-bg { position: fixed; inset: 0; z-index: 50; background: rgba(0,0,0,0.58); display: flex; align-items: center; justify-content: center; padding: 16px 16px 76px; overflow-y: auto; }
  .paper-card { position: relative; width: 100%; max-width: 520px; margin: auto; transform: translateY(-10px); background: #FAF7F0; color: #1C1917; border: 1px solid #D6D3CD; border-radius: 16px; padding: 22px; max-height: 85vh; overflow-y: auto; box-shadow: 0 20px 40px rgba(0,0,0,0.28); }
  .stamp { position: absolute; top: 18px; right: 20px; border: 4px solid; padding: 4px 10px; font-weight: 900; font-size: 13px; letter-spacing: 2px; text-transform: uppercase; transform: rotate(-7deg); pointer-events: none; animation: slam 0.35s ease forwards; }
  .stamp.ok { border-color: #15803D; color: #15803D; }
  .stamp.no { border-color: #B91C1C; color: #B91C1C; }
  @keyframes slam { from { opacity: 0; transform: scale(2) rotate(-14deg); } to { opacity: 0.92; transform: scale(1) rotate(-7deg); } }
  .drawer-bg { position: fixed; inset: 0; z-index: 45; background: rgba(0,0,0,0.5); display: flex; }
  .drawer { width: 100%; max-width: 400px; background: #fff; height: 100%; display: flex; flex-direction: column; overflow: hidden; }
  .btn { padding: 8px 14px; border-radius: 8px; border: 1px solid #CBD5E1; background: #fff; color: #0F172A; font-size: 12px; font-weight: 600; cursor: pointer; }
  .btn-dark { background: #0F172A; color: #fff; border-color: #0F172A; }
  .btn-red { background: #B91C1C; color: #fff; border-color: #B91C1C; }
  .btn-green { background: #15803D; color: #fff; border-color: #15803D; }
  .btn-amber { background: #92400E; color: #fff; border-color: #92400E; }
  .term-btn { width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #D6D3CD; background: #fff; text-align: left; font-size: 13px; cursor: pointer; margin-bottom: 6px; }
  .term-btn.struck { background: #FEF2F2; border-color: #FCA5A5; color: #991B1B; text-decoration: line-through; }
  .sig-svg path { stroke-dasharray: 420; stroke-dashoffset: 420; animation: sig 0.8s ease forwards; }
  @keyframes sig { to { stroke-dashoffset: 0; } }
</style>
</head>
<body>
<div id="app"></div>
<script>
(function(){
  const PROJECT = ${escapeScriptSafeJson(cloned)};
  const ICONS = ${escapeScriptSafeJson(iconSvgMap)};
  const SAVE_KEY = 'chancery_export_save_' + PROJECT.id;
  const BRANCHES = [
    'Executive Branch',
    'Legislative Branch',
    'Judicial Branch',
    'Security & Defense',
    'Sub-Offices & Agencies',
    'Political Parties & Civil'
  ];

  function uid(p){ return p + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,6); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function initials(name){ return String(name||'P').trim().split(/\\s+/).map(function(w){return w[0]||'';}).join('').slice(0,2).toUpperCase() || 'P'; }
  function avatarInnerHtml(imgUrl, name){
    if(imgUrl) return '<img src="'+imgUrl+'" alt="'+esc(name||'')+'" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover;display:block"/>';
    return esc(initials(name));
  }

  function renderIcon(iconId, customUrl, customText){
    if(customUrl) return '<img src="'+customUrl+'" style="width:16px;height:16px;object-fit:cover;border-radius:3px" />';
    const ci = (PROJECT.customIcons||[]).find(c=>c.id===iconId);
    if(ci) return '<img src="'+ci.imageUrl+'" style="width:16px;height:16px;object-fit:cover;border-radius:3px" />';
    if(customText) return '<span class="mono" style="font-weight:700;font-size:11px">'+esc(customText)+'</span>';
    const path = ICONS[iconId] || ICONS['ppl_building'] || '';
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
  }

  function fmtCompact(raw){
    const num = Number(raw);
    if(!Number.isFinite(num)) return String(raw);
    const abs = Math.abs(num);
    const sign = num < 0 ? '-' : '';
    const f = function(n){
      const fixed = n >= 100 ? n.toFixed(0) : (n >= 10 ? n.toFixed(1) : n.toFixed(2));
      return fixed.replace(/\\.0+$/,'').replace(/(\\.\\d*[1-9])0+$/,'$1');
    };
    if(abs >= 1e12) return sign + f(abs / 1e12) + 'Tr';
    if(abs >= 1e9) return sign + f(abs / 1e9) + 'Bn';
    if(abs >= 1e6) return sign + f(abs / 1e6) + 'M';
    if(abs >= 1e3) return sign + f(abs / 1e3) + 'K';
    return String(raw);
  }

  function fmtVar(val, def){
    const actual = (val !== undefined && val !== null) ? val : (def ? def.initialValue : '');
    if(typeof actual === 'boolean') return actual ? 'Yes' : 'No';
    if(typeof actual !== 'number') return String(actual);
    const mode = (def && def.numberFormat) || 'raw';
    if(mode === 'compact') return fmtCompact(actual);
    if(mode === 'currency'){
      const cp = (PROJECT.worldSystems && PROJECT.worldSystems.countryProfile) || {};
      const sym = (cp.currencySymbol || '').trim();
      const code = (cp.currencyCode || '').trim();
      const n = fmtCompact(actual);
      if(sym) return sym + n;
      if(code) return n + ' ' + code;
      return n;
    }
    return String(actual);
  }

  function fmtBillions(amount, profile){
    const num = Number.isFinite(Number(amount)) ? Number(amount) : 248;
    const sym = (profile && profile.currencySymbol ? String(profile.currencySymbol).trim() : '');
    const code = (profile && profile.currencyCode ? String(profile.currencyCode).trim() : '');
    if(sym) return sym + num + 'B';
    if(code) return num + 'B ' + code;
    return num + 'B';
  }

  function getRuleColor(val, def){
    if(!def || def.type !== 'number' || !def.colorRules || !def.colorRules.length) return '';
    const num = Number(val !== undefined ? val : (def.initialValue || 0));
    if(!Number.isFinite(num)) return '';
    for(let i=0;i<def.colorRules.length;i++){
      const r = def.colorRules[i];
      let hit = false;
      if(r.op==='lt') hit = num < r.value;
      else if(r.op==='lte') hit = num <= r.value;
      else if(r.op==='eq') hit = num === r.value;
      else if(r.op==='gte') hit = num >= r.value;
      else if(r.op==='gt') hit = num > r.value;
      if(hit) return r.color || '';
    }
    return '';
  }

  function getVarPct(val, def){
    if(!def || def.type !== 'number') return 0;
    const num = Number(val !== undefined ? val : (def.initialValue || 0));
    const min = def.min != null ? def.min : 0;
    const max = def.max != null ? def.max : 100;
    if(max <= min) return 0;
    return Math.max(0, Math.min(100, Math.round(((num - min) / (max - min)) * 100)));
  }

  function inferBranch(org){
    if(org.hierarchyBranch) return org.hierarchyBranch;
    const t = org.orgType;
    if(t==='Legislative Branch') return 'Legislative Branch';
    if(t==='Judicial Branch') return 'Judicial Branch';
    if(t==='Security'||t==='Intelligence Agency'||t==='Police Force') return 'Security & Defense';
    if(t==='Sub-Office'||t==='Government Agency'||t==='Government Office') return 'Sub-Offices & Agencies';
    if(t==='Political Party'||t==='NGO'||t==='Business'||t==='Media Outlet'||t==='International Body') return 'Political Parties & Civil';
    return org.parentOrgId ? 'Sub-Offices & Agencies' : 'Executive Branch';
  }

  function resolveHolderName(cid){
    if(!cid) return '';
    if(cid === '__player__') return STATE.playerName || PROJECT.playerCharacter.defaultName || 'Protagonist';
    const ch = STATE.characters.find(x=>x.id===cid);
    return ch ? ch.name : '';
  }

  function drawFlagHtml(flag, widthPx, heightPx){
    if(!flag) return '';
    const w = widthPx || 44;
    const h = heightPx || 28;
    const p = flag.primaryColor || '#0F172A';
    const s = flag.secondaryColor || '#F8FAFC';
    const a = flag.accentColor || '#D97706';
    const fim = !!flag.fimbriated;
    let body = '';
    switch(flag.layout){
      case 'tricolor_h':
        body = '<rect x="0" y="0" width="180" height="40" fill="'+p+'"/><rect x="0" y="40" width="180" height="40" fill="'+s+'"/><rect x="0" y="80" width="180" height="40" fill="'+a+'"/>';
        break;
      case 'tricolor_v':
        body = '<rect x="0" y="0" width="60" height="120" fill="'+p+'"/><rect x="60" y="0" width="60" height="120" fill="'+s+'"/><rect x="120" y="0" width="60" height="120" fill="'+a+'"/>';
        break;
      case 'bicolor_v':
        body = '<rect x="0" y="0" width="90" height="120" fill="'+p+'"/><rect x="90" y="0" width="90" height="120" fill="'+s+'"/>';
        break;
      case 'nordic':
        body = '<rect x="0" y="0" width="180" height="120" fill="'+p+'"/>'
          + (fim ? '<rect x="43" y="0" width="30" height="120" fill="#FFFFFF"/><rect x="0" y="45" width="180" height="30" fill="#FFFFFF"/>' : '')
          + '<rect x="46" y="0" width="24" height="120" fill="'+s+'"/><rect x="0" y="48" width="180" height="24" fill="'+s+'"/>'
          + '<rect x="51" y="0" width="14" height="120" fill="'+a+'"/><rect x="0" y="53" width="180" height="14" fill="'+a+'"/>';
        break;
      case 'st_george':
        body = '<rect x="0" y="0" width="180" height="120" fill="'+p+'"/>'
          + (fim ? '<rect x="74" y="0" width="32" height="120" fill="'+a+'"/><rect x="0" y="44" width="180" height="32" fill="'+a+'"/>' : '')
          + '<rect x="78" y="0" width="24" height="120" fill="'+s+'"/><rect x="0" y="48" width="180" height="24" fill="'+s+'"/>';
        break;
      case 'saltire':
        body = '<rect x="0" y="0" width="180" height="120" fill="'+p+'"/>'
          + (fim ? '<line x1="0" y1="0" x2="180" y2="120" stroke="'+a+'" stroke-width="26"/><line x1="180" y1="0" x2="0" y2="120" stroke="'+a+'" stroke-width="26"/>' : '')
          + '<line x1="0" y1="0" x2="180" y2="120" stroke="'+s+'" stroke-width="18"/><line x1="180" y1="0" x2="0" y2="120" stroke="'+s+'" stroke-width="18"/>';
        break;
      case 'chevron_hoist':
        body = '<rect x="0" y="0" width="180" height="60" fill="'+p+'"/><rect x="0" y="60" width="180" height="60" fill="'+s+'"/>'
          + (fim ? '<polygon points="0,0 92,60 0,120" fill="#FFFFFF"/>' : '')
          + '<polygon points="0,0 82,60 0,120" fill="'+a+'"/>';
        break;
      case 'canton':
        body = '<rect x="0" y="0" width="180" height="120" fill="'+s+'"/><rect x="0" y="24" width="180" height="24" fill="'+a+'"/><rect x="0" y="72" width="180" height="24" fill="'+a+'"/><rect x="0" y="0" width="84" height="64" fill="'+p+'"/>';
        break;
      case 'quartered':
        body = '<rect x="0" y="0" width="90" height="60" fill="'+p+'"/><rect x="90" y="0" width="90" height="60" fill="'+s+'"/><rect x="0" y="60" width="90" height="60" fill="'+s+'"/><rect x="90" y="60" width="90" height="60" fill="'+p+'"/>'
          + (fim ? '<rect x="86" y="0" width="8" height="120" fill="'+a+'"/><rect x="0" y="56" width="180" height="8" fill="'+a+'"/>' : '');
        break;
      case 'rising_sun':
        body = '<rect x="0" y="0" width="180" height="120" fill="'+p+'"/><circle cx="90" cy="60" r="34" fill="'+s+'"/><circle cx="90" cy="60" r="24" fill="'+a+'" opacity="0.35"/>';
        break;
      case 'diagonal_bicolor':
        body = '<polygon points="0,0 180,0 0,120" fill="'+p+'"/><polygon points="180,0 180,120 0,120" fill="'+s+'"/>'
          + (fim ? '<line x1="0" y1="120" x2="180" y2="0" stroke="'+a+'" stroke-width="18"/>' : '');
        break;
      case 'five_stripes':
        body = '<rect x="0" y="0" width="180" height="24" fill="'+p+'"/><rect x="0" y="24" width="180" height="24" fill="'+s+'"/><rect x="0" y="48" width="180" height="24" fill="'+a+'"/><rect x="0" y="72" width="180" height="24" fill="'+s+'"/><rect x="0" y="96" width="180" height="24" fill="'+p+'"/>';
        break;
      default:
        body = '<rect x="0" y="0" width="180" height="60" fill="'+p+'"/><rect x="0" y="60" width="180" height="60" fill="'+s+'"/>';
    }
    const borderCss = flag.borderColor ? ('border:2px solid '+flag.borderColor) : 'border:1px solid #cbd5e1';
    const pos = flag.emblemPosition || (flag.layout==='canton'?'canton':(flag.layout==='chevron_hoist'?'hoist':'center'));
    const alignCss = pos==='canton' ? 'align-items:flex-start;justify-content:flex-start;padding:4px 0 0 6px'
      : (pos==='hoist' ? 'align-items:center;justify-content:flex-start;padding-left:6px'
      : (pos==='fly' ? 'align-items:center;justify-content:flex-end;padding-right:6px'
      : 'align-items:center;justify-content:center'));
    const embBg = flag.emblemBgStyle === 'none' ? 'background:transparent;border:0;' : ('background:rgba(255,255,255,0.92);border-radius:'+(flag.emblemBgStyle==='shield'?'4px 4px 10px 10px':'99px')+';border:1px solid rgba(15,23,42,0.18);');
    const embCol = flag.emblemColor || '#0F172A';
    const emblemInner = flag.customEmblemUrl
      ? '<img src="'+flag.customEmblemUrl+'" style="width:16px;height:16px;object-fit:contain"/>'
      : '<span style="color:'+embCol+';display:inline-flex;align-items:center">'+renderIcon(flag.emblemIconId, null, null)+'</span>'
        + (flag.secondaryEmblemIconId ? '<span style="color:'+embCol+';display:inline-flex;align-items:center;margin-left:1px">'+renderIcon(flag.secondaryEmblemIconId, null, null)+'</span>' : '');
    return '<div style="position:relative;width:'+w+'px;height:'+h+'px;border-radius:4px;overflow:hidden;flex-shrink:0;'+borderCss+'">'
      + '<svg viewBox="0 0 180 120" style="width:100%;height:100%;display:block">'+body+'</svg>'
      + '<div style="position:absolute;inset:0;display:flex;pointer-events:none;'+alignCss+'"><div style="padding:2px 4px;display:inline-flex;align-items:center;justify-content:center;'+embBg+'">'+emblemInner+'</div></div>'
      + '</div>';
  }

  function formatOfficeTitle(off){
    if(!off) return 'Office';
    const prefix = (off.titlePrefix||'').trim();
    const port = (off.portfolio||'').trim();
    if(prefix==='Custom Title') return port || 'Custom Office';
    if(prefix.endsWith('...')){
      const stem = prefix.slice(0,-3).trim();
      return port ? (stem + ' ' + port) : prefix;
    }
    return port ? (prefix + ' (' + port + ')') : prefix;
  }

  function initialState(){
    const vars = {};
    PROJECT.variables.forEach(v => { vars[v.id] = v.initialValue; });
    const startPage = PROJECT.pages.find(p => p.id === PROJECT.startPageId) || PROJECT.pages[0];
    const st = {
      prologueDone: !PROJECT.prologue.enabled,
      playerName: PROJECT.playerCharacter.customName || PROJECT.playerCharacter.defaultName || 'Leader',
      playerRole: PROJECT.playerCharacter.role || 'Head of State',
      playerRank: PROJECT.playerCharacter.startingRank || PROJECT.playerCharacter.role || 'Head of State',
      playerGender: PROJECT.playerCharacter.gender || 'Female',
      playerBio: PROJECT.playerCharacter.biography || '',
      playerAfflictions: PROJECT.playerCharacter.afflictions || '',
      playerStats: Object.assign({}, PROJECT.playerCharacter.stats || {}),
      currentPageId: startPage ? startPage.id : '',
      lineIndex: 0,
      pendingMergeBackPageId: null,
      variables: vars,
      characters: JSON.parse(JSON.stringify(PROJECT.characters)),
      organisations: JSON.parse(JSON.stringify(PROJECT.organisations)),
      locations: JSON.parse(JSON.stringify(PROJECT.locations || [])),
      staffAssignments: JSON.parse(JSON.stringify(PROJECT.staffAssignments || [])),
      codexEntries: JSON.parse(JSON.stringify(PROJECT.codexEntries)),
      chosenChoiceIds: [],
      visitedPageNumbers: startPage ? [startPage.pageNumber] : [],
      visitedLocationIds: [],
      dismissedAlertIds: [],
      decisionHistory: [],
      tasks: (PROJECT.dropMenu.initialTasks || []).slice(),
      popupQueue: [],
      activePopupInstanceId: null,
      dayCount: 0,
      compass: { authority: 0, market: 0, reform: 0 },
      echoQueue: [],
      corkboardNotes: [],
      regionUnrestOverrides: {},
      mapActiveOverride: startPage && startPage.mapBehavior === 'activate' ? true : (startPage && startPage.mapBehavior === 'deactivate' ? false : null),
      activeMapId: (startPage && startPage.activeMapId) || (PROJECT.worldSystems && PROJECT.worldSystems.maps && PROJECT.worldSystems.maps[0] && PROJECT.worldSystems.maps[0].id) || 'map_national',
      settings: { wordByWord: true, instantText: false }
    };
    if(!PROJECT.prologue.enabled && startPage && startPage.triggerPopupId){
      triggerPagePopup(startPage, st);
    }
    return st;
  }

  function isPopExisting(tpl, stOverride){
    if(!tpl) return false;
    if(!tpl.existenceCondition) return true;
    return evalCond(tpl.existenceCondition, stOverride);
  }

  function isOrgExisting(org, visited, stOverride){
    if(!org) return false;
    const seen = visited || {};
    if(seen[org.id]) return true;
    seen[org.id] = true;
    if(org.status === 'Dormant') return false;
    if(org.onlyForMerger && org.status !== 'Active') return false;
    if(org.hideWhenInactive && (org.status === 'Dissolved' || org.status === 'Merged' || org.status === 'Banned')) return false;
    if(org.existenceCondition && !evalCond(org.existenceCondition, stOverride)) return false;
    if(org.parentOrgId){
      const orgs = (stOverride && stOverride.organisations) || (typeof STATE !== 'undefined' && STATE.organisations) || PROJECT.organisations || [];
      const parent = orgs.find(o=>o.id===org.parentOrgId);
      if(parent && !isOrgExisting(parent, seen, stOverride)) return false;
    }
    return true;
  }

  function isLocExisting(loc, visited, stOverride){
    if(!loc) return false;
    const seen = visited || {};
    if(seen[loc.id]) return true;
    seen[loc.id] = true;
    const st = loc.status || 'Active';
    if(st === 'Dormant' || st === 'Merged' || st === 'Abolished') return false;
    if(loc.onlyForMerger && st !== 'Active') return false;
    if(loc.existenceCondition && !evalCond(loc.existenceCondition, stOverride)) return false;
    if(loc.parentId){
      const locs = (stOverride && stOverride.locations) || (typeof STATE !== 'undefined' && STATE.locations) || PROJECT.locations || [];
      const parent = locs.find(l=>l.id===loc.parentId);
      if(parent && !isLocExisting(parent, seen, stOverride)) return false;
    }
    return true;
  }

  function triggerPagePopup(page, st){
    if(!page || !page.triggerPopupId) return;
    const tpl = PROJECT.popups.find(p => p.id === page.triggerPopupId);
    if(!tpl || !isPopExisting(tpl, st)) return;
    const inst = { instanceId: uid('pop'), popupId: tpl.id, resolved: false, issuedAt: Date.now() };
    st.popupQueue.push(inst);
    if(tpl.blocking) st.activePopupInstanceId = inst.instanceId;
  }

  function loadState(){
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if(raw){
        const p = JSON.parse(raw);
        if(!p.playerRank) p.playerRank = p.playerRole || PROJECT.playerCharacter.startingRank || 'Head of State';
        if(!p.playerStats) p.playerStats = Object.assign({}, PROJECT.playerCharacter.stats || {});
        if(!p.staffAssignments) p.staffAssignments = JSON.parse(JSON.stringify(PROJECT.staffAssignments || []));
        if(!p.locations) p.locations = JSON.parse(JSON.stringify(PROJECT.locations || []));
        if(!p.visitedLocationIds) p.visitedLocationIds = [];
        if(!p.dismissedAlertIds) p.dismissedAlertIds = [];
        return p;
      }
    } catch(e){}
    return initialState();
  }

  let STATE = loadState();
  if(!STATE.compass) STATE.compass = { authority:0, market:0, reform:0 };
  if(!STATE.echoQueue) STATE.echoQueue = [];
  if(!STATE.corkboardNotes) STATE.corkboardNotes = [];
  if(!STATE.regionUnrestOverrides) STATE.regionUnrestOverrides = {};
  if(!STATE.visitedLocationIds) STATE.visitedLocationIds = [];
  if(!STATE.dismissedAlertIds) STATE.dismissedAlertIds = [];
  if(!STATE.staffAssignments) STATE.staffAssignments = [];
  if(!STATE.locations) STATE.locations = JSON.parse(JSON.stringify(PROJECT.locations || []));

  let ui = {
    revealedWords: 999,
    dropOpen: false,
    dropTab: 'resources',
    settingsOpen: false,
    editPlayerOpen: false,
    profileOpen: false,
    customDockId: null,
    moreOpen: false,
    codexOpen: false,
    deviceOpen: false,
    deviceTab: 'country',
    deviceMapId: '',
    deviceRegionId: '',
    charModalId: null,
    inboxType: null,
    struckTerms: {},
    declassified: {},
    stamp: 'none',
    newsPageIdx: 0,
    hasDrawnSig: false,
    drawnSigUrl: '',
    instDoc: null,
    execMergeSrc: '',
    execMergeDst: '',
    execMergeName: '',
    execLocSrc: '',
    execLocDst: '',
    execLocName: '',
    selectedPreset: (PROJECT.prologue.startingPresets[0]||{}).id || ''
  };

  function canCustomizePlayer(){
    return PROJECT.prologue.allowCustomName || PROJECT.prologue.allowCustomGenderRole !== false || PROJECT.prologue.allowCustomBio;
  }
  function getPlayerCharObj(){
    return {
      id:'__player__',
      name: STATE.playerName || PROJECT.playerCharacter.defaultName || 'You',
      role: STATE.playerRole || PROJECT.playerCharacter.role || 'Head of State',
      gender: STATE.playerGender || PROJECT.playerCharacter.gender || 'Female',
      imageUrl: PROJECT.playerCharacter.imageUrl || '',
      extraDetails: [STATE.playerBio, STATE.playerAfflictions ? ('Afflictions / Affiliations: ' + STATE.playerAfflictions) : ''].filter(Boolean).join('\\n\\n'),
      colorBg: PROJECT.playerCharacter.colorBg || '#0F172A',
      colorText: PROJECT.playerCharacter.colorText || '#F8FAFC',
      colorAccent: PROJECT.playerCharacter.colorAccent || '#F59E0B',
      status: 'Active'
    };
  }
  let typingTimer = null;

  const STAMP_TYPES = ['letter','legislative','contract','royal_decree','executive_order','directive','pardon','order','bill','warrant','treaty','abdication','dossier','petition'];
  const ACTIONABLE_TYPES = ['letter','legislative','royal_decree','executive_order','directive','pardon','order','bill','email','warrant','treaty','abdication','petition'];
  const DEFAULT_LABELS = {
    letter:{a:'Approve',d:'Deny'},
    royal_decree:{a:'Proclaim',d:'Withhold'},
    executive_order:{a:'Sign Order',d:'Shelve'},
    directive:{a:'Issue Directive',d:'Rescind'},
    pardon:{a:'Grant Pardon',d:'Deny Clemency'},
    order:{a:'Enact Order',d:'Cancel'},
    bill:{a:'Pass Bill',d:'Veto Bill'},
    memo:{a:'Acknowledge',d:'Dismiss'},
    email:{a:'Reply & Approve',d:'Archive'},
    dossier:{a:'Act on Intel',d:'Seal Vault'},
    cable:{a:'Acknowledge',d:'Dismiss'},
    hansard:{a:'Enter Record',d:'Adjourn'},
    warrant:{a:'Sign Warrant',d:'Quash'},
    petition:{a:'Grant Petition',d:'Reject'},
    treaty:{a:'Ratify Treaty',d:'Reject'},
    abdication:{a:'Accept Abdication',d:'Refuse'}
  };
  function getBucket(t){
    if(t==='report'||t==='contract') return t;
    if(t==='newspaper'||t==='broadcast'||t==='social_feed') return 'newspaper';
    if(t==='call'||t==='press_qa') return 'call';
    if(t==='letter'||t==='memo'||t==='email'||t==='dossier'||t==='cable'||t==='petition') return 'letter';
    return 'legislative';
  }

  function save(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(STATE)); }catch(e){} }

  function evalCond(cond, stOverride){
    if(!cond) return false;
    const st = stOverride || STATE;
    let actual;
    if(cond.source === 'variable') actual = st.variables[cond.targetId];
    else if(cond.source === 'character_stat'){
      const c = st.characters.find(x=>x.id===cond.targetId);
      actual = c && cond.statKey ? c.stats[cond.statKey] : undefined;
    } else if(cond.source === 'character_status'){
      const c = st.characters.find(x=>x.id===cond.targetId);
      actual = c ? c.status : undefined;
    } else if(cond.source === 'choice_made'){
      actual = st.chosenChoiceIds.indexOf(cond.targetId) >= 0;
    } else if(cond.source === 'office_holder'){
      const activeHolders = (st.staffAssignments||[]).filter(a=>a.officeId===cond.targetId && a.status==='Active');
      if(String(cond.value)==='__vacant__'){
        actual = activeHolders.length===0 ? '__vacant__' : activeHolders[0].characterId;
      } else {
        const matched = activeHolders.find(a=>a.characterId===String(cond.value));
        actual = matched ? matched.characterId : (activeHolders[0] ? activeHolders[0].characterId : '__vacant__');
      }
    } else if(cond.source === 'location_visited'){
      actual = (st.visitedLocationIds||[]).indexOf(cond.targetId) >= 0;
    } else if(cond.source === 'player_rank'){
      actual = st.playerRank || st.playerRole || '';
    } else if(cond.source === 'org_status'){
      const o = (st.organisations||[]).find(x=>x.id===cond.targetId);
      actual = o ? o.status : undefined;
    } else if(cond.source === 'location_status'){
      const l = ((st.locations||PROJECT.locations||[])).find(x=>x.id===cond.targetId);
      actual = l ? (l.status || 'Active') : undefined;
    }
    if(actual === undefined) return false;
    switch(cond.op){
      case 'eq': return String(actual) === String(cond.value);
      case 'neq': return String(actual) !== String(cond.value);
      case 'gt': return Number(actual) > Number(cond.value);
      case 'lt': return Number(actual) < Number(cond.value);
      case 'gte': return Number(actual) >= Number(cond.value);
      case 'lte': return Number(actual) <= Number(cond.value);
      default: return false;
    }
  }

  function applyEffects(effs){
    if(!effs) return;
    effs.forEach(eff => {
      if(eff.targetType === 'variable'){
        const def = PROJECT.variables.find(v=>v.id===eff.targetId);
        const cur = STATE.variables[eff.targetId];
        if((def && def.type==='number') || typeof cur === 'number'){
          let v = Number(cur||0);
          if(eff.op==='add') v += Number(eff.value||0);
          else if(eff.op==='sub') v -= Number(eff.value||0);
          else v = Number(eff.value||0);
          if(def && def.min!==undefined) v = Math.max(def.min, v);
          if(def && def.max!==undefined) v = Math.min(def.max, v);
          STATE.variables[eff.targetId] = v;
        } else {
          STATE.variables[eff.targetId] = eff.value;
        }
      } else if(eff.targetType === 'character_stat' && eff.statKey){
        const c = STATE.characters.find(x=>x.id===eff.targetId);
        if(c){
          let v = Number(c.stats[eff.statKey]||0);
          if(eff.op==='add') v += Number(eff.value||0);
          else if(eff.op==='sub') v -= Number(eff.value||0);
          else v = eff.value;
          c.stats[eff.statKey] = v;
        }
      } else if(eff.targetType === 'character_status'){
        const c = STATE.characters.find(x=>x.id===eff.targetId);
        if(c) c.status = eff.value;
      } else if(eff.targetType === 'add_task'){
        if(STATE.tasks.indexOf(String(eff.value))<0) STATE.tasks.push(String(eff.value));
      } else if(eff.targetType === 'update_player_rank'){
        const rt = String(eff.value||'').trim();
        if(rt){
          STATE.playerRank = rt;
          if(eff.statKey === 'also_role') STATE.playerRole = rt;
        }
      } else if(eff.targetType === 'visit_location'){
        const lid = eff.targetId || String(eff.value||'').trim();
        if(lid && STATE.visitedLocationIds.indexOf(lid)<0) STATE.visitedLocationIds.push(lid);
      } else if(eff.targetType === 'appoint_office'){
        const targetOrg = STATE.organisations.find(o=>o.id===eff.orgId);
        if(targetOrg){
          const targetOffice = eff.officeId ? (targetOrg.offices||[]).find(of=>of.id===eff.officeId) : null;
          const isPlayer = eff.targetId === '__player__';
          const char = !isPlayer ? STATE.characters.find(x=>x.id===eff.targetId) : null;
          if(isPlayer || char){
            const title = targetOffice ? formatOfficeTitle(targetOffice) : (String(eff.value||'').trim() || (char ? char.role : STATE.playerRole));
            if(char){
              char.status = 'Active';
              char.organisationId = targetOrg.id;
              char.role = title;
              STATE.organisations.forEach(o=>{
                o.memberIds = (o.memberIds||[]).filter(id=>id!==char.id);
                if(o.headCharacterId===char.id && o.id!==targetOrg.id) o.headCharacterId = undefined;
              });
              if((targetOrg.memberIds||[]).indexOf(char.id)<0) targetOrg.memberIds.push(char.id);
            }
            if((targetOffice && targetOffice.isLeaderOffice) || !targetOrg.headCharacterId){
              targetOrg.headCharacterId = eff.targetId;
            }
            STATE.staffAssignments = (STATE.staffAssignments||[]).map(a=>{
              if(!isPlayer && a.characterId===eff.targetId && a.status==='Active') return Object.assign({}, a, { status:'Former' });
              if(isPlayer && a.characterId==='__player__' && a.organisationId===targetOrg.id && (targetOffice ? a.officeId===targetOffice.id : !a.officeId) && a.status==='Active'){
                return Object.assign({}, a, { status:'Former' });
              }
              if(targetOffice && targetOffice.maxHolders===1 && a.organisationId===targetOrg.id && a.officeId===targetOffice.id && a.status==='Active'){
                return Object.assign({}, a, { status:'Former' });
              }
              return a;
            });
            STATE.staffAssignments.unshift({
              id: uid('stf'),
              characterId: eff.targetId,
              organisationId: targetOrg.id,
              officeId: targetOffice ? targetOffice.id : undefined,
              roleTitle: title,
              isLeader: !!(targetOffice && targetOffice.isLeaderOffice) || targetOrg.headCharacterId===eff.targetId,
              status: 'Active'
            });
          }
        }
      } else if(eff.targetType === 'vacate_office'){
        const targetOrg = STATE.organisations.find(o=>o.id===eff.orgId);
        const officeId = eff.officeId || eff.targetId;
        STATE.staffAssignments = (STATE.staffAssignments||[]).map(a=>{
          const m = officeId ? a.officeId===officeId : (targetOrg ? a.organisationId===targetOrg.id : false);
          if(m && a.status==='Active'){
            if(targetOrg && targetOrg.headCharacterId===a.characterId) targetOrg.headCharacterId = undefined;
            return Object.assign({}, a, { status:'Former' });
          }
          return a;
        });
      } else if(eff.targetType === 'merge_departments'){
        const dstId = eff.destinationId || String(eff.value||'').trim();
        if(eff.targetId && dstId) executeMergeOrgs(eff.targetId, dstId, eff.statKey || '');
      } else if(eff.targetType === 'abolish_department'){
        if(eff.targetId) executeAbolishOrg(eff.targetId, eff.value==='Banned'?'Banned':'Dissolved');
      } else if(eff.targetType === 'create_department'){
        const name = String(eff.value||'').trim();
        if(name) executeCreateOrg(name, eff.statKey||'Ministry / Department', eff.orgId||'', '');
      } else if(eff.targetType === 'merge_locations'){
        const dstId = eff.destinationId || String(eff.value||'').trim();
        if(eff.targetId && dstId) executeMergeLocs(eff.targetId, dstId, eff.statKey || '');
      } else if(eff.targetType === 'abolish_location'){
        if(eff.targetId) executeAbolishLoc(eff.targetId);
      }
    });
    effs.forEach(eff => {
      if(eff.targetType === 'trigger_popup' && eff.targetId){
        const tpl = PROJECT.popups.find(p=>p.id===eff.targetId);
        if(tpl && isPopExisting(tpl, STATE)){
          const inst = { instanceId: uid('pop'), popupId: tpl.id, resolved: false, issuedAt: Date.now() };
          STATE.popupQueue.push(inst);
          STATE.activePopupInstanceId = inst.instanceId;
        }
      }
    });
  }

  function executeCreateOrg(name, orgType, parentOrgId, desc){
    const newId = uid('org');
    STATE.organisations.push({
      id: newId, name: String(name).trim(), orgType: orgType||'Ministry / Department',
      status: 'Active', parentOrgId: parentOrgId||undefined,
      description: desc || 'Established by executive mandate.',
      memberIds: [], offices: [], documents: [], seats: orgType==='Political Party'?0:undefined
    });
    recordAutoNews('Created ' + name, 'NEW INSTITUTION CHARTERED: ' + String(name).toUpperCase(), name + ' (' + (orgType||'Department') + ') has been officially established.');
  }

  function executeAbolishOrg(orgId, nextStatus){
    const target = STATE.organisations.find(o=>o.id===orgId);
    if(!target) return;
    target.status = nextStatus || 'Dissolved';
    target.headCharacterId = undefined;
    STATE.characters.forEach(c=>{
      if(c.organisationId===orgId){ c.organisationId = undefined; c.status = 'Resigned'; }
    });
    STATE.staffAssignments = (STATE.staffAssignments||[]).map(a=>a.organisationId===orgId&&a.status==='Active'?Object.assign({},a,{status:'Former'}):a);
    recordAutoNews((nextStatus==='Banned'?'Banned ':'Dissolved ') + target.name, target.name.toUpperCase() + ' ' + String(nextStatus||'DISSOLVED').toUpperCase(), target.name + ' has ceased formal state operations.');
  }

  function executeMergeOrgs(srcId, dstId, renamed){
    const src = STATE.organisations.find(o=>o.id===srcId);
    const dst = STATE.organisations.find(o=>o.id===dstId);
    if(!src || !dst || srcId===dstId) return;
    const finalName = String(renamed||'').trim() || dst.name;
    src.status = 'Merged';
    dst.status = 'Active';
    dst.onlyForMerger = false;
    dst.name = finalName;
    const existOffIds = (dst.offices||[]).map(x=>x.id);
    dst.offices = (dst.offices||[]).concat((src.offices||[]).filter(x=>existOffIds.indexOf(x.id)<0));
    const existDocIds = (dst.documents||[]).map(x=>x.id);
    dst.documents = (dst.documents||[]).concat((src.documents||[]).filter(x=>existDocIds.indexOf(x.id)<0));
    const mIds = (dst.memberIds||[]).slice();
    (src.memberIds||[]).forEach(id=>{ if(mIds.indexOf(id)<0) mIds.push(id); });
    dst.memberIds = mIds;
    if((src.seats||0) || (dst.seats||0)) dst.seats = (src.seats||0) + (dst.seats||0);
    STATE.characters.forEach(c=>{ if(c.organisationId===srcId) c.organisationId = dstId; });
    STATE.staffAssignments = (STATE.staffAssignments||[]).map(a=>a.organisationId===srcId?Object.assign({},a,{organisationId:dstId}):a);
    recordAutoNews('Merged ' + src.name + ' into ' + finalName, finalName.toUpperCase() + ' FORMED', src.name + ' was merged into ' + finalName + '.');
  }

  function executeAbolishLoc(locId){
    const loc = (STATE.locations||[]).find(l=>l.id===locId);
    if(!loc) return;
    loc.status = 'Abolished';
    recordAutoNews('Abolished site: ' + loc.name, loc.name.toUpperCase() + ' CLOSED OR ABOLISHED', loc.name + ' has been closed or abolished.');
  }

  function executeMergeLocs(srcId, dstId, renamed){
    const src = (STATE.locations||[]).find(l=>l.id===srcId);
    const dst = (STATE.locations||[]).find(l=>l.id===dstId);
    if(!src || !dst || srcId===dstId) return;
    const finalName = String(renamed||'').trim() || dst.name;
    src.status = 'Merged';
    src.mergedIntoLocationId = dstId;
    dst.status = 'Active';
    dst.onlyForMerger = false;
    dst.name = finalName;
    const existAlertIds = (dst.alerts||[]).map(x=>x.id);
    dst.alerts = (dst.alerts||[]).concat((src.alerts||[]).filter(x=>existAlertIds.indexOf(x.id)<0));
    const existDocIds = (dst.documents||[]).map(x=>x.id);
    dst.documents = (dst.documents||[]).concat((src.documents||[]).filter(x=>existDocIds.indexOf(x.id)<0));
    recordAutoNews('Merged site ' + src.name + ' into ' + finalName, finalName.toUpperCase() + ' CONSOLIDATED', src.name + ' was consolidated into ' + finalName + '.');
  }

  function formatCal(){
    const ws = PROJECT.worldSystems;
    if(!ws || !ws.calendar || !ws.calendar.enabled) return '';
    const d = new Date(Date.UTC(ws.calendar.startYear||1978, (ws.calendar.startMonth||1)-1, 1));
    d.setUTCDate(d.getUTCDate() + Math.max(0, STATE.dayCount||0));
    const ms = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return ms[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear() + ' · ' + (ws.calendar.termLabel||'Term');
  }

  function fmt(txt){
    let out = String(txt||'').replace(/\\{\\{if\\s+(var|char):([^}]+?)\\s*(>=|<=|!=|==|>|<)\\s*([^}]+?)\\}\\}([\\s\\S]*?)(?:\\{\\{else\\}\\}([\\s\\S]*?))?\\{\\{\\/if\\}\\}/gi, function(_,kind,key,op,rhs,truthy,falsy){
      let actual;
      const k = String(key).trim().toLowerCase();
      if(String(kind).toLowerCase()==='var'){
        const vd = PROJECT.variables.find(v=>v.name.toLowerCase()===k||v.id.toLowerCase()===k);
        actual = vd ? STATE.variables[vd.id] : undefined;
      } else {
        const ch = STATE.characters.find(c=>c.name.toLowerCase()===k||c.id.toLowerCase()===k);
        actual = ch ? ch.status : undefined;
      }
      const target = String(rhs).trim();
      let pass = false;
      if(actual !== undefined){
        if(op==='==') pass = String(actual).toLowerCase()===target.toLowerCase();
        else if(op==='!=') pass = String(actual).toLowerCase()!==target.toLowerCase();
        else if(op==='>') pass = Number(actual)>Number(target);
        else if(op==='<') pass = Number(actual)<Number(target);
        else if(op==='>=') pass = Number(actual)>=Number(target);
        else if(op==='<=') pass = Number(actual)<=Number(target);
      }
      return pass ? truthy : (falsy||'');
    });
    out = out.replace(/\\{\\{player\\}\\}/g, STATE.playerName || 'Leader');
    out = out.replace(/\\{\\{(role|playerRole)\\}\\}/g, STATE.playerRole || 'Head of State');
    out = out.replace(/\\{\\{(rank|playerRank)\\}\\}/g, STATE.playerRank || STATE.playerRole || 'Head of State');
    out = out.replace(/\\{\\{office:([^}]+)\\}\\}/gi, function(_, rawKey){
      const key = String(rawKey).trim().toLowerCase();
      for(let i=0;i<STATE.organisations.length;i++){
        const org = STATE.organisations[i];
        const offs = org.offices || [];
        for(let j=0;j<offs.length;j++){
          const of = offs[j];
          if(of.id.toLowerCase()===key || formatOfficeTitle(of).toLowerCase()===key){
            const holder = (STATE.staffAssignments||[]).find(a=>a.officeId===of.id && a.status==='Active');
            return holder ? (resolveHolderName(holder.characterId) || 'Vacant') : 'Vacant';
          }
        }
      }
      return 'Vacant';
    });
    PROJECT.variables.forEach(v => {
      const val = STATE.variables[v.id];
      out = out.split('{{var:'+v.name+'}}').join(String(val==null?'':val));
      out = out.split('{{var:'+v.id+'}}').join(String(val==null?'':val));
    });
    return out;
  }

  function visitLoc(locId, label){
    if(!locId) return;
    if(STATE.visitedLocationIds.indexOf(locId)<0){
      STATE.visitedLocationIds.push(locId);
      STATE.decisionHistory.unshift({ id: uid('loc'), timestamp: Date.now(), summary: 'Visited ' + (label || locId) });
    }
    render();
  }

  function goPage(pageId, mergeBackId){
    const dest = PROJECT.pages.find(p=>p.id===pageId);
    if(!dest) return;
    const rem = [];
    (STATE.echoQueue||[]).forEach(ec => {
      if(ec.triggerAfterVisits - 1 <= 0){
        const eTpl = ec.popupId ? PROJECT.popups.find(p=>p.id===ec.popupId) : null;
        if(!eTpl || isPopExisting(eTpl)){
          STATE.popupQueue.push({ instanceId: uid('echo'), popupId: ec.popupId || '__auto_newspaper__', resolved: false, issuedAt: Date.now(), dynamicPublisher:'Echoes of Mandate', dynamicHeadline: ec.headline, dynamicBody: 'Consequence of earlier decision: ' + ec.headline });
        }
      } else { rem.push({ id: ec.id, triggerAfterVisits: ec.triggerAfterVisits - 1, popupId: ec.popupId, headline: ec.headline }); }
    });
    STATE.echoQueue = rem;
    const calStep = (dest.calendarAdvanceDays!=null) ? dest.calendarAdvanceDays : ((PROJECT.worldSystems&&PROJECT.worldSystems.calendar&&PROJECT.worldSystems.calendar.daysPerPage)||7);
    STATE.dayCount = (STATE.dayCount||0) + calStep;
    STATE.currentPageId = dest.id;
    STATE.lineIndex = 0;
    STATE.pendingMergeBackPageId = mergeBackId !== undefined ? mergeBackId : (dest.mergeBackPageId || null);
    if(dest.mapBehavior === 'activate') STATE.mapActiveOverride = true;
    else if(dest.mapBehavior === 'deactivate') STATE.mapActiveOverride = false;
    if(dest.activeMapId) STATE.activeMapId = dest.activeMapId;
    if(STATE.visitedPageNumbers.indexOf(dest.pageNumber)<0) STATE.visitedPageNumbers.push(dest.pageNumber);
    triggerPagePopup(dest, STATE);
    startTyping();
  }

  function isMapActive(page){
    if(page && page.mapBehavior === 'activate') return true;
    if(page && page.mapBehavior === 'deactivate') return false;
    if(STATE.mapActiveOverride === true) return true;
    if(STATE.mapActiveOverride === false) return false;
    const ws = PROJECT.worldSystems || {};
    return ws.mapsEnabled !== false;
  }

  function renderRealisticMapSvg(map, regions, selRegId){
    const presets = {
      archipelago: {
        land:['M14,26 Q26,14 42,20 Q49,30 40,44 Q24,48 14,38 Z','M52,18 Q72,10 86,26 Q90,46 72,54 Q56,48 52,32 Z','M26,56 Q48,52 60,68 Q56,86 34,88 Q18,80 20,66 Z'],
        high:['M60,22 Q74,18 81,28 Q78,40 65,38 Z','M30,63 Q44,60 49,71 Q41,80 29,76 Z'],
        peaks:[[68,27,4.5],[74,31,3.8],[27,29,3.4],[38,70,4.1]],
        rivers:['M69,28 Q64,38 56,44','M39,70 Q45,76 53,82'],
        roads:['M29,31 L54,40 M42,72 L73,74'],
        borders:['M47,12 Q49,50 48,90']
      },
      heartland: {
        land:['M4,6 Q96,6 96,94 L4,94 Z'],
        high:['M8,10 Q32,8 48,22 Q36,34 12,30 Z','M66,12 Q92,10 94,38 Q78,42 64,28 Z'],
        peaks:[[18,17,4.6],[27,21,4.2],[78,20,4.8],[85,27,4.0]],
        rivers:['M20,20 Q34,34 48,46 T60,76 T74,94','M78,22 Q66,36 52,48'],
        roads:['M20,46 Q48,48 82,44','M48,18 Q50,52 46,88'],
        borders:['M10,46 Q24,38 38,44 Q46,34 62,36 Q78,28 92,38']
      },
      borderlands: {
        land:['M6,10 Q54,6 92,14 Q95,62 84,88 Q42,95 10,82 Q4,46 6,10 Z'],
        high:['M14,14 Q52,10 86,20 Q80,36 54,32 Q24,36 12,24 Z'],
        peaks:[[24,20,5],[36,18,5.4],[48,22,4.8],[64,21,4.5],[76,24,4.9]],
        rivers:['M36,22 Q40,42 46,58 T38,88'],
        roads:['M16,64 Q44,54 80,62','M46,24 L46,84'],
        borders:['M8,32 Q36,28 52,32 T92,28']
      },
      capital_basin: {
        land:['M8,12 Q60,8 92,16 L94,82 Q52,92 10,84 Z'],
        high:['M12,14 Q36,12 40,28 L12,32 Z','M68,16 Q90,18 90,42 L70,38 Z'],
        peaks:[[22,20,4.1],[78,26,4.3]],
        rivers:['M14,48 Q38,44 50,52 T88,60','M46,12 Q48,32 50,52'],
        roads:['M50,52 L16,38 M50,52 L84,38 M50,52 L22,78 M50,52 L82,78'],
        borders:['M34,36 Q50,32 66,38 Q72,54 64,68 Q48,74 34,64 Z']
      },
      peninsula: {
        land:['M12,14 Q38,6 68,14 Q86,20 88,40 Q82,58 72,66 Q78,80 62,88 Q40,92 26,80 Q14,68 18,52 Q8,36 12,14 Z','M79,72 Q86,70 89,77 Q85,84 78,81 Z'],
        high:['M20,18 Q44,12 66,22 Q62,36 40,34 Q22,32 20,18 Z','M54,48 Q72,46 74,62 Q60,68 50,58 Z'],
        peaks:[[28,22,4.5],[37,19,5.1],[47,23,4.7],[57,25,4.0],[63,55,3.8]],
        rivers:['M38,22 Q44,36 42,50 T30,78','M56,27 Q52,42 58,56 T62,86'],
        roads:['M24,38 Q48,44 74,40','M46,24 Q48,54 44,82'],
        borders:['M14,44 Q38,40 50,48 T84,42','M48,14 Q49,48 44,88']
      }
    };
    const geom = presets[(map&&map.terrainPreset)||'peninsula'] || presets.peninsula;
    const isNaval = map && map.mapType === 'naval';
    const isStrat = map && map.mapType === 'strategic';
    const seaDeep = isNaval ? '#122838' : (isStrat ? '#0F172A' : '#567588');
    const seaCol = isNaval ? '#1B384C' : (isStrat ? '#1E293B' : '#6D8C9E');
    const landCol = isNaval ? '#D9D0B8' : (isStrat ? '#CBD5C0' : '#E4DAC2');
    const highCol = isNaval ? '#C2B799' : (isStrat ? '#9EA894' : '#C9B795');
    const layers = (map&&map.layers) || { relief:true, rivers:true, forests:true, roads:true, borders:true, cities:true };
    let s = '<svg viewBox="0 0 100 100" style="width:100%;height:auto;display:block;background:'+seaDeep+'">';
    s += '<rect x="0" y="0" width="100" height="100" fill="'+seaCol+'"/>';
    if(map && map.mapType==='custom_image' && map.customImageUrl){
      s += '<image href="'+esc(map.customImageUrl)+'" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid slice"/>';
    } else {
      geom.land.forEach(p=>{ s += '<path d="'+p+'" fill="'+landCol+'" stroke="#5C5343" stroke-width="0.6"/>'; });
      if(layers.relief){ geom.high.forEach(p=>{ s += '<path d="'+p+'" fill="'+highCol+'" opacity="0.72"/>'; }); }
      if(layers.rivers){ geom.rivers.forEach(p=>{ s += '<path d="'+p+'" fill="none" stroke="#4D7D99" stroke-width="0.9"/>'; }); }
      if(layers.borders){ geom.borders.forEach(p=>{ s += '<path d="'+p+'" fill="none" stroke="#6E5A47" stroke-width="0.45" stroke-dasharray="1.5 1"/>'; }); }
      if(layers.roads){ geom.roads.forEach(p=>{ s += '<path d="'+p+'" fill="none" stroke="#473F35" stroke-width="0.5"/>'; }); }
      if(layers.relief){ geom.peaks.forEach(([x,y,h])=>{ const w=h*0.85; s += '<polygon points="'+x+','+(y-h)+' '+(x-w)+','+(y+1.2)+' '+x+','+(y+1.2)+'" fill="#A69373"/><polygon points="'+x+','+(y-h)+' '+x+','+(y+1.2)+' '+(x+w)+','+(y+1.2)+'" fill="#6F5F47"/>'; }); }
    }
    regions.forEach(reg=>{
      const unrest = (STATE.regionUnrestOverrides && STATE.regionUnrestOverrides[reg.id]!=null) ? STATE.regionUnrestOverrides[reg.id] : reg.unrest;
      const fill = unrest>=60?'#DC2626':(unrest>=38?'#D97706':'#0F766E');
      const sel = reg.id === selRegId;
      s += '<g data-devreg="'+esc(reg.id)+'" style="cursor:pointer">';
      s += '<circle cx="'+reg.x+'" cy="'+reg.y+'" r="'+reg.radius+'" fill="'+fill+'" fill-opacity="'+(sel?'0.34':'0.18')+'" stroke="'+(sel?'#0F172A':fill)+'" stroke-width="'+(sel?'1.1':'0.5')+'"/>';
      s += '<circle cx="'+reg.x+'" cy="'+reg.y+'" r="1.6" fill="#0F172A" stroke="#FAF7F0" stroke-width="0.4"/>';
      s += '<rect x="'+(reg.x-13)+'" y="'+(reg.y+2.4)+'" width="26" height="4.4" rx="1" fill="rgba(15,23,42,0.8)"/>';
      s += '<text x="'+reg.x+'" y="'+(reg.y+5.4)+'" text-anchor="middle" font-size="2.7" font-weight="700" fill="#F8FAFC">'+esc(reg.name.slice(0,18))+'</text></g>';
    });
    s += '</svg>';
    return s;
  }

  function applyThresholdRules(){
    const rules = PROJECT.thresholdRules || [];
    for(let i=0;i<rules.length;i++){
      const r = rules[i];
      if(r.targetPageId && r.targetPageId !== STATE.currentPageId && evalCond(r.condition)){
        STATE.decisionHistory.unshift({ id: uid('dec'), timestamp: Date.now(), summary: 'Threshold Triggered: ' + r.label });
        goPage(r.targetPageId, null);
        return true;
      }
    }
    return false;
  }

  function startTyping(){
    if(typingTimer){ clearInterval(typingTimer); typingTimer = null; }
    const page = PROJECT.pages.find(p=>p.id===STATE.currentPageId);
    const line = page && page.lines[STATE.lineIndex];
    const words = line ? fmt(line.text).split(/\\s+/) : [];
    if(STATE.settings.instantText || !STATE.settings.wordByWord){
      ui.revealedWords = words.length;
      render();
      return;
    }
    ui.revealedWords = 1;
    render();
    typingTimer = setInterval(()=>{
      if(ui.revealedWords >= words.length){ clearInterval(typingTimer); typingTimer = null; return; }
      ui.revealedWords++;
      render();
    }, 45);
  }

  function syncCodex(){
    STATE.organisations.forEach(org => {
      const headName = resolveHolderName(org.headCharacterId);
      const entry = STATE.codexEntries.find(e=>e.linkedType==='organisation' && e.linkedId===org.id);
      const orgAssigns = (STATE.staffAssignments||[]).filter(a=>a.organisationId===org.id && a.status==='Active');
      const offs = (org.offices||[]).length
        ? '\\n\\nOffices:\\n' + org.offices.map(off=>{
            const holders = orgAssigns.filter(a=>a.officeId===off.id).map(a=>resolveHolderName(a.characterId)).filter(Boolean);
            const cap = off.maxHolders ? (holders.length + '/' + off.maxHolders) : String(holders.length);
            const stNote = !off.availableForAppointments ? 'Closed to new appointments' : (holders.length ? holders.join(', ') : 'Vacant');
            return '• ' + formatOfficeTitle(off) + ' [' + cap + ']: ' + stNote;
          }).join('\\n')
        : '';
      const orgExists = isOrgExisting(org);
      const txt = org.orgType + ' · Status: ' + org.status + (org.motto ? ('\\nMotto: "' + org.motto + '"') : '') + '\\n\\n' + (headName ? ('Head: ' + headName) : 'Head: Vacant') + offs + '\\n\\n' + org.description;
      if(entry){
        entry.title = org.name;
        entry.content = txt;
        if(org.existenceCondition || org.parentOrgId || org.onlyForMerger || org.status==='Dormant' || org.hideWhenInactive || org.status==='Merged') entry.visible = orgExists;
      } else {
        STATE.codexEntries.push({ id: uid('cdx'), title: org.name, category: org.orgType==='Police Force'?'Security':'Executive', linkedType: 'organisation', linkedId: org.id, content: txt, visible: orgExists, amendments: [] });
      }
    });
    (STATE.locations||[]).forEach(loc => {
      const locExists = isLocExisting(loc);
      const entry = STATE.codexEntries.find(e=>e.linkedType==='location' && e.linkedId===loc.id);
      const txt = (loc.terrainType||loc.level||'Location') + ' · Status: ' + (loc.status||'Active') + '\\n\\n' + (loc.description||'');
      if(entry){
        entry.title = loc.name;
        entry.content = txt;
        entry.visible = locExists;
      } else if(locExists){
        STATE.codexEntries.push({ id: uid('cdx'), title: loc.name, category: 'Locations', linkedType: 'location', linkedId: loc.id, content: txt, visible: true, amendments: [] });
      }
    });
    STATE.characters.forEach(c => {
      const org = STATE.organisations.find(o=>o.id===c.organisationId);
      const entry = STATE.codexEntries.find(e=>e.linkedType==='character' && e.linkedId===c.id);
      const txt = c.role + ' · ' + c.gender + ' · Status: ' + c.status + '\\n\\n' + (org ? 'Institution: ' + org.name : 'Unassigned') + '\\n\\n' + c.extraDetails;
      if(entry) entry.content = txt;
    });
  }

  function recordAutoNews(summary, headline, body){
    STATE.decisionHistory.unshift({ id: uid('dec'), timestamp: Date.now(), summary: summary });
    if(PROJECT.specialDecisions.autoNewspaperUpdate){
      STATE.popupQueue.push({ instanceId: uid('news'), popupId: '__auto_newspaper__', resolved: false, issuedAt: Date.now(), dynamicPublisher:'Echoes of Mandate', dynamicHeadline: headline, dynamicBody: body });
    }
    syncCodex();
  }

  function renderSealHtml(sealUrl, sealIconId, aging){
    if(!sealUrl && !sealIconId) return '';
    const ag = Number(aging||0);
    const flt = ag>0 ? ('filter:sepia('+Math.min(1, ag/100).toFixed(2)+') contrast('+(100+Math.round(ag*0.25))+'%) brightness('+(100-Math.round(ag*0.14))+'%);') : '';
    return '<div style="width:42px;height:42px;border-radius:8px;background:#E7E5E4;border:1px solid #D6D3CD;overflow:hidden;display:flex;align-items:center;justify-content:center;flex-shrink:0;'+flt+'">'
      + (sealUrl ? '<img src="'+sealUrl+'" style="width:100%;height:100%;object-fit:cover"/>' : renderIcon(sealIconId, null, null))
      + '</div>';
  }

  function render(){
    save();
    const ht = PROJECT.headerTheme;
    const headerVars = PROJECT.variables.filter(v=>v.showInHeader).sort((a,b)=>a.headerPosition-b.headerPosition).slice(0,5);
    const page = PROJECT.pages.find(p=>p.id===STATE.currentPageId) || PROJECT.pages[0];
    const activePopItem = STATE.popupQueue.find(q=>q.instanceId===STATE.activePopupInstanceId);
    const activePopTplRaw = activePopItem ? (activePopItem.popupId==='__auto_newspaper__' ? { id:'__auto_newspaper__', type:'newspaper', title:'Special Edition', blocking:false, publisherName: activePopItem.dynamicPublisher, headline: activePopItem.dynamicHeadline, body: activePopItem.dynamicBody } : PROJECT.popups.find(p=>p.id===activePopItem.popupId)) : null;
    const activePopTpl = (activePopTplRaw && (activePopTplRaw.id==='__auto_newspaper__' || isPopExisting(activePopTplRaw))) ? activePopTplRaw : null;
    const playerRankDisplay = STATE.playerRank || PROJECT.playerCharacter.startingRank || STATE.playerRole || PROJECT.playerCharacter.role || 'Head of State';
    const playerHeldOffices = (STATE.staffAssignments||[]).filter(a=>a.characterId==='__player__');
    const wsRoot = PROJECT.worldSystems || {};
    const cpRoot = wsRoot.countryProfile || {};
    const bottomDock = PROJECT.bottomDock || { enabled: false, displayMode: 'both', tabs: [] };

    const popOverridesScene = !!(activePopTpl && (activePopTpl.changeSceneBackground !== undefined ? activePopTpl.changeSceneBackground : (activePopTpl.type==='broadcast' || activePopTpl.type==='newspaper')));
    const effAtmos = popOverridesScene
      ? (activePopTpl.sceneAtmosphereOverride || (activePopTpl.type==='broadcast' ? 'tv_news' : (activePopTpl.type==='newspaper' ? 'newsroom' : 'none')))
      : ((page && page.atmosphere) || 'none');
    const effBgImg = (popOverridesScene && activePopTpl.sceneBackgroundImageUrl)
      ? activePopTpl.sceneBackgroundImageUrl
      : (page && page.backgroundImageUrl);
    const hasDarkBg = !!(effBgImg || ['tv_news','newsroom','press','crisis','bunker','protest','ceremonial','palace','parliament'].indexOf(effAtmos)>=0);

    let html = '';
    if(STATE.prologueDone){
      const activeOffStr = playerHeldOffices.filter(a=>a.status==='Active').map(a=>a.roleTitle).join(', ');
      html += '<button class="profile-bar" id="btn-profile" title="Open Player Profile, Rank &amp; Disclosures">';
      html += '<div style="display:flex;align-items:center;gap:8px;min-width:0"><span style="width:24px;height:24px;border-radius:6px;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:900;flex-shrink:0;background:'+(PROJECT.playerCharacter.colorBg||'#1E293B')+';color:'+(PROJECT.playerCharacter.colorText||'#F8FAFC')+';border:1px solid '+(PROJECT.playerCharacter.colorAccent||'#D97706')+'">'+avatarInnerHtml(PROJECT.playerCharacter.imageUrl, STATE.playerName)+'</span>';
      html += '<strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(STATE.playerName)+'</strong>';
      html += '<span style="color:#FBBF24;font-weight:600;white-space:nowrap">· '+esc(playerRankDisplay)+'</span>';
      if(activeOffStr) html += '<span style="color:#94A3B8;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">— '+esc(activeOffStr)+'</span>';
      html += '</div><span style="color:#FCD34D;font-size:11px;font-weight:700;flex-shrink:0">Profile &amp; Rank</span></button>';
    }

    html += '<header class="ph" style="background:'+ht.backgroundColor+';color:'+ht.textColor+';border-color:'+ht.borderColor+'">';
    html += '<div style="display:flex;gap:4px"><button class="ph-btn" id="btn-settings" title="Settings">⚙</button><button class="ph-btn" id="btn-drop" title="Menu">☰</button></div>';
    html += '<div class="ph-stats">';
    headerVars.forEach(v=>{
      const val = STATE.variables[v.id];
      const col = getRuleColor(val, v);
      const pct = getVarPct(val, v);
      html += '<div class="ph-stat"><div class="ph-stat-row">';
      if(v.headerDisplay==='icon'||v.headerDisplay==='both') html += '<span style="color:'+ht.accentColor+';display:inline-flex">'+renderIcon(v.iconId, v.customIconUrl, v.customIconText)+'</span>';
      if(v.headerDisplay==='name'||v.headerDisplay==='both') html += '<span style="opacity:.82">'+esc(v.name)+'</span>';
      html += '<strong class="mono"'+(col?' style="color:'+esc(col)+'"':'')+'>'+esc(fmtVar(val, v))+'</strong></div>';
      if(v.showProgressBar && v.type==='number'){
        html += '<div class="var-bar"><div class="var-fill" style="width:'+pct+'%;background:'+(col||ht.accentColor)+'"></div></div>';
      }
      html += '</div>';
    });
    html += '</div><div style="display:flex;gap:4px"><button class="ph-btn" id="btn-device" title="Statecraft Field Device (Stats, Areas & Atlas)" style="font-size:12px;font-weight:700;padding:0 10px;width:auto;background:rgba(255,255,255,0.12)">📱 Device</button><button class="ph-btn" id="btn-more" title="More">⋯</button></div></header>';
    const calLbl = formatCal();
    if(STATE.prologueDone && calLbl){
      html += '<div class="mono" style="padding:5px 14px;background:rgba(0,0,0,0.05);border-bottom:1px solid #D6D3CD;font-size:11px;color:#57534E">'+esc(calLbl)+'</div>';
    }

    const wsAll = PROJECT.worldSystems || {};
    const disIds = STATE.dismissedAlertIds || [];
    const runtimeLocs = (STATE.locations || PROJECT.locations || []).filter(l=>isLocExisting(l));
    const allAreasCombined = (wsAll.mapRegions||[]).map(r=>({
      id:r.id, name:r.name, sub:r.terrainType||r.climate||'Province', img:r.imageUrl,
      pop:r.populationMillions?(r.populationMillions+'M'):'', gdp:r.gdpShare?(r.gdpShare+'% GDP'):'',
      desc:r.description, isReg:true, unrest:(STATE.regionUnrestOverrides&&STATE.regionUnrestOverrides[r.id]!=null)?STATE.regionUnrestOverrides[r.id]:r.unrest,
      mapId:r.mapId, alerts:(r.alerts||[]).filter(al=>(!al.condition||evalCond(al.condition)) && disIds.indexOf(al.id)<0),
      docs:[]
    })).concat(runtimeLocs.map(l=>({
      id:l.id, name:l.name, sub:[l.terrainType,l.level].filter(Boolean).join(' · ')||'Area', img:l.imageUrl,
      pop:l.population||'', gdp:l.gdpContribution||'', desc:l.description, isReg:false, unrest:null,
      mapId:l.mapId, alerts:(l.alerts||[]).filter(al=>(!al.condition||evalCond(al.condition)) && disIds.indexOf(al.id)<0),
      docs:(l.documents||[]).filter(d=>!d.condition||evalCond(d.condition))
    })));

    if(!STATE.prologueDone){
      const allowRole = PROJECT.prologue.allowCustomGenderRole !== false;
      html += '<main class="story" style="cursor:default"><div class="paper-card" style="max-width:620px;margin:12px auto">';
      if(PROJECT.coverImage) html += '<img src="'+PROJECT.coverImage+'" style="width:100%;height:200px;object-fit:cover;border-radius:10px;margin-bottom:14px" />';
      html += '<div style="display:flex;gap:14px;align-items:flex-start">';
      html += '<div style="width:68px;height:68px;border-radius:12px;overflow:hidden;border:2px solid '+(PROJECT.playerCharacter.colorAccent||'#D97706')+';background:'+(PROJECT.playerCharacter.colorBg||'#0F172A')+';color:'+(PROJECT.playerCharacter.colorText||'#F8FAFC')+';display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:22px;font-weight:900">'+avatarInnerHtml(PROJECT.playerCharacter.imageUrl, STATE.playerName)+'</div>';
      html += '<div style="flex:1"><div style="font-size:12px;font-weight:700;color:#92400E;text-transform:uppercase">'+esc(PROJECT.name)+'</div>';
      html += '<h1 class="font-display" style="margin:4px 0 6px">'+esc(PROJECT.prologue.title)+'</h1>';
      html += '<div style="font-size:12px;font-weight:700;color:#1E293B">'+esc(STATE.playerName)+' · <span style="color:#92400E">'+esc(playerRankDisplay)+'</span> ('+esc(STATE.playerGender||PROJECT.playerCharacter.gender||'Female')+')</div></div></div>';
      html += '<p style="font-size:14px;line-height:1.6;color:#44403C;margin-top:10px">'+esc(PROJECT.prologue.openingText)+'</p>';
      if(PROJECT.prologue.allowCustomName){
        html += '<label style="display:block;margin-top:12px;font-size:12px;font-weight:700">Your Name<input id="inp-pname" value="'+esc(STATE.playerName)+'" style="width:100%;padding:8px;margin-top:4px;border:1px solid #CBD5E1;border-radius:8px" /></label>';
      }
      if(allowRole){
        html += '<div style="display:grid;grid-template-columns:1fr 140px;gap:8px;margin-top:10px">';
        html += '<label style="font-size:12px;font-weight:700">Your Title / Office<input id="inp-prole" value="'+esc(STATE.playerRole||PROJECT.playerCharacter.role||'Head of State')+'" style="width:100%;padding:8px;margin-top:4px;border:1px solid #CBD5E1;border-radius:8px" /></label>';
        html += '<label style="font-size:12px;font-weight:700">Gender<select id="inp-pgender" style="width:100%;padding:8px;margin-top:4px;border:1px solid #CBD5E1;border-radius:8px;background:#fff"><option value="Female" '+((STATE.playerGender||'Female')==='Female'?'selected':'')+'>Female</option><option value="Male" '+((STATE.playerGender||'Female')==='Male'?'selected':'')+'>Male</option></select></label></div>';
      }
      if(PROJECT.prologue.allowCustomBio){
        html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">';
        html += '<label style="font-size:12px;font-weight:700">Biography<textarea id="inp-pbio" rows="2" style="width:100%;padding:8px;margin-top:4px;border:1px solid #CBD5E1;border-radius:8px">'+esc(STATE.playerBio)+'</textarea></label>';
        html += '<label style="font-size:12px;font-weight:700">Afflictions & Affiliations<textarea id="inp-paff" rows="2" style="width:100%;padding:8px;margin-top:4px;border:1px solid #CBD5E1;border-radius:8px">'+esc(STATE.playerAfflictions)+'</textarea></label></div>';
      }
      if(PROJECT.prologue.startingPresets.length){
        html += '<div style="margin-top:14px;display:grid;gap:8px">';
        PROJECT.prologue.startingPresets.forEach(pr=>{
          const act = ui.selectedPreset===pr.id;
          html += '<button data-preset="'+pr.id+'" class="choice-btn" style="'+(act?'background:#0F172A;color:#fff':'')+'"><div><div>'+esc(pr.label)+'</div><div style="font-size:11px;opacity:.8;font-weight:400">'+esc(pr.description)+'</div></div></button>';
        });
        html += '</div>';
      }
      html += '<div style="margin-top:16px;text-align:right"><button id="btn-begin" class="btn btn-dark" style="padding:10px 18px">Begin Term</button></div>';
      html += '</div></main>';
    } else if(page) {
      const isLocLocked = !!(page.requiredLocationId && (STATE.visitedLocationIds||[]).indexOf(page.requiredLocationId) < 0);
      const reqLoc = page.requiredLocationId ? allAreasCombined.find(a=>a.id===page.requiredLocationId) : null;
      const lines = page.lines.slice(0, STATE.lineIndex + 1);
      const lastLine = page.lines[STATE.lineIndex];
      const lastWords = lastLine ? fmt(lastLine.text).split(/\\s+/) : [];
      const allShown = !isLocLocked && STATE.lineIndex >= page.lines.length - 1 && ui.revealedWords >= lastWords.length;

      const atmosLabels = {
        tv_news: 'On Air · Live Television Broadcast',
        newsroom: 'State Press &amp; Newsroom Wire',
        palace: 'Grand State Hall',
        protest: 'Civil Unrest Beyond the Gates',
        bunker: 'Command Situation Room',
        press: 'Press Briefing Room',
        ceremonial: 'Sovereign State Ceremony',
        crisis: 'National Emergency Protocol',
        parliament: 'Parliament Chamber'
      };
      html += '<div class="story-stage'+(effAtmos&&effAtmos!=='none'?' atmos-'+esc(effAtmos):'')+'">';
      if(effBgImg){
        html += '<img src="'+effBgImg+'" alt="" referrerpolicy="no-referrer" class="story-bg-img"/><div class="story-bg-scrim"></div>';
      }
      html += '<main class="story" id="story-area">';
      if(effAtmos && effAtmos!=='none'){
        const badgeBg = effAtmos==='tv_news' ? 'background:rgba(185,28,28,0.9);color:#fff' : (effAtmos==='newsroom' ? 'background:rgba(217,119,6,0.88);color:#fff' : 'background:rgba(0,0,0,0.42);color:#F5F5F4');
        html += '<div class="mono" style="font-size:10px;text-transform:uppercase;letter-spacing:0.14em;padding:4px 12px;border-radius:99px;margin:0 auto;width:fit-content;'+badgeBg+'">'+(atmosLabels[effAtmos]||esc(effAtmos))+'</div>';
      }
      const focusArea = page.focusedAreaId ? allAreasCombined.find(a=>a.id===page.focusedAreaId) : null;
      if(focusArea){
        html += '<button class="choice-btn" id="btn-scene-area" style="padding:8px 12px;margin-bottom:4px"><div style="display:flex;align-items:center;gap:10px">'+(focusArea.img?'<img src="'+focusArea.img+'" style="width:44px;height:34px;border-radius:6px;object-fit:cover"/>':'')+'<div><div style="font-size:12px;font-weight:700">'+esc(focusArea.name)+'</div><div style="font-size:11px;color:#64748B">'+esc(focusArea.sub)+'</div></div></div><span style="font-size:11px;color:#92400E">Inspect</span></button>';
      }

      if(isLocLocked){
        html += '<div id="loc-gate-box" style="padding:24px;border-radius:16px;border:2px solid #F59E0B;background:#FFFBEB;text-align:center">';
        html += '<div style="font-size:15px;font-weight:700;color:#0F172A;margin-bottom:6px">Travel Required: '+esc(reqLoc?reqLoc.name:'Specific Territory')+'</div>';
        html += '<p style="font-size:13px;color:#44403C;line-height:1.5;margin:0 0 14px">'+esc(page.requiredLocationReason || ('You must travel to and inspect ' + (reqLoc?reqLoc.name:'the required location') + ' via the Map or Areas view before this scene unfolds.'))+'</p>';
        html += '<button class="btn btn-amber" id="btn-open-loc-gate">Open Map &amp; Areas</button></div>';
      } else {
        lines.forEach((line, idx) => {
          const raw = fmt(line.text);
          const shown = (idx === lines.length - 1 && STATE.settings.wordByWord && !STATE.settings.instantText) ? raw.split(/\\s+/).slice(0, ui.revealedWords).join(' ') : raw;
          if(line.kind === 'narrator'){
            html += '<div class="narrator'+(hasDarkBg?' dark-backdrop':'')+'">'+esc(shown)+'</div>';
          } else {
            const ch = line.characterId === '__player__' ? getPlayerCharObj() : STATE.characters.find(c=>c.id===line.characterId);
            if(!ch){ html += '<div class="char-card">'+esc(shown)+'</div>'; }
            else {
              html += '<div class="char-card" style="background:'+ch.colorBg+';color:'+ch.colorText+';border-color:'+ch.colorAccent+'">';
              html += '<button class="monogram-btn" data-charmodal="'+ch.id+'" style="border-color:'+ch.colorAccent+'">'+avatarInnerHtml(ch.imageUrl, ch.name)+'</button>';
              html += '<div style="flex:1"><div style="font-size:12px;font-weight:700;color:'+ch.colorAccent+';margin-bottom:4px">'+esc(ch.name)+(ch.status!=='Active'?' · '+esc(ch.status):'')+'</div><div style="font-size:14px;line-height:1.55">'+esc(shown)+'</div></div></div>';
            }
          }
        });
        if(!allShown) html += '<div style="text-align:center;font-size:12px;color:'+(hasDarkBg?'#E2E8F0':'#78716C')+'">Tap screen to continue</div>';
        else if(page.choices.length===0 && (STATE.pendingMergeBackPageId || page.mergeBackPageId || page.nextPageId)) html += '<div style="text-align:center"><span class="btn">Tap to proceed</span></div>';
      }
      html += '</main></div>';

      html += '<footer class="game-foot"><div class="foot-inner">';
      if(allShown && page.choices.length){
        page.choices.forEach(ch=>{
          if(evalCond(ch.hideCondition)) return;
          const locked = evalCond(ch.lockCondition);
          const hint = (ch.toneHint && ch.toneHint!=='None') ? ' <span style="font-size:10px;padding:1px 6px;border-radius:4px;background:#FEF3C7;color:#92400E;margin-left:6px">'+esc(ch.toneHint)+'</span>' : '';
          html += '<button class="choice-btn" data-choice="'+ch.id+'" '+(locked?'disabled':'')+'><div><div>'+esc(ch.label)+hint+'</div>'+(locked && ch.lockReason?'<div style="font-size:11px;font-weight:400">'+esc(ch.lockReason)+'</div>':'')+'</div>'+(locked?'<span>🔒</span>':'')+'</button>';
        });
      }
      html += '<div class="foot-alerts">';
      [['report','Reports'],['newspaper','Press'],['legislative','Decrees & Bills'],['letter','Mail & Memos'],['call','Calls'],['contract','Contracts']].forEach(([t,lbl])=>{
        const cnt = STATE.popupQueue.filter(q=>{
          if(q.resolved) return false;
          if(t==='newspaper' && q.popupId==='__auto_newspaper__') return true;
          const tpl = PROJECT.popups.find(p=>p.id===q.popupId);
          return tpl && isPopExisting(tpl) && getBucket(tpl.type)===t;
        }).length;
        html += '<button class="alert-btn" data-inbox="'+t+'">'+lbl+(cnt?' ('+cnt+')':'')+'</button>';
      });
      html += '</div></div></footer>';

      if(bottomDock.enabled && (bottomDock.tabs||[]).some(t=>t.enabled)){
        html += '<div class="bottom-dock"><div class="bottom-dock-inner">';
        (bottomDock.tabs||[]).filter(t=>t.enabled).forEach(dt=>{
          const isAct = (dt.kind==='custom' && ui.customDockId===dt.id) || (dt.kind==='builtin' && (
            (dt.builtinType==='story' && !ui.deviceOpen && !ui.inboxType && !ui.customDockId) ||
            (dt.builtinType==='news' && ui.inboxType==='newspaper') ||
            (dt.builtinType==='map' && ui.deviceOpen && ui.deviceTab==='atlas') ||
            (dt.builtinType==='country_overview' && ui.deviceOpen && ui.deviceTab==='country')
          ));
          html += '<button class="dock-btn '+(isAct?'active':'')+'" data-dock="'+esc(dt.id)+'">';
          if(bottomDock.displayMode==='icon'||bottomDock.displayMode==='both') html += renderIcon(dt.iconId, null, null);
          if(bottomDock.displayMode==='name'||bottomDock.displayMode==='both') html += '<span>'+esc(dt.label)+'</span>';
          html += '</button>';
        });
        html += '</div></div>';
      }
    }

    if(ui.charModalId){
      const c = ui.charModalId === '__player__' ? getPlayerCharObj() : STATE.characters.find(x=>x.id===ui.charModalId);
      if(c){
        const org = STATE.organisations.find(o=>o.id===c.organisationId);
        html += '<div class="modal-bg" id="close-charmodal"><div class="paper-card" style="max-width:360px">';
        html += '<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px"><div style="width:52px;height:52px;border-radius:12px;overflow:hidden;background:'+c.colorBg+';color:'+c.colorText+';border:2px solid '+c.colorAccent+';display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px;flex-shrink:0">'+avatarInnerHtml(c.imageUrl, c.name)+'</div>';
        html += '<div><h3 style="margin:0 0 2px">'+esc(c.name)+'</h3><div style="font-size:12px;font-weight:700;color:#92400E">'+esc(c.role)+'</div><div style="font-size:11px;color:#57534E">'+(ui.charModalId==='__player__'?'Protagonist':(org?esc(org.name):'Unassigned'))+' · '+esc(c.status)+'</div></div></div>';
        html += '<p style="font-size:13px;line-height:1.5;white-space:pre-line">'+esc(c.extraDetails)+'</p>';
        html += '<button class="btn btn-dark" style="width:100%" id="btn-close-cmodal">Close</button></div></div>';
      }
    }

    if(ui.profileOpen){
      const pStats = STATE.playerStats || PROJECT.playerCharacter.stats || {};
      const clauses = PROJECT.playerCharacter.conditionalClauses || [];
      const unlockedClauses = clauses.filter(cl => !cl.condition || evalCond(cl.condition));
      html += '<div class="modal-bg" id="close-profile"><div class="paper-card" style="background:#fff;max-width:500px" id="profile-box">';
      html += '<div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #E2E8F0;padding-bottom:12px;margin-bottom:12px">';
      html += '<div style="display:flex;gap:12px;align-items:center"><div style="width:52px;height:52px;border-radius:12px;overflow:hidden;background:'+(PROJECT.playerCharacter.colorBg||'#0F172A')+';color:'+(PROJECT.playerCharacter.colorText||'#F8FAFC')+';border:2px solid '+(PROJECT.playerCharacter.colorAccent||'#D97706')+';display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px;flex-shrink:0">'+avatarInnerHtml(PROJECT.playerCharacter.imageUrl, STATE.playerName)+'</div>';
      html += '<div><h3 style="margin:0">'+esc(STATE.playerName)+'</h3><div style="font-size:12px;font-weight:700;color:#92400E">'+esc(playerRankDisplay)+' · '+esc(STATE.playerGender||'Female')+'</div>'+(STATE.playerRole!==playerRankDisplay?'<div style="font-size:11px;color:#64748B">'+esc(STATE.playerRole)+'</div>':'')+'</div></div>';
      html += '<button class="btn" id="btn-close-profile">✕</button></div>';
      if(STATE.playerBio) html += '<div style="margin-bottom:10px"><div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#64748B;margin-bottom:3px">Official Biography</div><p style="font-size:12px;line-height:1.5;margin:0">'+esc(STATE.playerBio)+'</p></div>';
      if(STATE.playerAfflictions) html += '<div style="padding:8px 10px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:8px;font-size:12px;color:#78350F;margin-bottom:10px"><strong>Mandates &amp; Afflictions:</strong> '+esc(STATE.playerAfflictions)+'</div>';
      html += '<div style="margin-bottom:10px"><div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#64748B;margin-bottom:4px">State Appointments Held ('+playerHeldOffices.length+')</div>';
      if(!playerHeldOffices.length){
        html += '<div style="font-size:12px;color:#64748B">Serving under primary constitutional mandate ('+esc(STATE.playerRole)+').</div>';
      } else {
        playerHeldOffices.forEach(a=>{
          const orgObj = STATE.organisations.find(o=>o.id===a.organisationId);
          html += '<div style="display:flex;justify-content:space-between;padding:6px 10px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12px;margin-bottom:4px"><strong>'+esc(a.roleTitle)+' · '+esc(orgObj?orgObj.name:'State Organ')+'</strong><span style="font-size:11px;font-weight:700;color:'+(a.status==='Active'?'#15803D':'#94A3B8')+'">'+esc(a.status)+'</span></div>';
        });
      }
      html += '</div>';
      const statKeys = Object.keys(pStats);
      if(statKeys.length){
        html += '<div style="margin-bottom:10px"><div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#64748B;margin-bottom:4px">Personal Profile Attributes</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
        statKeys.forEach(k=>{ html += '<div style="display:flex;justify-content:space-between;padding:6px 8px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;font-size:12px"><span>'+esc(k)+'</span><strong class="mono">'+esc(pStats[k])+'</strong></div>'; });
        html += '</div></div>';
      }
      if(clauses.length){
        html += '<div style="border-top:1px solid #E2E8F0;padding-top:10px"><div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#64748B;margin-bottom:6px">Profile Records &amp; Disclosures</div>';
        unlockedClauses.forEach(cl=>{
          html += '<div style="padding:8px 10px;background:#FAF7F0;border:1px solid #E7E5E4;border-radius:8px;margin-bottom:6px"><div style="font-size:12px;font-weight:700;color:#92400E">'+esc(cl.label)+'</div><div style="font-size:12px;color:#334155;margin-top:2px">'+esc(cl.text)+'</div></div>';
        });
        if(clauses.length > unlockedClauses.length){
          html += '<div style="font-size:11px;color:#94A3B8;font-style:italic">'+(clauses.length - unlockedClauses.length)+' additional dossier note(s) remain locked until specific events occur.</div>';
        }
        html += '</div>';
      }
      html += '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">'+(canCustomizePlayer()?'<button class="btn" id="btn-prof-edit">Edit Details</button>':'')+'<button class="btn btn-dark" id="btn-prof-done">Close Dossier</button></div>';
      html += '</div></div>';
    }

    if(ui.customDockId){
      const dt = (bottomDock.tabs||[]).find(x=>x.id===ui.customDockId);
      if(dt){
        html += '<div class="modal-bg" id="close-cdock"><div class="paper-card" style="background:#fff;max-width:440px" id="cdock-box">';
        html += '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #E2E8F0;padding-bottom:10px;margin-bottom:12px"><div style="display:flex;align-items:center;gap:8px"><span style="color:#92400E;display:inline-flex">'+renderIcon(dt.iconId, null, null)+'</span><strong>'+esc(dt.customTitle||dt.label)+'</strong></div><button class="btn" id="btn-close-cdock">✕</button></div>';
        if(dt.customBody) html += '<p style="font-size:13px;line-height:1.5;white-space:pre-line">'+esc(dt.customBody)+'</p>';
        (dt.variableIds||[]).forEach(vid=>{
          const v = PROJECT.variables.find(x=>x.id===vid);
          if(!v) return;
          const val = STATE.variables[v.id];
          const col = getRuleColor(val, v);
          const pct = getVarPct(val, v);
          html += '<div style="padding:8px 10px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:6px;font-size:12px"><div style="display:flex;justify-content:space-between"><strong>'+esc(v.name)+'</strong><strong class="mono"'+(col?' style="color:'+esc(col)+'"':'')+'>'+esc(fmtVar(val, v))+'</strong></div>';
          if(v.showProgressBar && v.type==='number') html += '<div class="var-bar-light"><div class="var-fill" style="width:'+pct+'%;background:'+(col||'#0F172A')+'"></div></div>';
          html += '</div>';
        });
        html += '<button class="btn btn-dark" style="width:100%;margin-top:8px" id="btn-cdock-ok">Close</button></div></div>';
      }
    }

    if(activePopItem && activePopTpl){
      const org = STATE.organisations.find(o=>o.id===activePopTpl.orgId);
      const caller = STATE.characters.find(c=>c.id===activePopTpl.senderCharacterId);
      const sealUrl = activePopTpl.customSealUrl || (org && org.logoUrl);
      const sealIconId = activePopTpl.customSealIconId || (org && org.logoIconId);
      const aging = activePopTpl.useAgedSeal ? (activePopTpl.sealAgingLevel!=null?activePopTpl.sealAgingLevel:((org&&org.sealAgingLevel!=null)?org.sealAgingLevel:45)) : (activePopTpl.sealAgingLevel!=null?activePopTpl.sealAgingLevel:((org&&org.sealAgingLevel!=null)?org.sealAgingLevel:0));

      const popBgOverlayStyle = popOverridesScene ? 'style="background:rgba(0,0,0,0.42)"' : '';
      if(activePopTpl.type==='call'){
        const callName = (caller&&caller.name) || (org&&org.name) || activePopTpl.title;
        const callText = fmt(activePopItem.dynamicBody || activePopTpl.body);
        const callAvatar = (caller && caller.imageUrl)
          ? '<img src="'+caller.imageUrl+'" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover"/>'
          : ((org&&org.logoUrl)
            ? '<img src="'+org.logoUrl+'" style="width:100%;height:100%;object-fit:cover"/>'
            : (caller ? '<span style="font-size:20px;font-weight:900">'+esc(initials(caller.name))+'</span>' : '<span style="font-size:22px">☎</span>'));
        if(activePopTpl.callDevice==='telephone'){
          html += '<div class="modal-bg" id="defer-pop-bg" '+popBgOverlayStyle+'><div class="paper-card" id="pop-card-box" style="max-width:420px;background:#1C1917;color:#F5F5F4;border:2px solid #44403C">';
          html += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:#0C0A09;padding:8px 10px 8px 14px;border-radius:99px;border:1px solid #57534E;margin-bottom:14px"><span style="font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#FBBF24;font-weight:700">Direct Redline</span><div style="display:flex;align-items:center;gap:8px"><span class="mono" style="font-size:11px;color:#D6D3D1">'+esc(activePopTpl.callerNumber||'EXT. 101 — CHANCERY')+'</span><button data-deferpop="1" title="Cancel / Defer for later" style="width:24px;height:24px;border-radius:50%;border:0;background:#292524;color:#E7E5E4;cursor:pointer;font-size:12px;font-weight:700">✕</button></div></div>';
          html += '<div style="display:flex;align-items:center;gap:12px;padding:12px;background:#292524;border:1px solid #44403C;border-radius:12px;margin-bottom:12px">';
          html += '<div style="width:58px;height:58px;border-radius:10px;background:#1C1917;border:1px solid rgba(245,158,11,.4);overflow:hidden;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#FCD34D">'+callAvatar+'</div>';
          html += '<div style="min-width:0"><div style="font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#FBBF24;font-weight:700">Desk Telephone Ringing...</div><div style="font-size:15px;font-weight:700;color:#fff">'+esc(callName)+'</div>'+(caller&&caller.role?'<div style="font-size:11px;color:#A8A29E">'+esc(caller.role)+'</div>':'')+'</div></div>';
          html += '<div style="padding:12px;border-radius:10px;background:rgba(12,10,9,.65);border:1px solid #44403C;font-size:13px;line-height:1.5;color:#E7E5E4;margin-bottom:14px">“'+esc(callText)+'”</div>';
          html += '<div style="display:grid;grid-template-columns:100px 1fr;gap:12px;align-items:center">';
          html += '<div style="width:90px;height:90px;border-radius:50%;background:#0C0A09;border:2px solid #57534E;display:grid;grid-template-columns:repeat(3,1fr);padding:12px;gap:4px;place-items:center">'+'123456789'.split('').map(n=>'<span style="width:15px;height:15px;border-radius:50%;background:#292524;border:1px solid #57534E;font-size:9px;display:flex;align-items:center;justify-content:center;color:#D6D3D1">'+n+'</span>').join('')+'</div>';
          html += '<div style="display:grid;gap:8px"><button class="btn btn-green" style="width:100%;padding:11px" data-popact="accept_call">Pick Up Receiver</button>'+(activePopTpl.allowRejectCall?'<button class="btn btn-red" style="width:100%;padding:9px" data-popact="reject_call">Leave on Hook</button>':'')+'</div></div></div></div>';
        } else {
          html += '<div class="modal-bg" id="defer-pop-bg" '+popBgOverlayStyle+'><div class="paper-card" id="pop-card-box" style="max-width:320px;border-radius:34px;background:#020617;color:#fff;border:5px solid #334155;padding:18px">';
          html += '<div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#94A3B8;margin-bottom:14px"><span class="mono">09:42</span><span style="width:60px;height:12px;background:#000;border-radius:99px;border:1px solid #1E293B;display:inline-block"></span><button data-deferpop="1" title="Cancel / Defer for later" style="width:22px;height:22px;border-radius:50%;border:0;background:#1E293B;color:#E2E8F0;cursor:pointer;font-size:11px;font-weight:700">✕</button></div>';
          html += '<div style="text-align:center;margin-bottom:14px"><div style="font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#34D399;font-weight:700;margin-bottom:8px">Incoming Call</div>';
          html += '<div style="width:78px;height:78px;border-radius:50%;margin:0 auto 8px;background:#1E293B;border:2px solid rgba(52,211,153,.6);overflow:hidden;display:flex;align-items:center;justify-content:center;color:#6EE7B7">'+callAvatar+'</div>';
          html += '<div style="font-size:16px;font-weight:700">'+esc(callName)+'</div>';
          html += '<div class="mono" style="font-size:11px;color:#94A3B8;margin-top:2px">'+esc(activePopTpl.callerNumber||'+01 (202) 555-0148')+'</div>'+(caller&&caller.role?'<div style="font-size:11px;color:#CBD5E1;margin-top:2px">'+esc(caller.role)+'</div>':'')+'</div>';
          html += '<div style="padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);font-size:12px;line-height:1.5;text-align:center;color:#E2E8F0;margin-bottom:16px">“'+esc(callText)+'”</div>';
          html += '<div style="display:flex;justify-content:space-around;padding-bottom:6px">'+(activePopTpl.allowRejectCall?'<button data-popact="reject_call" style="background:none;border:none;color:#CBD5E1;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px"><span style="width:52px;height:52px;border-radius:50%;background:#DC2626;color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700">✕</span><span style="font-size:11px">Decline</span></button>':'')+'<button data-popact="accept_call" style="background:none;border:none;color:#CBD5E1;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px"><span style="width:52px;height:52px;border-radius:50%;background:#059669;color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700">✓</span><span style="font-size:11px">Accept</span></button></div></div></div>';
        }
      } else if(activePopTpl.type==='email'){
        html += '<div class="modal-bg" id="defer-pop-bg" '+popBgOverlayStyle+'><div class="paper-card" id="pop-card-box" style="background:#fff;padding:0;overflow:hidden;border:1px solid #CBD5E1">';
        html += '<div style="background:#F1F5F9;border-bottom:1px solid #E2E8F0;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="display:flex;align-items:center;gap:8px">'+renderSealHtml(sealUrl, sealIconId, aging)+'<strong style="font-size:12px;color:#1E293B">Secure State Mail · '+esc(org?org.name:'Inbox')+'</strong></div><div style="display:flex;align-items:center;gap:8px"><span class="mono" style="font-size:11px;color:#64748B">09:41</span><button data-deferpop="1" title="Cancel / Defer for later" style="width:26px;height:26px;border-radius:6px;border:1px solid #CBD5E1;background:#fff;color:#475569;cursor:pointer;font-size:12px;font-weight:700">✕</button></div></div>';
        html += '<div style="padding:14px 16px;background:#F8FAFC;border-bottom:1px solid #E2E8F0"><h3 style="margin:0 0 6px;font-size:15px">'+esc(activePopItem.dynamicTitle||activePopTpl.subjectLine||activePopTpl.title)+'</h3><div style="font-size:12px;color:#475569"><strong>From:</strong> '+(caller?esc(caller.name)+' ':'')+'&lt;'+esc(activePopTpl.senderEmail||'desk@state.gov')+'&gt;</div><div style="font-size:12px;color:#475569"><strong>To:</strong> '+esc(activePopTpl.recipientName||STATE.playerName)+'</div></div>';
        html += '<div style="padding:16px;font-size:14px;line-height:1.6;white-space:pre-line;color:#1E293B">'+esc(fmt(activePopItem.dynamicBody||activePopTpl.body))+'</div>';
        html += '<div style="padding:12px 16px;background:#F8FAFC;border-top:1px solid #E2E8F0;display:flex;justify-content:flex-end;gap:8px"><button class="btn" data-popact="deny">'+esc(activePopTpl.denyLabel||'Archive')+'</button><button class="btn btn-dark" data-popact="approve">'+esc(activePopTpl.approveLabel||'Reply & Approve')+'</button></div></div></div>';
      } else {
        const isDynNews = !!activePopItem.dynamicHeadline;
        const cols = (!isDynNews && activePopTpl.newspaperColumns) ? activePopTpl.newspaperColumns : [];
        const activeCol = (activePopTpl.type==='newspaper' && ui.newsPageIdx>0) ? cols[ui.newsPageIdx-1] : null;
        const popHeading = activePopTpl.type==='newspaper'
          ? (isDynNews ? activePopItem.dynamicHeadline : (activeCol ? activeCol.headline : (activePopTpl.headline||activePopTpl.title)))
          : (activePopTpl.type==='memo' ? (activePopItem.dynamicTitle||activePopTpl.subjectLine||activePopTpl.title) : (activePopItem.dynamicTitle||activePopTpl.title));
        const popBody = activePopTpl.type==='newspaper'
          ? (activePopItem.dynamicBody || (activeCol ? activeCol.body : activePopTpl.body))
          : (activePopItem.dynamicBody || activePopTpl.body);
        const popSub = activePopTpl.type==='newspaper'
          ? (esc(activePopItem.dynamicPublisher||activePopTpl.publisherName||'Press') + (!isDynNews && activePopTpl.editionLabel ? ' · ' + esc(activePopTpl.editionLabel) : ''))
          : esc(org?org.name:activePopTpl.type.replace('_',' '));
        const newsImg = (activePopTpl.type==='newspaper' && !isDynNews) ? (ui.newsPageIdx===0 ? activePopTpl.newspaperImageUrl : (activeCol && activeCol.imageUrl)) : null;
        const cardStyle = (activePopTpl.type==='royal_decree'||activePopTpl.type==='abdication') ? 'background:#FDF6E7;border:4px double #B45309' : (activePopTpl.type==='broadcast' ? 'background:#020617;color:#F8FAFC;border:2px solid #334155' : (activePopTpl.type==='dossier' ? 'background:#EFE6D2;border:2px solid #78716C' : (activePopTpl.type==='warrant' ? 'background:#FEF2F2;border:2px solid #991B1B' : (activePopTpl.type==='treaty' ? 'background:#ECFDF5;border:4px double #065F46' : (activePopTpl.type==='memo' ? 'background:#FFFBEB;border:1px solid #FCD34D' : '')))));

        html += '<div class="modal-bg" id="defer-pop-bg" '+popBgOverlayStyle+'><div class="paper-card" id="pop-card-box" style="'+cardStyle+'">';
        if(ui.stamp!=='none') html += '<div class="stamp '+(ui.stamp==='approved'?'ok':'no')+'">'+esc(ui.stamp==='approved'?(activePopTpl.approveLabel||'APPROVED'):(activePopTpl.denyLabel||'VETOED'))+'</div>';
        if(activePopTpl.waxSealEnabled) html += '<div style="position:absolute;bottom:-10px;right:20px;width:44px;height:44px;border-radius:50%;background:'+esc(activePopTpl.waxSealColor||'#991B1B')+';color:#fff;display:flex;align-items:center;justify-content:center;border:2px solid rgba(255,255,255,.5);box-shadow:0 4px 10px rgba(0,0,0,.3);font-size:18px">♛</div>';
        if(activePopTpl.type==='royal_decree'||activePopTpl.type==='abdication') html += '<div style="text-align:center;font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#92400E;margin-bottom:8px">'+(activePopTpl.type==='abdication'?'👑 Instrument of Abdication 👑':'👑 Royal Decree &amp; Proclamation 👑')+'</div>';
        if(activePopTpl.type==='broadcast') html += '<div style="background:#B91C1C;color:#fff;padding:6px 10px;border-radius:6px;font-size:11px;font-weight:700;margin-bottom:10px;display:flex;justify-content:space-between"><span>ON AIR · '+esc(activePopTpl.broadcastChannel||'STATE TV')+'</span><span class="mono">LIVE</span></div>';
        html += '<div style="display:flex;align-items:flex-start;gap:10px;border-bottom:1px solid #D6D3CD;padding-bottom:10px;margin-bottom:12px">';
        html += renderSealHtml(sealUrl, sealIconId, aging);
        html += '<div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span style="font-size:11px;text-transform:uppercase;color:'+(activePopTpl.type==='broadcast'?'#CBD5E1':'#78716C')+'">'+popSub+'</span>'+((activePopTpl.documentNumber||activePopTpl.classification)?'<span class="mono" style="font-size:10px;font-weight:700;color:#991B1B;text-transform:uppercase">'+esc([activePopTpl.documentNumber,activePopTpl.classification].filter(Boolean).join(' · '))+'</span>':'')+'</div>';
        html += '<h3 class="font-display" style="margin:4px 0 0;'+(activePopTpl.type==='broadcast'?'color:#fff':'')+'">'+esc(popHeading)+'</h3></div>';
        html += '<button data-deferpop="1" title="Cancel / Defer for later" style="width:28px;height:28px;border-radius:8px;border:1px solid '+(activePopTpl.type==='broadcast'?'#334155':'#D6D3CD')+';background:'+(activePopTpl.type==='broadcast'?'#1E293B':'#FFFFFF')+';color:'+(activePopTpl.type==='broadcast'?'#F8FAFC':'#44403C')+';cursor:pointer;font-size:13px;font-weight:700;flex-shrink:0">✕</button>';
        html += '</div>';

        if((activePopTpl.type==='memo'||activePopTpl.type==='pardon'||activePopTpl.type==='directive'||activePopTpl.type==='order') && (activePopTpl.recipientName||caller)){
          html += '<div class="mono" style="padding:8px 10px;background:rgba(214,211,205,.45);border-radius:6px;font-size:11px;color:#44403C;margin-bottom:10px">';
          if(activePopTpl.recipientName) html += '<div><strong>'+(activePopTpl.type==='pardon'?'PETITIONER: ':'TO: ')+'</strong>'+esc(activePopTpl.recipientName)+'</div>';
          if(caller) html += '<div><strong>FROM: </strong>'+esc(caller.name)+' ('+esc(caller.role)+')</div>';
          html += '</div>';
        }
        if(activePopTpl.type==='newspaper' && !isDynNews && cols.length){
          html += '<div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:10px">';
          html += '<button class="btn '+(ui.newsPageIdx===0?'btn-dark':'')+'" data-npage="0">Front Page</button>';
          cols.forEach((c,ci)=>{ html += '<button class="btn '+(ui.newsPageIdx===ci+1?'btn-dark':'')+'" data-npage="'+(ci+1)+'">'+esc(c.section||('Page '+(ci+2)))+'</button>'; });
          html += '</div>';
        }
        if(newsImg) html += '<img src="'+newsImg+'" style="width:100%;height:170px;object-fit:cover;border-radius:10px;border:1px solid #D6D3CD;margin-bottom:10px" />';
        html += '<p style="font-size:14px;line-height:1.6;white-space:pre-line">'+esc(fmt(popBody))+'</p>';
        if(activePopTpl.type==='broadcast' && activePopTpl.broadcastTicker){
          html += '<div class="mono" style="padding:8px;background:#0F172A;color:#FCD34D;border-radius:6px;font-size:11px;margin-top:8px">BREAKING: '+esc(activePopTpl.broadcastTicker)+'</div>';
        }
        if(activePopTpl.type==='social_feed'){
          html += '<div style="display:flex;justify-content:space-between;padding:8px 10px;background:#F0F9FF;border:1px solid #BAE6FD;border-radius:8px;font-size:12px;color:#0C4A6E"><strong>'+esc(activePopTpl.socialHandle||'@CivicPulse')+'</strong><span class="mono">'+(activePopTpl.socialLikes||1420)+' Reactions</span></div>';
        }
        if(activePopTpl.type==='dossier' && activePopTpl.redactedLines && activePopTpl.redactedLines.length){
          activePopTpl.redactedLines.forEach((rl,ri)=>{
            const k = activePopItem.instanceId + '_' + ri;
            const open = !!ui.declassified[k];
            html += '<button class="term-btn" data-declass="'+k+'" style="'+(open?'background:#FFFBEB;border-color:#F59E0B;color:#1C1917':'background:#0C0A09;color:#F5F5F4;font-family:monospace')+'">'+(open?esc(rl):'████████ [TAP TO DECLASSIFY] ████████')+'</button>';
          });
        }
        if(activePopTpl.type==='warrant'){
          html += '<div style="background:#fff;border:1px solid #FCA5A5;padding:10px;border-radius:8px;font-size:12px"><div><strong>TARGET:</strong> '+esc(activePopTpl.warrantTarget||'Subject')+'</div><div><strong>CHARGE:</strong> '+esc(activePopTpl.warrantCharge||'Security Offenses')+'</div></div>';
        }
        if(activePopTpl.type==='petition'){
          const pct = Math.min(100, Math.round(((activePopTpl.petitionSignatures||12400)/Math.max(1,activePopTpl.petitionGoal||25000))*100));
          html += '<div style="background:#fff;border:1px solid #D6D3CD;padding:10px;border-radius:8px;font-size:12px"><div style="display:flex;justify-content:space-between"><span>Signatures</span><strong class="mono">'+(activePopTpl.petitionSignatures||12400)+' / '+(activePopTpl.petitionGoal||25000)+'</strong></div><div style="height:6px;background:#E7E5E4;border-radius:99px;overflow:hidden;margin-top:6px"><div style="height:100%;background:#B45309;width:'+pct+'%"></div></div></div>';
        }
        if(activePopTpl.type==='hansard' && activePopTpl.hansardSpeakers){
          activePopTpl.hansardSpeakers.forEach(sp=>{ html += '<div style="background:#fff;border:1px solid #E7E5E4;padding:8px;border-radius:8px;font-size:12px;margin-bottom:6px"><strong>'+esc(sp.speaker)+' ('+esc(sp.party)+')</strong><div>“'+esc(sp.line)+'”</div></div>'; });
        }
        if(activePopTpl.type==='press_qa' && activePopTpl.pressOptions){
          activePopTpl.pressOptions.forEach((opt,oi)=>{ html += '<button class="term-btn" data-pressopt="'+oi+'"><strong style="color:#B45309">['+esc(opt.stance)+']</strong> '+esc(opt.label)+'</button>'; });
        }
        if(activePopTpl.type==='report'){
          html += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px">';
          (activePopTpl.reportVariableIds||[]).forEach(vid=>{
            const def = PROJECT.variables.find(v=>v.id===vid);
            if(def){
              const rCol = getRuleColor(STATE.variables[vid], def);
              html += '<div style="background:#fff;border:1px solid #E7E5E4;padding:8px;border-radius:8px"><div style="font-size:11px;color:#78716C">'+esc(def.name)+'</div><div class="mono" style="font-weight:700'+(rCol?';color:'+esc(rCol):'')+'">'+esc(fmtVar(STATE.variables[vid], def))+'</div></div>';
            }
          });
          html += '</div>';
        }
        if(activePopTpl.type==='contract'){
          (activePopTpl.contractTerms||[]).slice(0,7).forEach((t,i)=>{
            const st = !!ui.struckTerms[t.id];
            html += '<button class="term-btn '+(st?'struck':'')+'" data-term="'+t.id+'">'+(i+1)+'. '+esc(t.text)+'</button>';
          });
        }
        if(activePopTpl.requireSignatureDraw && STAMP_TYPES.indexOf(activePopTpl.type)>=0 && ui.stamp==='none'){
          html += '<div style="margin-top:12px;padding:10px;background:#fff;border:1px solid #D6D3CD;border-radius:10px"><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:#44403C;margin-bottom:6px"><span>Sign below with finger or mouse to ratify:</span><button class="btn" id="btn-clear-sig" style="padding:2px 8px;font-size:11px">Clear</button></div><canvas id="sig-pad" width="360" height="86" style="width:100%;height:86px;background:#FAF7F0;border:1px dashed #A8A29E;border-radius:8px;touch-action:none;cursor:crosshair"></canvas></div>';
        }
        if(ui.stamp==='approved'){
          html += '<div style="margin-top:10px;border-top:1px solid #D6D3CD;padding-top:8px;display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;color:#78716C">Signed: '+esc(STATE.playerName)+'</span>'+(ui.drawnSigUrl ? '<img src="'+ui.drawnSigUrl+'" style="height:40px;object-fit:contain" />' : '<svg class="sig-svg" viewBox="0 0 220 44" style="width:140px;height:32px"><path d="M8,32 C24,8 34,36 48,22 C60,10 64,34 80,24 C96,14 114,32 134,20 C156,16 184,26 210,18" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/></svg>')+'</div>';
        }
        const needSig = !!(activePopTpl.requireSignatureDraw && !ui.hasDrawnSig);
        html += '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;padding-top:10px;border-top:1px solid #D6D3CD">';
        if(activePopTpl.type==='report'||activePopTpl.type==='newspaper'||activePopTpl.type==='broadcast'||activePopTpl.type==='social_feed'||(activePopTpl.type==='press_qa'&&(!activePopTpl.pressOptions||!activePopTpl.pressOptions.length))) html += '<button class="btn btn-dark" data-popact="close">Close</button>';
        if(activePopTpl.type==='memo'||activePopTpl.type==='dossier'||activePopTpl.type==='cable'||activePopTpl.type==='hansard'){
          if((activePopTpl.denyEffects||[]).length) html += '<button class="btn" data-popact="deny">'+esc(activePopTpl.denyLabel||(DEFAULT_LABELS[activePopTpl.type]&&DEFAULT_LABELS[activePopTpl.type].d)||'Dismiss')+'</button>';
          html += '<button class="btn btn-dark" data-popact="'+((activePopTpl.approveEffects||[]).length?'approve':'close')+'">'+esc(activePopTpl.approveLabel||(DEFAULT_LABELS[activePopTpl.type]&&DEFAULT_LABELS[activePopTpl.type].a)||'Acknowledge')+'</button>';
        }
        if(ACTIONABLE_TYPES.indexOf(activePopTpl.type)>=0 && activePopTpl.type!=='email'){
          const lbl = DEFAULT_LABELS[activePopTpl.type] || {a:'Approve',d:'Deny'};
          const defApp = activePopTpl.type==='legislative' ? (activePopTpl.billMode==='vote_veto'?'Vote':'Issue') : lbl.a;
          html += '<button class="btn btn-red" data-popact="deny">'+esc(activePopTpl.denyLabel||lbl.d)+'</button>';
          html += '<button class="btn '+(activePopTpl.type==='letter'||activePopTpl.type==='pardon'||activePopTpl.type==='treaty'?'btn-green':'btn-dark')+'" data-popact="approve" '+(needSig?'disabled style="opacity:.4;cursor:not-allowed"':'')+'>'+esc(activePopTpl.approveLabel||defApp)+'</button>';
        }
        if(activePopTpl.type==='contract'){
          html += '<button class="btn btn-dark" data-popact="sign_contract" '+(needSig?'disabled style="opacity:.4;cursor:not-allowed"':'')+'>Sign Contract</button>';
        }
        html += '</div></div></div>';
      }
    }

    if(ui.inboxType){
      const items = STATE.popupQueue.filter(q=>{
        if(ui.inboxType==='newspaper' && q.popupId==='__auto_newspaper__') return true;
        const tpl = PROJECT.popups.find(p=>p.id===q.popupId);
        return tpl && isPopExisting(tpl) && getBucket(tpl.type)===ui.inboxType;
      });
      const inboxTitle = ui.inboxType==='legislative' ? 'Decrees, Orders & Bills Inbox' : (ui.inboxType==='letter' ? 'Mail, Memos & Emails Inbox' : (ui.inboxType+' Inbox'));
      html += '<div class="modal-bg" id="close-inbox"><div class="paper-card" id="inbox-card-box" style="background:#fff">';
      html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><strong style="text-transform:capitalize">'+inboxTitle+'</strong><button class="btn" id="btn-close-inbox" title="Close">✕</button></div>';
      if(!items.length) html += '<p style="font-size:13px;color:#64748B">None received yet.</p>';
      items.forEach(it=>{
        const tpl = PROJECT.popups.find(p=>p.id===it.popupId);
        html += '<button class="choice-btn" style="margin-bottom:6px" data-openpop="'+it.instanceId+'"><div><div>'+esc(it.dynamicHeadline||(tpl&&tpl.title)||'Dispatch')+'</div><div style="font-size:11px;font-weight:400">'+(it.resolved?esc(it.resolution):'Pending')+'</div></div><span>Open</span></button>';
      });
      html += '</div></div>';
    }

    if(ui.dropOpen){
      html += '<div class="drawer-bg" id="close-drop"><div class="drawer" id="drawer-box">';
      html += '<div style="padding:12px 14px;border-bottom:1px solid #E2E8F0;display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="display:flex;align-items:center;gap:10px;min-width:0"><div style="width:36px;height:36px;border-radius:8px;overflow:hidden;border:1px solid '+(PROJECT.playerCharacter.colorAccent||'#CBD5E1')+';background:'+(PROJECT.playerCharacter.colorBg||'#0F172A')+';color:'+(PROJECT.playerCharacter.colorText||'#F8FAFC')+';display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:900;font-size:12px">'+avatarInnerHtml(PROJECT.playerCharacter.imageUrl, STATE.playerName)+'</div><div style="min-width:0"><strong>'+esc(STATE.playerName)+'</strong><div style="font-size:11px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(playerRankDisplay)+(STATE.playerAfflictions?' · '+esc(STATE.playerAfflictions):'')+'</div></div></div><div style="display:flex;gap:4px;flex-shrink:0">'+(canCustomizePlayer()?'<button class="btn" id="btn-edit-you">Edit You</button>':'')+'<button class="btn" id="btn-close-drop">✕</button></div></div>';
      html += '<div style="display:flex;gap:4px;padding:8px;border-bottom:1px solid #E2E8F0;overflow-x:auto;background:#F8FAFC">';
      [['resources','Resources'],['corkboard','Corkboard'],['records','Chronicle'],['tasks','Tasks']].concat((PROJECT.dropMenu.customCompartments||[]).map(c=>[c.id,c.name])).concat(PROJECT.specialDecisions.enabled?[['executive','Powers']]:[]).forEach(([id,lbl])=>{
        html += '<button class="btn '+(ui.dropTab===id?'btn-dark':'')+'" data-dtab="'+id+'">'+esc(lbl)+'</button>';
      });
      html += '</div><div style="flex:1;overflow-y:auto;padding:14px">';
      if(ui.dropTab==='resources'){
        PROJECT.variables.forEach(v=>{
          const val = STATE.variables[v.id];
          const rCol = getRuleColor(val, v);
          const pct = getVarPct(val, v);
          html += '<div style="padding:8px;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:6px;font-size:12px"><div style="display:flex;justify-content:space-between"><span>'+esc(v.name)+'</span><strong class="mono"'+(rCol?' style="color:'+esc(rCol)+'"':'')+'>'+esc(fmtVar(val, v))+'</strong></div>';
          if(v.showProgressBar && v.type==='number') html += '<div class="var-bar-light"><div class="var-fill" style="width:'+pct+'%;background:'+(rCol||'#0F172A')+'"></div></div>';
          html += '</div>';
        });
        const parties = STATE.organisations.filter(o=>isOrgExisting(o)&&o.orgType==='Political Party'&&o.status==='Active'&&(o.seats||0)>0);
        if(parties.length){
          html += '<div style="padding:10px;border:1px solid #E2E8F0;border-radius:10px;margin-top:10px;background:#F8FAFC"><div style="font-size:12px;font-weight:700;margin-bottom:6px">Parliament Chamber ('+parties.reduce((s,p)=>s+(p.seats||0),0)+' seats)</div><div style="height:10px;border-radius:99px;overflow:hidden;display:flex;background:#E2E8F0;margin-bottom:6px">';
          parties.forEach(p=>{ html += '<div style="flex-grow:'+(p.seats||0)+';background:'+(p.partyColor||'#334155')+'"></div>'; });
          html += '</div>';
          parties.forEach(p=>{ html += '<div style="display:flex;justify-content:space-between;font-size:11px;margin-top:3px"><span>'+esc(p.name)+'</span><strong class="mono">'+p.seats+'</strong></div>'; });
          html += '</div>';
        }
      } else if(ui.dropTab==='corkboard'){
        html += '<div style="display:flex;gap:6px;margin-bottom:10px"><input id="inp-cork" placeholder="Pin note..." style="flex:1;padding:6px 8px;border:1px solid #CBD5E1;border-radius:6px;font-size:12px"/><button class="btn btn-dark" id="btn-add-cork">Pin</button></div>';
        (STATE.corkboardNotes||[]).forEach((n,ni)=>{ html += '<div style="display:flex;justify-content:space-between;gap:8px;padding:8px;background:#FFFBEB;border:1px solid #FCD34D;border-radius:8px;margin-bottom:6px;font-size:12px"><span>'+esc(n)+'</span><button class="btn" data-delcork="'+ni+'">✕</button></div>'; });
      } else if(ui.dropTab==='records'){
        html += '<div style="padding:8px;border:1px solid #E2E8F0;border-radius:8px;background:#F8FAFC;margin-bottom:10px;font-size:11px"><strong>Political Compass:</strong> Auth '+esc((STATE.compass&&STATE.compass.authority)||0)+' · Market '+esc((STATE.compass&&STATE.compass.market)||0)+' · Reform '+esc((STATE.compass&&STATE.compass.reform)||0)+'</div>';
        STATE.decisionHistory.forEach(d=>{ html += '<div style="padding:8px;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:6px;font-size:12px"><strong>'+esc(d.summary)+'</strong></div>'; });
      } else if(ui.dropTab==='tasks'){
        STATE.tasks.forEach((t,i)=>{ html += '<div style="display:flex;justify-content:space-between;padding:8px;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:6px;font-size:12px"><span>'+esc(t)+'</span><button class="btn" data-done-task="'+i+'">✓</button></div>'; });
      } else if(ui.dropTab==='executive'){
        if(PROJECT.specialDecisions.canDissolveDepartment || PROJECT.specialDecisions.canBanParty){
          STATE.organisations.filter(o=>isOrgExisting(o)&&o.status==='Active').forEach(o=>{
            const canB = o.orgType==='Political Party' && PROJECT.specialDecisions.canBanParty;
            const canD = o.orgType!=='Political Party' && PROJECT.specialDecisions.canDissolveDepartment;
            if(!canB && !canD) return;
            html += '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:6px;font-size:12px"><span>'+esc(o.name)+'</span><button class="btn btn-red" data-abolishorg="'+esc(o.id)+'" data-abolishst="'+(canB?'Banned':'Dissolved')+'">'+(canB?'Ban':'Dissolve')+'</button></div>';
          });
        }
        if(PROJECT.specialDecisions.canMergeDepartments){
          const actOrgs = STATE.organisations.filter(o=>isOrgExisting(o)&&o.status==='Active');
          const dstOrgs = STATE.organisations.filter(o=>o.id!==ui.execMergeSrc && (o.status==='Active'||o.status==='Dormant'||o.onlyForMerger));
          html += '<div style="padding:10px;border:1px solid #E2E8F0;border-radius:10px;margin-bottom:8px;font-size:12px"><strong style="display:block;margin-bottom:6px">Merge Departments &amp; Agencies</strong>';
          html += '<select id="sel-exec-msrc" style="width:100%;padding:6px;margin-bottom:5px;border:1px solid #CBD5E1;border-radius:6px"><option value="">Source to absorb...</option>'+actOrgs.map(o=>'<option value="'+esc(o.id)+'" '+(ui.execMergeSrc===o.id?'selected':'')+'>'+esc(o.name)+'</option>').join('')+'</select>';
          html += '<select id="sel-exec-mdst" style="width:100%;padding:6px;margin-bottom:5px;border:1px solid #CBD5E1;border-radius:6px"><option value="">Target institution...</option>'+dstOrgs.map(o=>'<option value="'+esc(o.id)+'" '+(ui.execMergeDst===o.id?'selected':'')+'>'+esc(o.name)+((o.status==='Dormant'||o.onlyForMerger)?' (Merger-Only)':'')+'</option>').join('')+'</select>';
          html += '<input id="inp-exec-mname" value="'+esc(ui.execMergeName||'')+'" placeholder="Merged name (optional)" style="width:100%;padding:6px;margin-bottom:6px;border:1px solid #CBD5E1;border-radius:6px"/>';
          html += '<button class="btn btn-dark" style="width:100%" id="btn-exec-mergeorg">Execute Merger</button></div>';
        }
        const visLocs = (STATE.locations||[]).filter(l=>isLocExisting(l));
        if((PROJECT.specialDecisions.canMergeDepartments || PROJECT.specialDecisions.canDissolveDepartment) && (STATE.locations||[]).length){
          html += '<div style="padding:10px;border:1px solid #E2E8F0;border-radius:10px;margin-bottom:8px;font-size:12px"><strong style="display:block;margin-bottom:6px">Merge or Abolish Buildings &amp; Sites</strong>';
          if(PROJECT.specialDecisions.canMergeDepartments){
            const dstLocs = (STATE.locations||[]).filter(l=>l.id!==ui.execLocSrc && ((l.status||'Active')==='Active'||l.status==='Dormant'||l.onlyForMerger));
            html += '<select id="sel-exec-lsrc" style="width:100%;padding:6px;margin-bottom:5px;border:1px solid #CBD5E1;border-radius:6px"><option value="">Source building/site...</option>'+visLocs.map(l=>'<option value="'+esc(l.id)+'" '+(ui.execLocSrc===l.id?'selected':'')+'>'+esc(l.name)+'</option>').join('')+'</select>';
            html += '<select id="sel-exec-ldst" style="width:100%;padding:6px;margin-bottom:5px;border:1px solid #CBD5E1;border-radius:6px"><option value="">Target building/site...</option>'+dstLocs.map(l=>'<option value="'+esc(l.id)+'" '+(ui.execLocDst===l.id?'selected':'')+'>'+esc(l.name)+((l.status==='Dormant'||l.onlyForMerger)?' (Merger-Only)':'')+'</option>').join('')+'</select>';
            html += '<input id="inp-exec-lname" value="'+esc(ui.execLocName||'')+'" placeholder="Merged building/site name (optional)" style="width:100%;padding:6px;margin-bottom:6px;border:1px solid #CBD5E1;border-radius:6px"/>';
            html += '<button class="btn btn-dark" style="width:100%;margin-bottom:8px" id="btn-exec-mergeloc">Merge Buildings / Sites</button>';
          }
          if(PROJECT.specialDecisions.canDissolveDepartment){
            visLocs.forEach(l=>{
              html += '<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-top:1px solid #F1F5F9"><span>'+esc(l.name)+'</span><button class="btn btn-red" style="padding:3px 8px;font-size:11px" data-abolishloc="'+esc(l.id)+'">Abolish</button></div>';
            });
          }
          html += '</div>';
        }
        if(PROJECT.specialDecisions.canFireCharacter){
          STATE.characters.filter(c=>c.status==='Active'&&c.canBeFired).forEach(c=>{
            html += '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:6px;font-size:12px"><span>'+esc(c.name)+'</span><button class="btn btn-red" data-fire="'+c.id+'">Fire</button></div>';
          });
        }
      } else {
        const comp = (PROJECT.dropMenu.customCompartments||[]).find(c=>c.id===ui.dropTab);
        if(comp){ html += '<p style="font-size:12px">'+esc(comp.description)+'</p>'; comp.notes.forEach(n=>{ html += '<div style="padding:8px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;margin-bottom:6px;font-size:12px">'+esc(n)+'</div>'; }); }
      }
      html += '</div></div></div>';
    }

    if(ui.settingsOpen){
      html += '<div class="modal-bg" id="close-settings"><div class="paper-card" style="background:#fff;max-width:340px">';
      html += '<h3 style="margin-top:0">Settings</h3>';
      html += '<label style="display:flex;justify-content:space-between;padding:10px;background:#F8FAFC;border-radius:8px;margin-bottom:8px;font-size:13px"><span>Word-by-Word Text</span><input type="checkbox" id="chk-wbw" '+(STATE.settings.wordByWord?'checked':'')+' /></label>';
      html += '<label style="display:flex;justify-content:space-between;padding:10px;background:#F8FAFC;border-radius:8px;margin-bottom:12px;font-size:13px"><span>Instant (No Motion)</span><input type="checkbox" id="chk-inst" '+(STATE.settings.instantText?'checked':'')+' /></label>';
      if(canCustomizePlayer()) html += '<button class="btn" style="width:100%;margin-bottom:8px" id="btn-set-edit-you">Customize Your Character</button>';
      html += '<button class="btn btn-red" style="width:100%;margin-bottom:8px" id="btn-restart">Restart Game</button>';
      html += '<button class="btn btn-dark" style="width:100%" id="btn-close-set">Close</button></div></div>';
    }

    if(ui.editPlayerOpen){
      html += '<div class="modal-bg" id="close-editplayer"><div class="paper-card" style="background:#fff;max-width:420px">';
      html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><strong>Customize Your Character</strong><button class="btn" id="btn-close-editp">Close</button></div>';
      if(PROJECT.prologue.allowCustomName) html += '<label style="display:block;font-size:12px;font-weight:700;margin-bottom:8px">Name<input id="inp-edit-pname" value="'+esc(STATE.playerName)+'" style="width:100%;padding:7px;margin-top:3px;border:1px solid #CBD5E1;border-radius:8px"/></label>';
      if(PROJECT.prologue.allowCustomGenderRole !== false){
        html += '<div style="display:grid;grid-template-columns:1fr 120px;gap:8px;margin-bottom:8px"><label style="font-size:12px;font-weight:700">Title / Office<input id="inp-edit-prole" value="'+esc(STATE.playerRole||PROJECT.playerCharacter.role||'Head of State')+'" style="width:100%;padding:7px;margin-top:3px;border:1px solid #CBD5E1;border-radius:8px"/></label>';
        html += '<label style="font-size:12px;font-weight:700">Gender<select id="inp-edit-pgender" style="width:100%;padding:7px;margin-top:3px;border:1px solid #CBD5E1;border-radius:8px;background:#fff"><option value="Female" '+((STATE.playerGender||'Female')==='Female'?'selected':'')+'>Female</option><option value="Male" '+((STATE.playerGender||'Female')==='Male'?'selected':'')+'>Male</option></select></label></div>';
      }
      if(PROJECT.prologue.allowCustomBio){
        html += '<label style="display:block;font-size:12px;font-weight:700;margin-bottom:8px">Biography<textarea id="inp-edit-pbio" rows="2" style="width:100%;padding:7px;margin-top:3px;border:1px solid #CBD5E1;border-radius:8px">'+esc(STATE.playerBio)+'</textarea></label>';
        html += '<label style="display:block;font-size:12px;font-weight:700;margin-bottom:10px">Afflictions & Affiliations<input id="inp-edit-paff" value="'+esc(STATE.playerAfflictions)+'" style="width:100%;padding:7px;margin-top:3px;border:1px solid #CBD5E1;border-radius:8px"/></label>';
      }
      html += '<button class="btn btn-dark" style="width:100%" id="btn-save-editp">Save Character</button></div></div>';
    }

    if(ui.moreOpen){
      html += '<div class="modal-bg" id="close-more"><div class="paper-card" style="background:#fff;max-width:340px">';
      html += '<h3 style="margin-top:0">More</h3>';
      html += '<button class="btn" style="width:100%;margin-bottom:8px" id="btn-open-codex">State Codex</button>';
      html += '<button class="btn" style="width:100%;margin-bottom:8px" id="btn-open-rep">Reports</button>';
      html += '<button class="btn btn-dark" style="width:100%" id="btn-close-more">Close</button></div></div>';
    }

    if(ui.codexOpen){
      html += '<div class="modal-bg" id="close-codex"><div class="paper-card">';
      html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><strong class="font-display">State Codex</strong><button class="btn" id="btn-close-cdx">Close</button></div>';
      STATE.codexEntries.filter(e=>e.visible && (!e.unlockAtPageNumber || STATE.visitedPageNumbers.indexOf(e.unlockAtPageNumber)>=0) && (!e.unlockCondition || evalCond(e.unlockCondition))).forEach(e=>{
        html += '<div style="background:#fff;border:1px solid #E7E5E4;padding:10px;border-radius:10px;margin-bottom:8px"><div style="font-weight:700;font-size:13px">'+esc(e.title)+' <span style="font-weight:400;font-size:11px;color:#78716C">· '+esc(e.category)+'</span></div><p style="font-size:12px;white-space:pre-line;margin:6px 0 0">'+esc(e.content)+'</p></div>';
      });
      html += '</div></div>';
    }

    if(ui.deviceOpen){
      const ws = wsRoot;
      const cp = cpRoot;
      const mapAllowed = isMapActive(page);
      const mapsList = (ws.maps && ws.maps.length) ? ws.maps : [{ id:'map_national', name: (cp.officialTitle||PROJECT.name)+' Atlas', mapType:'topographic', terrainPreset:'peninsula', layers:{relief:true,rivers:true,forests:true,roads:true,borders:true,cities:true} }];
      const curMap = mapsList.find(m=>m.id===(ui.deviceMapId||STATE.activeMapId)) || mapsList[0];
      const mapRegs = (ws.mapRegions||[]).filter(r=>!r.mapId || r.mapId===curMap.id);
      const dispRegs = mapRegs.length ? mapRegs : (ws.mapRegions||[]);
      const selReg = dispRegs.find(r=>r.id===ui.deviceRegionId) || dispRegs[0];

      const coaUrl = (ws.nationalFlag && ws.nationalFlag.coatOfArmsUrl) || '';
      const coaHeader = coaUrl ? '<img src="'+coaUrl+'" alt="Coat of Arms" style="width:32px;height:32px;object-fit:contain;border-radius:4px;background:rgba(255,255,255,0.1);padding:2px;flex-shrink:0"/>' : '';
      html += '<div class="modal-bg" id="close-device"><div class="paper-card" style="max-width:780px;padding:0;overflow:hidden;border:4px solid #334155;background:#F6F3EC" id="device-box">';
      html += '<div style="background:#0F172A;color:#F8FAFC;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px"><div style="display:flex;align-items:center;gap:10px;min-width:0">'+drawFlagHtml(ws.nationalFlag, 44, 28)+coaHeader+'<div style="min-width:0"><strong style="font-size:14px">'+esc(cp.officialTitle||PROJECT.name)+'</strong><div style="font-size:11px;color:#94A3B8">Capital: '+esc(cp.capitalCity||'Capital')+' · '+esc(cp.governmentType||'Republic')+'</div></div></div><button class="btn" id="btn-close-dev">Close</button></div>';
      html += '<div style="display:flex;gap:6px;padding:10px 14px;background:#E7E5E4;border-bottom:1px solid #D6D3CD;overflow-x:auto">';
      html += '<button class="btn '+(ui.deviceTab==='country'?'btn-dark':'')+'" data-devtab="country">Country Stats</button>';
      html += '<button class="btn '+(ui.deviceTab==='areas'?'btn-dark':'')+'" data-devtab="areas">Areas &amp; Pictures ('+allAreasCombined.length+')</button>';
      html += '<button class="btn '+(ui.deviceTab==='atlas'?'btn-dark':'')+'" data-devtab="atlas">'+(mapAllowed?'Interactive Atlas':'Atlas (Offline)')+'</button></div>';
      html += '<div style="padding:16px;max-height:68vh;overflow-y:auto">';
      if(ui.deviceTab==='country'){
        const resCode = cp.reserveCurrencyCode || 'GRU';
        const resName = cp.reserveCurrencyName || 'Global Reserve Unit';
        const resCol = cp.reserveCurrencyColor || '#0F766E';
        const fxRate = Number(cp.exchangeRateToReserve != null ? cp.exchangeRateToReserve : 1.42).toFixed(2);
        html += '<div style="background:#fff;border:1px solid #D6D3CD;border-radius:10px;padding:12px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">';
        html += '<div style="flex:1;min-width:220px"><div style="font-size:11px;color:#78716C;font-weight:700">National Government &amp; Executive Leadership</div><div class="font-display" style="font-size:17px;font-weight:700;margin-top:2px">'+esc(cp.officialTitle||PROJECT.name)+'</div><div style="font-size:12px;color:#57534E;margin-bottom:8px">'+esc(cp.governmentType||'Presidential Republic')+' · Capital: <strong>'+esc(cp.capitalCity||'—')+'</strong></div>';
        html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:4px 12px;font-size:12px;border-top:1px solid #E7E5E4;padding-top:8px">';
        html += '<div>'+esc(cp.headOfStateTitle||'Head of State')+': <strong>'+esc(cp.headOfState||STATE.playerName||'Executive')+'</strong></div>';
        if(cp.deputyHeadOfState) html += '<div style="color:#44403C">'+esc(cp.deputyHeadOfStateTitle||'Deputy Head of State')+': <strong>'+esc(cp.deputyHeadOfState)+'</strong></div>';
        if(cp.headOfGovernment) html += '<div>'+esc(cp.headOfGovernmentTitle||'Chancellor / Head of Gov.')+': <strong>'+esc(cp.headOfGovernment)+'</strong></div>';
        if(cp.deputyHeadOfGovernment) html += '<div style="color:#44403C">'+esc(cp.deputyHeadOfGovernmentTitle||'Deputy Chancellor')+': <strong>'+esc(cp.deputyHeadOfGovernment)+'</strong></div>';
        (cp.additionalLeaders||[]).forEach(ldr=>{ html += '<div style="color:#44403C">'+esc(ldr.title)+': <strong>'+esc(ldr.name)+'</strong></div>'; });
        html += '</div></div>';
        if(coaUrl) html += '<img src="'+coaUrl+'" alt="Coat of Arms" style="width:68px;height:68px;object-fit:contain;flex-shrink:0"/>';
        html += '</div>';

        html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:10px">';
        [
          ['Capital City', cp.capitalCity||'—'],
          ['Nominal GDP', fmtBillions(cp.gdpBillions!=null?cp.gdpBillions:248, cp)+' ('+((cp.gdpGrowthPct||3.1)>=0?'+':'')+(cp.gdpGrowthPct||3.1)+'%)'],
          ['Population', (cp.populationMillions||34.6)+'M'],
          ['Currency', (cp.currencyName||'Sovereign Ren')+' ('+(cp.currencyCode||'SVM')+')'],
          ['Inflation / Unemp.', (cp.inflationPct||4.2)+'% / '+(cp.unemploymentPct||6.8)+'%'],
          ['Debt to GDP', (cp.debtToGdpPct||46.5)+'% · Res. '+esc(cp.treasuryReserves||fmtBillions(41.2, cp))],
          ['Land Area', (cp.areaSqKm||412800)+' km²'],
          ['Literacy Rate', (cp.literacyPct||91.4)+'%']
        ].forEach(([k,v])=>{
          html += '<div style="background:#fff;border:1px solid #D6D3CD;border-radius:10px;padding:10px"><div style="font-size:11px;color:#78716C">'+esc(k)+'</div><div class="mono" style="font-size:14px;font-weight:700;margin-top:2px">'+esc(v)+'</div></div>';
        });
        html += '</div>';

        html += '<div style="padding:10px 12px;border-radius:10px;border:1px solid '+esc(resCol)+'45;background:'+esc(resCol)+'14;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px">';
        html += '<div style="display:flex;align-items:center;gap:8px"><span class="mono" style="padding:2px 8px;border-radius:5px;font-size:11px;font-weight:700;color:#fff;background:'+esc(resCol)+'">'+esc(resCode)+'</span><strong style="font-size:12px;color:#1E293B">'+esc(resName)+'</strong></div>';
        html += '<div class="mono" style="font-size:12px;font-weight:700;color:'+esc(resCol)+'">1 '+esc(resCode)+' = '+fxRate+' '+esc(cp.currencyCode||'SVM')+'</div></div>';

        if(cp.keyExports) html += '<div style="background:#fff;border:1px solid #D6D3CD;border-radius:10px;padding:10px;font-size:12px;margin-bottom:12px"><strong>Primary Exports:</strong> '+esc(cp.keyExports)+'</div>';

        // Current State Variables with formatting, colors & progress bars
        if(PROJECT.variables.length){
          html += '<div style="background:#fff;border:1px solid #D6D3CD;border-radius:10px;padding:12px;margin-bottom:12px"><div style="font-size:12px;font-weight:700;margin-bottom:8px">Current State Variables</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px">';
          PROJECT.variables.forEach(v=>{
            const val = STATE.variables[v.id];
            const col = getRuleColor(val, v);
            const pct = getVarPct(val, v);
            html += '<div style="padding:8px;background:#FAF7F0;border:1px solid #E7E5E4;border-radius:8px;font-size:12px"><div style="display:flex;justify-content:space-between;gap:6px"><span style="color:#57534E">'+esc(v.name)+'</span><strong class="mono"'+(col?' style="color:'+esc(col)+'"':'')+'>'+esc(fmtVar(val, v))+'</strong></div>';
            if(v.showProgressBar && v.type==='number') html += '<div class="var-bar-light"><div class="var-fill" style="width:'+pct+'%;background:'+(col||'#0F172A')+'"></div></div>';
            html += '</div>';
          });
          html += '</div></div>';
        }

        // Constitutional Branches & Sovereign Institutions
        const existingOrgs = STATE.organisations.filter(o=>isOrgExisting(o));
        if(existingOrgs.length){
          html += '<div style="background:#fff;border:1px solid #D6D3CD;border-radius:10px;padding:12px;margin-bottom:12px"><div style="font-size:12px;font-weight:700;margin-bottom:8px">Constitutional Branches &amp; Sovereign Institutions</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px">';
          BRANCHES.forEach(br=>{
            const bOrgs = existingOrgs.filter(o=>inferBranch(o)===br);
            if(!bOrgs.length) return;
            html += '<div style="padding:10px;background:#FAF7F0;border:1px solid #E7E5E4;border-radius:8px"><div style="font-size:11px;font-weight:700;color:#92400E;margin-bottom:4px">'+esc(br)+' ('+bOrgs.length+')</div>';
            bOrgs.slice(0,4).forEach(o=>{
              const hName = resolveHolderName(o.headCharacterId);
              const visDocs = (o.documents||[]).filter(d=>!d.condition||evalCond(d.condition));
              html += '<div style="margin-top:4px"><div style="display:flex;justify-content:space-between;gap:6px;font-size:11px"><div style="min-width:0"><strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(o.name)+'</strong>'+(o.motto?'<div style="font-size:10px;font-style:italic;color:#92400E;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">&ldquo;'+esc(o.motto)+'&rdquo;</div>':'')+'</div><span style="color:#78716C;white-space:nowrap">'+esc(hName||o.status)+'</span></div>';
              if(visDocs.length){
                html += '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:3px">';
                visDocs.forEach(d=>{ html += '<button class="btn" style="padding:2px 6px;font-size:10px;background:#FFFBEB;border-color:#FCD34D;color:#78350F" data-opendoc="org" data-docowner="'+esc(o.id)+'" data-docid="'+esc(d.id)+'">📄 '+esc(d.title)+'</button>'; });
                html += '</div>';
              }
              html += '</div>';
            });
            html += '</div>';
          });
          html += '</div></div>';
        }

        // Other Countries & Diplomatic Missions
        if((ws.foreignNations||[]).length){
          html += '<div style="background:#fff;border:1px solid #D6D3CD;border-radius:10px;padding:12px"><div style="font-size:12px;font-weight:700;margin-bottom:8px">Other Countries &amp; Diplomatic Missions</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px">';
          (ws.foreignNations||[]).forEach(nat=>{
            html += '<div style="padding:10px;background:#FAF7F0;border:1px solid #E7E5E4;border-radius:10px;font-size:12px">';
            html += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px"><div style="display:flex;align-items:center;gap:8px;min-width:0"><div style="width:28px;height:18px;border-radius:3px;border:1px solid #CBD5E1;overflow:hidden;display:flex;flex-direction:column;flex-shrink:0"><div style="flex:1;background:'+esc(nat.flagColor)+'"></div><div style="flex:1;background:'+esc(nat.flagSecondaryColor||'#F8FAFC')+'"></div><div style="flex:1;background:'+esc(nat.flagAccentColor||nat.flagColor)+'"></div></div><strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(nat.name)+'</strong></div><span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;background:#fff;border:1px solid #D6D3CD">'+esc(nat.treatyStatus)+'</span></div>';
            html += '<div style="font-size:11px;color:#57534E">'+esc(nat.government)+(nat.leaderName ? (' · '+esc(nat.leaderTitle||'Leader')+' '+esc(nat.leaderName)) : '')+'</div>';
            if(nat.gdpBillions!=null || nat.populationMillions!=null || nat.currencyName){
              html += '<div class="mono" style="font-size:10px;color:#44403C;margin-top:4px;display:flex;flex-wrap:wrap;gap:8px">';
              if(nat.gdpBillions!=null) html += '<span>GDP: '+esc(fmtBillions(nat.gdpBillions, { currencyCode: nat.currencyCode }))+'</span>';
              if(nat.populationMillions!=null) html += '<span>Pop: '+nat.populationMillions+'M</span>';
              if(nat.currencyName) html += '<span>'+esc(nat.currencyName)+' ('+esc(nat.currencyCode||'')+')</span>';
              html += '</div>';
            }
            if(nat.notes) html += '<p style="font-size:11px;color:#57534E;margin:5px 0 0;line-height:1.4">'+esc(nat.notes)+'</p>';
            html += '</div>';
          });
          html += '</div></div>';
        }
      } else if(ui.deviceTab==='areas'){
        html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">';
        allAreasCombined.forEach(a=>{
          const foc = page && page.focusedAreaId === a.id;
          const vis = (STATE.visitedLocationIds||[]).indexOf(a.id) >= 0;
          html += '<div style="background:#fff;border:'+(foc?'2px solid #B45309':'1px solid #D6D3CD')+';border-radius:12px;overflow:hidden">';
          if(a.img) html += '<img src="'+a.img+'" style="width:100%;height:140px;object-fit:cover;display:block"/>';
          html += '<div style="padding:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><strong style="font-size:14px">'+esc(a.name)+'</strong><div style="display:flex;gap:4px">'+(vis?'<span style="font-size:10px;font-weight:700;color:#15803D;background:#ECFDF5;padding:1px 6px;border-radius:4px">Visited</span>':'')+(foc?'<span style="font-size:10px;font-weight:700;color:#B45309">Scene</span>':'')+'</div></div>';
          html += '<div style="font-size:11px;color:#78716C;margin:3px 0">'+esc([a.sub,a.pop,a.gdp].filter(Boolean).join(' · '))+'</div>';
          if(a.desc) html += '<p style="font-size:12px;line-height:1.5;color:#44403C;margin:6px 0">'+esc(a.desc)+'</p>';
          (a.alerts||[]).forEach(al=>{
            const ac = al.severity==='critical'?'background:#FEF2F2;border-color:#FCA5A5;color:#7F1D1D':(al.severity==='warning'?'background:#FFFBEB;border-color:#FCD34D;color:#78350F':'background:#F0F9FF;border-color:#BAE6FD;color:#0C4A6E');
            html += '<div style="padding:8px;border:1px solid;border-radius:8px;font-size:11px;margin-top:6px;'+ac+'"><strong>⚠ '+esc(al.title)+'</strong><div>'+esc(al.message)+'</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">'+(al.targetPageId?'<button class="btn btn-dark" style="padding:3px 8px;font-size:10px" data-aljump="'+esc(al.targetPageId)+'" data-alloc="'+esc(a.id)+'" data-alname="'+esc(a.name)+'" data-alid="'+esc(al.id)+'" data-alvanish="'+(al.vanishAfterRead?'1':'')+'">Respond to Dispatch</button>':'')+(al.vanishAfterRead?'<button class="btn" style="padding:3px 8px;font-size:10px" data-dismissal="'+esc(al.id)+'">Dismiss</button>':'')+'</div></div>';
          });
          if(a.docs && a.docs.length){
            html += '<div style="margin-top:8px;padding-top:6px;border-top:1px solid #E7E5E4"><div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#78716C;margin-bottom:4px">Documents &amp; Directives ('+a.docs.length+')</div><div style="display:flex;flex-wrap:wrap;gap:4px">';
            a.docs.forEach(d=>{ html += '<button class="btn" style="padding:3px 7px;font-size:10px;background:#FFFBEB;border-color:#FCD34D;color:#78350F" data-opendoc="loc" data-docowner="'+esc(a.id)+'" data-docid="'+esc(d.id)+'">📄 '+esc(d.docType)+': '+esc(d.title)+'</button>'; });
            html += '</div></div>';
          }
          html += '<div style="display:flex;gap:6px;margin-top:8px"><button class="btn '+(vis?'':'btn-amber')+'" style="flex:1" data-visitloc="'+esc(a.id)+'" data-visitname="'+esc(a.name)+'">'+(vis?'Inspected':'Travel Here')+'</button>';
          if(a.isReg && mapAllowed) html += '<button class="btn btn-dark" style="flex:1" data-jumparea="'+esc(a.id)+'" data-jumpmap="'+esc(a.mapId||'')+'">Atlas</button>';
          html += '</div></div></div>';
        });
        html += '</div>';
      } else {
        if(!mapAllowed){
          html += '<div style="background:#fff;border:1px solid #D6D3CD;border-radius:12px;padding:24px;text-align:center"><strong style="font-size:15px">Tactical Atlas Offline</strong><p style="font-size:12px;color:#57534E">Maps are disabled globally or deactivated on this page. Check Country Stats or Areas instead.</p></div>';
        } else {
          if(mapsList.length>1){
            html += '<div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap">';
            mapsList.forEach(m=>{ html += '<button class="btn '+(curMap.id===m.id?'btn-dark':'')+'" data-devmap="'+esc(m.id)+'">'+esc(m.name)+'</button>'; });
            html += '</div>';
          }
          html += '<div style="border:1px solid #CBD5E1;border-radius:12px;overflow:hidden;margin-bottom:12px">'+renderRealisticMapSvg(curMap, dispRegs, selReg?selReg.id:'')+'</div>';
          if(selReg){
            const sUn = (STATE.regionUnrestOverrides && STATE.regionUnrestOverrides[selReg.id]!=null) ? STATE.regionUnrestOverrides[selReg.id] : selReg.unrest;
            const regVis = (STATE.visitedLocationIds||[]).indexOf(selReg.id) >= 0;
            const regAlerts = (selReg.alerts||[]).filter(al=>(!al.condition||evalCond(al.condition)) && disIds.indexOf(al.id)<0);
            html += '<div style="background:#fff;border:1px solid #D6D3CD;border-radius:12px;overflow:hidden;display:grid;grid-template-columns:'+(selReg.imageUrl?'140px 1fr':'1fr')+';gap:12px">';
            if(selReg.imageUrl) html += '<img src="'+selReg.imageUrl+'" style="width:100%;height:100%;min-height:110px;object-fit:cover"/>';
            html += '<div style="padding:12px"><strong>'+esc(selReg.name)+'</strong> <span class="mono" style="font-size:11px;color:#57534E">· Unrest '+sUn+'%</span><div style="font-size:11px;color:#78716C;margin:3px 0">'+esc(selReg.terrainType||selReg.climate||'')+'</div><p style="font-size:12px;margin:6px 0">'+esc(selReg.description||'')+'</p>';
            regAlerts.forEach(al=>{
              const ac = al.severity==='critical'?'background:#FEF2F2;border-color:#FCA5A5;color:#7F1D1D':(al.severity==='warning'?'background:#FFFBEB;border-color:#FCD34D;color:#78350F':'background:#F0F9FF;border-color:#BAE6FD;color:#0C4A6E');
              html += '<div style="padding:8px;border:1px solid;border-radius:8px;font-size:11px;margin-bottom:6px;'+ac+'"><strong>⚠ '+esc(al.title)+'</strong><div>'+esc(al.message)+'</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">'+(al.targetPageId?'<button class="btn btn-dark" style="padding:3px 8px;font-size:10px" data-aljump="'+esc(al.targetPageId)+'" data-alloc="'+esc(selReg.id)+'" data-alname="'+esc(selReg.name)+'" data-alid="'+esc(al.id)+'" data-alvanish="'+(al.vanishAfterRead?'1':'')+'">Respond to Dispatch</button>':'')+(al.vanishAfterRead?'<button class="btn" style="padding:3px 8px;font-size:10px" data-dismissal="'+esc(al.id)+'">Dismiss</button>':'')+'</div></div>';
            });
            html += '<div style="display:flex;gap:8px"><button class="btn '+(regVis?'':'btn-amber')+'" style="flex:1" data-visitloc="'+esc(selReg.id)+'" data-visitname="'+esc(selReg.name)+'">'+(regVis?'Visited Territory':'Travel / Inspect')+'</button><button class="btn btn-green" style="flex:1" data-pacify="'+esc(selReg.id)+'">Pacify (-10%)</button></div></div></div>';
          }
        }
      }
      html += '</div></div></div>';
    }

    if(ui.instDoc){
      const d = ui.instDoc.doc;
      html += '<div class="modal-bg" id="close-instdoc"><div class="paper-card" id="instdoc-box" style="max-width:520px;background:#FDFBF7;border:2px solid #A8A29E">';
      html += '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding-bottom:10px;border-bottom:1px solid #D6D3CD;margin-bottom:12px"><div style="display:flex;align-items:center;gap:10px">'+(ui.instDoc.sealUrl||ui.instDoc.sealIconId?renderSealHtml(ui.instDoc.sealUrl, ui.instDoc.sealIconId, 0):'')+'<div><div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#92400E">'+esc(d.docType)+(d.documentNumber?' · '+esc(d.documentNumber):'')+(d.classification?' · '+esc(d.classification):'')+'</div><h3 class="font-display" style="margin:2px 0 0;font-size:17px">'+esc(d.title)+'</h3><div style="font-size:11px;color:#57534E">'+esc(ui.instDoc.ownerName)+'</div></div></div><button class="btn" id="btn-close-instdoc" title="Close">✕</button></div>';
      html += '<div style="font-size:13px;line-height:1.65;white-space:pre-line;color:#1C1917;margin-bottom:14px">'+esc(fmt(d.body||''))+'</div>';
      html += '<div style="display:flex;justify-content:flex-end;gap:8px;padding-top:10px;border-top:1px solid #E7E5E4"><button class="btn" id="btn-instdoc-cancel">Close</button>';
      if(d.effects && d.effects.length){ html += '<button class="btn btn-amber" id="btn-enact-instdoc">Enact Document</button>'; }
      html += '</div></div></div>';
    }

    document.getElementById('app').innerHTML = html;
    bindEvents();
  }

  function bindEvents(){
    const q = (id)=>document.getElementById(id);
    if(q('btn-profile')) q('btn-profile').onclick = ()=>{ ui.profileOpen=true; render(); };
    if(q('btn-close-profile')) q('btn-close-profile').onclick = ()=>{ ui.profileOpen=false; render(); };
    if(q('btn-prof-done')) q('btn-prof-done').onclick = ()=>{ ui.profileOpen=false; render(); };
    if(q('btn-prof-edit')) q('btn-prof-edit').onclick = ()=>{ ui.profileOpen=false; ui.editPlayerOpen=true; render(); };
    if(q('close-profile')) q('close-profile').onclick = ()=>{ ui.profileOpen=false; render(); };
    if(q('profile-box')) q('profile-box').onclick = (e)=>e.stopPropagation();

    if(q('btn-close-cdock')) q('btn-close-cdock').onclick = ()=>{ ui.customDockId=null; render(); };
    if(q('btn-cdock-ok')) q('btn-cdock-ok').onclick = ()=>{ ui.customDockId=null; render(); };
    if(q('close-cdock')) q('close-cdock').onclick = ()=>{ ui.customDockId=null; render(); };
    if(q('cdock-box')) q('cdock-box').onclick = (e)=>e.stopPropagation();

    document.querySelectorAll('[data-dock]').forEach(el=>{
      el.onclick = ()=>{
        const id = el.getAttribute('data-dock');
        const dt = ((PROJECT.bottomDock&&PROJECT.bottomDock.tabs)||[]).find(x=>x.id===id);
        if(!dt) return;
        if(dt.kind==='builtin'){
          ui.customDockId = null;
          if(dt.builtinType==='story'){ ui.deviceOpen=false; ui.inboxType=null; }
          else if(dt.builtinType==='news'){ ui.deviceOpen=false; ui.inboxType='newspaper'; }
          else if(dt.builtinType==='map'){ ui.inboxType=null; ui.deviceTab='atlas'; ui.deviceOpen=true; }
          else if(dt.builtinType==='country_overview'){ ui.inboxType=null; ui.deviceTab='country'; ui.deviceOpen=true; }
        } else {
          ui.deviceOpen=false; ui.inboxType=null; ui.customDockId=dt.id;
        }
        render();
      };
    });

    if(q('btn-settings')) q('btn-settings').onclick = ()=>{ ui.settingsOpen=true; render(); };
    if(q('btn-drop')) q('btn-drop').onclick = ()=>{ ui.dropOpen=true; render(); };
    if(q('btn-more')) q('btn-more').onclick = ()=>{ ui.moreOpen=true; render(); };
    if(q('btn-device')) q('btn-device').onclick = ()=>{
      const p = PROJECT.pages.find(x=>x.id===STATE.currentPageId);
      ui.deviceTab = isMapActive(p) ? 'atlas' : 'country';
      ui.deviceOpen = true; render();
    };
    if(q('btn-open-loc-gate')) q('btn-open-loc-gate').onclick = (e)=>{
      e.stopPropagation();
      const p = PROJECT.pages.find(x=>x.id===STATE.currentPageId);
      ui.deviceTab = isMapActive(p) ? 'atlas' : 'areas';
      ui.deviceOpen = true; render();
    };
    if(q('loc-gate-box')) q('loc-gate-box').onclick = (e)=>e.stopPropagation();
    if(q('btn-scene-area')) q('btn-scene-area').onclick = (e)=>{ e.stopPropagation(); ui.deviceTab='areas'; ui.deviceOpen=true; render(); };
    if(q('btn-close-dev')) q('btn-close-dev').onclick = ()=>{ ui.deviceOpen=false; render(); };
    if(q('close-device')) q('close-device').onclick = ()=>{ ui.deviceOpen=false; render(); };
    if(q('device-box')) q('device-box').onclick = (e)=>e.stopPropagation();
    document.querySelectorAll('[data-devtab]').forEach(el=>{ el.onclick = ()=>{ ui.deviceTab=el.getAttribute('data-devtab'); render(); }; });
    document.querySelectorAll('[data-devmap]').forEach(el=>{ el.onclick = ()=>{ ui.deviceMapId=el.getAttribute('data-devmap'); render(); }; });
    document.querySelectorAll('[data-devreg]').forEach(el=>{ el.onclick = ()=>{ ui.deviceRegionId=el.getAttribute('data-devreg'); render(); }; });
    document.querySelectorAll('[data-jumparea]').forEach(el=>{ el.onclick = ()=>{ ui.deviceRegionId=el.getAttribute('data-jumparea'); const m=el.getAttribute('data-jumpmap'); if(m) ui.deviceMapId=m; ui.deviceTab='atlas'; render(); }; });
    document.querySelectorAll('[data-visitloc]').forEach(el=>{ el.onclick = ()=>{ visitLoc(el.getAttribute('data-visitloc'), el.getAttribute('data-visitname')); }; });
    document.querySelectorAll('[data-dismissal]').forEach(el=>{
      el.onclick = ()=>{
        const aid = el.getAttribute('data-dismissal');
        if(aid && STATE.dismissedAlertIds.indexOf(aid)<0) STATE.dismissedAlertIds.push(aid);
        render();
      };
    });
    document.querySelectorAll('[data-aljump]').forEach(el=>{
      el.onclick = ()=>{
        const lid = el.getAttribute('data-alloc');
        const ln = el.getAttribute('data-alname');
        const pid = el.getAttribute('data-aljump');
        const aid = el.getAttribute('data-alid');
        const van = el.getAttribute('data-alvanish') === '1';
        if(lid && STATE.visitedLocationIds.indexOf(lid)<0) STATE.visitedLocationIds.push(lid);
        if(van && aid && STATE.dismissedAlertIds.indexOf(aid)<0) STATE.dismissedAlertIds.push(aid);
        if(ln) STATE.decisionHistory.unshift({ id: uid('loc'), timestamp: Date.now(), summary: 'Responded to dispatch at ' + ln });
        ui.deviceOpen = false;
        if(pid){ goPage(pid, null); applyThresholdRules(); } else render();
      };
    });
    document.querySelectorAll('[data-pacify]').forEach(el=>{ el.onclick = ()=>{
      const rid = el.getAttribute('data-pacify');
      const r = ((PROJECT.worldSystems&&PROJECT.worldSystems.mapRegions)||[]).find(x=>x.id===rid);
      const cur = (STATE.regionUnrestOverrides&&STATE.regionUnrestOverrides[rid]!=null)?STATE.regionUnrestOverrides[rid]:(r?r.unrest:30);
      STATE.regionUnrestOverrides[rid] = Math.max(0, cur - 10);
      render();
    }; });

    if(q('btn-edit-you')) q('btn-edit-you').onclick = ()=>{ ui.dropOpen=false; ui.editPlayerOpen=true; render(); };
    if(q('btn-set-edit-you')) q('btn-set-edit-you').onclick = ()=>{ ui.settingsOpen=false; ui.editPlayerOpen=true; render(); };
    if(q('btn-close-editp')) q('btn-close-editp').onclick = ()=>{ ui.editPlayerOpen=false; render(); };
    if(q('btn-save-editp')) q('btn-save-editp').onclick = ()=>{
      if(q('inp-edit-pname')) STATE.playerName = q('inp-edit-pname').value || STATE.playerName;
      if(q('inp-edit-prole')) STATE.playerRole = q('inp-edit-prole').value || STATE.playerRole;
      if(q('inp-edit-pgender')) STATE.playerGender = q('inp-edit-pgender').value || STATE.playerGender;
      if(q('inp-edit-pbio')) STATE.playerBio = q('inp-edit-pbio').value;
      if(q('inp-edit-paff')) STATE.playerAfflictions = q('inp-edit-paff').value;
      ui.editPlayerOpen = false; render();
    };
    if(q('btn-begin')) q('btn-begin').onclick = ()=>{
      if(q('inp-pname')) STATE.playerName = q('inp-pname').value || STATE.playerName;
      if(q('inp-prole')) STATE.playerRole = q('inp-prole').value || STATE.playerRole;
      if(q('inp-pgender')) STATE.playerGender = q('inp-pgender').value || STATE.playerGender;
      if(q('inp-pbio')) STATE.playerBio = q('inp-pbio').value;
      if(q('inp-paff')) STATE.playerAfflictions = q('inp-paff').value;
      const pr = (PROJECT.prologue.startingPresets||[]).find(p=>p.id===ui.selectedPreset);
      if(pr){
        applyEffects(pr.effects);
        if(pr.affliction) STATE.playerAfflictions = pr.affliction;
      }
      STATE.prologueDone = true;
      syncCodex();
      const startPage = PROJECT.pages.find(p=>p.id===STATE.currentPageId);
      triggerPagePopup(startPage, STATE);
      if(!applyThresholdRules()) startTyping();
    };
    document.querySelectorAll('[data-preset]').forEach(el=>{
      el.onclick = ()=>{ ui.selectedPreset = el.getAttribute('data-preset'); render(); };
    });
    if(q('story-area')) q('story-area').onclick = ()=>{
      const page = PROJECT.pages.find(p=>p.id===STATE.currentPageId);
      if(!page) return;
      if(page.requiredLocationId && (STATE.visitedLocationIds||[]).indexOf(page.requiredLocationId)<0) return;
      const line = page.lines[STATE.lineIndex];
      const words = line ? fmt(line.text).split(/\\s+/) : [];
      if(STATE.settings.wordByWord && !STATE.settings.instantText && ui.revealedWords < words.length){
        ui.revealedWords = words.length; render(); return;
      }
      if(STATE.lineIndex < page.lines.length - 1){ STATE.lineIndex++; startTyping(); return; }
      if(page.choices.length===0){
        const nextId = STATE.pendingMergeBackPageId || page.mergeBackPageId || page.nextPageId;
        if(nextId) goPage(nextId, null);
      }
    };
    document.querySelectorAll('[data-charmodal]').forEach(el=>{
      el.onclick = (e)=>{ e.stopPropagation(); ui.charModalId = el.getAttribute('data-charmodal'); render(); };
    });
    document.querySelectorAll('[data-choice]').forEach(el=>{
      el.onclick = ()=>{
        const page = PROJECT.pages.find(p=>p.id===STATE.currentPageId);
        const ch = page && page.choices.find(c=>c.id===el.getAttribute('data-choice'));
        if(!ch) return;
        applyEffects(ch.effects);
        if(ch.compassShift){
          STATE.compass.authority += ch.compassShift.authority||0;
          STATE.compass.market += ch.compassShift.market||0;
          STATE.compass.reform += ch.compassShift.reform||0;
        }
        if(ch.echoDelayPages && ch.echoDelayPages>0 && ch.echoHeadline){
          STATE.echoQueue.push({ id: uid('eq'), triggerAfterVisits: ch.echoDelayPages, popupId: ch.echoPopupId, headline: ch.echoHeadline });
        }
        STATE.chosenChoiceIds.push(ch.id);
        STATE.decisionHistory.unshift({ id: uid('dec'), timestamp: Date.now(), summary: ch.label });
        let target = ch.targetPageId;
        if(ch.delayedRedirects){ ch.delayedRedirects.forEach(dr=>{ if(evalCond(dr.condition)) target = dr.targetPageId; }); }
        if(ch.isConsequenceFlow && ch.consequencePageId) goPage(ch.consequencePageId, ch.mergeBackPageId || null);
        else if(target) goPage(target, null);
        syncCodex();
        applyThresholdRules();
      };
    });
    document.querySelectorAll('[data-inbox]').forEach(el=>{ el.onclick = ()=>{ ui.inboxType = el.getAttribute('data-inbox'); render(); }; });
    document.querySelectorAll('[data-openpop]').forEach(el=>{ el.onclick = ()=>{ ui.inboxType=null; ui.newsPageIdx=0; ui.hasDrawnSig=false; ui.drawnSigUrl=''; STATE.activePopupInstanceId = el.getAttribute('data-openpop'); render(); }; });
    document.querySelectorAll('[data-npage]').forEach(el=>{ el.onclick = ()=>{ ui.newsPageIdx = Number(el.getAttribute('data-npage'))||0; render(); }; });
    document.querySelectorAll('[data-term]').forEach(el=>{ el.onclick = ()=>{ const id=el.getAttribute('data-term'); ui.struckTerms[id]=!ui.struckTerms[id]; render(); }; });
    document.querySelectorAll('[data-declass]').forEach(el=>{ el.onclick = ()=>{ const k=el.getAttribute('data-declass'); ui.declassified[k]=!ui.declassified[k]; render(); }; });
    document.querySelectorAll('[data-deferpop]').forEach(el=>{
      el.onclick = (e)=>{ e.stopPropagation(); STATE.activePopupInstanceId = null; ui.stamp='none'; ui.newsPageIdx=0; render(); };
    });
    if(q('defer-pop-bg')) q('defer-pop-bg').onclick = ()=>{ STATE.activePopupInstanceId = null; ui.stamp='none'; ui.newsPageIdx=0; render(); };
    if(q('pop-card-box')) q('pop-card-box').onclick = (e)=>e.stopPropagation();
    document.querySelectorAll('[data-pressopt]').forEach(el=>{
      el.onclick = ()=>{
        const item = STATE.popupQueue.find(x=>x.instanceId===STATE.activePopupInstanceId);
        const tpl = item && PROJECT.popups.find(p=>p.id===item.popupId);
        const opt = tpl && tpl.pressOptions && tpl.pressOptions[Number(el.getAttribute('data-pressopt'))];
        if(!item || !opt) return;
        applyEffects(opt.effects);
        item.resolved = true; item.resolution = opt.stance + ': ' + opt.label;
        if(tpl && tpl.vanishAfterRead){
          STATE.popupQueue = STATE.popupQueue.filter(x=>x.instanceId!==item.instanceId);
        }
        STATE.activePopupInstanceId = null;
        STATE.decisionHistory.unshift({ id: uid('dec'), timestamp: Date.now(), summary: 'Press Q&A: ' + opt.label });
        syncCodex();
        if(!applyThresholdRules()) render();
      };
    });
    if(q('btn-add-cork')) q('btn-add-cork').onclick = ()=>{
      const v = q('inp-cork') && q('inp-cork').value.trim();
      if(v){ STATE.corkboardNotes.unshift(v); render(); }
    };
    document.querySelectorAll('[data-delcork]').forEach(el=>{ el.onclick = ()=>{ STATE.corkboardNotes.splice(Number(el.getAttribute('data-delcork')),1); render(); }; });
    const sigPad = q('sig-pad');
    if(sigPad){
      let drawing = false;
      const ctx = sigPad.getContext('2d');
      if(ui.drawnSigUrl){ const img = new Image(); img.onload = ()=>ctx.drawImage(img,0,0); img.src = ui.drawnSigUrl; }
      const getPos = (e)=>{ const r=sigPad.getBoundingClientRect(); return { x:((e.clientX-r.left)/r.width)*sigPad.width, y:((e.clientY-r.top)/r.height)*sigPad.height }; };
      sigPad.onpointerdown = (e)=>{ drawing=true; sigPad.setPointerCapture(e.pointerId); const p=getPos(e); ctx.strokeStyle='#0F172A'; ctx.lineWidth=2.4; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(p.x,p.y); };
      sigPad.onpointermove = (e)=>{ if(!drawing) return; const p=getPos(e); ctx.lineTo(p.x,p.y); ctx.stroke(); ui.hasDrawnSig=true; };
      sigPad.onpointerup = ()=>{ if(!drawing) return; drawing=false; if(ui.hasDrawnSig){ ui.drawnSigUrl=sigPad.toDataURL('image/png'); render(); } };
    }
    if(q('btn-clear-sig')) q('btn-clear-sig').onclick = ()=>{ ui.hasDrawnSig=false; ui.drawnSigUrl=''; render(); };
    document.querySelectorAll('[data-popact]').forEach(el=>{
      el.onclick = ()=>{
        const act = el.getAttribute('data-popact');
        const item = STATE.popupQueue.find(x=>x.instanceId===STATE.activePopupInstanceId);
        const tpl = item && (item.popupId==='__auto_newspaper__' ? { type:'newspaper', title:'Newspaper' } : PROJECT.popups.find(p=>p.id===item.popupId));
        if(!item || !tpl) return;
        const done = ()=>{
          if(act==='approve'){ applyEffects(tpl.approveEffects); item.resolution=tpl.approveLabel||(DEFAULT_LABELS[tpl.type]&&DEFAULT_LABELS[tpl.type].a)||'Approved'; }
          else if(act==='deny'){ applyEffects(tpl.denyEffects); item.resolution=tpl.denyLabel||(DEFAULT_LABELS[tpl.type]&&DEFAULT_LABELS[tpl.type].d)||'Vetoed/Denied'; }
          else if(act==='accept_call'){ item.resolution='Accepted'; if(tpl.acceptTargetPageId) goPage(tpl.acceptTargetPageId, null); }
          else if(act==='reject_call'){ item.resolution='Rejected'; }
          else if(act==='sign_contract'){
            (tpl.contractTerms||[]).forEach(t=>{ applyEffects(ui.struckTerms[t.id]?t.strikeEffects:t.acceptEffects); });
            item.resolution='Signed';
          } else item.resolution='Read';
          item.resolved = true;
          if(tpl.vanishAfterRead){
            STATE.popupQueue = STATE.popupQueue.filter(x=>x.instanceId!==item.instanceId);
          }
          STATE.activePopupInstanceId = null;
          ui.stamp = 'none'; ui.struckTerms = {}; ui.newsPageIdx = 0; ui.hasDrawnSig = false; ui.drawnSigUrl = '';
          syncCodex();
          if(!applyThresholdRules()) render();
        };
        if(STAMP_TYPES.indexOf(tpl.type)>=0 && (act==='approve'||act==='deny'||act==='sign_contract')){
          ui.stamp = act==='deny'?'vetoed':'approved'; render();
          setTimeout(done, STATE.settings.instantText?100:650);
        } else done();
      };
    });
    if(q('btn-close-cmodal')) q('btn-close-cmodal').onclick = ()=>{ ui.charModalId=null; render(); };
    if(q('close-charmodal')) q('close-charmodal').onclick = ()=>{ ui.charModalId=null; render(); };
    if(q('btn-close-inbox')) q('btn-close-inbox').onclick = ()=>{ ui.inboxType=null; render(); };
    if(q('close-inbox')) q('close-inbox').onclick = ()=>{ ui.inboxType=null; render(); };
    if(q('inbox-card-box')) q('inbox-card-box').onclick = (e)=>e.stopPropagation();
    if(q('btn-close-drop')) q('btn-close-drop').onclick = ()=>{ ui.dropOpen=false; render(); };
    if(q('drawer-box')) q('drawer-box').onclick = (e)=>e.stopPropagation();
    if(q('close-drop')) q('close-drop').onclick = ()=>{ ui.dropOpen=false; render(); };
    document.querySelectorAll('[data-dtab]').forEach(el=>{ el.onclick = ()=>{ ui.dropTab=el.getAttribute('data-dtab'); render(); }; });
    document.querySelectorAll('[data-done-task]').forEach(el=>{ el.onclick = ()=>{ STATE.tasks.splice(Number(el.getAttribute('data-done-task')),1); render(); }; });
    document.querySelectorAll('[data-fire]').forEach(el=>{
      el.onclick = ()=>{
        const cid = el.getAttribute('data-fire');
        const c = STATE.characters.find(x=>x.id===cid);
        if(c){ c.status='Fired'; c.organisationId=null; STATE.organisations.forEach(o=>{ if(o.headCharacterId===cid) o.headCharacterId=null; }); recordAutoNews('Dismissed '+c.name, c.name.toUpperCase()+' DISMISSED', c.name+' has been dismissed from office.'); render(); }
      };
    });
    if(q('chk-wbw')) q('chk-wbw').onchange = (e)=>{ STATE.settings.wordByWord = e.target.checked; startTyping(); };
    if(q('chk-inst')) q('chk-inst').onchange = (e)=>{ STATE.settings.instantText = e.target.checked; startTyping(); };
    if(q('btn-restart')) q('btn-restart').onclick = ()=>{ localStorage.removeItem(SAVE_KEY); STATE=initialState(); ui.settingsOpen=false; startTyping(); };
    if(q('btn-close-set')) q('btn-close-set').onclick = ()=>{ ui.settingsOpen=false; render(); };
    if(q('btn-open-codex')) q('btn-open-codex').onclick = ()=>{ ui.moreOpen=false; ui.codexOpen=true; render(); };
    if(q('btn-open-rep')) q('btn-open-rep').onclick = ()=>{ ui.moreOpen=false; ui.inboxType='report'; render(); };
    if(q('btn-close-more')) q('btn-close-more').onclick = ()=>{ ui.moreOpen=false; render(); };
    if(q('btn-close-cdx')) q('btn-close-cdx').onclick = ()=>{ ui.codexOpen=false; render(); };
    if(q('close-instdoc')) q('close-instdoc').onclick = ()=>{ ui.instDoc=null; render(); };
    if(q('btn-close-instdoc')) q('btn-close-instdoc').onclick = ()=>{ ui.instDoc=null; render(); };
    if(q('btn-instdoc-cancel')) q('btn-instdoc-cancel').onclick = ()=>{ ui.instDoc=null; render(); };
    if(q('instdoc-box')) q('instdoc-box').onclick = (e)=>e.stopPropagation();
    if(q('btn-enact-instdoc')) q('btn-enact-instdoc').onclick = ()=>{
      if(!ui.instDoc) return;
      const d = ui.instDoc.doc;
      const oName = ui.instDoc.ownerName;
      ui.instDoc = null;
      applyEffects(d.effects);
      STATE.decisionHistory.unshift({ id: uid('dec'), timestamp: Date.now(), summary: d.docType + ': ' + d.title + ' (' + oName + ')' });
      syncCodex();
      if(!applyThresholdRules()) render();
    };
    document.querySelectorAll('[data-opendoc]').forEach(el=>{
      el.onclick = ()=>{
        const kind = el.getAttribute('data-opendoc');
        const ownerId = el.getAttribute('data-docowner');
        const docId = el.getAttribute('data-docid');
        let owner = null;
        if(kind==='org') owner = STATE.organisations.find(o=>o.id===ownerId);
        else owner = (STATE.locations||[]).find(l=>l.id===ownerId);
        const doc = owner && (owner.documents||[]).find(d=>d.id===docId);
        if(!doc) return;
        if(doc.linkedPopupId){
          const tpl = PROJECT.popups.find(p=>p.id===doc.linkedPopupId);
          if(tpl && isPopExisting(tpl)){
            const inst = { instanceId: uid('popdoc'), popupId: tpl.id, resolved: false, issuedAt: Date.now() };
            STATE.popupQueue.push(inst);
            STATE.activePopupInstanceId = inst.instanceId;
            ui.deviceOpen = false; ui.dropOpen = false;
            render(); return;
          }
        }
        ui.instDoc = { ownerName: owner.name, sealUrl: owner.logoUrl, sealIconId: owner.logoIconId, doc: doc };
        render();
      };
    });
    document.querySelectorAll('[data-abolishorg]').forEach(el=>{
      el.onclick = ()=>{
        executeAbolishOrg(el.getAttribute('data-abolishorg'), el.getAttribute('data-abolishst')||'Dissolved');
        render();
      };
    });
    if(q('sel-exec-msrc')) q('sel-exec-msrc').onchange = (e)=>{ ui.execMergeSrc = e.target.value; render(); };
    if(q('sel-exec-mdst')) q('sel-exec-mdst').onchange = (e)=>{ ui.execMergeDst = e.target.value; };
    if(q('inp-exec-mname')) q('inp-exec-mname').oninput = (e)=>{ ui.execMergeName = e.target.value; };
    if(q('btn-exec-mergeorg')) q('btn-exec-mergeorg').onclick = ()=>{
      const src = (q('sel-exec-msrc')&&q('sel-exec-msrc').value)||ui.execMergeSrc;
      const dst = (q('sel-exec-mdst')&&q('sel-exec-mdst').value)||ui.execMergeDst;
      const nm = (q('inp-exec-mname')&&q('inp-exec-mname').value)||'';
      if(!src||!dst) return;
      executeMergeOrgs(src, dst, nm);
      ui.execMergeSrc=''; ui.execMergeDst=''; ui.execMergeName='';
      render();
    };
    if(q('sel-exec-lsrc')) q('sel-exec-lsrc').onchange = (e)=>{ ui.execLocSrc = e.target.value; render(); };
    if(q('sel-exec-ldst')) q('sel-exec-ldst').onchange = (e)=>{ ui.execLocDst = e.target.value; };
    if(q('inp-exec-lname')) q('inp-exec-lname').oninput = (e)=>{ ui.execLocName = e.target.value; };
    if(q('btn-exec-mergeloc')) q('btn-exec-mergeloc').onclick = ()=>{
      const src = (q('sel-exec-lsrc')&&q('sel-exec-lsrc').value)||ui.execLocSrc;
      const dst = (q('sel-exec-ldst')&&q('sel-exec-ldst').value)||ui.execLocDst;
      const nm = (q('inp-exec-lname')&&q('inp-exec-lname').value)||'';
      if(!src||!dst) return;
      executeMergeLocs(src, dst, nm);
      ui.execLocSrc=''; ui.execLocDst=''; ui.execLocName='';
      render();
    };
    document.querySelectorAll('[data-abolishloc]').forEach(el=>{
      el.onclick = ()=>{ executeAbolishLoc(el.getAttribute('data-abolishloc')); render(); };
    });
  }

  syncCodex();
  startTyping();
})();
</script>
</body>
</html>`;
}
