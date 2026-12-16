export type VariableType = 'number' | 'text' | 'boolean';

export type HeaderDisplayMode = 'icon' | 'name' | 'both';

export type Gender = 'Male' | 'Female';

export type CharacterStatus = 'Active' | 'Fired' | 'Reassigned' | 'Deceased' | 'Resigned';

export type OrgType =
  | 'Government Department'
  | 'Government Agency'
  | 'Sub-Office'
  | 'Political Party'
  | 'NGO'
  | 'Business'
  | 'Government Office'
  | 'Government Branch'
  | 'Legislative Branch'
  | 'Judicial Branch'
  | 'Executive'
  | 'Security'
  | 'Police Force'
  | 'Intelligence Agency'
  | 'Monarchy'
  | 'International Body'
  | 'Media Outlet'
  | 'Custom Institution';

export type OrgStatus = 'Active' | 'Dissolved' | 'Merged' | 'Banned' | 'Dormant';

export type CodexCategory =
  | 'Legislative'
  | 'Judicial'
  | 'Executive'
  | 'Security'
  | 'Monarchy'
  | 'Political Parties'
  | 'NGOs & Business'
  | 'Locations'
  | 'Characters'
  | 'Constitutional Law'
  | 'Lore';

export type PopupType =
  | 'report'
  | 'call'
  | 'letter'
  | 'newspaper'
  | 'legislative'
  | 'contract'
  | 'royal_decree'
  | 'executive_order'
  | 'directive'
  | 'pardon'
  | 'order'
  | 'bill'
  | 'memo'
  | 'email'
  | 'dossier'
  | 'broadcast'
  | 'social_feed'
  | 'hansard'
  | 'cable'
  | 'warrant'
  | 'press_qa'
  | 'petition'
  | 'treaty'
  | 'abdication';

export type LegislativeButtonMode = 'veto_issue' | 'vote_veto';

export type ComparisonOp = 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte';

export interface VariableColorRule {
  id: string;
  op: ComparisonOp;
  value: number;
  color: string;
}

export type VariableNumberFormat = 'raw' | 'compact' | 'currency';

export interface VariableDef {
  id: string;
  name: string;
  defaultName: string;
  type: VariableType;
  initialValue: number | string | boolean;
  min?: number;
  max?: number;
  iconId?: string;
  customIconUrl?: string;
  customIconText?: string;
  showInHeader: boolean;
  headerPosition: number; // 0..4
  headerDisplay: HeaderDisplayMode;
  showOnChoices: boolean;
  showProgressBar?: boolean;
  colorRules?: VariableColorRule[];
  numberFormat?: VariableNumberFormat;
}

export interface HeaderThemeConfig {
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  borderColor: string;
}

export interface CustomCompartment {
  id: string;
  name: string;
  description: string;
  variableIds: string[];
  notes: string[];
}

export interface DropMenuConfig {
  customCompartments: CustomCompartment[];
  initialTasks: string[];
}

export interface SpecialDecisionsConfig {
  enabled: boolean;
  regimePreset?:
    | 'Parliamentary Coalition'
    | 'Presidential Republic'
    | 'Absolute Monarchy'
    | 'Military Junta'
    | 'One-Party Directorate'
    | 'Custom';
  canCreateParty: boolean;
  canBanParty: boolean;
  canCreateDepartment: boolean;
  canDissolveDepartment: boolean;
  canMergeDepartments: boolean;
  canHireCharacter: boolean;
  canFireCharacter: boolean;
  canPromoteDemoteCharacter: boolean;
  canReassignCharacter: boolean;
  canKillCharacter: boolean;
  autoNewspaperUpdate: boolean;
}

export interface PrologueConfig {
  enabled: boolean;
  title: string;
  openingText: string;
  allowCustomName: boolean;
  allowCustomBio: boolean;
  allowCustomGenderRole?: boolean;
  startingPresets: Array<{
    id: string;
    label: string;
    description: string;
    affliction: string;
    effects: EffectOp[];
  }>;
}

export interface ConditionalProfileClause {
  id: string;
  label: string;
  text: string;
  condition?: ConditionExpr;
}

export interface PlayerCharacterConfig {
  defaultName: string;
  customName: string;
  role?: string;
  startingRank?: string;
  biography: string;
  afflictions: string;
  gender?: Gender;
  colorBg?: string;
  colorText?: string;
  colorAccent?: string;
  outfitColor?: string;
  imageUrl?: string;
  stats?: Record<string, number | string | boolean>;
  conditionalClauses?: ConditionalProfileClause[];
}

