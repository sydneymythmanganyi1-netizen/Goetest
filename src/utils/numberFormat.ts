import { CountryStatsProfile, VariableColorRule, VariableDef } from '../types/game';

/**
 * Formats large integer/decimal figures cleanly into K / M / Bn / Tr notation.
 */
export const formatNumberCompact = (raw: number): string => {
  if (!Number.isFinite(raw)) return String(raw);
  const abs = Math.abs(raw);
  const sign = raw < 0 ? '-' : '';
  const fmt = (n: number) => {
    const fixed = n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2);
    return fixed.replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
  };
  if (abs >= 1e12) return `${sign}${fmt(abs / 1e12)}Tr`;
  if (abs >= 1e9) return `${sign}${fmt(abs / 1e9)}Bn`;
  if (abs >= 1e6) return `${sign}${fmt(abs / 1e6)}M`;
  if (abs >= 1e3) return `${sign}${fmt(abs / 1e3)}K`;
  return String(raw);
};

/**
 * Formats any state variable value respecting compact / currency display rules.
 * Never injects a hardcoded '$'; uses configured currencySymbol/currencyCode if supplied.
 */
export const formatVariableDisplay = (
  val: number | string | boolean | undefined,
  def?: VariableDef,
  countryProfile?: CountryStatsProfile,
): string => {
  const actual = val ?? def?.initialValue ?? '';
  if (typeof actual === 'boolean') return actual ? 'Yes' : 'No';
  if (typeof actual !== 'number') return String(actual);
  const mode = def?.numberFormat || 'raw';
  if (mode === 'compact') return formatNumberCompact(actual);
  if (mode === 'currency') {
    const sym = countryProfile?.currencySymbol?.trim() || '';
    const code = countryProfile?.currencyCode?.trim() || '';
    const numStr = formatNumberCompact(actual);
    if (sym) return `${sym}${numStr}`;
    if (code) return `${numStr} ${code}`;
    return numStr;
  }
  return String(actual);
};

/**
 * Resolves the first matching conditional color rule for a numeric variable.
 */
export const getVariableRuleColor = (
  val: number | string | boolean | undefined,
  def?: VariableDef,
): string | undefined => {
  if (!def || def.type !== 'number' || !def.colorRules || def.colorRules.length === 0) {
    return undefined;
  }
  const num = Number(val ?? def.initialValue ?? 0);
  if (!Number.isFinite(num)) return undefined;
  for (const rule of def.colorRules) {
    if (matchesRule(num, rule)) return rule.color;
  }
  return undefined;
};

const matchesRule = (num: number, rule: VariableColorRule): boolean => {
  switch (rule.op) {
    case 'lt':
      return num < rule.value;
    case 'lte':
      return num <= rule.value;
    case 'eq':
      return num === rule.value;
    case 'gte':
      return num >= rule.value;
    case 'gt':
      return num > rule.value;
    default:
      return false;
  }
};

/**
 * Computes percentage (0..100) for variable progress bar lines based on min/max.
 */
export const getVariableProgressPct = (
  val: number | string | boolean | undefined,
  def?: VariableDef,
): number => {
  if (!def || def.type !== 'number') return 0;
  const num = Number(val ?? def.initialValue ?? 0);
  const min = def.min ?? 0;
  const max = def.max ?? 100;
  if (max <= min) return 0;
  return Math.max(0, Math.min(100, Math.round(((num - min) / (max - min)) * 100)));
};

/**
 * Formats GDP/Billions amounts without any hardcoded '$' symbol.
 */
export const formatBillionsAmount = (
  amountBillions: number | undefined,
  profile?: { currencySymbol?: string; currencyCode?: string },
): string => {
  const num = Number.isFinite(Number(amountBillions)) ? Number(amountBillions) : 248;
  const sym = profile?.currencySymbol?.trim() || '';
  const code = profile?.currencyCode?.trim() || '';
  if (sym) return `${sym}${num}B`;
  if (code) return `${num}B ${code}`;
  return `${num}B`;
};
