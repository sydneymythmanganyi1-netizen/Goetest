import { HierarchyBranchType, Organisation, OrganisationOffice, OrgType } from '../types/game';
import { uid } from './storage';

export const HIERARCHY_BRANCHES: HierarchyBranchType[] = [
  'Executive Branch',
  'Legislative Branch',
  'Judicial Branch',
  'Security & Defense',
  'Sub-Offices & Agencies',
  'Political Parties & Civil',
];

export function inferHierarchyBranch(org: Organisation): HierarchyBranchType {
  if (org.hierarchyBranch) return org.hierarchyBranch;
  switch (org.orgType) {
    case 'Legislative Branch':
      return 'Legislative Branch';
    case 'Judicial Branch':
      return 'Judicial Branch';
    case 'Security':
    case 'Police Force':
    case 'Intelligence Agency':
      return 'Security & Defense';
    case 'Sub-Office':
    case 'Government Agency':
    case 'Government Office':
      return 'Sub-Offices & Agencies';
    case 'Political Party':
    case 'NGO':
    case 'Business':
    case 'Media Outlet':
    case 'International Body':
      return 'Political Parties & Civil';
    default:
      return org.parentOrgId ? 'Sub-Offices & Agencies' : 'Executive Branch';
  }
}

export interface StarterOfficeTemplate {
  id: string;
  label: string;
  defaultOrgType: OrgType;
  titleOptions: string[];
  offices: Array<{
    titlePrefix: string;
    portfolio: string;
    isLeaderOffice: boolean;
    maxHolders: number | null;
    availableForAppointments: boolean;
  }>;
}