export type CharacterBadgeType =
  | 'medal_gold'
  | 'sash'
  | 'elder'
  | 'scar'
  | 'eyepatch'
  | 'prison';

export interface CharacterRelationship {
  targetCharacterId: string;
  kind: 'Ally' | 'Rival' | 'Family' | 'Blackmail' | 'Mentor';
  note?: string;
}

export interface Character {
  id: string;
  name: string;
  role: string;
  gender: Gender;
  extraDetails: string;
  folder: string;
  colorBg: string;
  colorText: string;
  colorAccent: string;
  imageUrl?: string;
  status: CharacterStatus;
  canBeReassigned: boolean;
  canBeFired: boolean;
  organisationId?: string;
  subOfficeId?: string;
  stats: Record<string, number | string | boolean>;
  outfitColor?: string;
  portraitBadges?: CharacterBadgeType[];
  relationships?: CharacterRelationship[];
}

export interface OrganisationOffice {
  id: string;
  titlePrefix: string;
  portfolio: string;
  isLeaderOffice: boolean;
  maxHolders: number | null; // null = no limit
  availableForAppointments: boolean;
}

export interface StaffAssignment {
  id: string;
  characterId: string;
  organisationId: string;
  officeId?: string;
  roleTitle: string;
  isLeader: boolean;
  status: 'Active' | 'Former';
}

export type HierarchyBranchType =
  | 'Executive Branch'
  | 'Legislative Branch'
  | 'Judicial Branch'
  | 'Security & Defense'
  | 'Sub-Offices & Agencies'
  | 'Political Parties & Civil';

export interface InstitutionalDocument {
  id: string;
  title: string;
  docType: PopupType;
  documentNumber?: string;
  classification?: string;
  body: string;
  linkedPopupId?: string;
  condition?: ConditionExpr;
  effects?: EffectOp[];
}

export interface Organisation {
  id: string;
  name: string;
  orgType: OrgType;
  hierarchyBranch?: HierarchyBranchType;
  logoUrl?: string;
  logoIconId?: string;
  sealAgingLevel?: number; // 0..100 patina/distress level
  parentOrgId?: string; // If sub-office or agency under a department/branch
  headCharacterId?: string;
  memberIds: string[];
  description: string;
  status: OrgStatus;
  motto?: string;
  seats?: number; // For Political Parties in Parliament Chamber
  partyColor?: string;
  folders?: string[];
  offices?: OrganisationOffice[];
  existenceCondition?: ConditionExpr;
  onlyForMerger?: boolean;
  hideWhenInactive?: boolean;
  documents?: InstitutionalDocument[];
}

export interface LocationAlert {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  condition?: ConditionExpr;
  vanishAfterRead?: boolean;
  targetPageId?: string;
}

export interface LocationItem {
  id: string;
  name: string;
  scope: 'this_country' | 'other_country';
  level: 'Province' | 'City' | 'Building' | 'Country';
  parentId?: string;
  description: string;
  notes?: string;
  imageUrl?: string;
  terrainType?: string;
  population?: string;
  gdpContribution?: string;
  mapId?: string;
  x?: number;
  y?: number;
  alerts?: LocationAlert[];
  status?: 'Active' | 'Merged' | 'Abolished' | 'Dormant';
  mergedIntoLocationId?: string;
  onlyForMerger?: boolean;
  existenceCondition?: ConditionExpr;
  documents?: InstitutionalDocument[];
}

export interface CodexAmendment {
  id: string;
  actionType: 'Amend' | 'Expand' | 'Abolish' | 'Enact';
  title: string;
  text: string;
  triggerPageNumber?: number;
}

export interface CodexEntry {
  id: string;
  title: string;
  category: CodexCategory;
  linkedType?: 'organisation' | 'character' | 'location' | 'custom';
  linkedId?: string;
  content: string;
  visible: boolean;
  unlockAtPageNumber?: number;
  unlockCondition?: ConditionExpr;
  amendments: CodexAmendment[];
}

export interface ConditionExpr {
  source:
    | 'variable'
    | 'character_stat'
    | 'character_status'
    | 'choice_made'
    | 'office_holder'
    | 'location_visited'
    | 'player_rank'
    | 'org_status'
    | 'location_status';
  targetId: string; // variableId, characterId, choiceId, officeId, orgId, or location/region id
  statKey?: string;
  op: ComparisonOp;
  value: number | string | boolean;
}

