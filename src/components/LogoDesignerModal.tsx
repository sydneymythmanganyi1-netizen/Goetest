import React, { useEffect, useId, useMemo, useState } from 'react';
import { Check, Crown, Palette, Shield, Sparkles, X } from 'lucide-react';
import { BUILTIN_ICON_LIBRARY, GameIcon } from '../utils/icons';
import { IconPickerModal } from './IconPickerModal';

export type SealShape =
  | 'heater'
  | 'swiss'
  | 'french'
  | 'shield'
  | 'circle'
  | 'emblem'
  | 'oval'
  | 'octagon'
  | 'arch'
  | 'diamond'
  | 'square';

export type HeraldicDivision =
  | 'solid'
  | 'per_pale'
  | 'per_fess'
  | 'quartered'
  | 'chevron'
  | 'saltire'
  | 'bend'
  | 'tricolor_v'
  | 'tricolor_h'
  | 'chief';

export type CrestTopper =
  | 'none'
  | 'imperial_crown'
  | 'royal_coronet'
  | 'mural_crown'
  | 'civic_star'
  | 'radiant_sun'
  | 'winged_crest'
  | 'crossed_swords'
  | 'scales_crest'
  | 'laurel_crest';

export type SupporterStyle =
  | 'none'
  | 'laurel_wreath'
  | 'oak_branches'
  | 'olive_branches'
  | 'wings'
  | 'heraldic_scrolls'
  | 'crossed_banners'
  | 'swords_behind'
  | 'double_stars';

export type BannerStyle = 'ribbon' | 'plaque' | 'curved' | 'none';

interface LogoDesignerModalProps {
  isOpen: boolean;
  initialName?: string;
  initialIconId?: string;
  initialMotto?: string;
  initialAgingLevel?: number;
  mode?: 'seal' | 'coat_of_arms';
  onSaveLogo: (dataUrl: string, logoName: string, agingLevel?: number, mottoText?: string) => void;
  onClose: () => void;
}

interface HeraldicTemplate {
  id: string;
  name: string;
  category: string;
  shape: SealShape;
  division: HeraldicDivision;
  topper: CrestTopper;
  supporter: SupporterStyle;
  bannerStyle: BannerStyle;
  iconId: string;
  secondaryIconId?: string;
  topText: string;
  bannerText: string;
  field1Color: string;
  field2Color: string;
  field3Color: string;
  borderColor: string;
  divisionLineColor: string;
  iconStrokeColor: string;
  iconFillColor: string;
  iconFillEnabled: boolean;
  topperColor: string;
  supporterColor: string;
  bannerBgColor: string;
  bannerTextColor: string;
  textColor: string;
  innerRing: boolean;
}

