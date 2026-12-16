import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Building2,
  Compass,
  Crown,
  Eye,
  FileWarning,
  Flag,
  Globe,
  Image as ImageIcon,
  Landmark,
  Layers,
  Lock,
  Map as MapIcon,
  MapPin,
  Network,
  Plus,
  RefreshCw,
  Scale,
  ScrollText,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
  Users,
  Vote,
} from 'lucide-react';
import {
  AdditionalLeaderEntry,
  BanknoteDesignConfig,
  BlackFileItem,
  CabinetSeatItem,
  ConstitutionalClause,
  CountryStatsProfile,
  CourtJusticeItem,
  DynastyMemberItem,
  FlagLayoutType,
  ForeignNationItem,
  GameProject,
  LocationAlert,
  MapRegionItem,
  MapStyleType,
  MapTerrainPreset,
  NationalFlagConfig,
  WorldMapDef,
  WorldSystemsConfig,
} from '../types/game';
import { GameIcon } from '../utils/icons';
import { buildRealisticMapSvgMarkup, CURATED_AREA_IMAGES } from '../utils/mapRenderer';
import { formatBillionsAmount } from '../utils/numberFormat';
import { createDefaultWorldSystems } from '../utils/proceduralGenerators';
import { compressImageFileToDataUrl, uid } from '../utils/storage';
import { IconPickerModal } from './IconPickerModal';
import { ConditionEditor } from './LogicEditors';
import { LogoDesignerModal } from './LogoDesignerModal';

interface DivisionStatecraftProps {
  project: GameProject;
  onUpdateProject: (next: GameProject) => void;
}

type StatecraftTab =
  | 'map'
  | 'country'
  | 'cabinet'
  | 'budget'
  | 'court'
  | 'constitution'
  | 'election'
  | 'diplomacy'
  | 'dynasty'
  | 'heraldry'
  | 'endings';