export interface EffectOp {
  targetType:
    | 'variable'
    | 'character_stat'
    | 'character_status'
    | 'add_task'
    | 'appoint_office'
    | 'vacate_office'
    | 'update_player_rank'
    | 'visit_location'
    | 'merge_departments'
    | 'abolish_department'
    | 'create_department'
    | 'merge_locations'
    | 'abolish_location'
    | 'trigger_popup';
  targetId: string;
  destinationId?: string;
  statKey?: string;
  orgId?: string;
  officeId?: string;
  op: 'add' | 'sub' | 'set';
  value: number | string | boolean;
}

export interface DelayedRedirect {
  id: string;
  condition: ConditionExpr;
  targetPageId: string;
  note?: string;
}

export interface ContractTerm {
  id: string;
  text: string;
  canStrikeOut: boolean;
  acceptEffects: EffectOp[];
  strikeEffects: EffectOp[];
}

export interface NewspaperColumn {
  id: string;
  section: string;
  headline: string;
  body: string;
  imageUrl?: string;
}

export interface PressQuestionOption {
  label: string;
  stance: 'Dodge' | 'Spin' | 'Admit' | 'Snap';
  response: string;
  effects: EffectOp[];
}

export interface PopupTemplate {
  id: string;
  type: PopupType;
  title: string;
  orgId?: string;
  customSealUrl?: string;
  customSealIconId?: string;
  sealAgingLevel?: number;
  useAgedSeal?: boolean;
  senderCharacterId?: string;
  blocking: boolean;
  body: string;
  // Report
  reportVariableIds?: string[];
  // Newspaper (MultiPaper)
  publisherName?: string;
  headline?: string;
  editionLabel?: string;
  newspaperImageUrl?: string;
  newspaperColumns?: NewspaperColumn[];
  // Call
  allowRejectCall?: boolean;
  acceptTargetPageId?: string;
  callDevice?: 'smartphone' | 'telephone';
  callerNumber?: string;
  // Decrees, Orders, Bills, Pardons, Memos, Emails & New Tactile Docs
  documentNumber?: string;
  recipientName?: string;
  senderEmail?: string;
  subjectLine?: string;
  classification?: string;
  waxSealColor?: string;
  waxSealEnabled?: boolean;
  // New Tactile Pop-up specific fields
  redactedLines?: string[];
  burnAfterSeconds?: number;
  broadcastChannel?: string;
  broadcastTicker?: string;
  socialHandle?: string;
  socialLikes?: number;
  hansardSpeakers?: Array<{ speaker: string; party: string; line: string }>;
  warrantTarget?: string;
  warrantCharge?: string;
  petitionSignatures?: number;
  petitionGoal?: number;
  pressReporter?: string;
  pressOptions?: PressQuestionOption[];
  treatyPartnerNation?: string;
  // Letter & Legislative & Contract & Orders
  requireSignatureDraw?: boolean;
  billMode?: LegislativeButtonMode;
  approveLabel?: string;
  denyLabel?: string;
  approveEffects?: EffectOp[];
  denyEffects?: EffectOp[];
  approveTargetPageId?: string;
  denyTargetPageId?: string;
  // Contract (max 7 terms)
  contractTerms?: ContractTerm[];
  // Scene Background Transform (especially for TV Broadcasts / Newspapers)
  changeSceneBackground?: boolean;
  sceneAtmosphereOverride?: SceneAtmosphere;
  sceneBackgroundImageUrl?: string;
  // Conditional existence & vanish behavior
  existenceCondition?: ConditionExpr;
  vanishAfterRead?: boolean;
}

export interface ThresholdRule {
  id: string;
  label: string;
  condition: ConditionExpr;
  targetPageId: string;
}

export type DialogueEmotion =
  | 'neutral'
  | 'calm'
  | 'furious'
  | 'smug'
  | 'terrified'
  | 'whispering';

export type SpeechCadence = 'standard' | 'clipped' | 'regal' | 'frantic';

export interface DialogueLine {
  id: string;
  kind: 'character' | 'narrator';
  characterId?: string;
  text: string;
  emotion?: DialogueEmotion;
  cadence?: SpeechCadence;
}

export type ChoiceToneHint =
  | 'None'
  | 'Populist'
  | 'Hawkish'
  | 'Constitutional'
  | 'Pragmatic'
  | 'Covert';

export interface CompassShift {
  authority: number; // -20..+20 (+ Authority, - Liberty)
  market: number; // -20..+20 (+ Free Market, - State Planned)
  reform: number; // -20..+20 (+ Reform, - Tradition)
}

