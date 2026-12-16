import React from 'react';
import { CustomIconItem } from '../types/game';
import { ICON_PART2_LIBRARY, ExtendedIconCategory } from './iconsPart2';

export type IconCategory = ExtendedIconCategory;

export const ICON_CATEGORIES: IconCategory[] = [
  'Money',
  'Treasury',
  'Defence',
  'Justice',
  'Human Emotions',
  'Politics',
  'Security',
  'Intelligence',
  'Diplomacy & Treaties',
  'Industry & Energy',
  'Royalty & Heraldry',
  'Science & Space',
  'Transport & Logistics',
  'Society & Civic',
  'Food',
  'Health',
  'Education',
  'Media & Heritage',
];

export interface LibraryIconDef {
  id: string;
  label: string;
  category: IconCategory;
  svgPath: string;
}

const CORE_ICON_LIBRARY: LibraryIconDef[] = [
  // =========================================================================
  // 1. MONEY (28)
  // =========================================================================
  {
    id: 'eco_coins',
    label: 'Gold Coins',
    category: 'Money',
    svgPath:
      '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>',
  },
  {
    id: 'eco_banknote',
    label: 'Paper Currency',
    category: 'Money',
    svgPath:
      '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  },
  {
    id: 'mon_dollar',
    label: 'Dollar Reserve',
    category: 'Money',
    svgPath:
      '<line x1="12" y1="2" x2="12" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  },
  {
    id: 'mon_euro',
    label: 'Euro Currency',
    category: 'Money',
    svgPath:
      '<path d="M4 10h12"/><path d="M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/>',
  },
  {
    id: 'mon_pound',
    label: 'Sterling Pound',
    category: 'Money',
    svgPath:
      '<path d="M18 7c0-5.333-8-5.333-8 0"/><path d="M10 7v14"/><path d="M6 21h12"/><path d="M6 13h10"/>',
  },
  {
    id: 'mon_yen',
    label: 'Yen / Yuan',
    category: 'Money',
    svgPath:
      '<path d="M12 9.5V21m0-11.5L6 3m6 6.5L18 3"/><path d="M6 15h12"/><path d="M6 11h12"/>',
  },
  {
    id: 'mon_wallet',
    label: 'Minister Wallet',
    category: 'Money',
    svgPath:
      '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  },
  {
    id: 'mon_card',
    label: 'State Credit Line',
    category: 'Money',
    svgPath:
      '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>',
  },
  {
    id: 'mon_piggy',
    label: 'National Savings',
    category: 'Money',
    svgPath:
      '<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/>',
  },
  {
    id: 'mon_receipt',
    label: 'Fiscal Receipt',
    category: 'Money',
    svgPath:
      '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/>',
  },
  {
    id: 'mon_cash_stack',
    label: 'Cash Reserves',
    category: 'Money',
    svgPath:
      '<rect x="3" y="5" width="18" height="10" rx="2"/><path d="M5 18h14"/><path d="M7 21h10"/><circle cx="12" cy="10" r="2"/>',
  },
  {
    id: 'mon_moneybag',
    label: 'Bribe / Slush Fund',
    category: 'Money',
    svgPath:
      '<path d="M9 5h6l-1 3h-4L9 5Z"/><path d="M10 8c-3.5 1.5-6 4.5-6 8a5 5 0 0 0 5 5h6a5 5 0 0 0 5-5c0-3.5-2.5-6.5-6-8Z"/><path d="M12 12v5"/><path d="M10 14h4"/>',
  },
  {
    id: 'mon_gold_bars',
    label: 'Gold Bullion',
    category: 'Money',
    svgPath:
      '<polygon points="6 14 10 14 11 19 5 19"/><polygon points="14 14 18 14 19 19 13 19"/><polygon points="10 7 14 7 15 12 9 12"/>',
  },
  {
    id: 'mon_diamond_val',
    label: 'Luxury Asset',
    category: 'Money',
    svgPath:
      '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M2 9h20"/><path d="M12 3v19"/>',
  },
  {
    id: 'mon_exchange',
    label: 'Currency Exchange',
    category: 'Money',
    svgPath:
      '<path d="M16 3h5v5"/><path d="M21 3 14 10"/><path d="M8 21H3v-5"/><path d="m3 21 7-7"/><circle cx="12" cy="12" r="3"/>',
  },
  {
    id: 'mon_loan',
    label: 'Sovereign Loan',
    category: 'Money',
    svgPath:
      '<path d="M12 2v10"/><path d="m8 8 4 4 4-4"/><rect x="3" y="15" width="18" height="6" rx="2"/>',
  },
  {
    id: 'mon_profit',
    label: 'Trade Surplus',
    category: 'Money',
    svgPath:
      '<path d="M3 20h18"/><rect x="5" y="12" width="3" height="8"/><rect x="10.5" y="8" width="3" height="12"/><rect x="16" y="4" width="3" height="16"/>',
  },
  {
    id: 'mon_loss',
    label: 'Market Crash',
    category: 'Money',
    svgPath:
      '<path d="M3 20h18"/><rect x="5" y="5" width="3" height="15"/><rect x="10.5" y="10" width="3" height="10"/><rect x="16" y="14" width="3" height="6"/>',
  },
  {
    id: 'mon_dividend',
    label: 'Dividend Share',
    category: 'Money',
    svgPath:
      '<circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/><line x1="19" y1="5" x2="5" y2="19"/>',
  },
  {
    id: 'mon_price_tag',
    label: 'Price Controls',
    category: 'Money',
    svgPath:
      '<path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/>',
  },
  {
    id: 'mon_mint',
    label: 'Royal Mint',
    category: 'Money',
    svgPath:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 9v6"/><path d="M10 11h4"/>',
  },
  {
    id: 'mon_atm',
    label: 'Cash Dispenser',
    category: 'Money',
    svgPath:
      '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="6" y1="8" x2="18" y2="8"/><rect x="8" y="8" width="8" height="10" rx="1"/>',
  },
  {
    id: 'mon_check',
    label: 'Treasury Cheque',
    category: 'Money',
    svgPath:
      '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h6"/><path d="M6 14h12"/>',
  },
  {
    id: 'mon_scale_money',
    label: 'Wealth Balance',
    category: 'Money',
    svgPath:
      '<path d="M12 3v18"/><path d="M5 7h14"/><circle cx="6" cy="14" r="3"/><circle cx="18" cy="14" r="3"/>',
  },
  {
    id: 'mon_crypto',
    label: 'Digital Ledger',
    category: 'Money',
    svgPath:
      '<path d="M7 5h7a3 3 0 0 1 0 6H7V5Z"/><path d="M7 11h8a3 3 0 0 1 0 6H7v-6Z"/><line x1="10" y1="2" x2="10" y2="5"/><line x1="10" y1="17" x2="10" y2="20"/>',
  },
  {
    id: 'mon_salary',
    label: 'Payroll Expense',
    category: 'Money',
    svgPath:
      '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6"/><circle cx="18" cy="17" r="4"/><path d="M18 15v4"/><path d="M16 17h4"/>',
  },
  {
    id: 'mon_bribe_hand',
    label: 'Payoff Hand',
    category: 'Money',
    svgPath:
      '<path d="M2 15h8l4 3h6a2 2 0 0 1 0 4H9l-7-3v-4Z"/><circle cx="15" cy="7" r="3"/>',
  },
  {
    id: 'mon_coin_drop',
    label: 'Subsidy Grant',
    category: 'Money',
    svgPath:
      '<circle cx="12" cy="7" r="4"/><path d="M12 13v8"/><path d="m8 17 4 4 4-4"/>',
  },

  // =========================================================================
  // 2. TREASURY (26)
  // =========================================================================
  {
    id: 'ppl_building',
    label: 'Central Treasury',
    category: 'Treasury',
    svgPath:
      '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
  },
  {
    id: 'eco_trend_up',
    label: 'GDP Expansion',
    category: 'Treasury',
    svgPath:
      '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  },
  {
    id: 'eco_trend_down',
    label: 'Fiscal Deficit',
    category: 'Treasury',
    svgPath:
      '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
  },
  {
    id: 'eco_percent',
    label: 'Tax & Tariff Rate',
    category: 'Treasury',
    svgPath:
      '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  },
  {
    id: 'eco_pie',
    label: 'National Budget',
    category: 'Treasury',
    svgPath:
      '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
  },
  {
    id: 'eco_factory',
    label: 'Industrial Output',
    category: 'Treasury',
    svgPath:
      '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/>',
  },
  {
    id: 'tr_vault',
    label: 'Treasury Vault',
    category: 'Treasury',
    svgPath:
      '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="12" cy="12" r="4"/><path d="M12 8v8"/><path d="M8 12h8"/>',
  },
  {
    id: 'tr_bond',
    label: 'Government Bond',
    category: 'Treasury',
    svgPath:
      '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10"/><path d="M7 12h6"/><circle cx="16" cy="15" r="2"/>',
  },
  {
    id: 'tr_ledger',
    label: 'Public Ledger',
    category: 'Treasury',
    svgPath:
      '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h8"/><path d="M8 11h8"/>',
  },
  {
    id: 'tr_audit',
    label: 'Treasury Audit',
    category: 'Treasury',
    svgPath:
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><circle cx="11" cy="14" r="3"/><path d="m15 18-1.8-1.8"/>',
  },
  {
    id: 'tr_bank',
    label: 'Central Bank',
    category: 'Treasury',
    svgPath:
      '<polygon points="12 2 21 7 3 7"/><line x1="5" y1="7" x2="5" y2="18"/><line x1="9.5" y1="7" x2="9.5" y2="18"/><line x1="14.5" y1="7" x2="14.5" y2="18"/><line x1="19" y1="7" x2="19" y2="18"/><line x1="2" y1="21" x2="22" y2="21"/>',
  },
  {
    id: 'tr_calculator',
    label: 'Budget Estimator',
    category: 'Treasury',
    svgPath:
      '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><path d="M8 10h2"/><path d="M14 10h2"/><path d="M8 14h2"/><path d="M14 14h2"/><path d="M8 18h2"/><path d="M14 18h2"/>',
  },
  {
    id: 'tr_inflation',
    label: 'Inflation Spike',
    category: 'Treasury',
    svgPath:
      '<path d="M3 17l6-6 4 4 8-8"/><path d="M17 7h4v4"/><path d="M12 2v3"/><path d="M7 3l1 2"/>',
  },
  {
    id: 'tr_tariff',
    label: 'Customs & Duty',
    category: 'Treasury',
    svgPath:
      '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8V5a5 5 0 0 1 10 0v3"/><path d="M12 12v4"/>',
  },
  {
    id: 'tr_reserve_fund',
    label: 'Sovereign Fund',
    category: 'Treasury',
    svgPath:
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v8"/><path d="M9.5 10.5c0-1 1-1.5 2.5-1.5s2.5.5 2.5 1.5-1 1.5-2.5 1.5-2.5.5-2.5 1.5 1 1.5 2.5 1.5 2.5-.5 2.5-1.5"/>',
  },
  {
    id: 'tr_debt_clock',
    label: 'National Debt',
    category: 'Treasury',
    svgPath:
      '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/><path d="m17 3 3 3"/><path d="m7 3-3 3"/>',
  },
  {
    id: 'tr_stimulus',
    label: 'Stimulus Package',
    category: 'Treasury',
    svgPath:
      '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13"/><path d="M3 13h18"/><path d="M12 8c-2-3-6-3-6 0h6Zm0 0c2-3 6-3 6 0h-6Z"/>',
  },
  {
    id: 'tr_austerity',
    label: 'Budget Cuts',
    category: 'Treasury',
    svgPath:
      '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>',
  },
  {
    id: 'tr_oil_revenue',
    label: 'Commodity Revenue',
    category: 'Treasury',
    svgPath:
      '<rect x="6" y="4" width="12" height="16" rx="2"/><line x1="5" y1="9" x2="19" y2="9"/><line x1="5" y1="15" x2="19" y2="15"/>',
  },
  {
    id: 'tr_imf',
    label: 'Monetary Fund',
    category: 'Treasury',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10"/>',
  },
  {
    id: 'tr_sanction',
    label: 'Financial Freeze',
    category: 'Treasury',
    svgPath:
      '<circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/><path d="M12 7v10"/>',
  },
  {
    id: 'inf_bolt',
    label: 'Energy Utility',
    category: 'Treasury',
    svgPath: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  },
  {
    id: 'inf_flame',
    label: 'Fuel & Gas',
    category: 'Treasury',
    svgPath:
      '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  },
  {
    id: 'inf_train',
    label: 'Public Rail',
    category: 'Treasury',
    svgPath:
      '<rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/>',
  },
  {
    id: 'inf_wrench',
    label: 'Public Works',
    category: 'Treasury',
    svgPath:
      '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  },
  {
    id: 'dip_ship',
    label: 'Maritime Customs',
    category: 'Treasury',
    svgPath:
      '<path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/>',
  },

  // =========================================================================
  // 3. JUSTICE (28)
  // =========================================================================
  {
    id: 'jus_scales',
    label: 'Justice Scales',
    category: 'Justice',
    svgPath:
      '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  },
  {
    id: 'jus_gavel',
    label: 'Court Gavel',
    category: 'Justice',
    svgPath:
      '<path d="m14 13-7.5 7.5c-.83.83-2.17.83-3 0a2.12 2.12 0 0 1 0-3L11 10"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/>',
  },
  {
    id: 'jus_landmark',
    label: 'Supreme Court',
    category: 'Justice',
    svgPath:
      '<line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
  },
  {
    id: 'jus_scroll',
    label: 'Constitution Scroll',
    category: 'Justice',
    svgPath:
      '<path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/>',
  },
  {
    id: 'jus_book',
    label: 'Statute Code',
    category: 'Justice',
    svgPath:
      '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M9 7h6"/><path d="M9 11h6"/>',
  },
  {
    id: 'jus_key',
    label: 'Executive Key',
    category: 'Justice',
    svgPath:
      '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
  },
  {
    id: 'jus_stamp',
    label: 'Judicial Seal Stamp',
    category: 'Justice',
    svgPath:
      '<path d="M5 22h14"/><path d="M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77Z"/><path d="M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.66 0-3 1-3 3s1 2 1 3.5V13"/>',
  },
  {
    id: 'jus_bars',
    label: 'Detention Bars',
    category: 'Justice',
    svgPath:
      '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="8" y1="3" x2="8" y2="21"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="16" y1="3" x2="16" y2="21"/>',
  },
  {
    id: 'jus_handcuffs',
    label: 'Arrest / Custody',
    category: 'Justice',
    svgPath:
      '<circle cx="7" cy="15" r="4"/><circle cx="17" cy="15" r="4"/><path d="M9.5 12 12 8l2.5 4"/><path d="M12 5v3"/>',
  },
  {
    id: 'jus_verdict',
    label: 'Guilty / Verdict',
    category: 'Justice',
    svgPath:
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="m9 15 2 2 4-4"/>',
  },
  {
    id: 'jus_pardon',
    label: 'Royal Pardon',
    category: 'Justice',
    svgPath:
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  },
  {
    id: 'jus_witness',
    label: 'Witness Stand',
    category: 'Justice',
    svgPath:
      '<circle cx="12" cy="6" r="3"/><path d="M6 15h12l-1 6H7l-1-6Z"/><path d="M8 15v-2a4 4 0 0 1 8 0v2"/>',
  },
  {
    id: 'jus_jury',
    label: 'Jury Panel',
    category: 'Justice',
    svgPath:
      '<circle cx="7" cy="8" r="2.5"/><circle cx="12" cy="8" r="2.5"/><circle cx="17" cy="8" r="2.5"/><path d="M4 18v-2a3 3 0 0 1 6 0v2"/><path d="M9 18v-2a3 3 0 0 1 6 0v2"/><path d="M14 18v-2a3 3 0 0 1 6 0v2"/>',
  },
  {
    id: 'jus_subpoena',
    label: 'Court Subpoena',
    category: 'Justice',
    svgPath:
      '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M9 7h6"/><path d="M9 11h6"/><path d="M9 15h4"/><circle cx="15" cy="17" r="2"/>',
  },
  {
    id: 'jus_oath',
    label: 'Sworn Oath',
    category: 'Justice',
    svgPath:
      '<path d="M7 11V5a1.5 1.5 0 0 1 3 0v5"/><path d="M10 10V4a1.5 1.5 0 0 1 3 0v6"/><path d="M13 10V5a1.5 1.5 0 0 1 3 0v5"/><path d="M16 11V7a1.5 1.5 0 0 1 3 0v7a6 6 0 0 1-12 0v-3"/>',
  },
  {
    id: 'jus_blindfold',
    label: 'Impartial Law',
    category: 'Justice',
    svgPath:
      '<rect x="4" y="8" width="16" height="5" rx="2"/><path d="M12 3v5"/><path d="M8 17h8"/><path d="M12 13v8"/>',
  },
  {
    id: 'jus_contract_law',
    label: 'Treaty & Contract',
    category: 'Justice',
    svgPath:
      '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M8 13h8"/><path d="M8 17h4"/>',
  },
  {
    id: 'jus_appeal',
    label: 'Court Appeal',
    category: 'Justice',
    svgPath:
      '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/>',
  },
  {
    id: 'jus_amnesty',
    label: 'General Amnesty',
    category: 'Justice',
    svgPath:
      '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-5"/>',
  },
  {
    id: 'jus_fine',
    label: 'Judicial Fine',
    category: 'Justice',
    svgPath:
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M12 10v8"/><path d="M14.5 11.5h-3a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3h-3"/>',
  },
  {
    id: 'jus_tribunal',
    label: 'Special Tribunal',
    category: 'Justice',
    svgPath:
      '<path d="M3 20h18"/><path d="M5 16h14l-1-9H6l-1 9Z"/><circle cx="12" cy="4" r="1.5"/>',
  },
  {
    id: 'jus_rights',
    label: 'Civil Rights',
    category: 'Justice',
    svgPath:
      '<path d="M12 2a5 5 0 0 1 5 5v3H7V7a5 5 0 0 1 5-5Z"/><rect x="4" y="10" width="16" height="11" rx="2"/>',
  },
  {
    id: 'jus_patent',
    label: 'Charter Grant',
    category: 'Justice',
    svgPath:
      '<circle cx="12" cy="10" r="6"/><path d="M9 15v7l3-2 3 2v-7"/>',
  },
  {
    id: 'jus_evidence',
    label: 'Forensic Evidence',
    category: 'Justice',
    svgPath:
      '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><path d="M11 8v6"/><path d="M8 11h6"/>',
  },
  {
    id: 'jus_ban',
    label: 'Injunction / Ban',
    category: 'Justice',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  },
  {
    id: 'jus_parole',
    label: 'Prison Release',
    category: 'Justice',
    svgPath:
      '<rect x="3" y="11" width="14" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  },
  {
    id: 'jus_supreme_bench',
    label: 'High Bench',
    category: 'Justice',
    svgPath:
      '<rect x="2" y="12" width="20" height="8" rx="1"/><path d="M6 12V7"/><path d="M12 12V5"/><path d="M18 12V7"/>',
  },
  {
    id: 'jus_magistrate',
    label: 'Magistrate Crest',
    category: 'Justice',
    svgPath:
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M8 11h8"/><path d="M12 7v9"/>',
  },

  // =========================================================================
  // 4. HUMAN EMOTIONS (28)
  // =========================================================================
  {
    id: 'emo_happy',
    label: 'Joy / Contentment',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  },
  {
    id: 'emo_laugh',
    label: 'Euphoria / Laugh',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M8 13h8a4 4 0 0 1-8 0Z"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  },
  {
    id: 'emo_neutral',
    label: 'Stoic / Neutral',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><line x1="8" y1="15" x2="16" y2="15"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  },
  {
    id: 'emo_sad',
    label: 'Grief / Sorrow',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  },
  {
    id: 'emo_angry',
    label: 'Anger / Outrage',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><path d="m7.5 8 3 2"/><path d="m16.5 8-3 2"/>',
  },
  {
    id: 'emo_shocked',
    label: 'Shock / Panic',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="15.5" r="2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  },
  {
    id: 'emo_suspicious',
    label: 'Suspicion / Doubt',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M8 15h8"/><path d="M8 9h3"/><path d="M14 10h2"/>',
  },
  {
    id: 'emo_cry',
    label: 'Mourning / Tears',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><path d="M9 11v2"/><path d="M15 9.01h.01"/>',
  },
  {
    id: 'emo_love',
    label: 'Compassion / Love',
    category: 'Human Emotions',
    svgPath:
      '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  },
  {
    id: 'emo_heartbreak',
    label: 'Betrayal / Heartbreak',
    category: 'Human Emotions',
    svgPath:
      '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="m12 5-2 4 3 3-2 4"/>',
  },
  {
    id: 'emo_hope',
    label: 'Hope / Dawn',
    category: 'Human Emotions',
    svgPath:
      '<path d="M12 2v4"/><path d="m4.93 7.93 2.83 2.83"/><path d="M2 16h20"/><path d="m19.07 7.93-2.83 2.83"/><path d="M16 16a4 4 0 0 0-8 0"/>',
  },
  {
    id: 'emo_fear',
    label: 'Fear / Anxiety',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M8 16q2-2 4 0t4 0"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="9" r="1"/>',
  },
  {
    id: 'emo_smirk',
    label: 'Cynicism / Smirk',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M9 15q4 1 7-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  },
  {
    id: 'emo_pride',
    label: 'Pride / Honour',
    category: 'Human Emotions',
    svgPath:
      '<polygon points="12 2 15 9 22 9 16.5 14 18.5 21 12 17 5.5 21 7.5 14 2 9 9 9"/>',
  },
  {
    id: 'emo_calm',
    label: 'Serenity / Peace',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M8 14c1 1.5 2.5 2 4 2s3-.5 4-2"/><path d="M7.5 10c1-1 2-1 3 0"/><path d="M13.5 10c1-1 2-1 3 0"/>',
  },
  {
    id: 'emo_stress',
    label: 'Stress / Burnout',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="13" r="8"/><path d="M9 16h6"/><path d="M8 11h2"/><path d="M14 11h2"/><path d="m10 2-2 3h4l-2 3"/>',
  },
  {
    id: 'emo_rage',
    label: 'Fury / Rebellion',
    category: 'Human Emotions',
    svgPath:
      '<polygon points="13 2 3 14 11 14 10 22 21 9 13 9"/>',
  },
  {
    id: 'emo_empathy',
    label: 'Solidarity / Empathy',
    category: 'Human Emotions',
    svgPath:
      '<path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 15 6 6"/>',
  },
  {
    id: 'emo_exhausted',
    label: 'Insomnia / Fatigue',
    category: 'Human Emotions',
    svgPath:
      '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M15 4h4l-4 4h4"/>',
  },
  {
    id: 'emo_resolve',
    label: 'Determination',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  },
  {
    id: 'emo_shame',
    label: 'Regret / Remorse',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M8 11l3 1"/><path d="M16 11l-3 1"/><path d="M9 16h6"/>',
  },
  {
    id: 'emo_ambition',
    label: 'Ambition / Drive',
    category: 'Human Emotions',
    svgPath:
      '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
  },
  {
    id: 'emo_loyalty',
    label: 'Devoted Loyalty',
    category: 'Human Emotions',
    svgPath:
      '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/><path d="m9.5 11.5 2 2 3.5-3.5"/>',
  },
  {
    id: 'emo_envy',
    label: 'Envy / Rivalry',
    category: 'Human Emotions',
    svgPath:
      '<path d="M2 12s3-6 10-6 10 6 10 6-3 6-10 6-10-6-10-6Z"/><circle cx="15" cy="12" r="2.5"/>',
  },
  {
    id: 'emo_inspire',
    label: 'Inspiration',
    category: 'Human Emotions',
    svgPath:
      '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>',
  },
  {
    id: 'emo_mind',
    label: 'Mental Clarity',
    category: 'Human Emotions',
    svgPath:
      '<path d="M12 4.5a4.5 4.5 0 0 0-4.5 4.5c0 1.4.6 2.6 1.5 3.5V16h6v-3.5c.9-.9 1.5-2.1 1.5-3.5A4.5 4.5 0 0 0 12 4.5Z"/><path d="M10 19h4"/>',
  },
  {
    id: 'emo_doubt',
    label: 'Uncertainty',
    category: 'Human Emotions',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  },
  {
    id: 'emo_applause',
    label: 'Morale Boost',
    category: 'Human Emotions',
    svgPath:
      '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
  },

  // =========================================================================
  // 5. POLITICS (30)
  // =========================================================================
  {
    id: 'ppl_users',
    label: 'Citizens / Electorate',
    category: 'Politics',
    svgPath:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  },
  {
    id: 'ppl_check',
    label: 'Approval Rating',
    category: 'Politics',
    svgPath:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
  },
  {
    id: 'ppl_crown',
    label: 'Sovereign Crown',
    category: 'Politics',
    svgPath: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/>',
  },
  {
    id: 'ppl_handshake',
    label: 'Coalition Pact',
    category: 'Politics',
    svgPath:
      '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
  },
  {
    id: 'ppl_briefcase',
    label: 'Cabinet Portfolio',
    category: 'Politics',
    svgPath:
      '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  },
  {
    id: 'ppl_union',
    label: 'Labor Movement',
    category: 'Politics',
    svgPath:
      '<path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  },
  {
    id: 'ppl_home',
    label: 'Civic Housing',
    category: 'Politics',
    svgPath:
      '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  },
  {
    id: 'ppl_speech',
    label: 'Assembly Debate',
    category: 'Politics',
    svgPath:
      '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  },
  {
    id: 'jus_ballot',
    label: 'Ballot Box',
    category: 'Politics',
    svgPath:
      '<path d="M22 10v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10"/><path d="M4 10 7 4h10l3 6"/><path d="M8 10h8"/><path d="m9 15 2 2 4-4"/>',
  },
  {
    id: 'dip_globe',
    label: 'Foreign Diplomacy',
    category: 'Politics',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  },
  {
    id: 'dip_compass',
    label: 'Geopolitics',
    category: 'Politics',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  },
  {
    id: 'dip_map',
    label: 'Electoral Districts',
    category: 'Politics',
    svgPath:
      '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>',
  },
  {
    id: 'dip_pin',
    label: 'Capital Seat',
    category: 'Politics',
    svgPath:
      '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  },
  {
    id: 'dip_plane',
    label: 'State Visit',
    category: 'Politics',
    svgPath:
      '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  },
  {
    id: 'dip_doc',
    label: 'Bilateral Treaty',
    category: 'Politics',
    svgPath:
      '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/>',
  },
  {
    id: 'pol_podium',
    label: 'Speaker Podium',
    category: 'Politics',
    svgPath:
      '<path d="M7 9h10l-1 12H8L7 9Z"/><path d="M5 9h14"/><path d="M10 9V5"/><path d="M14 9V6"/>',
  },
  {
    id: 'pol_hemicycle',
    label: 'Parliament Chamber',
    category: 'Politics',
    svgPath:
      '<path d="M4 18a8 8 0 0 1 16 0"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M2 18h20"/>',
  },
  {
    id: 'pol_veto',
    label: 'Executive Veto',
    category: 'Politics',
    svgPath:
      '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m9 9 6 6"/><path d="m15 9-6 6"/>',
  },
  {
    id: 'pol_decree',
    label: 'Royal Decree',
    category: 'Politics',
    svgPath:
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><circle cx="12" cy="14" r="3"/><path d="M12 17v4"/>',
  },
  {
    id: 'pol_party_left',
    label: 'Left Coalition',
    category: 'Politics',
    svgPath:
      '<path d="m15 18-6-6 6-6"/><circle cx="17" cy="12" r="2"/>',
  },
  {
    id: 'pol_party_right',
    label: 'Right Coalition',
    category: 'Politics',
    svgPath:
      '<path d="m9 18 6-6-6-6"/><circle cx="7" cy="12" r="2"/>',
  },
  {
    id: 'pol_referendum',
    label: 'Referendum Vote',
    category: 'Politics',
    svgPath:
      '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m8 12 3 3 5-6"/>',
  },
  {
    id: 'pol_whip',
    label: 'Party Discipline',
    category: 'Politics',
    svgPath:
      '<path d="M4 20 16 8"/><path d="M16 8c2-2 5-1 5 2s-3 4-5 2"/>',
  },
  {
    id: 'pol_protest',
    label: 'Civic Protest',
    category: 'Politics',
    svgPath:
      '<rect x="5" y="3" width="14" height="9" rx="1"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M8 7h8"/>',
  },
  {
    id: 'pol_term',
    label: 'Term Mandate',
    category: 'Politics',
    svgPath:
      '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  },
  {
    id: 'pol_diplomat',
    label: 'Envoy Credentials',
    category: 'Politics',
    svgPath:
      '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2.5"/><path d="M14 10h5"/><path d="M14 14h4"/>',
  },
  {
    id: 'pol_dynasty',
    label: 'House Dynasty',
    category: 'Politics',
    svgPath:
      '<circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M12 7.5v4.5"/><path d="M6 16.5v-2.5h12v2.5"/>',
  },
  {
    id: 'pol_capitol',
    label: 'Capitol Dome',
    category: 'Politics',
    svgPath:
      '<path d="M12 2v3"/><path d="M7 10a5 5 0 0 1 10 0"/><rect x="4" y="10" width="16" height="4"/><rect x="3" y="14" width="18" height="7"/>',
  },
  {
    id: 'pol_summit',
    label: 'G7 / Peace Summit',
    category: 'Politics',
    svgPath:
      '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="3" r="1.5"/><circle cx="21" cy="12" r="1.5"/><circle cx="12" cy="21" r="1.5"/><circle cx="3" cy="12" r="1.5"/>',
  },
  {
    id: 'pol_crisis_desk',
    label: 'Executive Order',
    category: 'Politics',
    svgPath:
      '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  },

  // =========================================================================
  // 6. SECURITY (26)
  // =========================================================================
  {
    id: 'jus_lock',
    label: 'State Security Lock',
    category: 'Security',
    svgPath:
      '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  },
  {
    id: 'cla_siren',
    label: 'Emergency Siren',
    category: 'Security',
    svgPath:
      '<path d="M7 18v-6a5 5 0 1 1 10 0v6"/><path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v1z"/><path d="M21 12h1"/><path d="M18.5 4.5 18 5"/><path d="M2 12h1"/><path d="M12 2v1"/>',
  },
  {
    id: 'sec_police_badge',
    label: 'Police Department',
    category: 'Security',
    svgPath:
      '<polygon points="12 2 15 6 20 6 19 12 21 17 12 22 3 17 5 12 4 6 9 6"/>',
  },
  {
    id: 'sec_cctv',
    label: 'Street Surveillance',
    category: 'Security',
    svgPath:
      '<path d="M16.75 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.97"/><path d="M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z"/><path d="M2 19h3.76a2 2 0 0 0 1.8-1.1L9 15"/>',
  },
  {
    id: 'sec_border',
    label: 'Border Gate',
    category: 'Security',
    svgPath:
      '<path d="M4 21V9"/><path d="M20 21V9"/><path d="M2 9h20"/><path d="m4 9 16-4"/><path d="M4 5l16 4"/>',
  },
  {
    id: 'sec_passport',
    label: 'Border Control',
    category: 'Security',
    svgPath:
      '<rect width="14" height="18" x="5" y="3" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16h6"/>',
  },
  {
    id: 'sec_firearm_ctrl',
    label: 'Riot Shield',
    category: 'Security',
    svgPath:
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><rect x="9" y="8" width="6" height="4" rx="1"/>',
  },
  {
    id: 'sec_checkpoint',
    label: 'Traffic Checkpoint',
    category: 'Security',
    svgPath:
      '<rect x="6" y="2" width="12" height="20" rx="2"/><circle cx="12" cy="7" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="17" r="1.5"/>',
  },
  {
    id: 'sec_curfew',
    label: 'Night Curfew',
    category: 'Security',
    svgPath:
      '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><rect x="13" y="13" width="8" height="6" rx="1"/><path d="M15 13v-2a2 2 0 0 1 4 0v2"/>',
  },
  {
    id: 'sec_firewall',
    label: 'Perimeter Wall',
    category: 'Security',
    svgPath:
      '<rect x="3" y="4" width="18" height="16" rx="1"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="12" y1="4" x2="12" y2="9"/><line x1="8" y1="9" x2="8" y2="15"/><line x1="16" y1="9" x2="16" y2="15"/>',
  },
  {
    id: 'sec_patrol',
    label: 'Patrol Cruiser',
    category: 'Security',
    svgPath:
      '<path d="M5 17H3v-5l2-5h14l2 5v5h-2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M9 17h6"/><path d="M10 4h4"/>',
  },
  {
    id: 'sec_dog',
    label: 'K9 Enforcement',
    category: 'Security',
    svgPath:
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="11" r="2.5"/>',
  },
  {
    id: 'sec_keycard',
    label: 'Security Clearance',
    category: 'Security',
    svgPath:
      '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="2.5"/><path d="M8 17c.5-2 2-3 4-3s3.5 1 4 3"/>',
  },
  {
    id: 'sec_alarm',
    label: 'Alarm Bell',
    category: 'Security',
    svgPath:
      '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  },
  {
    id: 'sec_safe',
    label: 'High Security Safe',
    category: 'Security',
    svgPath:
      '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M12 9v6"/><path d="M9 12h6"/>',
  },
  {
    id: 'sec_coastguard',
    label: 'Coast Guard',
    category: 'Security',
    svgPath:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="3" x2="12" y2="8"/><line x1="12" y1="16" x2="12" y2="21"/><line x1="3" y1="12" x2="8" y2="12"/><line x1="16" y1="12" x2="21" y2="12"/>',
  },
  {
    id: 'sec_crowd_ctrl',
    label: 'Public Order',
    category: 'Security',
    svgPath:
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
  },
  {
    id: 'sec_scan',
    label: 'Checkpoint Scan',
    category: 'Security',
    svgPath:
      '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/>',
  },
  {
    id: 'sec_bodyguard',
    label: 'VIP Protection',
    category: 'Security',
    svgPath:
      '<circle cx="12" cy="7" r="3"/><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><path d="M9 11h6"/>',
  },
  {
    id: 'sec_watchtower',
    label: 'Watchtower',
    category: 'Security',
    svgPath:
      '<polygon points="12 2 17 7 7 7"/><rect x="8" y="7" width="8" height="4"/><path d="m7 22 2-11"/><path d="m17 22-2-11"/>',
  },
  {
    id: 'sec_cyber',
    label: 'Cyber Security',
    category: 'Security',
    svgPath:
      '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/><path d="M12 16v4"/><path d="M12 8v4"/><path d="M10 10h4"/>',
  },
  {
    id: 'sec_emergency_exit',
    label: 'Evacuation',
    category: 'Security',
    svgPath:
      '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  },
  {
    id: 'sec_hazmat',
    label: 'Bio Hazard',
    category: 'Security',
    svgPath:
      '<circle cx="12" cy="12" r="2"/><circle cx="12" cy="6" r="3"/><circle cx="7" cy="15" r="3"/><circle cx="17" cy="15" r="3"/>',
  },
  {
    id: 'sec_extinguish',
    label: 'Civil Fire Dept',
    category: 'Security',
    svgPath:
      '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/><line x1="12" y1="17" x2="12" y2="17"/>',
  },
  {
    id: 'sec_searchlight',
    label: 'Searchlight',
    category: 'Security',
    svgPath:
      '<path d="m14 6 6 6-4 4-6-6Z"/><path d="M4 20h10"/><path d="m9 15-4 5"/><path d="m18 4 2-2"/>',
  },
  {
    id: 'sec_prison',
    label: 'Maximum Facility',
    category: 'Security',
    svgPath:
      '<rect x="3" y="4" width="18" height="17" rx="1"/><path d="M9 4v17"/><path d="M15 4v17"/><path d="M3 10h18"/>',
  },

  // =========================================================================
  // 7. INTELLIGENCE (26)
  // =========================================================================
  {
    id: 'cla_eye',
    label: 'Covert Eye',
    category: 'Intelligence',
    svgPath:
      '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  },
  {
    id: 'cla_fingerprint',
    label: 'Biometric Dossier',
    category: 'Intelligence',
    svgPath:
      '<path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M2 12a10 10 0 0 1 18-6"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/>',
  },
  {
    id: 'cla_dossier',
    label: 'Classified Folder',
    category: 'Intelligence',
    svgPath:
      '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><circle cx="12" cy="13" r="2"/>',
  },
  {
    id: 'cla_skull',
    label: 'Black Ops',
    category: 'Intelligence',
    svgPath:
      '<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="m12.5 17-.5-1-.5 1h1z"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/>',
  },
  {
    id: 'cla_warning',
    label: 'Intel Threat',
    category: 'Intelligence',
    svgPath:
      '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  },
  {
    id: 'cla_clock',
    label: 'Operation Window',
    category: 'Intelligence',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  },
  {
    id: 'dip_satellite',
    label: 'Spy Satellite',
    category: 'Intelligence',
    svgPath:
      '<path d="M13 7 9 3 5 7l4 4"/><path d="m17 11 4 4-4 4-4-4"/><path d="m8 12 4 4 6-6-4-4Z"/><path d="m16 8 3-3"/><path d="M9 21a6 6 0 0 0-6-6"/>',
  },
  {
    id: 'inf_cpu',
    label: 'Signals & Decryption',
    category: 'Intelligence',
    svgPath:
      '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/>',
  },
  {
    id: 'int_incognito',
    label: 'Undercover Agent',
    category: 'Intelligence',
    svgPath:
      '<path d="M3 11h18"/><path d="m6 11 2-6h8l2 6"/><circle cx="8" cy="16" r="2.5"/><circle cx="16" cy="16" r="2.5"/><path d="M10.5 16h3"/>',
  },
  {
    id: 'int_wiretap',
    label: 'Phone Wiretap',
    category: 'Intelligence',
    svgPath:
      '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91"/><path d="M15 3v6"/><path d="M19 5v4"/>',
  },
  {
    id: 'int_redacted',
    label: 'Redacted Document',
    category: 'Intelligence',
    svgPath:
      '<rect x="4" y="2" width="16" height="20" rx="2"/><rect x="7" y="7" width="10" height="3" fill="currentColor"/><rect x="7" y="13" width="7" height="3" fill="currentColor"/>',
  },
  {
    id: 'int_bug',
    label: 'Listening Bug',
    category: 'Intelligence',
    svgPath:
      '<rect x="8" y="6" width="8" height="12" rx="4"/><path d="M8 10H4"/><path d="M20 10h-4"/><path d="M8 14H4"/><path d="M20 14h-4"/><path d="M10 6 8 3"/><path d="M14 6l2-3"/>',
  },
  {
    id: 'int_cipher',
    label: 'Cipher Encryption',
    category: 'Intelligence',
    svgPath:
      '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h7v7h-7z"/>',
  },
  {
    id: 'int_microfilm',
    label: 'Microfilm Archive',
    category: 'Intelligence',
    svgPath:
      '<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/><path d="M8 14.5h8"/>',
  },
  {
    id: 'int_leak',
    label: 'Whistleblower Leak',
    category: 'Intelligence',
    svgPath:
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M12 12v6"/><path d="m9 15 3 3 3-3"/>',
  },
  {
    id: 'int_keyhole',
    label: 'Secret Access',
    category: 'Intelligence',
    svgPath:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="2.5"/><path d="m10.5 12-.5 5h4l-.5-5"/>',
  },
  {
    id: 'int_deaddrop',
    label: 'Dead Drop',
    category: 'Intelligence',
    svgPath:
      '<path d="M21 8v13H3V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/>',
  },
  {
    id: 'int_terminal',
    label: 'Intel Terminal',
    category: 'Intelligence',
    svgPath:
      '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
  },
  {
    id: 'int_eye_off',
    label: 'Stealth / Hidden',
    category: 'Intelligence',
    svgPath:
      '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>',
  },
  {
    id: 'int_intercept',
    label: 'Signal Intercept',
    category: 'Intelligence',
    svgPath:
      '<path d="M2 12h3l2-5 3 10 3-7 2 2h7"/>',
  },
  {
    id: 'int_nightvision',
    label: 'Night Ops Optics',
    category: 'Intelligence',
    svgPath:
      '<circle cx="7" cy="14" r="4"/><circle cx="17" cy="14" r="4"/><path d="M11 14h2"/><path d="M8 10V6h8v4"/>',
  },
  {
    id: 'int_mole',
    label: 'Double Agent',
    category: 'Intelligence',
    svgPath:
      '<circle cx="8" cy="10" r="3"/><circle cx="16" cy="10" r="3"/><path d="M4 20c0-3 2-5 4-5"/><path d="M20 20c0-3-2-5-4-5"/><path d="M12 4v16"/>',
  },
  {
    id: 'int_envelope_secret',
    label: 'Sealed Cable',
    category: 'Intelligence',
    svgPath:
      '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="m2 7 10 6 10-6"/><circle cx="12" cy="13" r="2"/>',
  },
  {
    id: 'int_network',
    label: 'Spy Ring',
    category: 'Intelligence',
    svgPath:
      '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><line x1="12" y1="7.5" x2="6" y2="16"/><line x1="12" y1="7.5" x2="18" y2="16"/><line x1="7.5" y1="18" x2="16.5" y2="18"/>',
  },
  {
    id: 'int_passport_fake',
    label: 'Cover Identity',
    category: 'Intelligence',
    svgPath:
      '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c1-1.5 5-1.5 6 0"/><line x1="14" y1="10" x2="18" y2="10"/><line x1="14" y1="14" x2="18" y2="14"/>',
  },
  {
    id: 'int_burner',
    label: 'Burner Phone',
    category: 'Intelligence',
    svgPath:
      '<rect x="7" y="2" width="10" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/><path d="M10 6h4"/>',
  },

  // =========================================================================
  // 8. DEFENCE (28)
  // =========================================================================
  {
    id: 'mil_shield',
    label: 'Defense Shield',
    category: 'Defence',
    svgPath: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  },
  {
    id: 'mil_swords',
    label: 'Armed Forces',
    category: 'Defence',
    svgPath:
      '<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/><line x1="3" y1="19" x2="5" y2="21"/>',
  },
  {
    id: 'mil_crosshair',
    label: 'Strategic Target',
    category: 'Defence',
    svgPath:
      '<circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>',
  },
  {
    id: 'mil_award',
    label: 'War Medal',
    category: 'Defence',
    svgPath:
      '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
  },
  {
    id: 'mil_radar',
    label: 'Air Radar',
    category: 'Defence',
    svgPath:
      '<path d="M19.07 4.93A10 10 0 0 0 6.99 3.34"/><path d="M2.29 9.62A10 10 0 1 0 21.31 8.35"/><path d="M16.24 7.76A6 6 0 1 0 8.23 16.67"/><circle cx="12" cy="12" r="2"/><path d="m13.41 10.59 5.66-5.66"/>',
  },
  {
    id: 'mil_fortress',
    label: 'Bastion Fortress',
    category: 'Defence',
    svgPath:
      '<path d="M3 21h18"/><path d="M5 21V7l3-2 3 2v4h2V7l3-2 3 2v14"/><path d="M10 21v-5a2 2 0 0 1 4 0v5"/>',
  },
  {
    id: 'mil_chevron',
    label: 'Command Rank',
    category: 'Defence',
    svgPath: '<path d="m6 9 6-5 6 5"/><path d="m6 15 6-5 6 5"/><path d="m6 21 6-5 6 5"/>',
  },
  {
    id: 'mil_anchor',
    label: 'Naval Fleet',
    category: 'Defence',
    svgPath:
      '<circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/>',
  },
  {
    id: 'mil_airforce',
    label: 'Air Force Jet',
    category: 'Defence',
    svgPath:
      '<path d="M12 2 8 10l-6 4v2l6-2 2 6-2 2h8l-2-2 2-6 6 2v-2l-6-4-4-8Z"/>',
  },
  {
    id: 'mil_flag',
    label: 'Regimental Flag',
    category: 'Defence',
    svgPath:
      '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
  },
  {
    id: 'def_tank',
    label: 'Armored Corps',
    category: 'Defence',
    svgPath:
      '<rect x="3" y="13" width="18" height="6" rx="3"/><path d="M7 13V9h7v4"/><line x1="14" y1="11" x2="21" y2="11"/>',
  },
  {
    id: 'def_missile',
    label: 'Missile Defense',
    category: 'Defence',
    svgPath:
      '<path d="M12 2c3 4 4 8 4 12H8c0-4 1-8 4-12Z"/><path d="m8 14-3 5 3-1"/><path d="m16 14 3 5-3-1"/><path d="M10 14v6h4v-6"/>',
  },
  {
    id: 'def_helmet',
    label: 'Infantry Helmet',
    category: 'Defence',
    svgPath:
      '<path d="M4 14a8 8 0 0 1 16 0v2H4v-2Z"/><path d="M7 16v3l3 2"/><path d="M17 16v3l-3 2"/>',
  },
  {
    id: 'def_submarine',
    label: 'Submarine Fleet',
    category: 'Defence',
    svgPath:
      '<ellipse cx="12" cy="15" rx="9" ry="4"/><path d="M10 11V7h4v4"/><path d="M12 7V4h3"/>',
  },
  {
    id: 'def_bunker',
    label: 'Command Bunker',
    category: 'Defence',
    svgPath:
      '<path d="M3 19h18"/><path d="M4 19c0-6 3-10 8-10s8 4 8 10"/><rect x="8" y="12" width="8" height="3"/>',
  },
  {
    id: 'def_artillery',
    label: 'Artillery Battery',
    category: 'Defence',
    svgPath:
      '<circle cx="9" cy="16" r="4"/><path d="m11 13 8-8"/><path d="M4 20h14"/>',
  },
  {
    id: 'def_nuke',
    label: 'Nuclear Deterrent',
    category: 'Defence',
    svgPath:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 10V4"/><path d="m10.3 13-5 3"/><path d="m13.7 13 5 3"/>',
  },
  {
    id: 'def_chopper',
    label: 'Air Cavalry',
    category: 'Defence',
    svgPath:
      '<line x1="4" y1="5" x2="20" y2="5"/><line x1="12" y1="5" x2="12" y2="9"/><rect x="7" y="9" width="10" height="7" rx="3"/><path d="M5 19h14"/>',
  },
  {
    id: 'def_radio_mil',
    label: 'Tactical Comms',
    category: 'Defence',
    svgPath:
      '<rect x="6" y="7" width="12" height="14" rx="2"/><line x1="9" y1="7" x2="9" y2="2"/><path d="M10 11h4"/><circle cx="12" cy="16" r="2"/>',
  },
  {
    id: 'def_tent',
    label: 'Field HQ Tent',
    category: 'Defence',
    svgPath:
      '<path d="M3 20 12 4l9 16Z"/><path d="M12 12v8"/>',
  },
  {
    id: 'def_mine',
    label: 'Naval Mine / Defense',
    category: 'Defence',
    svgPath:
      '<circle cx="12" cy="12" r="5"/><line x1="12" y1="2" x2="12" y2="7"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="2" y1="12" x2="7" y2="12"/><line x1="17" y1="12" x2="22" y2="12"/>',
  },
  {
    id: 'def_grenade',
    label: 'Munitions',
    category: 'Defence',
    svgPath:
      '<path d="M10 4h4v3h-4z"/><ellipse cx="12" cy="14" rx="5" ry="6"/><path d="M8 12h8"/><path d="M8 16h8"/>',
  },
  {
    id: 'def_radar_dish',
    label: 'Missile Early Warning',
    category: 'Defence',
    svgPath:
      '<path d="M5 15a9 9 0 0 1 9-9"/><path d="M8 15a6 6 0 0 1 6-6"/><path d="m11 15 3-3"/><path d="M4 20h10"/>',
  },
  {
    id: 'def_drone',
    label: 'Recon Drone',
    category: 'Defence',
    svgPath:
      '<circle cx="5" cy="7" r="2"/><circle cx="19" cy="7" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="19" cy="17" r="2"/><path d="m7 9 10 6"/><path d="m17 9-10 6"/>',
  },
  {
    id: 'def_dogtags',
    label: 'Service Personnel',
    category: 'Defence',
    svgPath:
      '<rect x="7" y="7" width="10" height="14" rx="3"/><path d="M12 7V2"/><path d="M10 12h4"/><path d="M10 16h4"/>',
  },
  {
    id: 'def_paratroop',
    label: 'Airborne Division',
    category: 'Defence',
    svgPath:
      '<path d="M4 10a8 8 0 0 1 16 0Z"/><path d="m4 10 8 9"/><path d="m20 10-8 9"/><circle cx="12" cy="20" r="1.5"/>',
  },
  {
    id: 'def_barracks',
    label: 'Military Academy',
    category: 'Defence',
    svgPath:
      '<path d="M4 21V9l8-5 8 5v12Z"/><path d="M10 21v-6h4v6"/><path d="m12 7 1 2h2l-1.5 1.5.5 2-2-1-2 1 .5-2L9 9h2z"/>',
  },
  {
    id: 'inf_truck',
    label: 'Military Logistics',
    category: 'Defence',
    svgPath:
      '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  },

  // =========================================================================
  // 9. FOOD (26)
  // =========================================================================
  {
    id: 'eco_wheat',
    label: 'Grain & Harvest',
    category: 'Food',
    svgPath:
      '<path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/>',
  },
  {
    id: 'inf_water',
    label: 'Clean Water Supply',
    category: 'Food',
    svgPath:
      '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  },
  {
    id: 'food_bread',
    label: 'Bread Rations',
    category: 'Food',
    svgPath:
      '<path d="M4 12a8 6 0 0 1 16 0v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6Z"/><path d="M9 10v3"/><path d="M15 10v3"/>',
  },
  {
    id: 'food_apple',
    label: 'Orchard Produce',
    category: 'Food',
    svgPath:
      '<path d="M12 6c-3-1-6 1-6 5 0 5 3 9 6 9s6-4 6-9c0-4-3-6-6-5Z"/><path d="M12 6V2"/><path d="M12 4c2-1 4 0 4 2"/>',
  },
  {
    id: 'food_fish',
    label: 'Fisheries Fleet',
    category: 'Food',
    svgPath:
      '<path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M6.5 12 2 8v8l4.5-4Z"/><circle cx="16.5" cy="11" r=".5"/>',
  },
  {
    id: 'food_meat',
    label: 'Livestock & Meat',
    category: 'Food',
    svgPath:
      '<circle cx="10" cy="11" r="6"/><path d="m14.5 15.5 4.5 4.5"/><circle cx="19.5" cy="20.5" r="1.5"/>',
  },
  {
    id: 'food_milk',
    label: 'Dairy Supply',
    category: 'Food',
    svgPath:
      '<path d="M8 2h8v3l2 4v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9l2-4V2Z"/><path d="M6 12h12"/>',
  },
  {
    id: 'food_utensils',
    label: 'National Catering',
    category: 'Food',
    svgPath:
      '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  },
  {
    id: 'food_silo',
    label: 'Grain Silos',
    category: 'Food',
    svgPath:
      '<path d="M6 21V9a6 6 0 0 1 12 0v12"/><path d="M4 21h16"/><path d="M6 13h12"/>',
  },
  {
    id: 'food_tractor',
    label: 'Farm Mechanization',
    category: 'Food',
    svgPath:
      '<circle cx="7" cy="17" r="4"/><circle cx="18" cy="18" r="2.5"/><path d="M7 13V6h5l2 5h4v5"/>',
  },
  {
    id: 'food_crate',
    label: 'Food Aid Crate',
    category: 'Food',
    svgPath:
      '<rect x="3" y="4" width="18" height="16" rx="1"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="3" y1="14" x2="21" y2="14"/><line x1="8" y1="4" x2="8" y2="20"/><line x1="16" y1="4" x2="16" y2="20"/>',
  },
  {
    id: 'food_famine',
    label: 'Famine / Empty Bowl',
    category: 'Food',
    svgPath:
      '<path d="M3 12h18a9 9 0 0 1-18 0Z"/><path d="M7 20h10"/>',
  },
  {
    id: 'food_coffee',
    label: 'Coffee & Tea Trade',
    category: 'Food',
    svgPath:
      '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/>',
  },
  {
    id: 'food_carrot',
    label: 'Root Crops',
    category: 'Food',
    svgPath:
      '<path d="M2 22 14 10c2-2 5-2 6 0s0 4-2 6L2 22Z"/><path d="M16 4v4"/><path d="M20 8h-4"/>',
  },
  {
    id: 'food_rice',
    label: 'Rice Bowl',
    category: 'Food',
    svgPath:
      '<path d="M4 12h16a8 8 0 0 1-16 0Z"/><path d="M6 12c0-3 3-5 6-5s6 2 6 5"/><path d="m14 5 5-3"/><path d="m17 7 4-2"/>',
  },
  {
    id: 'food_market',
    label: 'Food Market',
    category: 'Food',
    svgPath:
      '<path d="M3 9h18v11H3z"/><path d="M2 9l2-5h16l2 5"/><path d="M9 20v-6h6v6"/>',
  },
  {
    id: 'food_egg',
    label: 'Poultry & Eggs',
    category: 'Food',
    svgPath:
      '<path d="M12 22c4 0 7-3.5 7-8.5C19 8 15.5 2 12 2S5 8 5 13.5C5 18.5 8 22 12 22Z"/>',
  },
  {
    id: 'food_grape',
    label: 'Vineyards & Wine',
    category: 'Food',
    svgPath:
      '<path d="M12 2v4"/><circle cx="10" cy="9" r="2.5"/><circle cx="14" cy="9" r="2.5"/><circle cx="8" cy="13.5" r="2.5"/><circle cx="12" cy="13.5" r="2.5"/><circle cx="16" cy="13.5" r="2.5"/><circle cx="12" cy="18" r="2.5"/>',
  },
  {
    id: 'food_salt',
    label: 'Food Preservation',
    category: 'Food',
    svgPath:
      '<path d="M8 7h8l1 13H7L8 7Z"/><path d="M8 7a4 4 0 0 1 8 0"/>',
  },
  {
    id: 'food_honey',
    label: 'Pollinators & Honey',
    category: 'Food',
    svgPath:
      '<polygon points="12 2 17 5 17 11 12 14 7 11 7 5"/><polygon points="7 11 12 14 12 20 7 23 2 20 2 14"/><polygon points="17 11 22 14 22 20 17 23 12 20 12 14"/>',
  },
  {
    id: 'food_irrigation',
    label: 'Irrigation Canal',
    category: 'Food',
    svgPath:
      '<path d="M3 15c2 0 3 2 5 2s3-2 5-2 3 2 5 2 3-2 3-2"/><path d="M3 20c2 0 3 2 5 2s3-2 5-2 3 2 5 2 3-2 3-2"/><path d="M12 3v7"/><path d="m9 7 3 3 3-3"/>',
  },
  {
    id: 'food_coldstore',
    label: 'Cold Storage',
    category: 'Food',
    svgPath:
      '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="4" y1="10" x2="20" y2="10"/><line x1="8" y1="6" x2="8" y2="6.01"/><line x1="8" y1="14" x2="8" y2="16"/>',
  },
  {
    id: 'food_soup',
    label: 'Soup Kitchen',
    category: 'Food',
    svgPath:
      '<path d="M4 11h16v2a8 8 0 0 1-16 0v-2Z"/><path d="M8 6v2"/><path d="M12 5v3"/><path d="M16 6v2"/>',
  },
  {
    id: 'food_seed',
    label: 'Seed Bank',
    category: 'Food',
    svgPath:
      '<path d="M12 22V10"/><path d="M12 10c0-4 3-7 7-7 0 4-3 7-7 7Z"/><path d="M12 13c0-4-3-7-7-7 0 4 3 7 7 7Z"/>',
  },
  {
    id: 'food_bakery',
    label: 'State Bakery',
    category: 'Food',
    svgPath:
      '<path d="M6 10a6 6 0 0 1 12 0"/><rect x="4" y="10" width="16" height="10" rx="2"/><circle cx="12" cy="15" r="2"/>',
  },
  {
    id: 'food_export',
    label: 'Grain Exports',
    category: 'Food',
    svgPath:
      '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M12 2v10"/><path d="m8 6 4-4 4 4"/>',
  },

  // =========================================================================
  // 10. HEALTH (28)
  // =========================================================================
  {
    id: 'med_pulse',
    label: 'Public Health Heart',
    category: 'Health',
    svgPath:
      '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  },
  {
    id: 'med_cross',
    label: 'Medical Relief',
    category: 'Health',
    svgPath:
      '<path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/>',
  },
  {
    id: 'med_stethoscope',
    label: 'Health Ministry',
    category: 'Health',
    svgPath:
      '<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1"/><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>',
  },
  {
    id: 'med_activity',
    label: 'Vitality ECG',
    category: 'Health',
    svgPath: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  },
  {
    id: 'med_vial',
    label: 'Medical Lab',
    category: 'Health',
    svgPath:
      '<path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/>',
  },
  {
    id: 'med_pill',
    label: 'Pharmaceuticals',
    category: 'Health',
    svgPath:
      '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  },
  {
    id: 'med_hospital',
    label: 'Hospital System',
    category: 'Health',
    svgPath:
      '<path d="M12 6v4"/><path d="M14 14h-4"/><path d="M14 18h-4"/><path d="M14 8h-4"/><path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"/><path d="M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18"/>',
  },
  {
    id: 'med_shield_plus',
    label: 'Epidemic Quarantine',
    category: 'Health',
    svgPath:
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v8"/><path d="M8 12h8"/>',
  },
  {
    id: 'hl_syringe',
    label: 'Vaccination Drive',
    category: 'Health',
    svgPath:
      '<path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/>',
  },
  {
    id: 'hl_ambulance',
    label: 'Emergency EMS',
    category: 'Health',
    svgPath:
      '<path d="M10 10H6"/><path d="M8 8v4"/><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  },
  {
    id: 'hl_dna',
    label: 'Biotech & Genetics',
    category: 'Health',
    svgPath:
      '<path d="M6 3c0 6 12 6 12 12"/><path d="M18 3c0 6-12 6-12 12"/><path d="M7 6h10"/><path d="M7 18h10"/>',
  },
  {
    id: 'hl_brain',
    label: 'Mental Healthcare',
    category: 'Health',
    svgPath:
      '<path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/>',
  },
  {
    id: 'hl_thermometer',
    label: 'Fever Screening',
    category: 'Health',
    svgPath:
      '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/><circle cx="12" cy="17" r="1"/>',
  },
  {
    id: 'hl_bandage',
    label: 'Trauma Care',
    category: 'Health',
    svgPath:
      '<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-45 12 12)"/><circle cx="12" cy="12" r="1"/>',
  },
  {
    id: 'hl_microscope',
    label: 'Disease Research',
    category: 'Health',
    svgPath:
      '<path d="M6 18h8"/><path d="M3 22h18"/><path d="M14 22a7 7 0 1 0 0-14h-1"/><path d="M9 14h2"/><path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"/>',
  },
  {
    id: 'hl_blood',
    label: 'Blood Bank',
    category: 'Health',
    svgPath:
      '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/><path d="M12 12v6"/><path d="M9 15h6"/>',
  },
  {
    id: 'hl_mask',
    label: 'Pandemic Mask',
    category: 'Health',
    svgPath:
      '<path d="M6 8h12l2 5c0 4-3.5 7-8 7s-8-3-8-7l2-5Z"/><path d="M6 9H3v3l2 1"/><path d="M18 9h3v3l-2 1"/><path d="M9 13h6"/>',
  },
  {
    id: 'hl_prescription',
    label: 'Medical Rx',
    category: 'Health',
    svgPath:
      '<path d="M5 4h5a3 3 0 0 1 0 6H5V4Z"/><path d="M5 10v8"/><path d="m10 10 8 8"/><path d="m18 12-6 6"/>',
  },
  {
    id: 'hl_wheelchair',
    label: 'Disability Support',
    category: 'Health',
    svgPath:
      '<circle cx="10" cy="4" r="2"/><path d="M10 8v5h5l3 6"/><circle cx="10" cy="17" r="4"/>',
  },
  {
    id: 'hl_tooth',
    label: 'Dental Health',
    category: 'Health',
    svgPath:
      '<path d="M7 4c-2 0-3 2-3 4 0 3 2 5 2 11l2 1 2-5h4l2 5 2-1c0-6 2-8 2-11 0-2-1-4-3-4-2 0-3 1-5 1s-3-1-5-1Z"/>',
  },
  {
    id: 'hl_eye_care',
    label: 'Vision Care',
    category: 'Health',
    svgPath:
      '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/><path d="M12 5v2"/>',
  },
  {
    id: 'hl_lungs',
    label: 'Respiratory Care',
    category: 'Health',
    svgPath:
      '<path d="M12 4v8"/><path d="M12 10c-3 0-6 3-6 7 0 2 1 3 3 3h2v-6"/><path d="M12 10c3 0 6 3 6 7 0 2-1 3-3 3h-2v-6"/>',
  },
  {
    id: 'hl_firstaid',
    label: 'First Aid Kit',
    category: 'Health',
    svgPath:
      '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3"/><path d="M12 11v5"/><path d="M9.5 13.5h5"/>',
  },
  {
    id: 'hl_clinic',
    label: 'Field Clinic',
    category: 'Health',
    svgPath:
      '<path d="M3 20 12 4l9 16Z"/><path d="M12 11v5"/><path d="M9.5 13.5h5"/>',
  },
  {
    id: 'hl_clipboard',
    label: 'Health Records',
    category: 'Health',
    svgPath:
      '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2"/><path d="M12 10v6"/><path d="M9 13h6"/>',
  },
  {
    id: 'hl_elderly',
    label: 'Elder Care',
    category: 'Health',
    svgPath:
      '<circle cx="10" cy="5" r="2.5"/><path d="M7 20v-7l3-3 3 3v7"/><path d="M16 14v7a2 2 0 0 0 4 0"/>',
  },
  {
    id: 'hl_sanitation',
    label: 'Clean Sanitation',
    category: 'Health',
    svgPath:
      '<path d="M12 3v4"/><path d="M7 10h10l-1 11H8L7 10Z"/><path d="M9 7h6"/>',
  },
  {
    id: 'hl_virus',
    label: 'Outbreak Alert',
    category: 'Health',
    svgPath:
      '<circle cx="12" cy="12" r="5"/><line x1="12" y1="2" x2="12" y2="7"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="2" y1="12" x2="7" y2="12"/><line x1="17" y1="12" x2="22" y2="12"/><line x1="5" y1="5" x2="8.5" y2="8.5"/><line x1="15.5" y1="15.5" x2="19" y2="19"/>',
  },

  // =========================================================================
  // 11. EDUCATION (26)
  // =========================================================================
  {
    id: 'ppl_grad',
    label: 'Higher Education',
    category: 'Education',
    svgPath:
      '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  },
  {
    id: 'edu_book_open',
    label: 'Public Curriculum',
    category: 'Education',
    svgPath:
      '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  },
  {
    id: 'edu_school',
    label: 'Public Schools',
    category: 'Education',
    svgPath:
      '<path d="M14 22v-4a2 2 0 1 0-4 0v4"/><path d="m18 10 4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2"/><path d="M18 5v17"/><path d="m4 6 8-4 8 4"/><path d="M6 5v17"/><circle cx="12" cy="9" r="2"/>',
  },
  {
    id: 'edu_blackboard',
    label: 'Classroom Teaching',
    category: 'Education',
    svgPath:
      '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M6 21l3-4"/><path d="M18 21l-3-4"/><path d="M7 9h6"/><path d="M7 13h9"/>',
  },
  {
    id: 'edu_diploma',
    label: 'Degree / Diploma',
    category: 'Education',
    svgPath:
      '<rect x="3" y="4" width="18" height="14" rx="2"/><circle cx="12" cy="11" r="3"/><path d="M10 14v6l2-1.5 2 1.5v-6"/>',
  },
  {
    id: 'edu_atom',
    label: 'Science & Physics',
    category: 'Education',
    svgPath:
      '<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-45 12 12)"/>',
  },
  {
    id: 'edu_telescope',
    label: 'Astronomy & Research',
    category: 'Education',
    svgPath:
      '<path d="m10 13-6-3 12-6 4 6-10 3Z"/><path d="m12 12-3 9"/><path d="m12 12 3 9"/>',
  },
  {
    id: 'edu_pencil',
    label: 'Literacy & Writing',
    category: 'Education',
    svgPath:
      '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  },
  {
    id: 'edu_library',
    label: 'State Libraries',
    category: 'Education',
    svgPath:
      '<rect x="4" y="4" width="4" height="16"/><rect x="10" y="6" width="4" height="14"/><rect x="16" y="3" width="4" height="17"/>',
  },
  {
    id: 'edu_backpack',
    label: 'Student Welfare',
    category: 'Education',
    svgPath:
      '<path d="M4 20V10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M8 14h8"/>',
  },
  {
    id: 'edu_compass_math',
    label: 'Engineering',
    category: 'Education',
    svgPath:
      '<circle cx="12" cy="5" r="2"/><path d="m10.5 7-4.5 14"/><path d="m13.5 7 4.5 14"/><path d="M7 15h10"/>',
  },
  {
    id: 'edu_ruler',
    label: 'Standards & Metrics',
    category: 'Education',
    svgPath:
      '<rect x="3" y="8" width="18" height="8" rx="1"/><path d="M7 8v3"/><path d="M11 8v4"/><path d="M15 8v3"/>',
  },
  {
    id: 'edu_flask',
    label: 'Chemistry Lab',
    category: 'Education',
    svgPath:
      '<path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/>',
  },
  {
    id: 'edu_lamp',
    label: 'Study & Scholarship',
    category: 'Education',
    svgPath:
      '<path d="M8 2h8l2 8H6l2-8Z"/><path d="M12 10v9"/><path d="M8 19h8"/>',
  },
  {
    id: 'edu_globe_class',
    label: 'Geography & Civics',
    category: 'Education',
    svgPath:
      '<circle cx="12" cy="10" r="6"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v4"/><path d="M8 21h8"/>',
  },
  {
    id: 'edu_music',
    label: 'Arts & Conservatory',
    category: 'Education',
    svgPath:
      '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  },
  {
    id: 'edu_palette',
    label: 'Fine Arts Grant',
    category: 'Education',
    svgPath:
      '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  },
  {
    id: 'edu_abacus',
    label: 'Primary Arithmetic',
    category: 'Education',
    svgPath:
      '<rect x="3" y="4" width="18" height="16" rx="1"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><circle cx="8" cy="9" r="1.5"/><circle cx="15" cy="15" r="1.5"/>',
  },
  {
    id: 'edu_coding',
    label: 'Vocational Tech',
    category: 'Education',
    svgPath:
      '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/>',
  },
  {
    id: 'edu_lecture',
    label: 'University Lecture',
    category: 'Education',
    svgPath:
      '<circle cx="12" cy="5" r="2.5"/><path d="M7 13h10"/><path d="M5 20h14"/><path d="M9 13v7"/><path d="M15 13v7"/>',
  },
  {
    id: 'edu_exam',
    label: 'National Exam',
    category: 'Education',
    svgPath:
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M8 9h4"/><path d="m8 13 2 2 4-4"/>',
  },
  {
    id: 'edu_medal',
    label: 'Academic Honor',
    category: 'Education',
    svgPath:
      '<circle cx="12" cy="9" r="5"/><path d="M9 14v7l3-2 3 2v-7"/><path d="m12 6 1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L9 8.3l2-.3z"/>',
  },
  {
    id: 'edu_bus',
    label: 'School Transport',
    category: 'Education',
    svgPath:
      '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M3 11h18"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  },
  {
    id: 'edu_notebook',
    label: 'Student Textbook',
    category: 'Education',
    svgPath:
      '<rect x="5" y="3" width="14" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="12" y1="8" x2="16" y2="8"/>',
  },
  {
    id: 'edu_history',
    label: 'History & Classics',
    category: 'Education',
    svgPath:
      '<path d="M4 20h16"/><path d="M6 20V7"/><path d="M12 20V7"/><path d="M18 20V7"/><path d="M4 7h16"/>',
  },
  {
    id: 'edu_sports',
    label: 'Youth Athletics',
    category: 'Education',
    svgPath:
      '<circle cx="12" cy="12" r="9"/><path d="M12 3c2 3 2 15 0 18"/><path d="M3 12h18"/>',
  },

  // =========================================================================
  // 12. MEDIA & HERITAGE (20)
  // =========================================================================
  {
    id: 'media_paper',
    label: 'Free Press',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>',
  },
  {
    id: 'media_mic',
    label: 'Press Briefing',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
  },
  {
    id: 'media_radio',
    label: 'State Broadcast',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
  },
  {
    id: 'media_megaphone',
    label: 'Public Opinion',
    category: 'Media & Heritage',
    svgPath: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  },
  {
    id: 'media_camera',
    label: 'Press Corps',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  },
  {
    id: 'media_tv',
    label: 'Television Network',
    category: 'Media & Heritage',
    svgPath:
      '<rect width="20" height="15" x="2" y="7" rx="2"/><polyline points="17 2 12 7 7 2"/>',
  },
  {
    id: 'media_quill',
    label: 'Editorial Desk',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/>',
  },
  {
    id: 'media_bell',
    label: 'Breaking Bulletin',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  },
  {
    id: 'her_star',
    label: 'Republic Star',
    category: 'Media & Heritage',
    svgPath:
      '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  },
  {
    id: 'her_gem',
    label: 'Crown Jewels',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
  },
  {
    id: 'her_library',
    label: 'National Archives',
    category: 'Media & Heritage',
    svgPath:
      '<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
  },
  {
    id: 'her_church',
    label: 'Faith & Clergy',
    category: 'Media & Heritage',
    svgPath:
      '<path d="m18 7 4 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9l4-2"/><path d="M14 22v-4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v4"/><path d="M18 22V5l-6-3-6 3v17"/><path d="M12 7v5"/><path d="M10 9h4"/>',
  },
  {
    id: 'her_trophy',
    label: 'National Prestige',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  },
  {
    id: 'her_leaf',
    label: 'Ecology & Forests',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  },
  {
    id: 'her_crescent',
    label: 'Sovereign Crescent',
    category: 'Media & Heritage',
    svgPath: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  },
  {
    id: 'inf_sun',
    label: 'Solar & Clean Energy',
    category: 'Media & Heritage',
    svgPath:
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  },
  {
    id: 'her_monument',
    label: 'National Monument',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M12 2 9 7l-1 13h8L15 7l-3-5Z"/><path d="M5 20h14"/>',
  },
  {
    id: 'her_podcast',
    label: 'Radio Dispatch',
    category: 'Media & Heritage',
    svgPath:
      '<circle cx="12" cy="11" r="2"/><path d="M12 13v8"/><path d="M7 11a5 5 0 0 1 10 0"/><path d="M4 11a8 8 0 0 1 16 0"/>',
  },
  {
    id: 'her_laurel',
    label: 'Laurel Seal',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M7 20C3 16 3 9 8 4"/><path d="M17 20c4-4 4-11-1-16"/><circle cx="12" cy="12" r="3"/>',
  },
  {
    id: 'her_phoenix',
    label: 'State Crest Wing',
    category: 'Media & Heritage',
    svgPath:
      '<path d="M12 18V6"/><path d="M12 6c-3 0-6 2-8 5 3 1 5 2 8 1"/><path d="M12 6c3 0 6 2 8 5-3 1-5 2-8 1"/><path d="M9 18h6"/>',
  },
];

export const BUILTIN_ICON_LIBRARY: LibraryIconDef[] = [
  ...CORE_ICON_LIBRARY,
  ...ICON_PART2_LIBRARY,
];

export const GameIcon: React.FC<{
  iconId?: string;
  customIconUrl?: string;
  customIconText?: string;
  customIcons?: CustomIconItem[];
  className?: string;
}> = ({
  iconId,
  customIconUrl,
  customIconText,
  customIcons,
  className = 'w-4 h-4',
}) => {
  if (customIconUrl) {
    return (
      <img
        src={customIconUrl}
        alt=""
        referrerPolicy="no-referrer"
        className={`${className} object-cover rounded-sm shrink-0`}
      />
    );
  }
  if (iconId && customIcons) {
    const found = customIcons.find((c) => c.id === iconId);
    if (found) {
      return (
        <img
          src={found.imageUrl}
          alt={found.name}
          referrerPolicy="no-referrer"
          className={`${className} object-cover rounded-sm shrink-0`}
        />
      );
    }
  }
  if (customIconText && customIconText.trim()) {
    return (
      <span className="inline-flex items-center justify-center font-mono-tabular text-[11px] font-bold px-1 leading-none shrink-0">
        {customIconText.trim().slice(0, 4)}
      </span>
    );
  }
  const foundDef =
    BUILTIN_ICON_LIBRARY.find((i) => i.id === iconId) || BUILTIN_ICON_LIBRARY[0];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className} shrink-0`}
      dangerouslySetInnerHTML={{ __html: foundDef.svgPath }}
    />
  );
};