export const STARTER_OFFICE_TEMPLATES: StarterOfficeTemplate[] = [
  {
    id: 'ministry',
    label: 'Ministry / government department',
    defaultOrgType: 'Government Department',
    titleOptions: [
      'Minister of ...',
      'Deputy Minister of ...',
      'Chief of Staff for the Minister of ...',
      'Permanent Secretary of ...',
      'Parliamentary Undersecretary of ...',
      'Custom Title',
    ],
    offices: [
      {
        titlePrefix: 'Minister of ...',
        portfolio: '',
        isLeaderOffice: true,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Deputy Minister of ...',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 2,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Chief of Staff for the Minister of ...',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 1,
        availableForAppointments: true,
      },
    ],
  },
  {
    id: 'agency',
    label: 'Government agency / sub-office',
    defaultOrgType: 'Government Agency',
    titleOptions: [
      'Director of ...',
      'Deputy Director of ...',
      'Chief Counsel of ...',
      'Senior Inspector',
      'Custom Title',
    ],
    offices: [
      {
        titlePrefix: 'Director of ...',
        portfolio: '',
        isLeaderOffice: true,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Deputy Director of ...',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 2,
        availableForAppointments: true,
      },
    ],
  },
  {
    id: 'party',
    label: 'Political party',
    defaultOrgType: 'Political Party',
    titleOptions: [
      'Party Leader',
      'Deputy Leader',
      'Parliamentary Whip',
      'Party Secretary-General',
      'Shadow Minister of ...',
      'Custom Title',
    ],
    offices: [
      {
        titlePrefix: 'Party Leader',
        portfolio: '',
        isLeaderOffice: true,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Deputy Leader',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 2,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Parliamentary Whip',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 2,
        availableForAppointments: true,
      },
    ],
  },
  {
    id: 'legislature',
    label: 'Legislature / assembly',
    defaultOrgType: 'Legislative Branch',
    titleOptions: [
      'Speaker of the Assembly',
      'Deputy Speaker',
      'Majority Leader',
      'Opposition Leader',
      'Committee Chair of ...',
      'Custom Title',
    ],
    offices: [
      {
        titlePrefix: 'Speaker of the Assembly',
        portfolio: '',
        isLeaderOffice: true,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Deputy Speaker',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 2,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Committee Chair of ...',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: null,
        availableForAppointments: true,
      },
    ],
  },
  {
    id: 'executive',
    label: 'Executive office / palace cabinet',
    defaultOrgType: 'Executive',
    titleOptions: [
      'Head of State / Chancellor',
      'Chief of Staff',
      'National Security Advisor',
      'Press Secretary',
      'Cabinet Secretary',
      'Custom Title',
    ],
    offices: [
      {
        titlePrefix: 'Head of State / Chancellor',
        portfolio: '',
        isLeaderOffice: true,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Chief of Staff',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'National Security Advisor',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 1,
        availableForAppointments: true,
      },
    ],
  },
  {
    id: 'military',
    label: 'Military forces / command',
    defaultOrgType: 'Security',
    titleOptions: [
      'Chief of General Staff',
      'Supreme Field Marshal',
      'Corps Commander of ...',
      'Naval Fleet Admiral',
      'Quartermaster General',
      'Custom Title',
    ],
    offices: [
      {
        titlePrefix: 'Chief of General Staff',
        portfolio: '',
        isLeaderOffice: true,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Corps Commander of ...',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 4,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Quartermaster General',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 1,
        availableForAppointments: true,
      },
    ],
  },
  {
    id: 'police',
    label: 'Police & law enforcement force',
    defaultOrgType: 'Police Force',
    titleOptions: [
      'Commissioner of Police',
      'Deputy Police Commissioner',
      'Chief of Detectives',
      'Precinct Commander of ...',
      'Inspector General of Police',
      'Custom Title',
    ],
    offices: [
      {
        titlePrefix: 'Commissioner of Police',
        portfolio: '',
        isLeaderOffice: true,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Deputy Police Commissioner',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 2,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Chief of Detectives',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Precinct Commander of ...',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: null,
        availableForAppointments: true,
      },
    ],
  },
  {
    id: 'intelligence',
    label: 'Intelligence / state security agency',
    defaultOrgType: 'Intelligence Agency',
    titleOptions: [
      'Director of Intelligence',
      'Deputy Director of Counter-Espionage',
      'Station Chief for ...',
      'Senior Field Analyst',
      'Custom Title',
    ],
    offices: [
      {
        titlePrefix: 'Director of Intelligence',
        portfolio: '',
        isLeaderOffice: true,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Deputy Director of Counter-Espionage',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 2,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Station Chief for ...',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: null,
        availableForAppointments: true,
      },
    ],
  },
  {
    id: 'judiciary',
    label: 'Courts & judicial body',
    defaultOrgType: 'Judicial Branch',
    titleOptions: [
      'Chief Justice',
      'Associate Justice',
      'Solicitor General',
      'Chief Prosecutor',
      'Court Registrar',
      'Custom Title',
    ],
    offices: [
      {
        titlePrefix: 'Chief Justice',
        portfolio: '',
        isLeaderOffice: true,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Associate Justice',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 8,
        availableForAppointments: true,
      },
    ],
  },
  {
    id: 'monarchy',
    label: 'Monarchy & royal household',
    defaultOrgType: 'Monarchy',
    titleOptions: [
      'Sovereign Monarch',
      'Royal Consort',
      'Crown Heir',
      'Grand Vizier',
      'Lord Chamberlain',
      'Privy Councillor',
      'Custom Title',
    ],
    offices: [
      {
        titlePrefix: 'Sovereign Monarch',
        portfolio: '',
        isLeaderOffice: true,
        maxHolders: 1,
        availableForAppointments: false,
      },
      {
        titlePrefix: 'Grand Vizier',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Privy Councillor',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 5,
        availableForAppointments: true,
      },
    ],
  },
  {
    id: 'civil_business',
    label: 'NGO, business, media or international body',
    defaultOrgType: 'NGO',
    titleOptions: [
      'Chairperson / President',
      'Executive Director',
      'Chief Spokesperson',
      'Board Member',
      'Envoy / Delegate',
      'Custom Title',
    ],
    offices: [
      {
        titlePrefix: 'Executive Director',
        portfolio: '',
        isLeaderOffice: true,
        maxHolders: 1,
        availableForAppointments: true,
      },
      {
        titlePrefix: 'Board Member',
        portfolio: '',
        isLeaderOffice: false,
        maxHolders: 6,
        availableForAppointments: true,
      },
    ],
  },
];

export const ALL_OFFICE_TITLE_OPTIONS: string[] = Array.from(
  new Set(STARTER_OFFICE_TEMPLATES.flatMap((t) => t.titleOptions)),
);