export interface StoryChoice {
  id: string;
  label: string;
  targetPageId: string;
  isConsequenceFlow: boolean;
  consequencePageId?: string;
  mergeBackPageId?: string;
  effects: EffectOp[];
  lockCondition?: ConditionExpr;
  lockReason?: string;
  hideCondition?: ConditionExpr;
  delayedRedirects: DelayedRedirect[];
  toneHint?: ChoiceToneHint;
  compassShift?: CompassShift;
  echoDelayPages?: number;
  echoPopupId?: string;
  echoHeadline?: string;
}

export type SceneAtmosphere =
  | 'none'
  | 'palace'
  | 'protest'
  | 'bunker'
  | 'press'
  | 'parliament'
  | 'tv_news'
  | 'newsroom'
  | 'ceremonial'
  | 'crisis';

export type PageMapBehavior = 'inherit' | 'activate' | 'deactivate';

export interface StoryPage {
  id: string;
  pageNumber: number;
  isConsequencePage: boolean;
  mergeBackPageId?: string;
  x: number;
  y: number;
  lines: DialogueLine[];
  choices: StoryChoice[];
  nextPageId?: string; // Tap to move to next page if no choices
  delayedRedirects: DelayedRedirect[];
  triggerPopupId?: string;
  wordByWordDefault?: boolean;
  instantTextDefault?: boolean;
  creatorNote?: string; // Only visible in editor, NEVER shown to player
  atmosphere?: SceneAtmosphere;
  backgroundImageUrl?: string;
  calendarAdvanceDays?: number;
  timedSeconds?: number;
  timedDefaultChoiceId?: string;
  confrontationLeftCharId?: string;
  confrontationRightCharId?: string;
  mapBehavior?: PageMapBehavior;
  activeMapId?: string;
  focusedAreaId?: string;
  requiredLocationId?: string;
  requiredLocationReason?: string;
}

export interface CustomIconItem {
  id: string;
  name: string;
  imageUrl: string;
}

export type BottomDockBuiltinType = 'story' | 'news' | 'map' | 'country_overview';

export interface BottomDockTab {
  id: string;
  kind: 'builtin' | 'custom';
  builtinType?: BottomDockBuiltinType;
  label: string;
  iconId: string;
  enabled: boolean;
  customTitle?: string;
  customBody?: string;
  variableIds?: string[];
}

export interface BottomDockConfig {
  enabled: boolean;
  displayMode: HeaderDisplayMode; // 'icon' | 'name' | 'both'
  tabs: BottomDockTab[];
}

// =========================================================================
// STATECRAFT, WORLD SYSTEMS & STUDIO EXPANSION TYPES
// =========================================================================
export interface AdditionalLeaderEntry {
  id: string;
  title: string;
  name: string;
}

export interface CountryStatsProfile {
  countryName: string;
  officialTitle: string;
  capitalCity: string;
  governmentType: string;
  headOfState: string;
  headOfStateTitle?: string;
  headOfGovernment?: string;
  headOfGovernmentTitle?: string;
  deputyHeadOfState?: string;
  deputyHeadOfStateTitle?: string;
  deputyHeadOfGovernment?: string;
  deputyHeadOfGovernmentTitle?: string;
  additionalLeaders?: AdditionalLeaderEntry[];
  currencyName: string;
  currencyCode: string;
  currencySymbol?: string;
  reserveCurrencyName?: string;
  reserveCurrencyCode?: string;
  reserveCurrencyColor?: string;
  exchangeRateToReserve?: number;
  gdpBillions: number;
  gdpGrowthPct: number;
  populationMillions: number;
  inflationPct: number;
  unemploymentPct: number;
  debtToGdpPct: number;
  areaSqKm: number;
  literacyPct: number;
  treasuryReserves: string;
  keyExports: string;
}

export type MapStyleType = 'topographic' | 'naval' | 'strategic' | 'custom_image';
export type MapTerrainPreset =
  | 'peninsula'
  | 'archipelago'
  | 'heartland'
  | 'borderlands'
  | 'capital_basin';

export interface WorldMapDef {
  id: string;
  name: string;
  subtitle: string;
  mapType: MapStyleType;
  terrainPreset: MapTerrainPreset;
  seed: number;
  customImageUrl?: string;
  layers: {
    relief: boolean;
    rivers: boolean;
    forests: boolean;
    roads: boolean;
    borders: boolean;
    cities: boolean;
  };
}