const HERALDIC_TEMPLATES: HeraldicTemplate[] = [
  {
    id: 'tpl_republic_arms',
    name: 'Republic Coat of Arms',
    category: 'National',
    shape: 'heater',
    division: 'quartered',
    topper: 'civic_star',
    supporter: 'laurel_wreath',
    bannerStyle: 'ribbon',
    iconId: 'jus_scales',
    secondaryIconId: 'pol_parliament',
    topText: 'REPUBLICA SOVEREIGN',
    bannerText: 'UNITY, LAW & LIBERTY',
    field1Color: '#132238',
    field2Color: '#7F1D1D',
    field3Color: '#D4A843',
    borderColor: '#D4A843',
    divisionLineColor: '#F5E6B8',
    iconStrokeColor: '#FEF3C7',
    iconFillColor: '#D4A843',
    iconFillEnabled: true,
    topperColor: '#F59E0B',
    supporterColor: '#D4A843',
    bannerBgColor: '#1E293B',
    bannerTextColor: '#FEF3C7',
    textColor: '#F5E6B8',
    innerRing: true,
  },
  {
    id: 'tpl_royal_crown',
    name: 'Royal Crown Arms',
    category: 'National',
    shape: 'french',
    division: 'per_pale',
    topper: 'imperial_crown',
    supporter: 'crossed_banners',
    bannerStyle: 'ribbon',
    iconId: 'her_crown',
    secondaryIconId: 'roy_scepter',
    topText: 'CROWN OF THE REALM',
    bannerText: 'BY RIGHT & CROWN',
    field1Color: '#3B0764',
    field2Color: '#881337',
    field3Color: '#FDE68A',
    borderColor: '#F59E0B',
    divisionLineColor: '#FCD34D',
    iconStrokeColor: '#FEF3C7',
    iconFillColor: '#F59E0B',
    iconFillEnabled: true,
    topperColor: '#FBBF24',
    supporterColor: '#E11D48',
    bannerBgColor: '#450A0A',
    bannerTextColor: '#FDE68A',
    textColor: '#FEF3C7',
    innerRing: true,
  },
  {
    id: 'tpl_police',
    name: 'Police Constabulary',
    category: 'Police',
    shape: 'swiss',
    division: 'chief',
    topper: 'civic_star',
    supporter: 'oak_branches',
    bannerStyle: 'plaque',
    iconId: 'mil_shield_sword',
    topText: 'NATIONAL POLICE',
    bannerText: 'PROTECT & SERVE',
    field1Color: '#0F172A',
    field2Color: '#1D4ED8',
    field3Color: '#E2E8F0',
    borderColor: '#F59E0B',
    divisionLineColor: '#FBBF24',
    iconStrokeColor: '#F8FAFC',
    iconFillColor: '#1E3A8A',
    iconFillEnabled: true,
    topperColor: '#FBBF24',
    supporterColor: '#94A3B8',
    bannerBgColor: '#0F172A',
    bannerTextColor: '#FDE68A',
    textColor: '#F8FAFC',
    innerRing: true,
  },
  {
    id: 'tpl_supreme_court',
    name: 'Supreme Court Arms',
    category: 'Judicial',
    shape: 'shield',
    division: 'per_fess',
    topper: 'scales_crest',
    supporter: 'olive_branches',
    bannerStyle: 'ribbon',
    iconId: 'jus_scales',
    topText: 'SUPREME COURT',
    bannerText: 'LEX ET VERITAS',
    field1Color: '#7F1D1D',
    field2Color: '#FAF7F0',
    field3Color: '#1C1917',
    borderColor: '#991B1B',
    divisionLineColor: '#D4A843',
    iconStrokeColor: '#7F1D1D',
    iconFillColor: '#FDE68A',
    iconFillEnabled: true,
    topperColor: '#D4A843',
    supporterColor: '#78716C',
    bannerBgColor: '#7F1D1D',
    bannerTextColor: '#FEF3C7',
    textColor: '#FEF2F2',
    innerRing: true,
  },
  {
    id: 'tpl_defence',
    name: 'Defence & Armed Forces',
    category: 'Defense',
    shape: 'octagon',
    division: 'chevron',
    topper: 'crossed_swords',
    supporter: 'swords_behind',
    bannerStyle: 'plaque',
    iconId: 'mil_shield_sword',
    topText: 'MINISTRY OF DEFENCE',
    bannerText: 'FORCE & HONOR',
    field1Color: '#1E293B',
    field2Color: '#334155',
    field3Color: '#94A3B8',
    borderColor: '#CBD5E1',
    divisionLineColor: '#E2E8F0',
    iconStrokeColor: '#F8FAFC',
    iconFillColor: '#475569',
    iconFillEnabled: true,
    topperColor: '#CBD5E1',
    supporterColor: '#94A3B8',
    bannerBgColor: '#0F172A',
    bannerTextColor: '#F8FAFC',
    textColor: '#F8FAFC',
    innerRing: true,
  },
  {
    id: 'tpl_treasury',
    name: 'Treasury & Central Bank',
    category: 'Finance',
    shape: 'circle',
    division: 'solid',
    topper: 'mural_crown',
    supporter: 'laurel_wreath',
    bannerStyle: 'ribbon',
    iconId: 'tre_vault',
    topText: 'MINISTRY OF TREASURY',
    bannerText: 'CREDIT & SOVEREIGNTY',
    field1Color: '#064E3B',
    field2Color: '#065F46',
    field3Color: '#D4A843',
    borderColor: '#D4A843',
    divisionLineColor: '#A7F3D0',
    iconStrokeColor: '#F5E6B8',
    iconFillColor: '#047857',
    iconFillEnabled: true,
    topperColor: '#D4A843',
    supporterColor: '#D4A843',
    bannerBgColor: '#022C22',
    bannerTextColor: '#FEF3C7',
    textColor: '#ECFDF5',
    innerRing: true,
  },
  {
    id: 'tpl_intel',
    name: 'Intelligence Directorate',
    category: 'Security',
    shape: 'diamond',
    division: 'saltire',
    topper: 'radiant_sun',
    supporter: 'wings',
    bannerStyle: 'plaque',
    iconId: 'int_eye_radar',
    topText: 'STATE INTELLIGENCE',
    bannerText: 'OMNIA VIDET',
    field1Color: '#020617',
    field2Color: '#0F172A',
    field3Color: '#0369A1',
    borderColor: '#38BDF8',
    divisionLineColor: '#0EA5E9',
    iconStrokeColor: '#E0F2FE',
    iconFillColor: '#0369A1',
    iconFillEnabled: true,
    topperColor: '#38BDF8',
    supporterColor: '#64748B',
    bannerBgColor: '#0F172A',
    bannerTextColor: '#7DD3FC',
    textColor: '#BAE6FD',
    innerRing: true,
  },
  {
    id: 'tpl_parliament',
    name: 'National Parliament',
    category: 'Legislative',
    shape: 'arch',
    division: 'tricolor_v',
    topper: 'laurel_crest',
    supporter: 'heraldic_scrolls',
    bannerStyle: 'ribbon',
    iconId: 'pol_parliament',
    topText: 'NATIONAL ASSEMBLY',
    bannerText: 'VOX POPULI',
    field1Color: '#1E3A8A',
    field2Color: '#F8FAFC',
    field3Color: '#991B1B',
    borderColor: '#D97706',
    divisionLineColor: '#D97706',
    iconStrokeColor: '#1E293B',
    iconFillColor: '#FDE68A',
    iconFillEnabled: true,
    topperColor: '#D97706',
    supporterColor: '#B45309',
    bannerBgColor: '#1E293B',
    bannerTextColor: '#FEF3C7',
    textColor: '#F8FAFC',
    innerRing: true,
  },
  {
    id: 'tpl_foreign',
    name: 'Diplomatic Corps',
    category: 'Foreign',
    shape: 'oval',
    division: 'bend',
    topper: 'royal_coronet',
    supporter: 'olive_branches',
    bannerStyle: 'ribbon',
    iconId: 'map_globe',
    topText: 'FOREIGN AFFAIRS',
    bannerText: 'PAX PER FOEDERA',
    field1Color: '#0C4A6E',
    field2Color: '#0369A1',
    field3Color: '#F59E0B',
    borderColor: '#FDE68A',
    divisionLineColor: '#FDE68A',
    iconStrokeColor: '#F0F9FF',
    iconFillColor: '#0284C7',
    iconFillEnabled: true,
    topperColor: '#FBBF24',
    supporterColor: '#34D399',
    bannerBgColor: '#082F49',
    bannerTextColor: '#FEF3C7',
    textColor: '#E0F2FE',
    innerRing: true,
  },
  {
    id: 'tpl_municipal',
    name: 'Capital City Charter',
    category: 'Civic',
    shape: 'heater',
    division: 'tricolor_h',
    topper: 'mural_crown',
    supporter: 'double_stars',
    bannerStyle: 'ribbon',
    iconId: 'pol_landmark',
    topText: 'CAPITAL MUNICIPALITY',
    bannerText: 'CIVITAS INVICTA',
    field1Color: '#7C2D12',
    field2Color: '#FEF3C7',
    field3Color: '#1C1917',
    borderColor: '#B45309',
    divisionLineColor: '#78350F',
    iconStrokeColor: '#1C1917',
    iconFillColor: '#F59E0B',
    iconFillEnabled: true,
    topperColor: '#D97706',
    supporterColor: '#D97706',
    bannerBgColor: '#451A03',
    bannerTextColor: '#FEF3C7',
    textColor: '#FEF3C7',
    innerRing: true,
  },
  {
    id: 'tpl_rosette',
    name: 'Imperial Chancery Seal',
    category: 'Seal',
    shape: 'emblem',
    division: 'solid',
    topper: 'imperial_crown',
    supporter: 'laurel_wreath',
    bannerStyle: 'curved',
    iconId: 'her_crown',
    topText: 'GREAT SEAL OF STATE',
    bannerText: 'CHANCERY ARCHIVE',
    field1Color: '#4C0519',
    field2Color: '#881337',
    field3Color: '#F59E0B',
    borderColor: '#FCD34D',
    divisionLineColor: '#FDE68A',
    iconStrokeColor: '#FEF3C7',
    iconFillColor: '#F59E0B',
    iconFillEnabled: true,
    topperColor: '#FCD34D',
    supporterColor: '#FCD34D',
    bannerBgColor: '#881337',
    bannerTextColor: '#FEF3C7',
    textColor: '#FEF3C7',
    innerRing: true,
  },
  {
    id: 'tpl_health',
    name: 'Health & Welfare Crest',
    category: 'Civic',
    shape: 'shield',
    division: 'per_pale',
    topper: 'winged_crest',
    supporter: 'olive_branches',
    bannerStyle: 'plaque',
    iconId: 'med_caduceus',
    topText: 'MINISTRY OF HEALTH',
    bannerText: 'SALUS POPULI',
    field1Color: '#065F46',
    field2Color: '#ECFDF5',
    field3Color: '#047857',
    borderColor: '#10B981',
    divisionLineColor: '#10B981',
    iconStrokeColor: '#064E3B',
    iconFillColor: '#A7F3D0',
    iconFillEnabled: true,
    topperColor: '#10B981',
    supporterColor: '#34D399',
    bannerBgColor: '#064E3B',
    bannerTextColor: '#ECFDF5',
    textColor: '#064E3B',
    innerRing: false,
  },
];

const PALETTE_PRESETS = [
  { label: 'Chancery Gold', f1: '#132238', f2: '#7F1D1D', f3: '#D4A843', border: '#D4A843', stroke: '#FEF3C7', fill: '#D4A843', text: '#F5E6B8' },
  { label: 'Police Navy', f1: '#0F172A', f2: '#1D4ED8', f3: '#E2E8F0', border: '#F59E0B', stroke: '#F8FAFC', fill: '#1E3A8A', text: '#F8FAFC' },
  { label: 'Crimson Crown', f1: '#7F1D1D', f2: '#450A0A', f3: '#FDE68A', border: '#FCD34D', stroke: '#FEF2F2', fill: '#B91C1C', text: '#FEF3C7' },
  { label: 'Ivory Charter', f1: '#FAF7F0', f2: '#E7E5E4', f3: '#7F1D1D', border: '#1C1917', stroke: '#7F1D1D', fill: '#FDE68A', text: '#1C1917' },
  { label: 'Emerald Mint', f1: '#064E3B', f2: '#065F46', f3: '#A7F3D0', border: '#D4A843', stroke: '#ECFDF5', fill: '#059669', text: '#D1FAE5' },
  { label: 'Royal Violet', f1: '#3B0764', f2: '#581C87', f3: '#FCD34D', border: '#FCD34D', stroke: '#FAF5FF', fill: '#9333EA', text: '#FDE68A' },
  { label: 'Iron Slate', f1: '#1E293B', f2: '#0F172A', f3: '#38BDF8', border: '#94A3B8', stroke: '#E0F2FE', fill: '#0284C7', text: '#E2E8F0' },
];