export function getTemplateIdForOrgType(orgType: OrgType): string {
  switch (orgType) {
    case 'Government Department':
      return 'ministry';
    case 'Government Agency':
    case 'Sub-Office':
    case 'Government Office':
      return 'agency';
    case 'Political Party':
      return 'party';
    case 'Legislative Branch':
      return 'legislature';
    case 'Executive':
    case 'Government Branch':
      return 'executive';
    case 'Security':
      return 'military';
    case 'Police Force':
      return 'police';
    case 'Intelligence Agency':
      return 'intelligence';
    case 'Judicial Branch':
      return 'judiciary';
    case 'Monarchy':
      return 'monarchy';
    default:
      return 'civil_business';
  }
}

export function buildStarterOffices(
  templateId: string,
  portfolioDefault = '',
): OrganisationOffice[] {
  const tpl =
    STARTER_OFFICE_TEMPLATES.find((t) => t.id === templateId) ||
    STARTER_OFFICE_TEMPLATES[0];
  return tpl.offices.map((o) => ({
    id: uid('office'),
    titlePrefix: o.titlePrefix,
    portfolio: o.titlePrefix.includes('...') ? portfolioDefault : '',
    isLeaderOffice: o.isLeaderOffice,
    maxHolders: o.maxHolders,
    availableForAppointments: o.availableForAppointments,
  }));
}

export function formatOfficeTitle(office: OrganisationOffice): string {
  const prefix = office.titlePrefix.trim();
  const port = office.portfolio.trim();
  if (prefix === 'Custom Title') {
    return port || 'Custom Office';
  }
  if (prefix.endsWith('...')) {
    const stem = prefix.slice(0, -3).trim();
    return port ? `${stem} ${port}` : prefix;
  }
  return port ? `${prefix} (${port})` : prefix;
}

export const CATEGORY_FOLDER_CHIPS: Array<{
  id: string;
  label: string;
  matchTypes?: OrgType[];
}> = [
  { id: 'all', label: 'All' },
  {
    id: 'type:Government Department',
    label: 'Government departments',
    matchTypes: ['Government Department'],
  },
  {
    id: 'type:Government Agency',
    label: 'Government agencies',
    matchTypes: ['Government Agency', 'Government Office'],
  },
  {
    id: 'type:Sub-Office',
    label: 'Department sub-offices',
    matchTypes: ['Sub-Office'],
  },
  {
    id: 'type:Political Party',
    label: 'Political parties',
    matchTypes: ['Political Party'],
  },
  {
    id: 'type:Legislative Branch',
    label: 'Legislatures',
    matchTypes: ['Legislative Branch'],
  },
  {
    id: 'type:Executive',
    label: 'Executive offices',
    matchTypes: ['Executive', 'Government Branch'],
  },
  {
    id: 'type:Security',
    label: 'Security & military forces',
    matchTypes: ['Security'],
  },
  {
    id: 'type:Police Force',
    label: 'Police & law enforcement',
    matchTypes: ['Police Force'],
  },
  {
    id: 'type:Intelligence Agency',
    label: 'Intelligence agencies',
    matchTypes: ['Intelligence Agency'],
  },
  {
    id: 'type:Judicial Branch',
    label: 'Courts and judicial bodies',
    matchTypes: ['Judicial Branch'],
  },
  {
    id: 'type:Monarchy',
    label: 'Monarchies and royal households',
    matchTypes: ['Monarchy'],
  },
  {
    id: 'type:NGO',
    label: 'NGOs and civil society',
    matchTypes: ['NGO', 'Media Outlet'],
  },
  {
    id: 'type:Business',
    label: 'Businesses',
    matchTypes: ['Business'],
  },
  {
    id: 'type:International Body',
    label: 'International bodies',
    matchTypes: ['International Body'],
  },
  {
    id: 'type:Custom Institution',
    label: 'Custom institutions',
    matchTypes: ['Custom Institution'],
  },
  { id: 'unfiled', label: 'Unfiled' },
];

export function orgMatchesFolderChip(org: Organisation, chipId: string): boolean {
  if (chipId === 'all') return true;
  if (chipId === 'unfiled') {
    return !org.folders || org.folders.length === 0;
  }
  if (chipId.startsWith('folder:')) {
    const folderName = chipId.slice(7);
    return (org.folders || []).includes(folderName);
  }
  const cat = CATEGORY_FOLDER_CHIPS.find((c) => c.id === chipId);
  if (!cat?.matchTypes) return true;
  return cat.matchTypes.includes(org.orgType);
}