export interface MapRegionItem {
  id: string;
  mapId?: string;
  name: string;
  capital: string;
  x: number; // 0..100 SVG percent
  y: number; // 0..100 SVG percent
  radius: number; // 8..22
  unrest: number; // 0..100
  loyalty: number; // 0..100
  gdpShare: number; // %
  control: 'Government' | 'Contested' | 'Autonomous' | 'Military';
  dominantPartyId?: string;
  imageUrl?: string;
  terrainType?: string;
  climate?: string;
  populationMillions?: number;
  keySite?: string;
  description?: string;
  alerts?: LocationAlert[];
}

export interface CabinetSeatItem {
  id: string;
  seatLabel: string;
  characterId?: string;
  faction: string;
  loyalty: number; // 0..100
  leakRisk: number; // 0..100
}

export interface CourtJusticeItem {
  id: string;
  name: string;
  seatTitle: string;
  leaning: 'Constitutionalist' | 'Reformist' | 'Loyalist' | 'Traditionalist';
  loyalty: number;
}

export interface BudgetLineItem {
  id: string;
  department: string;
  allocationPct: number; // 0..100
  iconId: string;
}

export interface ForeignNationItem {
  id: string;
  name: string;
  government: string;
  relation: number; // -100..+100
  treatyStatus: 'Allied' | 'Trade Pact' | 'Neutral' | 'Sanctioned' | 'Hostile';
  flagColor: string;
  flagSecondaryColor?: string;
  flagAccentColor?: string;
  currencyName?: string;
  currencyCode?: string;
  gdpBillions?: number;
  populationMillions?: number;
  leaderName?: string;
  leaderTitle?: string;
  notes: string;
}

export interface BlackFileItem {
  id: string;
  codeName: string;
  subject: string;
  classification: 'TOP SECRET' | 'EYES ONLY' | 'BLACK FILE';
  intelCost: number;
  redactedSummary: string;
  revealedContent: string;
  unlockedByDefault?: boolean;
}

export interface DynastyMemberItem {
  id: string;
  name: string;
  title: string;
  generation: 1 | 2 | 3;
  claimStrength: number; // 0..100
  status: 'Reigning' | 'Heir' | 'Consort' | 'Regent' | 'Exiled';
}

export type FlagLayoutType =
  | 'tricolor_h'
  | 'tricolor_v'
  | 'bicolor'
  | 'bicolor_v'
  | 'nordic'
  | 'st_george'
  | 'saltire'
  | 'chevron_hoist'
  | 'canton'
  | 'quartered'
  | 'rising_sun'
  | 'diagonal_bicolor'
  | 'five_stripes';

export interface NationalFlagConfig {
  countryName: string;
  motto: string;
  layout: FlagLayoutType;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  emblemIconId: string;
  emblemColor?: string;
  emblemPosition?: 'center' | 'canton' | 'hoist' | 'fly';
  emblemBgStyle?: 'badge' | 'shield' | 'circle' | 'none';
  secondaryEmblemIconId?: string;
  customEmblemUrl?: string;
  coatOfArmsUrl?: string;
  fimbriated?: boolean;
  borderColor?: string;
}

export interface BanknoteDesignConfig {
  currencyName: string;
  currencyCode: string;
  denomination: string;
  paperColor: string;
  inkColor: string;
  featuredFigureName?: string;
  sealIconId: string;
  serialPrefix: string;
}

export interface EndingDef {
  id: string;
  title: string;
  subtitle: string;
  tone: 'Triumph' | 'Tragedy' | 'Authoritarian' | 'Reform' | 'Exile';
  badgeIconId: string;
  condition: ConditionExpr;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  iconId: string;
  condition: ConditionExpr;
}

export type ReadingThemeMode = 'editorial' | 'dyslexia' | 'high_contrast' | 'bunker_dark';
export type ExportPaperSkin = 'parchment' | 'typewriter' | 'broadsheet' | 'executive';

export interface ConstitutionalClause {
  id: string;
  articleNumber: string;
  title: string;
  category: 'Executive' | 'Judiciary' | 'Legislature' | 'Rights' | 'Crown';
  currentText: string;
  proposedText: string;
  requiredMajorityPct: 50 | 60 | 67;
  amendedCount?: number;
}

export interface EnactedBillRecord {
  id: string;
  title: string;
  billType: 'Statute' | 'Constitutional Amendment';
  ayes: number;
  nays: number;
  abstains: number;
  passed: boolean;
  dayNumber: number;
}