const EMBLEM_ROSETTE_PATH = (() => {
  const pts: string[] = [];
  const lobes = 16;
  const cx = 120;
  const cy = 126;
  const rOuter = 82;
  const rInner = 72;
  for (let i = 0; i < lobes; i++) {
    const a0 = (i / lobes) * Math.PI * 2 - Math.PI / 2;
    const aMid = ((i + 0.5) / lobes) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / lobes) * Math.PI * 2 - Math.PI / 2;
    const x0 = (cx + Math.cos(a0) * rInner).toFixed(1);
    const y0 = (cy + Math.sin(a0) * rInner).toFixed(1);
    const xc = (cx + Math.cos(aMid) * (rOuter + 4)).toFixed(1);
    const yc = (cy + Math.sin(aMid) * (rOuter + 4)).toFixed(1);
    const x1 = (cx + Math.cos(a1) * rInner).toFixed(1);
    const y1 = (cy + Math.sin(a1) * rInner).toFixed(1);
    if (i === 0) pts.push(`M ${x0} ${y0}`);
    pts.push(`Q ${xc} ${yc} ${x1} ${y1}`);
  }
  return pts.join(' ') + ' Z';
})();

// ViewBox is 240 x 240; central escutcheon spans x:[48..192], y:[48..204], center=(120,126)
function getEscutcheonPaths(shape: SealShape): { outer: string; inner: string } {
  switch (shape) {
    case 'heater':
      return {
        outer: 'M 52 50 H 188 V 118 C 188 164 156 190 120 202 C 84 190 52 164 52 118 Z',
        inner: 'M 60 58 H 180 V 117 C 180 158 152 181 120 192 C 88 181 60 158 60 117 Z',
      };
    case 'swiss':
      return {
        outer: 'M 54 50 Q 120 62 186 50 L 188 122 C 186 168 154 190 120 202 C 86 190 54 168 52 122 Z',
        inner: 'M 62 59 Q 120 69 178 59 L 180 120 C 178 161 150 181 120 192 C 90 181 62 161 60 120 Z',
      };
    case 'french':
      return {
        outer: 'M 54 52 H 186 V 146 C 186 176 154 188 120 202 C 86 188 54 176 54 146 Z',
        inner: 'M 62 60 H 178 V 144 C 178 168 150 179 120 192 C 90 179 62 168 62 144 Z',
      };
    case 'shield':
      return {
        outer: 'M 120 44 L 188 66 V 118 C 188 164 154 191 120 203 C 86 191 52 164 52 118 V 66 Z',
        inner: 'M 120 53 L 179 73 V 117 C 179 158 149 181 120 193 C 91 181 61 158 61 117 V 73 Z',
      };
    case 'oval':
      return {
        outer: 'M 120 46 A 64 78 0 1 0 120 202 A 64 78 0 1 0 120 46 Z',
        inner: 'M 120 55 A 55 69 0 1 0 120 193 A 55 69 0 1 0 120 55 Z',
      };
    case 'circle':
      return {
        outer: 'M 120 48 A 78 78 0 1 0 120 204 A 78 78 0 1 0 120 48 Z',
        inner: 'M 120 58 A 68 68 0 1 0 120 194 A 68 68 0 1 0 120 58 Z',
      };
    case 'emblem':
      return {
        outer: EMBLEM_ROSETTE_PATH,
        inner: 'M 120 62 A 64 64 0 1 0 120 190 A 64 64 0 1 0 120 62 Z',
      };
    case 'octagon':
      return {
        outer: 'M 88 48 L 152 48 L 194 90 L 194 162 L 152 204 L 88 204 L 46 162 L 46 90 Z',
        inner: 'M 92 57 L 148 57 L 185 94 L 185 158 L 148 195 L 92 195 L 55 158 L 55 94 Z',
      };
    case 'arch':
      return {
        outer: 'M 54 198 V 114 A 66 66 0 0 1 186 114 V 198 Z',
        inner: 'M 63 189 V 114 A 57 57 0 0 1 177 114 V 189 Z',
      };
    case 'diamond':
      return {
        outer: 'M 120 44 L 194 126 L 120 208 L 46 126 Z',
        inner: 'M 120 57 L 182 126 L 120 195 L 58 126 Z',
      };
    case 'square':
    default:
      return {
        outer: 'M 52 50 H 188 Q 194 50 194 56 V 196 Q 194 202 188 202 H 52 Q 46 202 46 196 V 56 Q 46 50 52 50 Z',
        inner: 'M 60 58 H 180 V 194 H 60 Z',
      };
  }
}