export const NationalFlagPreview: React.FC<{
  flag: NationalFlagConfig;
  customIcons?: GameProject['customIcons'];
  className?: string;
}> = ({ flag, customIcons, className = 'w-48 h-32' }) => {
  const fim = flag.fimbriated;
  const renderStripes = () => {
    switch (flag.layout) {
      case 'tricolor_h':
        return (
          <>
            <rect x="0" y="0" width="180" height="40" fill={flag.primaryColor} />
            <rect x="0" y="40" width="180" height="40" fill={flag.secondaryColor} />
            <rect x="0" y="80" width="180" height="40" fill={flag.accentColor} />
          </>
        );
      case 'tricolor_v':
        return (
          <>
            <rect x="0" y="0" width="60" height="120" fill={flag.primaryColor} />
            <rect x="60" y="0" width="60" height="120" fill={flag.secondaryColor} />
            <rect x="120" y="0" width="60" height="120" fill={flag.accentColor} />
          </>
        );
      case 'bicolor_v':
        return (
          <>
            <rect x="0" y="0" width="90" height="120" fill={flag.primaryColor} />
            <rect x="90" y="0" width="90" height="120" fill={flag.secondaryColor} />
          </>
        );
      case 'nordic':
        return (
          <>
            <rect x="0" y="0" width="180" height="120" fill={flag.primaryColor} />
            {fim && (
              <>
                <rect x="43" y="0" width="30" height="120" fill="#FFFFFF" />
                <rect x="0" y="45" width="180" height="30" fill="#FFFFFF" />
              </>
            )}
            <rect x="46" y="0" width="24" height="120" fill={flag.secondaryColor} />
            <rect x="0" y="48" width="180" height="24" fill={flag.secondaryColor} />
            <rect x="51" y="0" width="14" height="120" fill={flag.accentColor} />
            <rect x="0" y="53" width="180" height="14" fill={flag.accentColor} />
          </>
        );
      case 'st_george':
        return (
          <>
            <rect x="0" y="0" width="180" height="120" fill={flag.primaryColor} />
            {fim && (
              <>
                <rect x="74" y="0" width="32" height="120" fill={flag.accentColor} />
                <rect x="0" y="44" width="180" height="32" fill={flag.accentColor} />
              </>
            )}
            <rect x="78" y="0" width="24" height="120" fill={flag.secondaryColor} />
            <rect x="0" y="48" width="180" height="24" fill={flag.secondaryColor} />
          </>
        );
      case 'saltire':
        return (
          <>
            <rect x="0" y="0" width="180" height="120" fill={flag.primaryColor} />
            {fim && (
              <>
                <line x1="0" y1="0" x2="180" y2="120" stroke={flag.accentColor} strokeWidth="26" />
                <line x1="180" y1="0" x2="0" y2="120" stroke={flag.accentColor} strokeWidth="26" />
              </>
            )}
            <line x1="0" y1="0" x2="180" y2="120" stroke={flag.secondaryColor} strokeWidth="18" />
            <line x1="180" y1="0" x2="0" y2="120" stroke={flag.secondaryColor} strokeWidth="18" />
          </>
        );
      case 'chevron_hoist':
        return (
          <>
            <rect x="0" y="0" width="180" height="60" fill={flag.primaryColor} />
            <rect x="0" y="60" width="180" height="60" fill={flag.secondaryColor} />
            {fim && <polygon points="0,0 92,60 0,120" fill="#FFFFFF" />}
            <polygon points="0,0 82,60 0,120" fill={flag.accentColor} />
          </>
        );
      case 'canton':
        return (
          <>
            <rect x="0" y="0" width="180" height="120" fill={flag.secondaryColor} />
            <rect x="0" y="24" width="180" height="24" fill={flag.accentColor} />
            <rect x="0" y="72" width="180" height="24" fill={flag.accentColor} />
            <rect x="0" y="0" width="84" height="64" fill={flag.primaryColor} />
          </>
        );
      case 'quartered':
        return (
          <>
            <rect x="0" y="0" width="90" height="60" fill={flag.primaryColor} />
            <rect x="90" y="0" width="90" height="60" fill={flag.secondaryColor} />
            <rect x="0" y="60" width="90" height="60" fill={flag.secondaryColor} />
            <rect x="90" y="60" width="90" height="60" fill={flag.primaryColor} />
            {fim && (
              <>
                <rect x="86" y="0" width="8" height="120" fill={flag.accentColor} />
                <rect x="0" y="56" width="180" height="8" fill={flag.accentColor} />
              </>
            )}
          </>
        );
      case 'rising_sun':
        return (
          <>
            <rect x="0" y="0" width="180" height="120" fill={flag.primaryColor} />
            <circle cx="90" cy="60" r="34" fill={flag.secondaryColor} />
            <circle cx="90" cy="60" r="24" fill={flag.accentColor} opacity="0.35" />
          </>
        );
      case 'diagonal_bicolor':
        return (
          <>
            <polygon points="0,0 180,0 0,120" fill={flag.primaryColor} />
            <polygon points="180,0 180,120 0,120" fill={flag.secondaryColor} />
            {fim && <line x1="0" y1="120" x2="180" y2="0" stroke={flag.accentColor} strokeWidth="18" />}
          </>
        );
      case 'five_stripes':
        return (
          <>
            <rect x="0" y="0" width="180" height="24" fill={flag.primaryColor} />
            <rect x="0" y="24" width="180" height="24" fill={flag.secondaryColor} />
            <rect x="0" y="48" width="180" height="24" fill={flag.accentColor} />
            <rect x="0" y="72" width="180" height="24" fill={flag.secondaryColor} />
            <rect x="0" y="96" width="180" height="24" fill={flag.primaryColor} />
          </>
        );
      case 'bicolor':
      default:
        return (
          <>
            <rect x="0" y="0" width="180" height="60" fill={flag.primaryColor} />
            <rect x="0" y="60" width="180" height="60" fill={flag.secondaryColor} />
          </>
        );
    }
  };

  const resolvedPos =
    flag.emblemPosition ||
    (flag.layout === 'canton' ? 'canton' : flag.layout === 'chevron_hoist' ? 'hoist' : 'center');
  const posClasses =
    resolvedPos === 'canton'
      ? 'items-start justify-start pt-2.5 pl-5'
      : resolvedPos === 'hoist'
      ? 'items-center justify-start pl-3.5'
      : resolvedPos === 'fly'
      ? 'items-center justify-end pr-4'
      : 'items-center justify-center';

  const bgStyle = flag.emblemBgStyle || 'circle';
  const emblemFg = flag.emblemColor || '#0F172A';

  return (
    <div
      className={`relative rounded-lg overflow-hidden shadow-sm bg-white ${className}`}
      style={{
        border: flag.borderColor ? `3px solid ${flag.borderColor}` : '1px solid #cbd5e1',
      }}
    >
      <svg viewBox="0 0 180 120" className="w-full h-full block">
        {renderStripes()}
      </svg>
      <div className={`absolute inset-0 flex pointer-events-none ${posClasses}`}>
        <div
          className={`flex items-center justify-center gap-0.5 shadow-sm ${
            bgStyle === 'none'
              ? 'w-10 h-10 bg-transparent'
              : bgStyle === 'shield'
              ? 'w-10 h-11 rounded-t-md rounded-b-2xl bg-white/95 border border-slate-900/25'
              : bgStyle === 'badge'
              ? 'w-10 h-10 rounded-lg bg-white/92 border border-slate-900/25'
              : 'w-10 h-10 rounded-full bg-white/92 border border-slate-900/20'
          }`}
          style={{ color: emblemFg }}
        >
          {flag.customEmblemUrl ? (
            <img
              src={flag.customEmblemUrl}
              alt="National emblem"
              className="w-7 h-7 object-contain"
            />
          ) : (
            <>
              <GameIcon iconId={flag.emblemIconId} customIcons={customIcons} className="w-5 h-5" />
              {flag.secondaryEmblemIconId && (
                <GameIcon
                  iconId={flag.secondaryEmblemIconId}
                  customIcons={customIcons}
                  className="w-3.5 h-3.5 opacity-85"
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const BanknotePreview: React.FC<{
  note: BanknoteDesignConfig;
  project: GameProject;
}> = ({ note, project }) => {
  return (
    <div
      className="relative w-full max-w-md rounded-xl border-2 p-4 shadow-sm overflow-hidden"
      style={{
        backgroundColor: note.paperColor,
        borderColor: note.inkColor,
        color: note.inkColor,
      }}
    >
      <div
        className="border border-dashed rounded-lg p-3 space-y-3"
        style={{ borderColor: `${note.inkColor}55` }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[10px] tracking-widest uppercase font-semibold opacity-75">
              Central Reserve Note
            </div>
            <div className="font-display text-base font-bold leading-tight">
              {note.currencyName}
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono-tabular text-xl font-black leading-none">
              {note.denomination}
            </div>
            <div className="font-mono-tabular text-[10px] opacity-75">
              {note.currencyCode}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 py-1">
          <div
            className="w-14 h-16 rounded-md border overflow-hidden flex items-center justify-center bg-black/5 shrink-0"
            style={{ borderColor: `${note.inkColor}55` }}
          >
            <GameIcon iconId={note.sealIconId} customIcons={project.customIcons} className="w-7 h-7" />
          </div>
          <div className="flex-1 text-center space-y-1">
            <div
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border"
              style={{ borderColor: `${note.inkColor}55` }}
            >
              <GameIcon iconId={note.sealIconId} customIcons={project.customIcons} className="w-5 h-5" />
            </div>
            <div className="text-[10px] font-medium opacity-80">
              {note.featuredFigureName?.trim() || 'Official Sovereign Issue'}
            </div>
          </div>
          <div className="text-right font-mono-tabular text-[11px] opacity-80">
            <div>{note.serialPrefix}-00492</div>
            <div className="mt-2 font-bold text-sm">{note.denomination}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DivisionStatecraft: React.FC<DivisionStatecraftProps> = ({
  project,
  onUpdateProject,
}) => {
  const ws: WorldSystemsConfig = useMemo(
    () => project.worldSystems || createDefaultWorldSystems(project),
    [project],
  );

  const [tab, setTab] = useState<StatecraftTab>('country');
  const mapsList: WorldMapDef[] = useMemo(() => {
    if (ws.maps && ws.maps.length > 0) return ws.maps;
    return createDefaultWorldSystems(project).maps || [];
  }, [ws.maps, project]);
  const [selectedMapId, setSelectedMapId] = useState<string>(mapsList[0]?.id || 'map_national');
  const [clickPlaceMode, setClickPlaceMode] = useState(false);

  const activeMap = mapsList.find((m) => m.id === selectedMapId) || mapsList[0];

  const countryProfile: CountryStatsProfile = useMemo(
    () =>
      ws.countryProfile ||
      createDefaultWorldSystems(project).countryProfile!,
    [ws.countryProfile, project],
  );

  const [selectedRegionId, setSelectedRegionId] = useState<string>(
    ws.mapRegions[0]?.id || '',
  );
  const [electionSwing, setElectionSwing] = useState(0);
  const [electionResults, setElectionResults] = useState<
    Array<{ id: string; name: string; color: string; seats: number; pct: number }> | null
  >(null);
  const [revealedFiles, setRevealedFiles] = useState<Record<string, boolean>>({});
  const [coatOfArmsModalOpen, setCoatOfArmsModalOpen] = useState(false);
  const [iconPickerTarget, setIconPickerTarget] = useState<
    | { kind: 'flag' }
    | { kind: 'flag_secondary' }
    | { kind: 'banknote' }
    | { kind: 'budget'; id: string }
    | { kind: 'ending'; id: string }
    | { kind: 'ach'; id: string }
    | null
  >(null);

  const updateWorld = (patch: Partial<WorldSystemsConfig>) => {
    onUpdateProject({
      ...project,
      worldSystems: { ...ws, ...patch },
    });
  };

  const updateCountryProfile = (patch: Partial<CountryStatsProfile>) => {
    updateWorld({ countryProfile: { ...countryProfile, ...patch } });
  };

  const updateMapDef = (id: string, patch: Partial<WorldMapDef>) => {
    updateWorld({
      maps: mapsList.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  };

  const mapRegionsForActive = ws.mapRegions.filter(
    (r) => !r.mapId || r.mapId === activeMap?.id,
  );
  const selectedRegion =
    mapRegionsForActive.find((r) => r.id === selectedRegionId) ||
    ws.mapRegions.find((r) => r.id === selectedRegionId) ||
    mapRegionsForActive[0] ||
    ws.mapRegions[0];

  const totalBudget = ws.budgetLines.reduce((acc, b) => acc + b.allocationPct, 0);

  const runElectionSimulation = () => {
    const parties = project.organisations.filter(
      (o) => o.orgType === 'Political Party' && o.status === 'Active',
    );
    const pool =
      parties.length > 0
        ? parties.map((p, idx) => ({
            id: p.id,
            name: p.name,
            color: p.partyColor || ['#1D4ED8', '#B91C1C', '#047857', '#B45309'][idx % 4],
            baseSeats: p.seats || 25,
          }))
        : [
            { id: 'p_gov', name: 'Governing Bloc', color: '#0F172A', baseSeats: 52 },
            { id: 'p_opp', name: 'Opposition Coalition', color: '#B91C1C', baseSeats: 38 },
            { id: 'p_ind', name: 'Civic Reformists', color: '#047857', baseSeats: 10 },
          ];

    const weights = pool.map((p, idx) => {
      const bias = idx === 0 ? electionSwing : -electionSwing * 0.6;
      const jitter = Math.round((Math.random() - 0.5) * 10);
      return Math.max(4, p.baseSeats + bias + jitter);
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    const totalSeats = pool.reduce((a, b) => a + b.baseSeats, 0) || 100;
    const tallies = pool.map((p, i) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      seats: Math.max(1, Math.round((weights[i] / sum) * totalSeats)),
      pct: Math.round((weights[i] / sum) * 100),
    }));
    setElectionResults(tallies);
  };

  const TABS: Array<{ id: StatecraftTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'country', label: 'Country Stats & Economy', icon: Building2 },
    { id: 'map', label: 'Atlases & Areas', icon: MapIcon },
    { id: 'cabinet', label: 'Cabinet & Stability', icon: ShieldAlert },
    { id: 'budget', label: 'Treasury Budget', icon: Landmark },
    { id: 'court', label: 'Supreme Court', icon: Scale },
    { id: 'constitution', label: 'Constitution', icon: ScrollText },
    { id: 'election', label: 'Election Night', icon: Vote },
    { id: 'diplomacy', label: 'Diplomacy & Files', icon: Globe },
    { id: 'dynasty', label: 'Dynasty & Web', icon: Network },
    { id: 'heraldry', label: 'Flag & Currency', icon: Flag },
    { id: 'endings', label: 'Endings & Medals', icon: Award },
  ];

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1.5">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 0. COUNTRY STATS & MACROECONOMIC PROFILE */}
      {tab === 'country' && (
        <div className="space-y-5">
          {/* Live Executive Overview Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <div className="text-[11px] font-semibold text-slate-500">Capital City</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                {countryProfile.capitalCity}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <div className="text-[11px] font-semibold text-slate-500">Nominal GDP</div>
              <div className="text-sm font-bold font-mono-tabular text-slate-900 mt-0.5">
                {formatBillionsAmount(countryProfile.gdpBillions, countryProfile)}
              </div>
              <div className={`text-[10px] font-mono-tabular ${countryProfile.gdpGrowthPct >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {countryProfile.gdpGrowthPct >= 0 ? '+' : ''}
                {countryProfile.gdpGrowthPct}% annual
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <div className="text-[11px] font-semibold text-slate-500">Population</div>
              <div className="text-sm font-bold font-mono-tabular text-slate-900 mt-0.5">
                {countryProfile.populationMillions.toFixed(1)}M
              </div>
              <div className="text-[10px] text-slate-500 font-mono-tabular">
                {countryProfile.currencySymbol ? `${countryProfile.currencySymbol} ` : ''}
                {Math.round((countryProfile.gdpBillions * 1000) / Math.max(0.1, countryProfile.populationMillions)).toLocaleString()}
                {!countryProfile.currencySymbol && countryProfile.currencyCode ? ` ${countryProfile.currencyCode}` : ''} / capita
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <div className="text-[11px] font-semibold text-slate-500">Currency</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                {countryProfile.currencyName} ({countryProfile.currencyCode})
              </div>
              <div className="text-[10px] text-slate-500 font-mono-tabular">
                Reserves: {countryProfile.treasuryReserves}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-3.5">
              <div className="text-[11px] font-semibold text-slate-500">Inflation / Jobs</div>
              <div className="text-sm font-bold font-mono-tabular text-slate-900 mt-0.5">
                {countryProfile.inflationPct}% CPI
              </div>
              <div className="text-[10px] text-slate-500 font-mono-tabular">
                {countryProfile.unemploymentPct}% Unemployment
              </div>
            </div>
            <div
              className="border rounded-xl p-3.5"
              style={{
                backgroundColor: `${countryProfile.reserveCurrencyColor || '#0F766E'}12`,
                borderColor: `${countryProfile.reserveCurrencyColor || '#0F766E'}40`,
              }}
            >
              <div className="text-[11px] font-semibold text-slate-600">
                Reserve Benchmark ({countryProfile.reserveCurrencyCode || 'GRU'})
              </div>
              <div
                className="text-sm font-bold font-mono-tabular mt-0.5 flex items-center gap-1.5"
                style={{ color: countryProfile.reserveCurrencyColor || '#0F766E' }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: countryProfile.reserveCurrencyColor || '#0F766E' }}
                />
                1 {countryProfile.reserveCurrencyCode || 'GRU'} ={' '}
                {(countryProfile.exchangeRateToReserve ?? 1).toFixed(2)} {countryProfile.currencyCode}
              </div>
              <div className="text-[10px] text-slate-500 font-mono-tabular">
                {countryProfile.debtToGdpPct}% Debt/GDP · {countryProfile.areaSqKm.toLocaleString()} km²
              </div>
            </div>
          </div>

          {/* Country Profile Editor */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Sovereign Country Profile &amp; Economic Indicators
                </h2>
                <p className="text-xs text-slate-500">
                  Authentic macroeconomic indicators displayed inside the player&apos;s In-Game Statecraft Device and exported builds.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Country Name</span>
                <input
                  type="text"
                  value={countryProfile.countryName}
                  onChange={(e) => updateCountryProfile({ countryName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Official Constitutional Title</span>
                <input
                  type="text"
                  value={countryProfile.officialTitle}
                  onChange={(e) => updateCountryProfile({ officialTitle: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Capital City</span>
                <input
                  type="text"
                  value={countryProfile.capitalCity}
                  onChange={(e) => updateCountryProfile({ capitalCity: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Government System</span>
                <input
                  type="text"
                  value={countryProfile.governmentType}
                  onChange={(e) => updateCountryProfile({ governmentType: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Head of State</span>
                <input
                  type="text"
                  value={countryProfile.headOfState}
                  onChange={(e) => updateCountryProfile({ headOfState: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
              <div className="grid grid-cols-4 gap-2">
                <label className="col-span-2 space-y-1">
                  <span className="font-semibold text-slate-700">Currency</span>
                  <input
                    type="text"
                    value={countryProfile.currencyName}
                    onChange={(e) => updateCountryProfile({ currencyName: e.target.value })}
                    className="w-full px-2.5 py-2 border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Code</span>
                  <input
                    type="text"
                    value={countryProfile.currencyCode}
                    onChange={(e) => updateCountryProfile({ currencyCode: e.target.value })}
                    className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono-tabular"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Symbol</span>
                  <input
                    type="text"
                    value={countryProfile.currencySymbol || ''}
                    placeholder="e.g. ₢"
                    onChange={(e) => updateCountryProfile({ currencySymbol: e.target.value })}
                    className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono-tabular"
                  />
                </label>
              </div>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">
                  Nominal GDP (Billions {countryProfile.currencyCode || 'Units'})
                </span>
                <input
                  type="number"
                  step={0.1}
                  value={countryProfile.gdpBillions}
                  onChange={(e) => updateCountryProfile({ gdpBillions: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">GDP Growth Rate (%)</span>
                <input
                  type="number"
                  step={0.1}
                  value={countryProfile.gdpGrowthPct}
                  onChange={(e) => updateCountryProfile({ gdpGrowthPct: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Population (Millions)</span>
                <input
                  type="number"
                  step={0.1}
                  value={countryProfile.populationMillions}
                  onChange={(e) => updateCountryProfile({ populationMillions: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Inflation Rate (%)</span>
                <input
                  type="number"
                  step={0.1}
                  value={countryProfile.inflationPct}
                  onChange={(e) => updateCountryProfile({ inflationPct: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Unemployment (%)</span>
                <input
                  type="number"
                  step={0.1}
                  value={countryProfile.unemploymentPct}
                  onChange={(e) => updateCountryProfile({ unemploymentPct: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Public Debt (% of GDP)</span>
                <input
                  type="number"
                  step={0.1}
                  value={countryProfile.debtToGdpPct}
                  onChange={(e) => updateCountryProfile({ debtToGdpPct: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Land Area (km²)</span>
                <input
                  type="number"
                  value={countryProfile.areaSqKm}
                  onChange={(e) => updateCountryProfile({ areaSqKm: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Literacy Rate (%)</span>
                <input
                  type="number"
                  step={0.1}
                  value={countryProfile.literacyPct}
                  onChange={(e) => updateCountryProfile({ literacyPct: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Central Bank Reserves</span>
                <input
                  type="text"
                  value={countryProfile.treasuryReserves}
                  onChange={(e) => updateCountryProfile({ treasuryReserves: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="sm:col-span-2 lg:col-span-3 space-y-1">
                <span className="font-semibold text-slate-700">Key Exports &amp; Strategic Industries</span>
                <input
                  type="text"
                  value={countryProfile.keyExports}
                  onChange={(e) => updateCountryProfile({ keyExports: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
            </div>

            {/* Global Reserve Currency Configuration */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">
                    Global Reserve Currency Benchmark (Default: GRU — Editable to USD or Custom)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Configure the international reserve currency unit, color badge, and exchange rate shown across country statistics.
                  </p>
                </div>
                <span
                  className="px-2.5 py-1 rounded-md text-xs font-bold text-white font-mono-tabular"
                  style={{ backgroundColor: countryProfile.reserveCurrencyColor || '#0F766E' }}
                >
                  {countryProfile.reserveCurrencyCode || 'GRU'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Reserve Currency Code</span>
                  <input
                    type="text"
                    value={countryProfile.reserveCurrencyCode ?? 'GRU'}
                    placeholder="GRU or USD"
                    onChange={(e) =>
                      updateCountryProfile({
                        reserveCurrencyCode: e.target.value.toUpperCase() || 'GRU',
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono-tabular font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Reserve Currency Name</span>
                  <input
                    type="text"
                    value={countryProfile.reserveCurrencyName ?? 'Global Reserve Unit'}
                    placeholder="Global Reserve Unit"
                    onChange={(e) =>
                      updateCountryProfile({ reserveCurrencyName: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">
                    FX Rate (1 {countryProfile.reserveCurrencyCode || 'GRU'} = ?{' '}
                    {countryProfile.currencyCode})
                  </span>
                  <input
                    type="number"
                    step={0.01}
                    min={0.01}
                    value={countryProfile.exchangeRateToReserve ?? 1.42}
                    onChange={(e) =>
                      updateCountryProfile({
                        exchangeRateToReserve: Math.max(0.01, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono-tabular"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Reserve Display Color</span>
                  <div className="flex items-center gap-2 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg">
                    <input
                      type="color"
                      value={countryProfile.reserveCurrencyColor || '#0F766E'}
                      onChange={(e) =>
                        updateCountryProfile({ reserveCurrencyColor: e.target.value })
                      }
                      className="w-7 h-7 rounded cursor-pointer shrink-0"
                    />
                    <span className="font-mono-tabular text-[11px] text-slate-700">
                      {countryProfile.reserveCurrencyColor || '#0F766E'}
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Executive Leadership, Chancellors & Deputies Roster */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">
                    Heads of State, Chancellors &amp; Deputies Roster
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Track both Head of State and Head of Government (e.g. Chancellor / Prime Minister), their deputies, and custom high officials.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next: AdditionalLeaderEntry[] = [
                      ...(countryProfile.additionalLeaders || []),
                      {
                        id: uid('ldr'),
                        title: 'Vice Chancellor / Minister of State',
                        name: 'Vacant',
                      },
                    ];
                    updateCountryProfile({ additionalLeaders: next });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Deputy / Chancellor
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                    Head of State &amp; Deputy
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={countryProfile.headOfStateTitle ?? 'Head of State'}
                      onChange={(e) => updateCountryProfile({ headOfStateTitle: e.target.value })}
                      placeholder="Title (e.g. President / Monarch)"
                      className="px-2.5 py-1.5 border border-slate-300 rounded font-semibold"
                    />
                    <input
                      type="text"
                      value={countryProfile.headOfState}
                      onChange={(e) => updateCountryProfile({ headOfState: e.target.value })}
                      placeholder="Name"
                      className="px-2.5 py-1.5 border border-slate-300 rounded"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={countryProfile.deputyHeadOfStateTitle ?? 'Vice President / Deputy Head'}
                      onChange={(e) =>
                        updateCountryProfile({ deputyHeadOfStateTitle: e.target.value })
                      }
                      placeholder="Deputy Title"
                      className="px-2.5 py-1.5 border border-slate-300 rounded font-semibold"
                    />
                    <input
                      type="text"
                      value={countryProfile.deputyHeadOfState ?? ''}
                      onChange={(e) => updateCountryProfile({ deputyHeadOfState: e.target.value })}
                      placeholder="Deputy Head of State Name"
                      className="px-2.5 py-1.5 border border-slate-300 rounded"
                    />
                  </div>
                </div>

                <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                    Head of Government / Chancellor &amp; Deputy
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={
                        countryProfile.headOfGovernmentTitle ?? 'Chancellor / Head of Government'
                      }
                      onChange={(e) =>
                        updateCountryProfile({ headOfGovernmentTitle: e.target.value })
                      }
                      placeholder="Title (e.g. Chancellor / PM)"
                      className="px-2.5 py-1.5 border border-slate-300 rounded font-semibold"
                    />
                    <input
                      type="text"
                      value={countryProfile.headOfGovernment ?? ''}
                      onChange={(e) => updateCountryProfile({ headOfGovernment: e.target.value })}
                      placeholder="Head of Government Name"
                      className="px-2.5 py-1.5 border border-slate-300 rounded"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={countryProfile.deputyHeadOfGovernmentTitle ?? 'Deputy Chancellor'}
                      onChange={(e) =>
                        updateCountryProfile({ deputyHeadOfGovernmentTitle: e.target.value })
                      }
                      placeholder="Deputy Title"
                      className="px-2.5 py-1.5 border border-slate-300 rounded font-semibold"
                    />
                    <input
                      type="text"
                      value={countryProfile.deputyHeadOfGovernment ?? ''}
                      onChange={(e) =>
                        updateCountryProfile({ deputyHeadOfGovernment: e.target.value })
                      }
                      placeholder="Deputy Chancellor / PM Name"
                      className="px-2.5 py-1.5 border border-slate-300 rounded"
                    />
                  </div>
                </div>
              </div>

              {(countryProfile.additionalLeaders || []).length > 0 && (
                <div className="space-y-2">
                  {(countryProfile.additionalLeaders || []).map((ldr) => (
                    <div
                      key={ldr.id}
                      className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 text-xs"
                    >
                      <input
                        type="text"
                        value={ldr.title}
                        onChange={(e) =>
                          updateCountryProfile({
                            additionalLeaders: (countryProfile.additionalLeaders || []).map((x) =>
                              x.id === ldr.id ? { ...x, title: e.target.value } : x,
                            ),
                          })
                        }
                        placeholder="Office Title (e.g. State Chancellor)"
                        className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded font-semibold"
                      />
                      <input
                        type="text"
                        value={ldr.name}
                        onChange={(e) =>
                          updateCountryProfile({
                            additionalLeaders: (countryProfile.additionalLeaders || []).map((x) =>
                              x.id === ldr.id ? { ...x, name: e.target.value } : x,
                            ),
                          })
                        }
                        placeholder="Holder Name"
                        className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateCountryProfile({
                            additionalLeaders: (countryProfile.additionalLeaders || []).filter(
                              (x) => x.id !== ldr.id,
                            ),
                          })
                        }
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 1. REALISTIC ATLASES, MULTI-MAP ENGINE & PICTURED AREAS */}
      {tab === 'map' && (
        <div className="space-y-4">
          {/* Global Map Toggle & Multi-Map Selector */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={ws.mapsEnabled ?? true}
                onChange={(e) => updateWorld({ mapsEnabled: e.target.checked })}
                className="w-4 h-4 accent-slate-900"
              />
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Enable Interactive Atlas &amp; Map System
                </div>
                <div className="text-[11px] text-slate-500">
                  Turn off if this campaign does not use a map (you can still enable or disable maps per Story Page).
                </div>
              </div>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              {mapsList.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMapId(m.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    activeMap?.id === m.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {m.name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  const newMap: WorldMapDef = {
                    id: uid('map'),
                    name: `Theater Atlas ${mapsList.length + 1}`,
                    subtitle: 'Regional Command & Terrain Survey',
                    mapType: 'topographic',
                    terrainPreset: 'heartland',
                    seed: Math.floor(1000 + Math.random() * 9000),
                    layers: {
                      relief: true,
                      rivers: true,
                      forests: true,
                      roads: true,
                      borders: true,
                      cities: true,
                    },
                  };
                  updateWorld({ maps: [...mapsList, newMap] });
                  setSelectedMapId(newMap.id);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-amber-800 text-white rounded-lg hover:bg-amber-900"
              >
                <Plus className="w-3.5 h-3.5" />
                New Map
              </button>
            </div>
          </div>

          {!(ws.mapsEnabled ?? true) && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950">
              Global map access is currently <strong>disabled</strong> for players by default. You can still activate a map on specific Story Pages via the Story Graph editor.
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Realistic Cartographic Map + Land Feature Controls */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              {activeMap && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">{activeMap.name}</h2>
                      <p className="text-xs text-slate-500">
                        Physical land features: mountain relief, rivers, lakes, forests, coastlines, rail &amp; borders.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setClickPlaceMode((v) => !v)}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border ${
                          clickPlaceMode
                            ? 'bg-amber-700 text-white border-amber-700'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {clickPlaceMode ? 'Click Map to Move Selected Area' : 'Reposition Pin on Click'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next: MapRegionItem = {
                            id: uid('reg'),
                            mapId: activeMap.id,
                            name: 'New Area',
                            capital: 'Regional Seat',
                            x: 35 + Math.round(Math.random() * 35),
                            y: 30 + Math.round(Math.random() * 40),
                            radius: 12,
                            unrest: 25,
                            loyalty: 68,
                            gdpShare: 10,
                            control: 'Government',
                            imageUrl: CURATED_AREA_IMAGES[0].imageUrl,
                            terrainType: 'Highland Valley',
                            populationMillions: 2.5,
                          };
                          updateWorld({ mapRegions: [...ws.mapRegions, next] });
                          setSelectedRegionId(next.id);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Area
                      </button>
                    </div>
                  </div>

                  {/* Interactive Realistic Terrain SVG */}
                  <div
                    onClick={(e) => {
                      const target = (e.target as HTMLElement).closest('[data-region-id]') as HTMLElement | null;
                      if (target && !clickPlaceMode) {
                        const rid = target.getAttribute('data-region-id');
                        if (rid) setSelectedRegionId(rid);
                        return;
                      }
                      if (clickPlaceMode && selectedRegion) {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const xPct = Math.max(8, Math.min(92, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
                        const yPct = Math.max(8, Math.min(92, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
                        updateWorld({
                          mapRegions: ws.mapRegions.map((r) =>
                            r.id === selectedRegion.id
                              ? { ...r, x: xPct, y: yPct, mapId: activeMap.id }
                              : r,
                          ),
                        });
                        setClickPlaceMode(false);
                      }
                    }}
                    className={`relative bg-slate-900 border border-slate-300 rounded-xl overflow-hidden aspect-square max-h-[460px] mx-auto ${
                      clickPlaceMode ? 'cursor-crosshair ring-2 ring-amber-500' : 'cursor-pointer'
                    }`}
                    dangerouslySetInnerHTML={{
                      __html: buildRealisticMapSvgMarkup(activeMap, ws.mapRegions, {
                        selectedRegionId: selectedRegion?.id,
                        countryName: countryProfile.countryName,
                        capitalCity: countryProfile.capitalCity,
                        interactive: true,
                      }),
                    }}
                  />

                  {/* Quick Area Selector Chips below Map */}
                  <div className="flex flex-wrap gap-1.5">
                    {mapRegionsForActive.map((reg) => (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => setSelectedRegionId(reg.id)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border ${
                          selectedRegion?.id === reg.id
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {reg.name}
                      </button>
                    ))}
                  </div>

                  {/* Map Configuration & Physical Layers */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5" />
                        Map Settings &amp; Physical Land Features
                      </span>
                      {mapsList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const remaining = mapsList.filter((m) => m.id !== activeMap.id);
                            updateWorld({ maps: remaining });
                            setSelectedMapId(remaining[0]?.id || '');
                          }}
                          className="text-[11px] text-rose-700 hover:underline font-semibold"
                        >
                          Delete Map
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <input
                        type="text"
                        value={activeMap.name}
                        onChange={(e) => updateMapDef(activeMap.id, { name: e.target.value })}
                        placeholder="Map Title"
                        className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-semibold"
                      />
                      <select
                        value={activeMap.mapType}
                        onChange={(e) =>
                          updateMapDef(activeMap.id, { mapType: e.target.value as MapStyleType })
                        }
                        className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="topographic">Topographic Atlas</option>
                        <option value="naval">Admiralty Naval Chart</option>
                        <option value="strategic">Strategic Command Map</option>
                        <option value="custom_image">Custom Uploaded Map Image</option>
                      </select>
                      <div className="flex gap-1.5">
                        <select
                          value={activeMap.terrainPreset}
                          disabled={activeMap.mapType === 'custom_image'}
                          onChange={(e) =>
                            updateMapDef(activeMap.id, {
                              terrainPreset: e.target.value as MapTerrainPreset,
                            })
                          }
                          className="flex-1 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg disabled:opacity-50"
                        >
                          <option value="peninsula">Peninsula &amp; Highlands</option>
                          <option value="archipelago">Island Archipelago</option>
                          <option value="heartland">Continental Heartland</option>
                          <option value="borderlands">Mountain Borderlands</option>
                          <option value="capital_basin">Capital River Basin</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            updateMapDef(activeMap.id, {
                              seed: Math.floor(1000 + Math.random() * 9000),
                            })
                          }
                          title="Generate new forest/relief scatter"
                          className="px-2 py-1.5 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {activeMap.mapType === 'custom_image' && (
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          Upload Custom Cartography Image
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const url = await compressImageFileToDataUrl(f, 1200, 0.88);
                              updateMapDef(activeMap.id, { customImageUrl: url });
                            }}
                          />
                        </label>
                        {activeMap.customImageUrl && (
                          <span className="text-[11px] text-emerald-700 font-semibold">
                            Custom map loaded
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3 text-[11px] font-medium text-slate-700">
                      {(
                        [
                          ['relief', 'Mountains & Relief'],
                          ['rivers', 'Rivers & Lakes'],
                          ['forests', 'Forests & Canopy'],
                          ['roads', 'Railways & Highways'],
                          ['borders', 'Provincial Borders'],
                          ['cities', 'Cities & Capital'],
                        ] as const
                      ).map(([layerKey, label]) => (
                        <label key={layerKey} className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={activeMap.layers?.[layerKey] ?? true}
                            onChange={(e) =>
                              updateMapDef(activeMap.id, {
                                layers: {
                                  ...(activeMap.layers || {
                                    relief: true,
                                    rivers: true,
                                    forests: true,
                                    roads: true,
                                    borders: true,
                                    cities: true,
                                  }),
                                  [layerKey]: e.target.checked,
                                },
                              })
                            }
                            className="w-3.5 h-3.5 accent-slate-900"
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Right: Selected Area Dossier with Picture & Geography */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              {selectedRegion ? (
                <>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{selectedRegion.name}</h3>
                      <p className="text-xs text-slate-500">
                        Seat: {selectedRegion.capital} · {selectedRegion.gdpShare}% National GDP
                      </p>
                    </div>
                    {ws.mapRegions.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateWorld({
                            mapRegions: ws.mapRegions.filter((r) => r.id !== selectedRegion.id),
                          })
                        }
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Area Picture & Art Preset Picker */}
                  <div className="space-y-2">
                    <div className="relative h-36 rounded-xl overflow-hidden bg-slate-900 border border-slate-300 flex items-center justify-center">
                      {selectedRegion.imageUrl ? (
                        <img
                          src={selectedRegion.imageUrl}
                          alt={selectedRegion.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">No area photograph attached</span>
                      )}
                      <label className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 hover:bg-black text-white text-[11px] font-semibold cursor-pointer">
                        <Upload className="w-3 h-3" />
                        Upload Area Picture
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await compressImageFileToDataUrl(f, 800, 0.85);
                            updateWorld({
                              mapRegions: ws.mapRegions.map((r) =>
                                r.id === selectedRegion.id ? { ...r, imageUrl: url } : r,
                              ),
                            });
                          }}
                        />
                      </label>
                    </div>
                    <select
                      value={selectedRegion.imageUrl || ''}
                      onChange={(e) =>
                        updateWorld({
                          mapRegions: ws.mapRegions.map((r) =>
                            r.id === selectedRegion.id
                              ? { ...r, imageUrl: e.target.value || undefined }
                              : r,
                          ),
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="">Choose Suzerain / Rizia Regional Scene...</option>
                      {CURATED_AREA_IMAGES.map((art) => (
                        <option key={art.id} value={art.imageUrl}>
                          {art.label} ({art.terrain})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">Area Name</label>
                      <input
                        type="text"
                        value={selectedRegion.name}
                        onChange={(e) =>
                          updateWorld({
                            mapRegions: ws.mapRegions.map((r) =>
                              r.id === selectedRegion.id ? { ...r, name: e.target.value } : r,
                            ),
                          })
                        }
                        className="w-full mt-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">Capital / Seat</label>
                      <input
                        type="text"
                        value={selectedRegion.capital}
                        onChange={(e) =>
                          updateWorld({
                            mapRegions: ws.mapRegions.map((r) =>
                              r.id === selectedRegion.id ? { ...r, capital: e.target.value } : r,
                            ),
                          })
                        }
                        className="w-full mt-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">Assigned Atlas Map</label>
                      <select
                        value={selectedRegion.mapId || activeMap?.id || ''}
                        onChange={(e) =>
                          updateWorld({
                            mapRegions: ws.mapRegions.map((r) =>
                              r.id === selectedRegion.id
                                ? { ...r, mapId: e.target.value || undefined }
                                : r,
                            ),
                          })
                        }
                        className="w-full mt-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        {mapsList.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">Terrain Type</label>
                      <input
                        type="text"
                        value={selectedRegion.terrainType || ''}
                        onChange={(e) =>
                          updateWorld({
                            mapRegions: ws.mapRegions.map((r) =>
                              r.id === selectedRegion.id
                                ? { ...r, terrainType: e.target.value }
                                : r,
                            ),
                          })
                        }
                        placeholder="e.g. Coastal Plains"
                        className="w-full mt-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">Population (M)</label>
                      <input
                        type="number"
                        step={0.1}
                        value={selectedRegion.populationMillions ?? 4.0}
                        onChange={(e) =>
                          updateWorld({
                            mapRegions: ws.mapRegions.map((r) =>
                              r.id === selectedRegion.id
                                ? { ...r, populationMillions: Number(e.target.value) || 0 }
                                : r,
                            ),
                          })
                        }
                        className="w-full mt-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">Control Status</label>
                      <select
                        value={selectedRegion.control}
                        onChange={(e) =>
                          updateWorld({
                            mapRegions: ws.mapRegions.map((r) =>
                              r.id === selectedRegion.id
                                ? { ...r, control: e.target.value as MapRegionItem['control'] }
                                : r,
                            ),
                          })
                        }
                        className="w-full mt-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="Government">Government</option>
                        <option value="Contested">Contested</option>
                        <option value="Autonomous">Autonomous</option>
                        <option value="Military">Military</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Area Briefing / Landmark</label>
                    <textarea
                      rows={2}
                      value={selectedRegion.description || ''}
                      onChange={(e) =>
                        updateWorld({
                          mapRegions: ws.mapRegions.map((r) =>
                            r.id === selectedRegion.id
                              ? { ...r, description: e.target.value }
                              : r,
                          ),
                        })
                      }
                      placeholder="Key landmarks, strategic exports, regional factions..."
                      className="w-full mt-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-700">Unrest Level</span>
                        <span className="font-mono-tabular font-bold text-rose-700">
                          {selectedRegion.unrest}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedRegion.unrest}
                        onChange={(e) =>
                          updateWorld({
                            mapRegions: ws.mapRegions.map((r) =>
                              r.id === selectedRegion.id ? { ...r, unrest: Number(e.target.value) } : r,
                            ),
                          })
                        }
                        className="w-full"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-700">Regional Loyalty</span>
                        <span className="font-mono-tabular font-bold text-emerald-700">
                          {selectedRegion.loyalty}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedRegion.loyalty}
                        onChange={(e) =>
                          updateWorld({
                            mapRegions: ws.mapRegions.map((r) =>
                              r.id === selectedRegion.id
                                ? { ...r, loyalty: Number(e.target.value) }
                                : r,
                            ),
                          })
                        }
                        className="w-full"
                      />
                    </div>
                  </div>

                  {/* Area / Map Region Alerts */}
                  <div className="pt-3 border-t border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        Area Dispatches &amp; Alerts ({(selectedRegion.alerts || []).length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const newAlert: LocationAlert = {
                            id: uid('alrt'),
                            title: 'Provincial Bulletin',
                            message: 'Inspect this territory for developing events.',
                            severity: 'warning',
                          };
                          updateWorld({
                            mapRegions: ws.mapRegions.map((r) =>
                              r.id === selectedRegion.id
                                ? { ...r, alerts: [...(r.alerts || []), newAlert] }
                                : r,
                            ),
                          });
                        }}
                        className="px-2 py-1 text-[11px] font-semibold bg-amber-100 text-amber-900 rounded border border-amber-300 hover:bg-amber-200"
                      >
                        + Add Alert
                      </button>
                    </div>
                    {(selectedRegion.alerts || []).map((al) => (
                      <div key={al.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
                        <div className="flex items-center gap-1.5">
                          <select
                            value={al.severity}
                            onChange={(e) =>
                              updateWorld({
                                mapRegions: ws.mapRegions.map((r) =>
                                  r.id === selectedRegion.id
                                    ? {
                                        ...r,
                                        alerts: (r.alerts || []).map((x) =>
                                          x.id === al.id
                                            ? { ...x, severity: e.target.value as LocationAlert['severity'] }
                                            : x,
                                        ),
                                      }
                                    : r,
                                ),
                              })
                            }
                            className="px-2 py-1 text-[11px] bg-white border border-slate-300 rounded font-semibold"
                          >
                            <option value="info">Info</option>
                            <option value="warning">Warning</option>
                            <option value="critical">Critical</option>
                          </select>
                          <input
                            type="text"
                            value={al.title}
                            onChange={(e) =>
                              updateWorld({
                                mapRegions: ws.mapRegions.map((r) =>
                                  r.id === selectedRegion.id
                                    ? {
                                        ...r,
                                        alerts: (r.alerts || []).map((x) =>
                                          x.id === al.id ? { ...x, title: e.target.value } : x,
                                        ),
                                      }
                                    : r,
                                ),
                              })
                            }
                            placeholder="Alert title"
                            className="flex-1 px-2 py-1 text-xs font-bold bg-white border border-slate-300 rounded"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateWorld({
                                mapRegions: ws.mapRegions.map((r) =>
                                  r.id === selectedRegion.id
                                    ? {
                                        ...r,
                                        alerts: (r.alerts || []).filter((x) => x.id !== al.id),
                                      }
                                    : r,
                                ),
                              })
                            }
                            className="p-1 text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={al.message}
                          onChange={(e) =>
                            updateWorld({
                              mapRegions: ws.mapRegions.map((r) =>
                                r.id === selectedRegion.id
                                  ? {
                                      ...r,
                                      alerts: (r.alerts || []).map((x) =>
                                        x.id === al.id ? { ...x, message: e.target.value } : x,
                                      ),
                                    }
                                  : r,
                              ),
                            })
                          }
                          placeholder="Alert bulletin message..."
                          className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                        />
                        <select
                          value={al.targetPageId || ''}
                          onChange={(e) =>
                            updateWorld({
                              mapRegions: ws.mapRegions.map((r) =>
                                r.id === selectedRegion.id
                                  ? {
                                      ...r,
                                      alerts: (r.alerts || []).map((x) =>
                                        x.id === al.id
                                          ? { ...x, targetPageId: e.target.value || undefined }
                                          : x,
                                      ),
                                    }
                                  : r,
                              ),
                            })
                          }
                          className="w-full px-2 py-1 text-[11px] bg-white border border-slate-300 rounded"
                        >
                          <option value="">No linked story scene (alert only)</option>
                          {project.pages.map((p) => (
                            <option key={p.id} value={p.id}>
                              Jump to Page #{p.pageNumber}: {p.lines[0]?.text.slice(0, 36) || 'Scene'}
                            </option>
                          ))}
                        </select>
                        <ConditionEditor
                          label="Show Alert Only If Condition (Optional)"
                          project={project}
                          condition={al.condition}
                          onChange={(cond) =>
                            updateWorld({
                              mapRegions: ws.mapRegions.map((r) =>
                                r.id === selectedRegion.id
                                  ? {
                                      ...r,
                                      alerts: (r.alerts || []).map((x) =>
                                        x.id === al.id ? { ...x, condition: cond } : x,
                                      ),
                                    }
                                  : r,
                              ),
                            })
                          }
                        />
                        <label className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={al.vanishAfterRead ?? false}
                            onChange={(e) =>
                              updateWorld({
                                mapRegions: ws.mapRegions.map((r) =>
                                  r.id === selectedRegion.id
                                    ? {
                                        ...r,
                                        alerts: (r.alerts || []).map((x) =>
                                          x.id === al.id
                                            ? { ...x, vanishAfterRead: e.target.checked }
                                            : x,
                                        ),
                                      }
                                    : r,
                                ),
                              })
                            }
                            className="w-3.5 h-3.5 accent-amber-800"
                          />
                          <span>Vanish once read / dismissed</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-500">Add an area to start.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. CABINET WAR ROOM, COUP GAUGE & MARTIAL LAW */}
      {tab === 'cabinet' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Cabinet War Room &amp; Minister Table
                </h2>
                <p className="text-xs text-slate-500">
                  Assign ministers to cabinet seats, track faction loyalty, and monitor press leak risk.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next: CabinetSeatItem = {
                    id: uid('cab'),
                    seatLabel: 'New Ministry Chair',
                    faction: 'Coalition Wing',
                    loyalty: 65,
                    leakRisk: 20,
                  };
                  updateWorld({ cabinetSeats: [...ws.cabinetSeats, next] });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Seat
              </button>
            </div>

            <div className="space-y-3">
              {ws.cabinetSeats.map((seat) => {
                const char = project.characters.find((c) => c.id === seat.characterId);
                return (
                  <div
                    key={seat.id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold border border-slate-300 overflow-hidden"
                          style={{
                            backgroundColor: char?.colorBg || '#E2E8F0',
                            color: char?.colorText || '#334155',
                          }}
                        >
                          {char?.imageUrl ? (
                            <img
                              src={char.imageUrl}
                              alt={char.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : char ? (
                            char.name
                              .split(/\s+/)
                              .map((w) => w[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()
                          ) : (
                            <Users className="w-4 h-4 text-slate-500" />
                          )}
                        </div>
                        <input
                          type="text"
                          value={seat.seatLabel}
                          onChange={(e) =>
                            updateWorld({
                              cabinetSeats: ws.cabinetSeats.map((s) =>
                                s.id === seat.id ? { ...s, seatLabel: e.target.value } : s,
                              ),
                            })
                          }
                          className="px-2 py-1 text-xs font-bold bg-white border border-slate-300 rounded-md"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={seat.characterId || ''}
                          onChange={(e) =>
                            updateWorld({
                              cabinetSeats: ws.cabinetSeats.map((s) =>
                                s.id === seat.id
                                  ? { ...s, characterId: e.target.value || undefined }
                                  : s,
                              ),
                            })
                          }
                          className="px-2 py-1 text-xs bg-white border border-slate-300 rounded-md"
                        >
                          <option value="">Vacant Chair</option>
                          {project.characters.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.status})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            updateWorld({
                              cabinetSeats: ws.cabinetSeats.filter((s) => s.id !== seat.id),
                            })
                          }
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-[11px]">
                      <div>
                        <span className="text-slate-500">Faction</span>
                        <input
                          type="text"
                          value={seat.faction}
                          onChange={(e) =>
                            updateWorld({
                              cabinetSeats: ws.cabinetSeats.map((s) =>
                                s.id === seat.id ? { ...s, faction: e.target.value } : s,
                              ),
                            })
                          }
                          className="w-full mt-0.5 px-2 py-1 bg-white border border-slate-300 rounded text-xs"
                        />
                      </div>
                      <div>
                        <span className="text-slate-500">Loyalty: {seat.loyalty}%</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={seat.loyalty}
                          onChange={(e) =>
                            updateWorld({
                              cabinetSeats: ws.cabinetSeats.map((s) =>
                                s.id === seat.id ? { ...s, loyalty: Number(e.target.value) } : s,
                              ),
                            })
                          }
                          className="w-full mt-1"
                        />
                      </div>
                      <div>
                        <span className="text-slate-500">Leak Risk: {seat.leakRisk}%</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={seat.leakRisk}
                          onChange={(e) =>
                            updateWorld({
                              cabinetSeats: ws.cabinetSeats.map((s) =>
                                s.id === seat.id ? { ...s, leakRisk: Number(e.target.value) } : s,
                              ),
                            })
                          }
                          className="w-full mt-1"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  Coup &amp; Impeachment Risk Meter
                </h3>
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              </div>

              {(
                [
                  ['militaryPressure', 'Military Coup Pressure'],
                  ['parliamentPressure', 'Parliament Impeachment Risk'],
                  ['palacePressure', 'Palace / Crown Friction'],
                  ['streetPressure', 'Street Revolution Pressure'],
                ] as const
              ).map(([key, label]) => {
                const val = ws.stability[key];
                return (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">{label}</span>
                      <span
                        className={`font-mono-tabular font-bold ${
                          val >= 75
                            ? 'text-rose-700'
                            : val >= 45
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {val}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={val}
                      onChange={(e) =>
                        updateWorld({
                          stability: { ...ws.stability, [key]: Number(e.target.value) },
                        })
                      }
                      className="w-full"
                    />
                  </div>
                );
              })}
            </div>

            <div
              className={`border rounded-xl p-5 space-y-3 transition-colors ${
                ws.stability.martialLawEnabled
                  ? 'bg-rose-950 text-rose-50 border-rose-800'
                  : 'bg-white text-slate-900 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold">Emergency Martial Law &amp; Curfew</h3>
                  <p
                    className={`text-xs mt-0.5 ${
                      ws.stability.martialLawEnabled ? 'text-rose-200' : 'text-slate-500'
                    }`}
                  >
                    Starts the game in red-alert command header mode with emergency decree powers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateWorld({
                      stability: {
                        ...ws.stability,
                        martialLawEnabled: !ws.stability.martialLawEnabled,
                      },
                    })
                  }
                  className={`px-3.5 py-2 text-xs font-bold rounded-lg whitespace-nowrap ${
                    ws.stability.martialLawEnabled
                      ? 'bg-rose-600 text-white hover:bg-rose-500'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {ws.stability.martialLawEnabled ? 'Deactivate Curfew' : 'Declare Martial Law'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. TREASURY BUDGET ALLOCATOR */}
      {tab === 'budget' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                National Treasury Budget Allocator
              </h2>
              <p className="text-xs text-slate-500">
                Set default departmental allocations. Players can rebalance the state budget live during play.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div
                className={`font-mono-tabular text-sm font-bold px-3 py-1.5 rounded-lg border ${
                  totalBudget > 100
                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                    : totalBudget === 100
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                Total Allocated: {totalBudget}% {totalBudget > 100 ? '(Deficit)' : totalBudget < 100 ? '(Surplus)' : '(Balanced)'}
              </div>
              <button
                type="button"
                onClick={() =>
                  updateWorld({
                    budgetLines: [
                      ...ws.budgetLines,
                      {
                        id: uid('bud'),
                        department: 'New Ministry Vote',
                        allocationPct: 10,
                        iconId: 'mon_bag_money',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Line
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ws.budgetLines.map((line) => (
              <div key={line.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    <button
                      type="button"
                      onClick={() => setIconPickerTarget({ kind: 'budget', id: line.id })}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-300 flex items-center justify-center hover:bg-slate-100 shrink-0"
                    >
                      <GameIcon iconId={line.iconId} customIcons={project.customIcons} className="w-4 h-4" />
                    </button>
                    <input
                      type="text"
                      value={line.department}
                      onChange={(e) =>
                        updateWorld({
                          budgetLines: ws.budgetLines.map((b) =>
                            b.id === line.id ? { ...b, department: e.target.value } : b,
                          ),
                        })
                      }
                      className="flex-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                  <span className="font-mono-tabular text-sm font-bold text-slate-900 w-12 text-right">
                    {line.allocationPct}%
                  </span>
                  {ws.budgetLines.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateWorld({
                          budgetLines: ws.budgetLines.filter((b) => b.id !== line.id),
                        })
                      }
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={line.allocationPct}
                  onChange={(e) =>
                    updateWorld({
                      budgetLines: ws.budgetLines.map((b) =>
                        b.id === line.id ? { ...b, allocationPct: Number(e.target.value) } : b,
                      ),
                    })
                  }
                  className="w-full"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. SUPREME COURT BENCH */}
      {tab === 'court' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 max-w-4xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Supreme Court &amp; Constitutional Tribunal Bench
              </h2>
              <p className="text-xs text-slate-500">
                Track sitting justices, ideological leanings, and executive loyalty when decrees face judicial review.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateWorld({
                  courtJustices: [
                    ...ws.courtJustices,
                    {
                      id: uid('jus'),
                      name: 'Justice New Member',
                      seatTitle: 'Associate Justice',
                      leaning: 'Constitutionalist',
                      loyalty: 55,
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" />
              Appoint Justice
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ws.courtJustices.map((j) => (
              <div key={j.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={j.name}
                    onChange={(e) =>
                      updateWorld({
                        courtJustices: ws.courtJustices.map((x) =>
                          x.id === j.id ? { ...x, name: e.target.value } : x,
                        ),
                      })
                    }
                    className="flex-1 px-2.5 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateWorld({
                        courtJustices: ws.courtJustices.filter((x) => x.id !== j.id),
                      })
                    }
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={j.seatTitle}
                    onChange={(e) =>
                      updateWorld({
                        courtJustices: ws.courtJustices.map((x) =>
                          x.id === j.id ? { ...x, seatTitle: e.target.value } : x,
                        ),
                      })
                    }
                    className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                  />
                  <select
                    value={j.leaning}
                    onChange={(e) =>
                      updateWorld({
                        courtJustices: ws.courtJustices.map((x) =>
                          x.id === j.id
                            ? { ...x, leaning: e.target.value as CourtJusticeItem['leaning'] }
                            : x,
                        ),
                      })
                    }
                    className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                  >
                    <option value="Constitutionalist">Constitutionalist</option>
                    <option value="Reformist">Reformist</option>
                    <option value="Loyalist">Loyalist</option>
                    <option value="Traditionalist">Traditionalist</option>
                  </select>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>Executive Alignment</span>
                    <span className="font-mono-tabular font-bold">{j.loyalty}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={j.loyalty}
                    onChange={(e) =>
                      updateWorld({
                        courtJustices: ws.courtJustices.map((x) =>
                          x.id === j.id ? { ...x, loyalty: Number(e.target.value) } : x,
                        ),
                      })
                    }
                    className="w-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. ELECTION NIGHT SIMULATOR */}
      {tab === 'election' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Election &amp; Referendum Night Simulator
              </h2>
              <p className="text-xs text-slate-500">
                Test national swing scenarios across the Political Parties configured in your Codex.
              </p>
            </div>
            <button
              type="button"
              onClick={runElectionSimulation}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
            >
              <Vote className="w-4 h-4" />
              Run Live Constituency Count
            </button>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700">Campaign Swing Toward Incumbent</span>
              <span className="font-mono-tabular font-bold">
                {electionSwing > 0 ? `+${electionSwing}%` : `${electionSwing}%`}
              </span>
            </div>
            <input
              type="range"
              min={-30}
              max={30}
              value={electionSwing}
              onChange={(e) => setElectionSwing(Number(e.target.value))}
              className="w-full"
            />
          </div>

          {electionResults ? (
            <div className="space-y-3">
              <div className="h-6 rounded-full overflow-hidden flex border border-slate-300">
                {electionResults.map((r) => (
                  <div
                    key={r.id}
                    style={{ width: `${r.pct}%`, backgroundColor: r.color }}
                    title={`${r.name}: ${r.seats} seats (${r.pct}%)`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {electionResults.map((r) => (
                  <div key={r.id} className="p-3.5 border border-slate-200 rounded-xl bg-slate-50">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: r.color }}
                      />
                      <span className="text-xs font-bold text-slate-900 truncate">{r.name}</span>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between font-mono-tabular">
                      <span className="text-lg font-bold text-slate-900">{r.seats} seats</span>
                      <span className="text-xs text-slate-500">{r.pct}% vote</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center border border-dashed border-slate-300 rounded-xl text-xs text-slate-500">
              Click <strong>Run Live Constituency Count</strong> above to simulate seat projections and coalition math.
            </div>
          )}
        </div>
      )}

      {/* 6. DIPLOMACY & CLASSIFIED BLACK FILES */}
      {tab === 'diplomacy' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Foreign Diplomacy &amp; Bilateral Treaties
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateWorld({
                    foreignNations: [
                      ...ws.foreignNations,
                      {
                        id: uid('nat'),
                        name: 'New Foreign State',
                        government: 'Constitutional Republic',
                        relation: 10,
                        treatyStatus: 'Neutral',
                        flagColor: '#1E3A8A',
                        flagSecondaryColor: '#F8FAFC',
                        flagAccentColor: '#D97706',
                        currencyName: 'Crown Mark',
                        currencyCode: 'CMK',
                        gdpBillions: 185,
                        populationMillions: 22.4,
                        leaderTitle: 'Chancellor',
                        leaderName: 'Envoy Sterling',
                        notes: 'Embassy established.',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Nation
              </button>
            </div>

            <div className="space-y-3">
              {ws.foreignNations.map((n) => (
                <div key={n.id} className="p-3.5 border border-slate-200 rounded-xl bg-slate-50 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="w-9 h-6 rounded border border-slate-300 overflow-hidden flex flex-col shrink-0">
                        <div className="flex-1" style={{ backgroundColor: n.flagColor }} />
                        <div className="flex-1" style={{ backgroundColor: n.flagSecondaryColor || '#F8FAFC' }} />
                        <div className="flex-1" style={{ backgroundColor: n.flagAccentColor || n.flagColor }} />
                      </div>
                      <input
                        type="text"
                        value={n.name}
                        onChange={(e) =>
                          updateWorld({
                            foreignNations: ws.foreignNations.map((x) =>
                              x.id === n.id ? { ...x, name: e.target.value } : x,
                            ),
                          })
                        }
                        className="flex-1 min-w-0 px-2 py-1 text-xs font-bold bg-white border border-slate-300 rounded"
                      />
                    </div>
                    <select
                      value={n.treatyStatus}
                      onChange={(e) =>
                        updateWorld({
                          foreignNations: ws.foreignNations.map((x) =>
                            x.id === n.id
                              ? { ...x, treatyStatus: e.target.value as ForeignNationItem['treatyStatus'] }
                              : x,
                          ),
                        })
                      }
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    >
                      <option value="Allied">Allied</option>
                      <option value="Trade Pact">Trade Pact</option>
                      <option value="Neutral">Neutral</option>
                      <option value="Sanctioned">Sanctioned</option>
                      <option value="Hostile">Hostile</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        updateWorld({
                          foreignNations: ws.foreignNations.filter((x) => x.id !== n.id),
                        })
                      }
                      className="p-1 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                    <input
                      type="text"
                      value={n.government}
                      onChange={(e) =>
                        updateWorld({
                          foreignNations: ws.foreignNations.map((x) =>
                            x.id === n.id ? { ...x, government: e.target.value } : x,
                          ),
                        })
                      }
                      placeholder="Government form"
                      className="px-2 py-1 bg-white border border-slate-300 rounded"
                    />
                    <input
                      type="text"
                      value={n.leaderTitle || ''}
                      onChange={(e) =>
                        updateWorld({
                          foreignNations: ws.foreignNations.map((x) =>
                            x.id === n.id ? { ...x, leaderTitle: e.target.value } : x,
                          ),
                        })
                      }
                      placeholder="Leader title (e.g. Premier)"
                      className="px-2 py-1 bg-white border border-slate-300 rounded"
                    />
                    <input
                      type="text"
                      value={n.leaderName || ''}
                      onChange={(e) =>
                        updateWorld({
                          foreignNations: ws.foreignNations.map((x) =>
                            x.id === n.id ? { ...x, leaderName: e.target.value } : x,
                          ),
                        })
                      }
                      placeholder="Leader name"
                      className="px-2 py-1 bg-white border border-slate-300 rounded"
                    />
                    <input
                      type="text"
                      value={n.currencyName || ''}
                      onChange={(e) =>
                        updateWorld({
                          foreignNations: ws.foreignNations.map((x) =>
                            x.id === n.id ? { ...x, currencyName: e.target.value } : x,
                          ),
                        })
                      }
                      placeholder="Currency (e.g. Lira)"
                      className="px-2 py-1 bg-white border border-slate-300 rounded"
                    />
                    <input
                      type="text"
                      value={n.currencyCode || ''}
                      onChange={(e) =>
                        updateWorld({
                          foreignNations: ws.foreignNations.map((x) =>
                            x.id === n.id ? { ...x, currencyCode: e.target.value } : x,
                          ),
                        })
                      }
                      placeholder="Code (LIR)"
                      className="px-2 py-1 bg-white border border-slate-300 rounded font-mono-tabular"
                    />
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step={0.1}
                        value={n.gdpBillions ?? ''}
                        onChange={(e) =>
                          updateWorld({
                            foreignNations: ws.foreignNations.map((x) =>
                              x.id === n.id ? { ...x, gdpBillions: Number(e.target.value) || 0 } : x,
                            ),
                          })
                        }
                        placeholder="GDP (B)"
                        className="w-1/2 px-1.5 py-1 bg-white border border-slate-300 rounded font-mono-tabular"
                      />
                      <input
                        type="number"
                        step={0.1}
                        value={n.populationMillions ?? ''}
                        onChange={(e) =>
                          updateWorld({
                            foreignNations: ws.foreignNations.map((x) =>
                              x.id === n.id
                                ? { ...x, populationMillions: Number(e.target.value) || 0 }
                                : x,
                            ),
                          })
                        }
                        placeholder="Pop (M)"
                        className="w-1/2 px-1.5 py-1 bg-white border border-slate-300 rounded font-mono-tabular"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div className="flex items-center gap-1">
                      <input
                        type="color"
                        value={n.flagColor}
                        title="Flag Stripe 1"
                        onChange={(e) =>
                          updateWorld({
                            foreignNations: ws.foreignNations.map((x) =>
                              x.id === n.id ? { ...x, flagColor: e.target.value } : x,
                            ),
                          })
                        }
                        className="w-6 h-6 rounded border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="color"
                        value={n.flagSecondaryColor || '#F8FAFC'}
                        title="Flag Stripe 2"
                        onChange={(e) =>
                          updateWorld({
                            foreignNations: ws.foreignNations.map((x) =>
                              x.id === n.id ? { ...x, flagSecondaryColor: e.target.value } : x,
                            ),
                          })
                        }
                        className="w-6 h-6 rounded border border-slate-300 cursor-pointer"
                      />
                      <input
                        type="color"
                        value={n.flagAccentColor || n.flagColor}
                        title="Flag Stripe 3"
                        onChange={(e) =>
                          updateWorld({
                            foreignNations: ws.foreignNations.map((x) =>
                              x.id === n.id ? { ...x, flagAccentColor: e.target.value } : x,
                            ),
                          })
                        }
                        className="w-6 h-6 rounded border border-slate-300 cursor-pointer"
                      />
                    </div>
                    <span className="text-slate-600 w-24">Relations: {n.relation}</span>
                    <input
                      type="range"
                      min={-100}
                      max={100}
                      value={n.relation}
                      onChange={(e) =>
                        updateWorld({
                          foreignNations: ws.foreignNations.map((x) =>
                            x.id === n.id ? { ...x, relation: Number(e.target.value) } : x,
                          ),
                        })
                      }
                      className="flex-1"
                    />
                  </div>
                  <input
                    type="text"
                    value={n.notes}
                    onChange={(e) =>
                      updateWorld({
                        foreignNations: ws.foreignNations.map((x) =>
                          x.id === n.id ? { ...x, notes: e.target.value } : x,
                        ),
                      })
                    }
                    placeholder="Diplomatic notes & foreign policy briefing..."
                    className="w-full px-2 py-1 text-[11px] bg-white border border-slate-300 rounded"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Intelligence &amp; Surveillance Black Files
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateWorld({
                    blackFiles: [
                      ...ws.blackFiles,
                      {
                        id: uid('bf'),
                        codeName: 'OPERATION CYPRESS',
                        subject: 'Classified Surveillance Brief',
                        classification: 'TOP SECRET',
                        intelCost: 20,
                        redactedSummary: 'Suspected covert contact with [REDACTED].',
                        revealedContent: 'Full transcript reveals back-channel envoy meetings.',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Black File
              </button>
            </div>

            <div className="space-y-3">
              {ws.blackFiles.map((bf) => {
                const open = !!revealedFiles[bf.id];
                return (
                  <div key={bf.id} className="p-3.5 border border-slate-300 rounded-xl bg-amber-50/40 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1">
                        <FileWarning className="w-4 h-4 text-rose-700 shrink-0" />
                        <input
                          type="text"
                          value={bf.codeName}
                          onChange={(e) =>
                            updateWorld({
                              blackFiles: ws.blackFiles.map((x) =>
                                x.id === bf.id ? { ...x, codeName: e.target.value } : x,
                              ),
                            })
                          }
                          className="flex-1 px-2 py-1 text-xs font-mono-tabular font-bold bg-white border border-slate-300 rounded"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedFiles((p) => ({ ...p, [bf.id]: !p[bf.id] }))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-900 text-white rounded"
                      >
                        {open ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                        {open ? 'Hide' : 'Preview Declassify'}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={bf.redactedSummary}
                      onChange={(e) =>
                        updateWorld({
                          blackFiles: ws.blackFiles.map((x) =>
                            x.id === bf.id ? { ...x, redactedSummary: e.target.value } : x,
                          ),
                        })
                      }
                      placeholder="Redacted summary..."
                      className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    />
                    {open && (
                      <textarea
                        rows={2}
                        value={bf.revealedContent}
                        onChange={(e) =>
                          updateWorld({
                            blackFiles: ws.blackFiles.map((x) =>
                              x.id === bf.id ? { ...x, revealedContent: e.target.value } : x,
                            ),
                          })
                        }
                        className="w-full px-2 py-1 text-xs bg-slate-900 text-amber-100 rounded border border-slate-700"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 7. DYNASTY TREE & RELATIONSHIP SPIDERWEB */}
      {tab === 'dynasty' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Royal Succession &amp; Dynasty Tree
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateWorld({
                    dynastyMembers: [
                      ...ws.dynastyMembers,
                      {
                        id: uid('dyn'),
                        name: 'Lord / Lady New Heir',
                        title: 'Royal Claimant',
                        generation: 2,
                        claimStrength: 45,
                        status: 'Heir',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Heir
              </button>
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map((gen) => {
                const members = ws.dynastyMembers.filter((m) => m.generation === gen);
                if (members.length === 0) return null;
                return (
                  <div key={gen} className="space-y-2">
                    <div className="text-[11px] font-bold text-slate-500">Generation {gen}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {members.map((m) => (
                        <div key={m.id} className="p-3 border border-slate-200 rounded-xl bg-slate-50 space-y-1.5">
                          <div className="flex items-center justify-between gap-1">
                            <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <input
                              type="text"
                              value={m.name}
                              onChange={(e) =>
                                updateWorld({
                                  dynastyMembers: ws.dynastyMembers.map((x) =>
                                    x.id === m.id ? { ...x, name: e.target.value } : x,
                                  ),
                                })
                              }
                              className="flex-1 px-1.5 py-0.5 text-xs font-bold bg-white border border-slate-300 rounded"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateWorld({
                                  dynastyMembers: ws.dynastyMembers.filter((x) => x.id !== m.id),
                                })
                              }
                              className="text-rose-600 p-1"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2 text-[11px]">
                            <select
                              value={m.status}
                              onChange={(e) =>
                                updateWorld({
                                  dynastyMembers: ws.dynastyMembers.map((x) =>
                                    x.id === m.id
                                      ? { ...x, status: e.target.value as DynastyMemberItem['status'] }
                                      : x,
                                  ),
                                })
                              }
                              className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[11px]"
                            >
                              <option value="Reigning">Reigning</option>
                              <option value="Heir">Heir</option>
                              <option value="Consort">Consort</option>
                              <option value="Regent">Regent</option>
                              <option value="Exiled">Exiled</option>
                            </select>
                            <span className="font-mono-tabular text-slate-600">
                              Claim: {m.claimStrength}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Character Relationship Spiderweb
              </h2>
              <p className="text-xs text-slate-500">
                Visual alliance, rivalry, family, and blackmail map across your cast. Edit relationships inside Characters.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl aspect-[4/3] overflow-hidden">
              <svg viewBox="0 0 320 240" className="w-full h-full">
                {(() => {
                  const chars = project.characters.slice(0, 10);
                  const pos = chars.map((c, idx) => {
                    const angle = (idx / Math.max(1, chars.length)) * Math.PI * 2 - Math.PI / 2;
                    return {
                      c,
                      x: 160 + Math.cos(angle) * 90,
                      y: 120 + Math.sin(angle) * 78,
                    };
                  });
                  return (
                    <>
                      {pos.map((src) =>
                        (src.c.relationships || []).map((rel, rIdx) => {
                          const dst = pos.find((p) => p.c.id === rel.targetCharacterId);
                          if (!dst) return null;
                          const color =
                            rel.kind === 'Rival' || rel.kind === 'Blackmail'
                              ? '#DC2626'
                              : rel.kind === 'Family'
                              ? '#D97706'
                              : '#059669';
                          return (
                            <line
                              key={`${src.c.id}_${rIdx}`}
                              x1={src.x}
                              y1={src.y}
                              x2={dst.x}
                              y2={dst.y}
                              stroke={color}
                              strokeWidth="1.6"
                              strokeDasharray={rel.kind === 'Blackmail' ? '4 2' : undefined}
                            />
                          );
                        }),
                      )}
                      {pos.map(({ c, x, y }) => (
                        <g key={c.id}>
                          <circle cx={x} cy={y} r="14" fill="#0F172A" stroke="#fff" strokeWidth="2" />
                          <text
                            x={x}
                            y={y + 3}
                            textAnchor="middle"
                            fontSize="8"
                            fontWeight="700"
                            fill="#fff"
                          >
                            {c.name.slice(0, 2).toUpperCase()}
                          </text>
                          <text
                            x={x}
                            y={y + 24}
                            textAnchor="middle"
                            fontSize="8.5"
                            fontWeight="600"
                            fill="#334155"
                          >
                            {c.name.split(' ')[0]}
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* 8. NATIONAL FLAG & BANKNOTE STUDIO */}
      {tab === 'heraldry' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              National Flag &amp; Coat-of-Arms Studio
            </h2>
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <NationalFlagPreview flag={ws.nationalFlag} customIcons={project.customIcons} className="w-52 h-36 shrink-0" />
              <div className="space-y-2 text-center sm:text-left">
                <div className="text-sm font-bold text-slate-900">{ws.nationalFlag.countryName}</div>
                <div className="text-[11px] font-semibold tracking-wider text-slate-500">
                  {ws.nationalFlag.motto}
                </div>
                <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
                  <button
                    type="button"
                    onClick={() => setIconPickerTarget({ kind: 'flag' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Primary Emblem
                  </button>
                  <button
                    type="button"
                    onClick={() => setIconPickerTarget({ kind: 'flag_secondary' })}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
                  >
                    + 2nd Emblem
                  </button>
                  {ws.nationalFlag.secondaryEmblemIconId && (
                    <button
                      type="button"
                      onClick={() =>
                        updateWorld({
                          nationalFlag: { ...ws.nationalFlag, secondaryEmblemIconId: undefined },
                        })
                      }
                      className="px-2 py-1 text-[11px] font-semibold text-rose-700 bg-rose-50 rounded border border-rose-200"
                    >
                      Clear 2nd
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
                  <label className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-900 text-white rounded-lg cursor-pointer hover:bg-slate-800">
                    <Upload className="w-3 h-3" />
                    Upload Crest / Emblem
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await compressImageFileToDataUrl(f, 300, 0.9);
                        updateWorld({ nationalFlag: { ...ws.nationalFlag, customEmblemUrl: url } });
                      }}
                    />
                  </label>
                  {ws.nationalFlag.customEmblemUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        updateWorld({
                          nationalFlag: { ...ws.nationalFlag, customEmblemUrl: undefined },
                        })
                      }
                      className="px-2 py-1 text-[11px] text-rose-700 bg-rose-50 rounded border border-rose-200"
                    >
                      Use Icon Instead
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Dedicated National Coat of Arms Studio Card */}
            <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl flex flex-col sm:flex-row items-center gap-4">
              <div className="w-24 h-24 rounded-xl bg-white border border-amber-300 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                {ws.nationalFlag.coatOfArmsUrl ? (
                  <img
                    src={ws.nationalFlag.coatOfArmsUrl}
                    alt="National Coat of Arms"
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <Shield className="w-8 h-8 text-amber-800/40" />
                )}
              </div>
              <div className="flex-1 space-y-2 text-center sm:text-left">
                <div className="text-xs font-bold text-amber-950">
                  Official National Coat of Arms
                </div>
                <p className="text-[11px] text-amber-900/80">
                  Design your sovereign shield, divisions, crowns, supporters, icon line &amp; fill colors, and motto ribbon independently of the flag.
                </p>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                  <button
                    type="button"
                    onClick={() => setCoatOfArmsModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    {ws.nationalFlag.coatOfArmsUrl ? 'Edit Coat of Arms' : 'Create Coat of Arms'}
                  </button>
                  <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 text-slate-800 rounded-lg cursor-pointer hover:bg-slate-50">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Arms
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await compressImageFileToDataUrl(f, 400, 0.9);
                        updateWorld({ nationalFlag: { ...ws.nationalFlag, coatOfArmsUrl: url } });
                      }}
                    />
                  </label>
                  {ws.nationalFlag.coatOfArmsUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        updateWorld({ nationalFlag: { ...ws.nationalFlag, coatOfArmsUrl: undefined } })
                      }
                      className="px-2.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Heraldry Presets */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-600">Quick Heraldic Templates</div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    {
                      label: 'Republic Tricolor',
                      layout: 'tricolor_h' as FlagLayoutType,
                      p: '#1E3A8A',
                      s: '#F8FAFC',
                      a: '#B91C1C',
                      pos: 'center' as const,
                      bg: 'circle' as const,
                    },
                    {
                      label: 'Nordic Crown',
                      layout: 'nordic' as FlagLayoutType,
                      p: '#0F172A',
                      s: '#D97706',
                      a: '#F8FAFC',
                      pos: 'center' as const,
                      bg: 'shield' as const,
                    },
                    {
                      label: 'Maritime Saltire',
                      layout: 'saltire' as FlagLayoutType,
                      p: '#064E3B',
                      s: '#FDE68A',
                      a: '#FFFFFF',
                      pos: 'center' as const,
                      bg: 'circle' as const,
                    },
                    {
                      label: 'Federal Canton',
                      layout: 'canton' as FlagLayoutType,
                      p: '#1E293B',
                      s: '#F8FAFC',
                      a: '#991B1B',
                      pos: 'canton' as const,
                      bg: 'none' as const,
                    },
                    {
                      label: 'Royal Quartered',
                      layout: 'quartered' as FlagLayoutType,
                      p: '#7F1D1D',
                      s: '#1E3A8A',
                      a: '#F59E0B',
                      pos: 'center' as const,
                      bg: 'shield' as const,
                    },
                    {
                      label: 'Vanguard Chevron',
                      layout: 'chevron_hoist' as FlagLayoutType,
                      p: '#14532D',
                      s: '#1E293B',
                      a: '#D97706',
                      pos: 'hoist' as const,
                      bg: 'circle' as const,
                    },
                  ] as const
                ).map((pre) => (
                  <button
                    key={pre.label}
                    type="button"
                    onClick={() =>
                      updateWorld({
                        nationalFlag: {
                          ...ws.nationalFlag,
                          layout: pre.layout,
                          primaryColor: pre.p,
                          secondaryColor: pre.s,
                          accentColor: pre.a,
                          emblemPosition: pre.pos,
                          emblemBgStyle: pre.bg,
                          fimbriated: true,
                        },
                      })
                    }
                    className="px-2 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded border border-slate-200"
                  >
                    {pre.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600">State Name</label>
                <input
                  type="text"
                  value={ws.nationalFlag.countryName}
                  onChange={(e) =>
                    updateWorld({
                      nationalFlag: { ...ws.nationalFlag, countryName: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600">Flag Geometry (13 Styles)</label>
                <select
                  value={ws.nationalFlag.layout}
                  onChange={(e) =>
                    updateWorld({
                      nationalFlag: {
                        ...ws.nationalFlag,
                        layout: e.target.value as FlagLayoutType,
                      },
                    })
                  }
                  className="w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="tricolor_h">Horizontal Tricolor</option>
                  <option value="tricolor_v">Vertical Tricolor</option>
                  <option value="bicolor">Horizontal Bicolor</option>
                  <option value="bicolor_v">Vertical Bicolor</option>
                  <option value="nordic">Nordic Cross</option>
                  <option value="st_george">Centered Cross</option>
                  <option value="saltire">Diagonal Saltire</option>
                  <option value="chevron_hoist">Hoist Chevron Triangle</option>
                  <option value="canton">Canton &amp; Stripes</option>
                  <option value="quartered">Royal Quartered</option>
                  <option value="rising_sun">Sovereign Sun Disc</option>
                  <option value="diagonal_bicolor">Diagonal Bend Bicolor</option>
                  <option value="five_stripes">Five Constitutional Bars</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600">Emblem Placement</label>
                <select
                  value={ws.nationalFlag.emblemPosition || 'center'}
                  onChange={(e) =>
                    updateWorld({
                      nationalFlag: {
                        ...ws.nationalFlag,
                        emblemPosition: e.target.value as NationalFlagConfig['emblemPosition'],
                      },
                    })
                  }
                  className="w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="center">Centered</option>
                  <option value="canton">Upper Hoist Canton</option>
                  <option value="hoist">Hoist Left</option>
                  <option value="fly">Fly Right</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600">Emblem Frame Style</label>
                <select
                  value={ws.nationalFlag.emblemBgStyle || 'circle'}
                  onChange={(e) =>
                    updateWorld({
                      nationalFlag: {
                        ...ws.nationalFlag,
                        emblemBgStyle: e.target.value as NationalFlagConfig['emblemBgStyle'],
                      },
                    })
                  }
                  className="w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="circle">Imperial Circle Medallion</option>
                  <option value="shield">Heraldic Escutcheon Shield</option>
                  <option value="badge">Square Badge Seal</option>
                  <option value="none">Direct Emblem (No Frame)</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="font-semibold text-slate-600">National Motto</label>
                <input
                  type="text"
                  value={ws.nationalFlag.motto}
                  onChange={(e) =>
                    updateWorld({
                      nationalFlag: { ...ws.nationalFlag, motto: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    ['primaryColor', 'Primary'],
                    ['secondaryColor', 'Secondary'],
                    ['accentColor', 'Accent'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 p-2 border border-slate-200 rounded-lg">
                    <input
                      type="color"
                      value={ws.nationalFlag[key]}
                      onChange={(e) =>
                        updateWorld({
                          nationalFlag: { ...ws.nationalFlag, [key]: e.target.value },
                        })
                      }
                      className="w-6 h-6 rounded"
                    />
                    <span className="text-[11px] font-medium">{label}</span>
                  </label>
                ))}
                <label className="flex items-center gap-2 p-2 border border-slate-200 rounded-lg">
                  <input
                    type="color"
                    value={ws.nationalFlag.emblemColor || '#0F172A'}
                    onChange={(e) =>
                      updateWorld({
                        nationalFlag: { ...ws.nationalFlag, emblemColor: e.target.value },
                      })
                    }
                    className="w-6 h-6 rounded"
                  />
                  <span className="text-[11px] font-medium">Emblem Ink</span>
                </label>
              </div>
              <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(ws.nationalFlag.fimbriated)}
                    onChange={(e) =>
                      updateWorld({
                        nationalFlag: { ...ws.nationalFlag, fimbriated: e.target.checked },
                      })
                    }
                    className="w-4 h-4 accent-slate-900"
                  />
                  Fimbriation / Double-Edged Trim
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-600">Trim Border:</span>
                  <input
                    type="color"
                    value={ws.nationalFlag.borderColor || '#D97706'}
                    onChange={(e) =>
                      updateWorld({
                        nationalFlag: { ...ws.nationalFlag, borderColor: e.target.value },
                      })
                    }
                    className="w-6 h-6 rounded"
                  />
                  {ws.nationalFlag.borderColor && (
                    <button
                      type="button"
                      onClick={() =>
                        updateWorld({
                          nationalFlag: { ...ws.nationalFlag, borderColor: undefined },
                        })
                      }
                      className="text-[11px] text-slate-500 underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              Custom Currency &amp; Banknote Designer
            </h2>
            <BanknotePreview note={ws.banknoteDesign} project={project} />
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600">Currency Name</label>
                <input
                  type="text"
                  value={ws.banknoteDesign.currencyName}
                  onChange={(e) =>
                    updateWorld({
                      banknoteDesign: { ...ws.banknoteDesign, currencyName: e.target.value },
                    })
                  }
                  className="w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600">Code &amp; Value</label>
                <div className="flex gap-1.5 mt-1">
                  <input
                    type="text"
                    value={ws.banknoteDesign.currencyCode}
                    onChange={(e) =>
                      updateWorld({
                        banknoteDesign: { ...ws.banknoteDesign, currencyCode: e.target.value },
                      })
                    }
                    className="w-16 px-2 py-1.5 border border-slate-300 rounded-lg font-mono-tabular"
                  />
                  <input
                    type="text"
                    value={ws.banknoteDesign.denomination}
                    onChange={(e) =>
                      updateWorld({
                        banknoteDesign: { ...ws.banknoteDesign, denomination: e.target.value },
                      })
                    }
                    className="flex-1 px-2 py-1.5 border border-slate-300 rounded-lg font-mono-tabular"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-600">Engraved Title / Figure</label>
                <input
                  type="text"
                  value={ws.banknoteDesign.featuredFigureName || ''}
                  onChange={(e) =>
                    updateWorld({
                      banknoteDesign: {
                        ...ws.banknoteDesign,
                        featuredFigureName: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. Central Reserve"
                  className="w-full mt-1 px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={() => setIconPickerTarget({ kind: 'banknote' })}
                  className="w-full py-2 px-3 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Change Treasury Seal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 9. NAMED ENDINGS & STATE MEDALS */}
      {tab === 'endings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Named Endings &amp; Epilogue Matrix
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateWorld({
                    endings: [
                      ...ws.endings,
                      {
                        id: uid('end'),
                        title: 'New Ending',
                        subtitle: 'Your legacy is etched into constitutional history.',
                        tone: 'Triumph',
                        badgeIconId: 'pol_crown',
                        condition: {
                          source: 'variable',
                          targetId: project.variables[0]?.id || '',
                          op: 'gte',
                          value: 75,
                        },
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Ending
              </button>
            </div>
            <div className="space-y-3">
              {ws.endings.map((ed) => (
                <div key={ed.id} className="p-3.5 border border-slate-200 rounded-xl bg-slate-50 space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIconPickerTarget({ kind: 'ending', id: ed.id })}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-300 flex items-center justify-center shrink-0"
                    >
                      <GameIcon iconId={ed.badgeIconId} customIcons={project.customIcons} className="w-4 h-4" />
                    </button>
                    <input
                      type="text"
                      value={ed.title}
                      onChange={(e) =>
                        updateWorld({
                          endings: ws.endings.map((x) =>
                            x.id === ed.id ? { ...x, title: e.target.value } : x,
                          ),
                        })
                      }
                      className="flex-1 px-2 py-1 text-xs font-bold bg-white border border-slate-300 rounded"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateWorld({ endings: ws.endings.filter((x) => x.id !== ed.id) })
                      }
                      className="text-rose-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={ed.subtitle}
                    onChange={(e) =>
                      updateWorld({
                        endings: ws.endings.map((x) =>
                          x.id === ed.id ? { ...x, subtitle: e.target.value } : x,
                        ),
                      })
                    }
                    className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                  />
                  <ConditionEditor
                    label="Ending Trigger Condition"
                    project={project}
                    condition={ed.condition}
                    onChange={(cond) =>
                      updateWorld({
                        endings: ws.endings.map((x) =>
                          x.id === ed.id && cond ? { ...x, condition: cond } : x,
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                State Honors &amp; Unlockable Medals
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateWorld({
                    achievements: [
                      ...ws.achievements,
                      {
                        id: uid('ach'),
                        title: 'Order of the Republic',
                        description: 'Achieved a major political milestone.',
                        iconId: 'mon_bag_money',
                        condition: {
                          source: 'variable',
                          targetId: project.variables[0]?.id || '',
                          op: 'gte',
                          value: 80,
                        },
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Medal
              </button>
            </div>

            <div className="space-y-3">
              {ws.achievements.map((ach) => (
                <div key={ach.id} className="p-3.5 border border-slate-200 rounded-xl bg-slate-50 space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIconPickerTarget({ kind: 'ach', id: ach.id })}
                      className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 border border-amber-300 flex items-center justify-center shrink-0"
                    >
                      <GameIcon iconId={ach.iconId} customIcons={project.customIcons} className="w-4 h-4" />
                    </button>
                    <input
                      type="text"
                      value={ach.title}
                      onChange={(e) =>
                        updateWorld({
                          achievements: ws.achievements.map((x) =>
                            x.id === ach.id ? { ...x, title: e.target.value } : x,
                          ),
                        })
                      }
                      className="flex-1 px-2 py-1 text-xs font-bold bg-white border border-slate-300 rounded"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateWorld({
                          achievements: ws.achievements.filter((x) => x.id !== ach.id),
                        })
                      }
                      className="text-rose-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={ach.description}
                    onChange={(e) =>
                      updateWorld({
                        achievements: ws.achievements.map((x) =>
                          x.id === ach.id ? { ...x, description: e.target.value } : x,
                        ),
                      })
                    }
                    className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                  />
                  <ConditionEditor
                    label="Medal Unlock Condition"
                    project={project}
                    condition={ach.condition}
                    onChange={(cond) =>
                      updateWorld({
                        achievements: ws.achievements.map((x) =>
                          x.id === ach.id && cond ? { ...x, condition: cond } : x,
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'constitution' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Constitutional Articles &amp; Reform Clauses
              </h2>
              <p className="text-xs text-slate-500">
                Define playable constitutional clauses that players can debate and amend on the Parliamentary Floor during playtesting.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const existing = ws.constitutionalClauses || [];
                const nextClause: ConstitutionalClause = {
                  id: uid('con'),
                  articleNumber: `Article ${existing.length + 1}`,
                  title: 'New Constitutional Provision',
                  category: 'Executive',
                  currentText: 'Current statutory text governing this institutional power.',
                  proposedText: 'Proposed reform amendment text to submit to Parliament.',
                  requiredMajorityPct: 60,
                  amendedCount: 0,
                };
                updateWorld({ constitutionalClauses: [...existing, nextClause] });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Article
            </button>
          </div>

          <div className="space-y-3">
            {(ws.constitutionalClauses || []).map((clause) => (
              <div
                key={clause.id}
                className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                  <input
                    type="text"
                    value={clause.articleNumber}
                    onChange={(e) =>
                      updateWorld({
                        constitutionalClauses: (ws.constitutionalClauses || []).map((c) =>
                          c.id === clause.id ? { ...c, articleNumber: e.target.value } : c,
                        ),
                      })
                    }
                    placeholder="Article IV"
                    className="md:col-span-2 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    value={clause.title}
                    onChange={(e) =>
                      updateWorld({
                        constitutionalClauses: (ws.constitutionalClauses || []).map((c) =>
                          c.id === clause.id ? { ...c, title: e.target.value } : c,
                        ),
                      })
                    }
                    placeholder="Clause title"
                    className="md:col-span-4 px-2.5 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded"
                  />
                  <select
                    value={clause.category}
                    onChange={(e) =>
                      updateWorld({
                        constitutionalClauses: (ws.constitutionalClauses || []).map((c) =>
                          c.id === clause.id
                            ? {
                                ...c,
                                category: e.target.value as ConstitutionalClause['category'],
                              }
                            : c,
                        ),
                      })
                    }
                    className="md:col-span-3 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  >
                    <option value="Executive">Executive</option>
                    <option value="Judiciary">Judiciary</option>
                    <option value="Legislature">Legislature</option>
                    <option value="Rights">Rights</option>
                    <option value="Crown">Crown</option>
                  </select>
                  <select
                    value={clause.requiredMajorityPct}
                    onChange={(e) =>
                      updateWorld({
                        constitutionalClauses: (ws.constitutionalClauses || []).map((c) =>
                          c.id === clause.id
                            ? {
                                ...c,
                                requiredMajorityPct: Number(e.target.value) as 50 | 60 | 67,
                              }
                            : c,
                        ),
                      })
                    }
                    className="md:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                  >
                    <option value={50}>50% Simple</option>
                    <option value={60}>60% Super</option>
                    <option value={67}>67% Charter</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      updateWorld({
                        constitutionalClauses: (ws.constitutionalClauses || []).filter(
                          (c) => c.id !== clause.id,
                        ),
                      })
                    }
                    className="md:col-span-1 justify-self-end p-1.5 text-slate-400 hover:text-red-600"
                    title="Delete Article"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Current Enacted Text
                    </label>
                    <textarea
                      rows={2}
                      value={clause.currentText}
                      onChange={(e) =>
                        updateWorld({
                          constitutionalClauses: (ws.constitutionalClauses || []).map((c) =>
                            c.id === clause.id ? { ...c, currentText: e.target.value } : c,
                          ),
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Proposed Reform Amendment
                    </label>
                    <textarea
                      rows={2}
                      value={clause.proposedText}
                      onChange={(e) =>
                        updateWorld({
                          constitutionalClauses: (ws.constitutionalClauses || []).map((c) =>
                            c.id === clause.id ? { ...c, proposedText: e.target.value } : c,
                          ),
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded resize-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <IconPickerModal
        isOpen={!!iconPickerTarget}
        customIcons={project.customIcons}
        onClose={() => setIconPickerTarget(null)}
        onSelect={(iconId) => {
          if (!iconPickerTarget) return;
          if (iconPickerTarget.kind === 'flag') {
            updateWorld({ nationalFlag: { ...ws.nationalFlag, emblemIconId: iconId } });
          } else if (iconPickerTarget.kind === 'flag_secondary') {
            updateWorld({ nationalFlag: { ...ws.nationalFlag, secondaryEmblemIconId: iconId } });
          } else if (iconPickerTarget.kind === 'banknote') {
            updateWorld({ banknoteDesign: { ...ws.banknoteDesign, sealIconId: iconId } });
          } else if (iconPickerTarget.kind === 'budget') {
            updateWorld({
              budgetLines: ws.budgetLines.map((b) =>
                b.id === iconPickerTarget.id ? { ...b, iconId } : b,
              ),
            });
          } else if (iconPickerTarget.kind === 'ending') {
            updateWorld({
              endings: ws.endings.map((e) =>
                e.id === iconPickerTarget.id ? { ...e, badgeIconId: iconId } : e,
              ),
            });
          } else if (iconPickerTarget.kind === 'ach') {
            updateWorld({
              achievements: ws.achievements.map((a) =>
                a.id === iconPickerTarget.id ? { ...a, iconId } : a,
              ),
            });
          }
        }}
      />

      <LogoDesignerModal
        isOpen={coatOfArmsModalOpen}
        mode="coat_of_arms"
        initialName={`${ws.nationalFlag.countryName} Coat of Arms`}
        initialIconId={ws.nationalFlag.emblemIconId || 'jus_scales'}
        initialMotto={ws.nationalFlag.motto || 'UNITY & SOVEREIGNTY'}
        onSaveLogo={(dataUrl, _logoName, _aging, mottoText) => {
          updateWorld({
            nationalFlag: {
              ...ws.nationalFlag,
              coatOfArmsUrl: dataUrl,
              motto: mottoText ?? ws.nationalFlag.motto,
            },
          });
        }}
        onClose={() => setCoatOfArmsModalOpen(false)}
      />
    </div>
  );
};