export interface WorldSystemsConfig {
  calendar: {
    enabled: boolean;
    startYear: number;
    startMonth: number; // 1..12
    daysPerPage: number;
    termLengthMonths: number;
    termLabel: string;
  };
  stability: {
    militaryPressure: number; // 0..100
    parliamentPressure: number; // 0..100
    palacePressure: number; // 0..100
    streetPressure: number; // 0..100
    martialLawEnabled: boolean;
  };
  mapRegions: MapRegionItem[];
  mapsEnabled?: boolean;
  maps?: WorldMapDef[];
  countryProfile?: CountryStatsProfile;
  cabinetSeats: CabinetSeatItem[];
  courtJustices: CourtJusticeItem[];
  budgetLines: BudgetLineItem[];
  foreignNations: ForeignNationItem[];
  blackFiles: BlackFileItem[];
  dynastyMembers: DynastyMemberItem[];
  constitutionalClauses?: ConstitutionalClause[];
  nationalFlag: NationalFlagConfig;
  banknoteDesign: BanknoteDesignConfig;
  endings: EndingDef[];
  achievements: AchievementDef[];
  playerExperience: {
    ironmanMode: boolean;
    showChoiceToneHints: boolean;
    soundEffectsEnabled: boolean;
    defaultReadingTheme: ReadingThemeMode;
    exportPaperSkin: ExportPaperSkin;
  };
}

export interface GameProject {
  id: string;
  name: string;
  author: string;
  coverImage?: string;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  playerCharacter: PlayerCharacterConfig;
  prologue: PrologueConfig;
  variables: VariableDef[];
  headerTheme: HeaderThemeConfig;
  dropMenu: DropMenuConfig;
  bottomDock?: BottomDockConfig;
  specialDecisions: SpecialDecisionsConfig;
  thresholdRules?: ThresholdRule[];
  customIcons: CustomIconItem[];
  characters: Character[];
  organisations: Organisation[];
  customFolders?: string[];
  staffAssignments?: StaffAssignment[];
  locations: LocationItem[];
  codexEntries: CodexEntry[];
  popups: PopupTemplate[];
  pages: StoryPage[];
  startPageId: string;
  worldSystems?: WorldSystemsConfig;
}

export interface DecisionRecord {
  id: string;
  timestamp: number;
  pageNumber: number;
  category: 'choice' | 'popup' | 'executive' | 'contract';
  summary: string;
  detail?: string;
}

export interface IssuedPopupItem {
  instanceId: string;
  popupId: string;
  resolved: boolean;
  resolution?: string;
  issuedAt: number;
  dynamicTitle?: string;
  dynamicHeadline?: string;
  dynamicBody?: string;
  dynamicPublisher?: string;
}

export interface PendingEchoItem {
  id: string;
  triggerAfterVisits: number;
  popupId?: string;
  headline: string;
}

export interface RuntimeGameState {
  projectId: string;
  started: boolean;
  prologueDone: boolean;
  playerName: string;
  playerRole?: string;
  playerRank?: string;
  playerGender?: Gender;
  playerBio: string;
  playerAfflictions: string;
  playerStats?: Record<string, number | string | boolean>;
  currentPageId: string;
  lineIndex: number;
  pendingMergeBackPageId?: string;
  variables: Record<string, number | string | boolean>;
  characters: Character[];
  organisations: Organisation[];
  locations?: LocationItem[];
  staffAssignments?: StaffAssignment[];
  codexEntries: CodexEntry[];
  chosenChoiceIds: string[];
  visitedPageNumbers: number[];
  visitedLocationIds?: string[];
  decisionHistory: DecisionRecord[];
  tasks: string[];
  popupQueue: IssuedPopupItem[];
  activePopupInstanceId?: string;
  // Expanded runtime state for calendar, echoes, compass, corkboard, black files, budget, martial law
  dayCount?: number;
  compass?: CompassShift;
  echoQueue?: PendingEchoItem[];
  unlockedBlackFileIds?: string[];
  martialLawActive?: boolean;
  budgetAllocations?: Record<string, number>;
  regionUnrestOverrides?: Record<string, number>;
  dismissedAlertIds?: string[];
  mapActiveOverride?: boolean | null;
  activeMapId?: string;
  corkboardNotes?: string[];
  constitutionalClauses?: ConstitutionalClause[];
  enactedBills?: EnactedBillRecord[];
  unlockedAchievementIds?: string[];
  triggeredEndingId?: string;
  readingTheme?: ReadingThemeMode;
  showHints?: boolean;
  soundEnabled?: boolean;
  settings: {
    wordByWord: boolean;
    instantText: boolean;
  };
}