export const LogoDesignerModal: React.FC<LogoDesignerModalProps> = ({
  isOpen,
  initialName = 'State Coat of Arms',
  initialIconId = 'jus_scales',
  initialMotto = 'UNITY & SOVEREIGNTY',
  initialAgingLevel = 0,
  mode = 'seal',
  onSaveLogo,
  onClose,
}) => {
  const uid = useId().replace(/:/g, '_');

  const [logoName, setLogoName] = useState(initialName);
  const [shape, setShape] = useState<SealShape>(mode === 'coat_of_arms' ? 'heater' : 'heater');
  const [division, setDivision] = useState<HeraldicDivision>('quartered');
  const [topper, setTopper] = useState<CrestTopper>('imperial_crown');
  const [supporter, setSupporter] = useState<SupporterStyle>('laurel_wreath');
  const [bannerStyle, setBannerStyle] = useState<BannerStyle>('ribbon');

  // Granular colors
  const [field1Color, setField1Color] = useState('#132238');
  const [field2Color, setField2Color] = useState('#7F1D1D');
  const [field3Color, setField3Color] = useState('#D4A843');
  const [borderColor, setBorderColor] = useState('#D4A843');
  const [divisionLineColor, setDivisionLineColor] = useState('#F5E6B8');
  const [borderWidth, setBorderWidth] = useState(5);

  // Icon line vs fill colors
  const [iconId, setIconId] = useState(initialIconId);
  const [secondaryIconId, setSecondaryIconId] = useState<string>('');
  const [useSecondaryCharge, setUseSecondaryCharge] = useState(false);
  const [iconStrokeColor, setIconStrokeColor] = useState('#FEF3C7');
  const [iconFillColor, setIconFillColor] = useState('#D4A843');
  const [iconFillEnabled, setIconFillEnabled] = useState(true);
  const [iconStrokeWidth, setIconStrokeWidth] = useState(1.8);
  const [iconScalePreset, setIconScalePreset] = useState<'sm' | 'md' | 'lg'>('md');

  // Crowns / Supporters / Text
  const [topperColor, setTopperColor] = useState('#F59E0B');
  const [supporterColor, setSupporterColor] = useState('#D4A843');
  const [bannerBgColor, setBannerBgColor] = useState('#1E293B');
  const [bannerTextColor, setBannerTextColor] = useState('#FEF3C7');
  const [textColor, setTextColor] = useState('#F5E6B8');
  const [innerRing, setInnerRing] = useState(true);

  const [useMonogram, setUseMonogram] = useState(false);
  const [monogram, setMonogram] = useState('CR');
  const [topText, setTopText] = useState(
    mode === 'coat_of_arms' ? 'SOVEREIGN ARMS' : 'MINISTRY OF STATE',
  );
  const [bannerText, setBannerText] = useState(initialMotto || 'UNITY & SOVEREIGNTY');
  const [agingLevel, setAgingLevel] = useState(initialAgingLevel);

  const [pickerTarget, setPickerTarget] = useState<'primary' | 'secondary' | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setLogoName(initialName || 'State Coat of Arms');
    if (initialIconId) setIconId(initialIconId);
    if (initialMotto) setBannerText(initialMotto);
    setAgingLevel(initialAgingLevel || 0);
  }, [isOpen, initialName, initialIconId, initialMotto, initialAgingLevel]);

  const iconDef = useMemo(
    () => BUILTIN_ICON_LIBRARY.find((i) => i.id === iconId) || BUILTIN_ICON_LIBRARY[0],
    [iconId],
  );
  const secondaryIconDef = useMemo(
    () =>
      BUILTIN_ICON_LIBRARY.find((i) => i.id === secondaryIconId) || BUILTIN_ICON_LIBRARY[1],
    [secondaryIconId],
  );

  const applyTemplate = (tpl: HeraldicTemplate) => {
    setLogoName(tpl.name);
    setShape(tpl.shape);
    setDivision(tpl.division);
    setTopper(tpl.topper);
    setSupporter(tpl.supporter);
    setBannerStyle(tpl.bannerStyle);
    setIconId(tpl.iconId);
    if (tpl.secondaryIconId) {
      setSecondaryIconId(tpl.secondaryIconId);
    }
    setUseSecondaryCharge(Boolean(tpl.secondaryIconId));
    setUseMonogram(false);
    setTopText(tpl.topText);
    setBannerText(tpl.bannerText);
    setField1Color(tpl.field1Color);
    setField2Color(tpl.field2Color);
    setField3Color(tpl.field3Color);
    setBorderColor(tpl.borderColor);
    setDivisionLineColor(tpl.divisionLineColor);
    setIconStrokeColor(tpl.iconStrokeColor);
    setIconFillColor(tpl.iconFillColor);
    setIconFillEnabled(tpl.iconFillEnabled);
    setTopperColor(tpl.topperColor);
    setSupporterColor(tpl.supporterColor);
    setBannerBgColor(tpl.bannerBgColor);
    setBannerTextColor(tpl.bannerTextColor);
    setTextColor(tpl.textColor);
    setInnerRing(tpl.innerRing);
  };

  const svgMarkup = useMemo(() => {
    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const cleanTop = topText.trim().slice(0, 26).toUpperCase();
    const cleanBanner = bannerText.trim().slice(0, 26).toUpperCase();
    const { outer, inner } = getEscutcheonPaths(shape);
    const clipId = `herClip_${uid}`;
    const arcId = `herArc_${uid}`;
    const wearFilterId = `herWear_${uid}`;
    const radialGradId = `herStain_${uid}`;

    // Field divisions clipped inside the escutcheon
    let divisionLayers = `<rect x="0" y="0" width="240" height="240" fill="${field1Color}"/>`;
    const divStroke = Math.max(1.5, borderWidth * 0.65);

    if (division === 'per_pale') {
      divisionLayers = `
        <rect x="0" y="0" width="120" height="240" fill="${field1Color}"/>
        <rect x="120" y="0" width="120" height="240" fill="${field2Color}"/>
        <line x1="120" y1="36" x2="120" y2="215" stroke="${divisionLineColor}" stroke-width="${divStroke}"/>`;
    } else if (division === 'per_fess') {
      divisionLayers = `
        <rect x="0" y="0" width="240" height="126" fill="${field1Color}"/>
        <rect x="0" y="126" width="240" height="114" fill="${field2Color}"/>
        <line x1="36" y1="126" x2="204" y2="126" stroke="${divisionLineColor}" stroke-width="${divStroke}"/>`;
    } else if (division === 'quartered') {
      divisionLayers = `
        <rect x="0" y="0" width="120" height="126" fill="${field1Color}"/>
        <rect x="120" y="0" width="120" height="126" fill="${field2Color}"/>
        <rect x="0" y="126" width="120" height="114" fill="${field2Color}"/>
        <rect x="120" y="126" width="120" height="114" fill="${field1Color}"/>
        <line x1="120" y1="36" x2="120" y2="215" stroke="${divisionLineColor}" stroke-width="${divStroke}"/>
        <line x1="36" y1="126" x2="204" y2="126" stroke="${divisionLineColor}" stroke-width="${divStroke}"/>`;
    } else if (division === 'chevron') {
      divisionLayers = `
        <rect x="0" y="0" width="240" height="240" fill="${field1Color}"/>
        <polygon points="36,158 120,94 204,158 204,188 120,124 36,188" fill="${field2Color}" stroke="${divisionLineColor}" stroke-width="${divStroke}"/>`;
    } else if (division === 'saltire') {
      divisionLayers = `
        <rect x="0" y="0" width="240" height="240" fill="${field1Color}"/>
        <polygon points="44,44 68,44 196,188 172,188" fill="${field2Color}"/>
        <polygon points="196,44 172,44 44,188 68,188" fill="${field2Color}"/>
        <line x1="44" y1="44" x2="196" y2="196" stroke="${divisionLineColor}" stroke-width="${divStroke * 0.7}"/>
        <line x1="196" y1="44" x2="44" y2="196" stroke="${divisionLineColor}" stroke-width="${divStroke * 0.7}"/>`;
    } else if (division === 'bend') {
      divisionLayers = `
        <rect x="0" y="0" width="240" height="240" fill="${field1Color}"/>
        <polygon points="36,52 72,52 204,184 204,212 168,212 36,80" fill="${field2Color}" stroke="${divisionLineColor}" stroke-width="${divStroke}"/>`;
    } else if (division === 'tricolor_v') {
      divisionLayers = `
        <rect x="44" y="0" width="51" height="240" fill="${field1Color}"/>
        <rect x="95" y="0" width="50" height="240" fill="${field2Color}"/>
        <rect x="145" y="0" width="55" height="240" fill="${field3Color}"/>
        <line x1="95" y1="36" x2="95" y2="215" stroke="${divisionLineColor}" stroke-width="${Math.max(1, divStroke * 0.6)}"/>
        <line x1="145" y1="36" x2="145" y2="215" stroke="${divisionLineColor}" stroke-width="${Math.max(1, divStroke * 0.6)}"/>`;
    } else if (division === 'tricolor_h') {
      divisionLayers = `
        <rect x="0" y="42" width="240" height="54" fill="${field1Color}"/>
        <rect x="0" y="96" width="240" height="56" fill="${field2Color}"/>
        <rect x="0" y="152" width="240" height="68" fill="${field3Color}"/>
        <line x1="36" y1="96" x2="204" y2="96" stroke="${divisionLineColor}" stroke-width="${Math.max(1, divStroke * 0.6)}"/>
        <line x1="36" y1="152" x2="204" y2="152" stroke="${Math.max(1, divStroke * 0.6)}"/>`;
    } else if (division === 'chief') {
      divisionLayers = `
        <rect x="0" y="0" width="240" height="90" fill="${field2Color}"/>
        <rect x="0" y="90" width="240" height="150" fill="${field1Color}"/>
        <line x1="36" y1="90" x2="204" y2="90" stroke="${divisionLineColor}" stroke-width="${divStroke}"/>`;
    }

    // Flanking supporters drawn behind the shield
    let supporterEl = '';
    if (supporter === 'laurel_wreath') {
      supporterEl = `
        <g fill="none" stroke="${supporterColor}" stroke-width="3.2" stroke-linecap="round">
          <path d="M 88 200 C 38 176 26 122 44 68"/>
          <path d="M 152 200 C 202 176 214 122 196 68"/>
          <path d="M 46 164 L 30 156 M 38 142 L 24 134 M 36 118 L 22 110 M 40 94 L 26 86"/>
          <path d="M 194 164 L 210 156 M 202 142 L 216 134 M 204 118 L 218 110 M 200 94 L 214 86"/>
          <path d="M 52 162 L 62 152 M 44 138 L 54 128 M 42 114 L 52 104 M 46 90 L 56 80" opacity="0.8"/>
          <path d="M 188 162 L 178 152 M 196 138 L 186 128 M 198 114 L 188 104 M 194 90 L 184 80" opacity="0.8"/>
        </g>`;
    } else if (supporter === 'oak_branches') {
      supporterEl = `
        <g fill="${supporterColor}" stroke="${supporterColor}" stroke-width="2.6" stroke-linecap="round">
          <path d="M 86 198 C 34 176 22 118 46 66" fill="none"/>
          <path d="M 154 198 C 206 176 218 118 194 66" fill="none"/>
          <ellipse cx="32" cy="146" rx="7" ry="4" transform="rotate(-35 32 146)"/>
          <ellipse cx="28" cy="118" rx="7" ry="4" transform="rotate(-20 28 118)"/>
          <ellipse cx="34" cy="90" rx="6" ry="3.5" transform="rotate(-10 34 90)"/>
          <ellipse cx="208" cy="146" rx="7" ry="4" transform="rotate(35 208 146)"/>
          <ellipse cx="212" cy="118" rx="7" ry="4" transform="rotate(20 212 118)"/>
          <ellipse cx="206" cy="90" rx="6" ry="3.5" transform="rotate(10 206 90)"/>
        </g>`;
    } else if (supporter === 'olive_branches') {
      supporterEl = `
        <g fill="none" stroke="${supporterColor}" stroke-width="2.5" stroke-linecap="round">
          <path d="M 90 198 C 40 176 28 124 46 72"/>
          <path d="M 150 198 C 200 176 212 124 194 72"/>
          <path d="M 38 154 Q 24 146 34 138 Q 46 144 38 154 Z" fill="${supporterColor}"/>
          <path d="M 32 126 Q 18 118 28 110 Q 40 116 32 126 Z" fill="${supporterColor}"/>
          <path d="M 36 96 Q 24 86 34 78 Q 44 86 36 96 Z" fill="${supporterColor}"/>
          <path d="M 202 154 Q 216 146 206 138 Q 194 144 202 154 Z" fill="${supporterColor}"/>
          <path d="M 208 126 Q 222 118 212 110 Q 200 116 208 126 Z" fill="${supporterColor}"/>
          <path d="M 204 96 Q 216 86 206 78 Q 196 86 204 96 Z" fill="${supporterColor}"/>
        </g>`;
    } else if (supporter === 'wings') {
      supporterEl = `
        <g fill="${supporterColor}" opacity="0.92">
          <path d="M 52 94 C 24 72 10 80 12 96 C 24 96 36 102 48 112 C 24 106 14 114 18 126 C 28 124 38 126 48 134 C 28 132 22 140 28 150 C 40 148 48 148 54 154 Z"/>
          <path d="M 188 94 C 216 72 230 80 228 96 C 216 96 204 102 192 112 C 216 106 226 114 222 126 C 212 124 202 126 192 134 C 212 132 218 140 212 150 C 200 148 192 148 186 154 Z"/>
        </g>`;
    } else if (supporter === 'heraldic_scrolls') {
      supporterEl = `
        <g fill="none" stroke="${supporterColor}" stroke-width="4" stroke-linecap="round">
          <path d="M 50 74 C 24 74 20 108 38 120 C 22 132 26 170 54 170"/>
          <path d="M 190 74 C 216 74 220 108 202 120 C 218 132 214 170 186 170"/>
          <circle cx="30" cy="82" r="4" fill="${supporterColor}"/>
          <circle cx="210" cy="82" r="4" fill="${supporterColor}"/>
        </g>`;
    } else if (supporter === 'crossed_banners') {
      supporterEl = `
        <g stroke="${supporterColor}" stroke-width="3" stroke-linecap="round">
          <line x1="28" y1="44" x2="208" y2="200"/>
          <line x1="212" y1="44" x2="32" y2="200"/>
          <polygon points="28,44 68,54 46,84" fill="${supporterColor}"/>
          <polygon points="212,44 172,54 194,84" fill="${supporterColor}"/>
        </g>`;
    } else if (supporter === 'swords_behind') {
      supporterEl = `
        <g stroke="${supporterColor}" stroke-width="3.5" stroke-linecap="round">
          <line x1="36" y1="46" x2="196" y2="194"/>
          <line x1="204" y1="46" x2="44" y2="194"/>
          <line x1="176" y1="186" x2="194" y2="168" stroke-width="5"/>
          <line x1="64" y1="186" x2="46" y2="168" stroke-width="5"/>
        </g>`;
    } else if (supporter === 'double_stars') {
      supporterEl = `
        <g fill="${supporterColor}">
          <polygon points="28,96 32,106 42,106 34,112 37,122 28,116 19,122 22,112 14,106 24,106"/>
          <polygon points="28,136 31,143 39,143 33,148 35,155 28,151 21,155 23,148 17,143 25,143"/>
          <polygon points="212,96 216,106 226,106 218,112 221,122 212,116 203,122 206,112 198,106 208,106"/>
          <polygon points="212,136 215,143 223,143 217,148 219,155 212,151 205,155 207,148 201,143 209,143"/>
        </g>`;
    }

    // Crest Topper / Crown above the shield (y: 6..48)
    let topperEl = '';
    if (topper === 'imperial_crown') {
      topperEl = `
        <g fill="${topperColor}" stroke="#1C1917" stroke-width="0.9" stroke-linejoin="round">
          <path d="M 86 42 L 80 20 L 97 28 L 120 12 L 143 28 L 160 20 L 154 42 Z"/>
          <rect x="86" y="40" width="68" height="7" rx="2"/>
          <circle cx="80" cy="18" r="3"/>
          <circle cx="120" cy="10" r="3.5"/>
          <circle cx="160" cy="18" r="3"/>
          <path d="M 116 4 H 124 M 120 1 V 9" stroke="${topperColor}" stroke-width="2.5"/>
        </g>`;
    } else if (topper === 'royal_coronet') {
      topperEl = `
        <g fill="${topperColor}" stroke="#1C1917" stroke-width="0.8">
          <path d="M 90 42 L 88 22 L 102 32 L 112 18 L 120 30 L 128 18 L 138 32 L 152 22 L 150 42 Z"/>
          <rect x="90" y="39" width="60" height="6" rx="2"/>
          <circle cx="88" cy="20" r="2.5"/>
          <circle cx="112" cy="16" r="2.5"/>
          <circle cx="128" cy="16" r="2.5"/>
          <circle cx="152" cy="20" r="2.5"/>
        </g>`;
    } else if (topper === 'mural_crown') {
      topperEl = `
        <g fill="${topperColor}" stroke="#1C1917" stroke-width="0.9">
          <path d="M 84 44 V 20 H 96 V 27 H 106 V 18 H 116 V 27 H 124 V 18 H 134 V 27 H 144 V 20 H 156 V 44 Z"/>
          <line x1="84" y1="36" x2="156" y2="36" stroke="#1C1917" stroke-width="1"/>
        </g>`;
    } else if (topper === 'civic_star') {
      topperEl = `<polygon points="120,8 126,22 141,22 129,31 134,45 120,36 106,45 111,31 99,22 114,22" fill="${topperColor}" stroke="#1C1917" stroke-width="0.8"/>`;
    } else if (topper === 'radiant_sun') {
      topperEl = `
        <g fill="${topperColor}" stroke="${topperColor}" stroke-width="2.2" stroke-linecap="round">
          <circle cx="120" cy="30" r="10"/>
          <line x1="120" y1="8" x2="120" y2="16"/>
          <line x1="100" y1="14" x2="106" y2="20"/>
          <line x1="140" y1="14" x2="134" y2="20"/>
          <line x1="90" y1="28" x2="100" y2="29"/>
          <line x1="150" y1="28" x2="140" y2="29"/>
        </g>`;
    } else if (topper === 'winged_crest') {
      topperEl = `
        <g fill="${topperColor}">
          <path d="M 120 34 C 102 18 82 14 70 20 C 80 26 94 34 114 39 Z"/>
          <path d="M 120 34 C 138 18 158 14 170 20 C 160 26 146 34 126 39 Z"/>
          <circle cx="120" cy="27" r="7"/>
        </g>`;
    } else if (topper === 'crossed_swords') {
      topperEl = `
        <g stroke="${topperColor}" stroke-width="3.2" stroke-linecap="round">
          <line x1="96" y1="40" x2="144" y2="12"/>
          <line x1="144" y1="40" x2="96" y2="12"/>
          <line x1="92" y1="32" x2="104" y2="42"/>
          <line x1="148" y1="32" x2="136" y2="42"/>
        </g>`;
    } else if (topper === 'scales_crest') {
      topperEl = `
        <g fill="none" stroke="${topperColor}" stroke-width="2.4" stroke-linecap="round">
          <line x1="120" y1="10" x2="120" y2="42"/>
          <line x1="92" y1="18" x2="148" y2="18"/>
          <path d="M 92 18 L 84 32 H 100 Z" fill="${topperColor}"/>
          <path d="M 148 18 L 140 32 H 156 Z" fill="${topperColor}"/>
        </g>`;
    } else if (topper === 'laurel_crest') {
      topperEl = `
        <g fill="none" stroke="${topperColor}" stroke-width="2.6" stroke-linecap="round">
          <path d="M 120 42 C 96 42 84 26 94 14"/>
          <path d="M 120 42 C 144 42 156 26 146 14"/>
          <polygon points="120,12 123,20 131,20 124,25 127,32 120,28 113,32 116,25 109,20 117,20" fill="${topperColor}"/>
        </g>`;
    }

    // Header text inside shield top
    let topTextEl = '';
    if (cleanTop) {
      if (shape === 'circle' || shape === 'emblem' || shape === 'oval' || shape === 'arch') {
        const arcR = shape === 'emblem' ? 54 : 58;
        topTextEl = `<text font-family="Georgia, serif" font-weight="bold" font-size="9" letter-spacing="1.2" fill="${textColor}"><textPath href="#${arcId}" startOffset="50%" text-anchor="middle">${esc(
          cleanTop,
        )}</textPath></text>`;
      } else {
        const yPos = shape === 'diamond' ? 86 : 74;
        topTextEl = `<text x="120" y="${yPos}" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="8.6" letter-spacing="1.1" fill="${textColor}">${esc(
          cleanTop,
        )}</text>`;
      }
    }

    // Center emblem positioning & independent stroke + inside fill
    const centerY = cleanTop ? 132 : 124;
    const baseScale = iconScalePreset === 'sm' ? 2.5 : iconScalePreset === 'lg' ? 4.1 : 3.3;
    const scale = shape === 'diamond' || shape === 'oval' ? baseScale * 0.85 : baseScale;
    const offset = 12 * scale;
    const emblemFill = iconFillEnabled ? iconFillColor : 'none';

    const mainEmblemEl = useMonogram
      ? `<text x="120" y="${centerY + 18}" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="${
          iconScalePreset === 'lg' ? '56' : '46'
        }" fill="${iconFillEnabled ? iconFillColor : iconStrokeColor}" stroke="${iconStrokeColor}" stroke-width="1">${esc(
          monogram.trim().slice(0, 3) || 'CR',
        )}</text>`
      : `<g transform="translate(${(120 - offset).toFixed(1)}, ${(centerY - offset).toFixed(
          1,
        )}) scale(${scale.toFixed(2)})" fill="${emblemFill}" stroke="${iconStrokeColor}" stroke-width="${iconStrokeWidth}" stroke-linecap="round" stroke-linejoin="round">${iconDef.svgPath}</g>`;

    const secScale = 1.25;
    const secondaryChargesEl =
      useSecondaryCharge && !useMonogram
        ? `<g transform="translate(76, 86) scale(${secScale})" fill="${emblemFill}" stroke="${iconStrokeColor}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">${secondaryIconDef.svgPath}</g>
           <g transform="translate(136, 146) scale(${secScale})" fill="${emblemFill}" stroke="${iconStrokeColor}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">${secondaryIconDef.svgPath}</g>`
        : '';

    // Motto banner at bottom (y: 196..230)
    let bannerEl = '';
    if (cleanBanner && bannerStyle !== 'none') {
      if (bannerStyle === 'ribbon') {
        bannerEl = `
          <g>
            <polygon points="24,202 48,196 48,224 24,218 33,210" fill="${bannerBgColor}" stroke="${borderColor}" stroke-width="1.5"/>
            <polygon points="216,202 192,196 192,224 216,218 207,210" fill="${bannerBgColor}" stroke="${borderColor}" stroke-width="1.5"/>
            <path d="M 42 196 Q 120 206 198 196 L 198 222 Q 120 232 42 222 Z" fill="${bannerBgColor}" stroke="${borderColor}" stroke-width="2"/>
            <text x="120" y="214" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="9.5" letter-spacing="1.2" fill="${bannerTextColor}">${esc(
              cleanBanner,
            )}</text>
          </g>`;
      } else if (bannerStyle === 'plaque') {
        bannerEl = `
          <g>
            <rect x="44" y="198" width="152" height="24" rx="4" fill="${bannerBgColor}" stroke="${borderColor}" stroke-width="2"/>
            <text x="120" y="213" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="9.5" letter-spacing="1.1" fill="${bannerTextColor}">${esc(
              cleanBanner,
            )}</text>
          </g>`;
      } else {
        bannerEl = `
          <g>
            <path d="M 52 194 Q 120 218 188 194 L 182 216 Q 120 236 58 216 Z" fill="${bannerBgColor}" stroke="${borderColor}" stroke-width="2"/>
            <text x="120" y="214" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="9" letter-spacing="1" fill="${bannerTextColor}">${esc(
              cleanBanner,
            )}</text>
          </g>`;
      }
    }

    // Aging / Archival Patina filter
    const sepiaRatio = Math.min(0.85, (agingLevel / 100) * 0.72);
    const sat = Math.max(0.28, 1 - (agingLevel / 100) * 0.65);
    const patinaDefs =
      agingLevel > 0
        ? `<filter id="${wearFilterId}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="${(
            0.04 +
            (agingLevel / 100) * 0.05
          ).toFixed(3)}" numOctaves="3" seed="7" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="${(
            (agingLevel / 100) *
            3.0
          ).toFixed(2)}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix type="saturate" values="${sat.toFixed(
            2,
          )}"/></filter><radialGradient id="${radialGradId}" cx="50%" cy="52%" r="55%"><stop offset="55%" stop-color="#78350F" stop-opacity="0"/><stop offset="100%" stop-color="#451A03" stop-opacity="${(
            (agingLevel / 100) *
            0.46
          ).toFixed(2)}"/></radialGradient>`
        : '';

    const crackOpacity = Math.min(0.65, ((agingLevel - 20) / 100) * 0.85);
    const patinaOverlay =
      agingLevel > 0
        ? `<circle cx="120" cy="126" r="88" fill="url(#${radialGradId})" pointer-events="none"/><rect x="12" y="12" width="216" height="216" fill="#78350F" opacity="${sepiaRatio.toFixed(
            2,
          )}" style="mix-blend-mode:color" pointer-events="none"/>${
            agingLevel >= 25
              ? `<g fill="none" stroke="#1C1917" stroke-linecap="round" opacity="${crackOpacity.toFixed(
                  2,
                )}"><path d="M58 64 L78 86 L74 100 L86 111" stroke-width="1.3"/><path d="M184 156 L162 142 L154 128" stroke-width="1.2"/></g>`
              : ''
          }`
        : '';

    const arcRadius = shape === 'emblem' ? 54 : 58;
    const defs = `<defs><clipPath id="${clipId}"><path d="${outer}"/></clipPath><path id="${arcId}" d="M ${
      120 - arcRadius
    } 126 A ${arcRadius} ${arcRadius} 0 0 1 ${120 + arcRadius} 126"/>${patinaDefs}</defs>`;

    const wrapOpen = agingLevel > 0 ? `<g filter="url(#${wearFilterId})">` : '';
    const wrapClose = agingLevel > 0 ? '</g>' : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">${defs}${wrapOpen}${supporterEl}<g clip-path="url(#${clipId})">${divisionLayers}</g><path d="${outer}" fill="none" stroke="${borderColor}" stroke-width="${borderWidth}" stroke-linejoin="round"/>${
      innerRing
        ? `<path d="${inner}" fill="none" stroke="${borderColor}" stroke-width="1.75" opacity="0.85" stroke-linejoin="round"/>`
        : ''
    }${topperEl}${topTextEl}${secondaryChargesEl}${mainEmblemEl}${bannerEl}${wrapClose}${patinaOverlay}</svg>`;
  }, [
    uid,
    shape,
    division,
    topper,
    supporter,
    bannerStyle,
    field1Color,
    field2Color,
    field3Color,
    borderColor,
    divisionLineColor,
    borderWidth,
    iconDef,
    secondaryIconDef,
    useSecondaryCharge,
    iconStrokeColor,
    iconFillColor,
    iconFillEnabled,
    iconStrokeWidth,
    iconScalePreset,
    topperColor,
    supporterColor,
    bannerBgColor,
    bannerTextColor,
    textColor,
    innerRing,
    useMonogram,
    monogram,
    topText,
    bannerText,
    agingLevel,
  ]);

  if (!isOpen) return null;

  const handleSave = () => {
    const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`;
    onSaveLogo(
      dataUrl,
      logoName.trim() || 'Coat of Arms',
      agingLevel,
      bannerText.trim() || undefined,
    );
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl bg-white rounded-2xl border border-slate-200 p-5 space-y-4 max-h-[94vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-amber-700 shrink-0" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Coat of Arms, Heraldry &amp; Institution Seal Studio
              </h3>
              <p className="text-xs text-slate-500">
                Design a national coat of arms or ministry emblem with escutcheon divisions, crowns, supporters, icon line &amp; fill colors, and motto ribbons.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Templates Strip */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            Heraldic Coat of Arms &amp; Department Templates ({HERALDIC_TEMPLATES.length})
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
            {HERALDIC_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="shrink-0 whitespace-nowrap min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 flex items-center gap-2 text-xs font-semibold text-slate-800"
              >
                <span
                  className="w-3.5 h-3.5 rounded-sm border shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${tpl.field1Color} 50%, ${tpl.field2Color} 50%)`,
                    borderColor: tpl.borderColor,
                  }}
                />
                <span>{tpl.name}</span>
                <span className="text-[10px] text-slate-500 font-normal">({tpl.category})</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Live SVG Preview + Quick Tincture Bar */}
          <div className="lg:col-span-5 flex flex-col items-center justify-between p-5 bg-[#F1EFEA] border border-slate-200 rounded-xl space-y-4">
            <div
              className="w-64 h-64 flex items-center justify-center drop-shadow-md"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />

            <div className="w-full space-y-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  Coat of Arms / Seal Title
                </span>
                <input
                  type="text"
                  value={logoName}
                  onChange={(e) => setLogoName(e.target.value)}
                  placeholder="e.g. Great Arms of Rivonia"
                  className="w-full px-3 py-2 text-xs font-semibold text-center bg-white border border-slate-300 rounded-lg"
                />
              </label>

              {/* Quick Palette Presets */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1">
                  <Palette className="w-3 h-3" /> Quick Color Harmonies
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PALETTE_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setField1Color(p.f1);
                        setField2Color(p.f2);
                        setField3Color(p.f3);
                        setBorderColor(p.border);
                        setDivisionLineColor(p.border);
                        setIconStrokeColor(p.stroke);
                        setIconFillColor(p.fill);
                        setTopperColor(p.border);
                        setSupporterColor(p.border);
                        setTextColor(p.text);
                      }}
                      className="px-2 py-1 text-[11px] font-medium bg-white border border-slate-300 rounded hover:bg-slate-50 whitespace-nowrap"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Aging Slider */}
              <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-amber-950">
                    Archival Wear / Patina ({agingLevel}%)
                  </span>
                  <div className="flex gap-1">
                    {[
                      ['Mint', 0],
                      ['Aged', 45],
                      ['Ancient', 85],
                    ].map(([lbl, pct]) => (
                      <button
                        key={lbl as string}
                        type="button"
                        onClick={() => setAgingLevel(pct as number)}
                        className={`px-1.5 py-0.5 text-[10px] font-semibold rounded border ${
                          agingLevel === pct
                            ? 'bg-amber-900 text-white border-amber-900'
                            : 'bg-white text-amber-950 border-amber-300'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={agingLevel}
                  onChange={(e) => setAgingLevel(Number(e.target.value))}
                  className="w-full accent-amber-900 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Right: Granular Heraldic Controls */}
          <div className="lg:col-span-7 space-y-4">
            {/* 1. Shield / Escutcheon Shape */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700">1. Shield &amp; Frame Shape</span>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                {(
                  [
                    ['heater', 'Heater Shield'],
                    ['swiss', 'Swiss Crest'],
                    ['french', 'French Shield'],
                    ['shield', 'Pointed Shield'],
                    ['circle', 'Circle Seal'],
                    ['emblem', 'Rosette Seal'],
                    ['oval', 'Oval Escutcheon'],
                    ['octagon', 'Octagon'],
                    ['arch', 'Parliament Arch'],
                    ['diamond', 'Diamond'],
                    ['square', 'Square Plaque'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setShape(id)}
                    className={`min-h-[36px] px-2 py-1.5 text-[11px] font-semibold rounded-lg border whitespace-nowrap truncate ${
                      shape === id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Field Division & Field Colors */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700">
                  2. Shield Division, Lines &amp; Field Colours
                </span>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={innerRing}
                    onChange={(e) => setInnerRing(e.target.checked)}
                  />
                  Double Inner Line
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {(
                  [
                    ['solid', 'Solid'],
                    ['per_pale', 'Split Vert.'],
                    ['per_fess', 'Split Horiz.'],
                    ['quartered', 'Quartered'],
                    ['chevron', 'Chevron'],
                    ['saltire', 'Saltire X'],
                    ['bend', 'Diagonal'],
                    ['tricolor_v', 'Tricolor V'],
                    ['tricolor_h', 'Tricolor H'],
                    ['chief', 'Top Chief'],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDivision(id)}
                    className={`min-h-[32px] px-2 py-1 text-[11px] font-semibold rounded border whitespace-nowrap ${
                      division === id
                        ? 'bg-amber-900 text-white border-amber-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
                <label className="flex items-center gap-1.5 text-[11px] text-slate-700">
                  <input type="color" value={field1Color} onChange={(e) => setField1Color(e.target.value)} className="w-7 h-7 rounded cursor-pointer shrink-0" />
                  Field 1
                </label>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-700">
                  <input type="color" value={field2Color} onChange={(e) => setField2Color(e.target.value)} className="w-7 h-7 rounded cursor-pointer shrink-0" />
                  Field 2
                </label>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-700">
                  <input type="color" value={field3Color} onChange={(e) => setField3Color(e.target.value)} className="w-7 h-7 rounded cursor-pointer shrink-0" />
                  Field 3
                </label>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-700">
                  <input type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer shrink-0" />
                  Outer Line
                </label>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-700">
                  <input type="color" value={divisionLineColor} onChange={(e) => setDivisionLineColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer shrink-0" />
                  Split Line
                </label>
                <label className="block space-y-0.5 text-[11px] text-slate-700">
                  <span>Line Wt: {borderWidth}px</span>
                  <input
                    type="range"
                    min={1}
                    max={9}
                    value={borderWidth}
                    onChange={(e) => setBorderWidth(Number(e.target.value))}
                    className="w-full accent-slate-900"
                  />
                </label>
              </div>
            </div>

            {/* 3. Central Icon, Line Color & Inside Fill Color */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700">
                  3. Central Icon, Lines &amp; Inside Fill ({BUILTIN_ICON_LIBRARY.length} Icons)
                </span>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useSecondaryCharge}
                      onChange={(e) => setUseSecondaryCharge(e.target.checked)}
                    />
                    Corner Quarter Icons
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useMonogram}
                      onChange={(e) => setUseMonogram(e.target.checked)}
                    />
                    Monogram
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {useMonogram ? (
                  <input
                    type="text"
                    maxLength={3}
                    value={monogram}
                    onChange={(e) => setMonogram(e.target.value.toUpperCase())}
                    placeholder="Initials (e.g. CR)"
                    className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setPickerTarget('primary')}
                    className="min-h-[40px] flex items-center justify-between px-3 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2 text-xs font-semibold text-slate-900 truncate">
                      <GameIcon iconId={iconId} className="w-4 h-4 shrink-0" />
                      {iconDef.label}
                    </span>
                    <span className="text-[11px] font-semibold text-amber-800 shrink-0 ml-2">
                      Main Icon
                    </span>
                  </button>
                )}

                {useSecondaryCharge && !useMonogram && (
                  <button
                    type="button"
                    onClick={() => setPickerTarget('secondary')}
                    className="min-h-[40px] flex items-center justify-between px-3 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2 text-xs font-semibold text-slate-900 truncate">
                      <GameIcon iconId={secondaryIconId || BUILTIN_ICON_LIBRARY[1].id} className="w-4 h-4 shrink-0" />
                      {secondaryIconDef.label}
                    </span>
                    <span className="text-[11px] font-semibold text-amber-800 shrink-0 ml-2">
                      Corner Icon
                    </span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center pt-1">
                <label className="flex items-center gap-1.5 text-[11px] text-slate-700">
                  <input type="color" value={iconStrokeColor} onChange={(e) => setIconStrokeColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer shrink-0" />
                  Icon Lines
                </label>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-700">
                  <input type="color" value={iconFillColor} onChange={(e) => setIconFillColor(e.target.value)} className="w-7 h-7 rounded cursor-pointer shrink-0" />
                  Icon Inside
                </label>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={iconFillEnabled}
                    onChange={(e) => setIconFillEnabled(e.target.checked)}
                  />
                  Fill Inside
                </label>
                <label className="block space-y-0.5 text-[11px] text-slate-700">
                  <span>Line: {iconStrokeWidth}</span>
                  <input
                    type="range"
                    min={1}
                    max={3.5}
                    step={0.2}
                    value={iconStrokeWidth}
                    onChange={(e) => setIconStrokeWidth(Number(e.target.value))}
                    className="w-full accent-slate-900"
                  />
                </label>
                <div className="flex gap-1">
                  {(['sm', 'md', 'lg'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setIconScalePreset(sz)}
                      className={`flex-1 py-1 text-[10px] font-bold uppercase rounded border ${
                        iconScalePreset === sz
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Crowns / Toppers & Flanking Supporters */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Crown className="w-3.5 h-3.5 text-amber-700" />
                4. Crown / Crest Topper &amp; Flanking Supporters
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <select
                    value={topper}
                    onChange={(e) => setTopper(e.target.value as CrestTopper)}
                    className="flex-1 px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="imperial_crown">Imperial Arch Crown</option>
                    <option value="royal_coronet">Royal Coronet</option>
                    <option value="mural_crown">City Mural Battlement</option>
                    <option value="civic_star">Sovereign Star</option>
                    <option value="radiant_sun">Radiant Sunburst</option>
                    <option value="winged_crest">Winged Emblem</option>
                    <option value="crossed_swords">Crossed Swords</option>
                    <option value="scales_crest">Judicial Scales</option>
                    <option value="laurel_crest">Laurel Crest</option>
                    <option value="none">No Topper</option>
                  </select>
                  <input
                    type="color"
                    title="Crown / Topper Color"
                    value={topperColor}
                    onChange={(e) => setTopperColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer shrink-0"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={supporter}
                    onChange={(e) => setSupporter(e.target.value as SupporterStyle)}
                    className="flex-1 px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="laurel_wreath">Laurel Wreath Supporters</option>
                    <option value="oak_branches">Oak Leaf Branches</option>
                    <option value="olive_branches">Olive Peace Branches</option>
                    <option value="wings">Heraldic Wings</option>
                    <option value="heraldic_scrolls">Royal Mantle Scrolls</option>
                    <option value="crossed_banners">Crossed State Banners</option>
                    <option value="swords_behind">Crossed Sabres Behind</option>
                    <option value="double_stars">Rank Stars Flank</option>
                    <option value="none">No Supporters</option>
                  </select>
                  <input
                    type="color"
                    title="Supporter Color"
                    value={supporterColor}
                    onChange={(e) => setSupporterColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer shrink-0"
                  />
                </div>
              </div>
            </div>

            {/* 5. Header Text & Motto Scroll */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
              <span className="text-xs font-bold text-slate-700 block">
                5. Inscription &amp; Motto Banner
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-600">Top Header</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      maxLength={26}
                      value={topText}
                      onChange={(e) => setTopText(e.target.value)}
                      placeholder="Header text"
                      className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                    <input
                      type="color"
                      title="Top Text Color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer shrink-0"
                    />
                  </div>
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-600">Motto Text</span>
                  <input
                    type="text"
                    maxLength={26}
                    value={bannerText}
                    onChange={(e) => setBannerText(e.target.value)}
                    placeholder="e.g. PROTECT & SERVE"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </label>

                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-600 block">Ribbon &amp; Colors</span>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={bannerStyle}
                      onChange={(e) => setBannerStyle(e.target.value as BannerStyle)}
                      className="flex-1 min-w-0 px-2 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="ribbon">Scroll Ribbon</option>
                      <option value="plaque">Plaque</option>
                      <option value="curved">Curved</option>
                      <option value="none">Hidden</option>
                    </select>
                    <input
                      type="color"
                      title="Ribbon Fill"
                      value={bannerBgColor}
                      onChange={(e) => setBannerBgColor(e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer shrink-0"
                    />
                    <input
                      type="color"
                      title="Motto Text Color"
                      value={bannerTextColor}
                      onChange={(e) => setBannerTextColor(e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer shrink-0"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            Save &amp; Apply {mode === 'coat_of_arms' ? 'Coat of Arms' : 'Crest / Seal'}
          </button>
        </div>

        <IconPickerModal
          isOpen={pickerTarget !== null}
          selectedIconId={pickerTarget === 'secondary' ? secondaryIconId : iconId}
          onSelect={(id) => {
            if (pickerTarget === 'secondary') {
              setSecondaryIconId(id);
            } else {
              setIconId(id);
            }
          }}
          onClose={() => setPickerTarget(null)}
          title={
            pickerTarget === 'secondary'
              ? 'Pick Secondary Corner Charge'
              : 'Pick Central Coat of Arms Icon'
          }
        />
      </div>
    </div>
  );
};
