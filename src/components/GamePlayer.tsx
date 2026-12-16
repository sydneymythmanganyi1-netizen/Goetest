import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Crown,
  Edit3,
  Eye,
  FileSignature,
  FileText,
  Flag,
  Gavel,
  Globe,
  History,
  Landmark,
  ListTodo,
  Lock,
  Mail,
  Map as MapIcon,
  MapPin,
  Menu,
  MoreHorizontal,
  Newspaper,
  Phone,
  PhoneCall,
  PhoneOff,
  Plus,
  RotateCcw,
  Save,
  Scale,
  ScrollText,
  Settings,
  ShieldAlert,
  Sparkles,
  Tablet,
  Trash2,
  Unlock,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BottomDockConfig,
  Character,
  GameProject,
  Gender,
  InstitutionalDocument,
  IssuedPopupItem,
  LocationAlert,
  OrgType,
  PopupTemplate,
  PopupType,
  PressQuestionOption,
  ReadingThemeMode,
  RuntimeGameState,
  StoryChoice,
} from '../types/game';
import { GameIcon } from '../utils/icons';
import {
  applyEffects,
  createInitialRuntimeState,
  evaluateCondition,
  executeAbolishLocation,
  executeAlterCharacter,
  executeBanOrDissolveOrganisation,
  executeCreateOrganisation,
  executeMergeLocations,
  executeMergeOrganisations,
  formatCalendarDate,
  formatDynamicText,
  isLocationExisting,
  isOrganisationExisting,
  isPopupExisting,
  resolveDestinationPage,
  resyncCodexInRuntime,
} from '../utils/interconnect';
import {
  formatBillionsAmount,
  formatVariableDisplay,
  getVariableProgressPct,
  getVariableRuleColor,
} from '../utils/numberFormat';
import {
  HIERARCHY_BRANCHES,
  formatOfficeTitle,
  inferHierarchyBranch,
} from '../utils/orgStructures';
import { createDefaultWorldSystems } from '../utils/proceduralGenerators';
import { buildRealisticMapSvgMarkup } from '../utils/mapRenderer';
import { playSoundEffect } from '../utils/soundEngine';
import {
  clearRuntimeState,
  loadRuntimeState,
  saveRuntimeState,
  uid,
} from '../utils/storage';
import { BanknotePreview, NationalFlagPreview } from './DivisionStatecraft';

interface GamePlayerProps {
  project: GameProject;
  initialJumpPageId?: string;
  onExitToEditor?: () => void;
}

type InboxBucket = 'report' | 'newspaper' | 'legislative' | 'letter' | 'call' | 'contract';

const getPopupBucket = (type: PopupType): InboxBucket => {
  if (type === 'report') return 'report';
  if (type === 'newspaper' || type === 'broadcast' || type === 'social_feed') return 'newspaper';
  if (type === 'call' || type === 'press_qa') return 'call';
  if (type === 'contract') return 'contract';
  if (
    type === 'letter' ||
    type === 'memo' ||
    type === 'email' ||
    type === 'dossier' ||
    type === 'cable' ||
    type === 'petition'
  ) {
    return 'letter';
  }
  return 'legislative';
};

const STAMP_POPUP_TYPES: PopupType[] = [
  'letter',
  'legislative',
  'contract',
  'royal_decree',
  'executive_order',
  'directive',
  'pardon',
  'order',
  'bill',
  'warrant',
  'treaty',
  'abdication',
  'dossier',
  'petition',
];

const ACTIONABLE_POPUP_TYPES: PopupType[] = [
  'letter',
  'legislative',
  'royal_decree',
  'executive_order',
  'directive',
  'pardon',
  'order',
  'bill',
  'email',
  'warrant',
  'treaty',
  'abdication',
  'petition',
];

const DEFAULT_POPUP_LABELS: Partial<Record<PopupType, { approve: string; deny: string }>> = {
  letter: { approve: 'Approve', deny: 'Deny' },
  royal_decree: { approve: 'Proclaim', deny: 'Withhold' },
  executive_order: { approve: 'Sign Order', deny: 'Shelve' },
  directive: { approve: 'Issue Directive', deny: 'Rescind' },
  pardon: { approve: 'Grant Pardon', deny: 'Deny Clemency' },
  order: { approve: 'Enact Order', deny: 'Cancel' },
  bill: { approve: 'Pass Bill', deny: 'Veto Bill' },
  memo: { approve: 'Acknowledge', deny: 'Dismiss' },
  email: { approve: 'Reply & Approve', deny: 'Archive' },
  dossier: { approve: 'Act on Intel', deny: 'Seal Vault' },
  cable: { approve: 'Acknowledge', deny: 'Dismiss' },
  hansard: { approve: 'Enter Record', deny: 'Adjourn' },
  warrant: { approve: 'Sign Warrant', deny: 'Quash Warrant' },
  petition: { approve: 'Grant Petition', deny: 'Reject Petition' },
  treaty: { approve: 'Ratify Treaty', deny: 'Reject Treaty' },
  abdication: { approve: 'Accept Abdication', deny: 'Refuse' },
};

export const GamePlayer: React.FC<GamePlayerProps> = ({
  project,
  initialJumpPageId,
  onExitToEditor,
}) => {
  const worldSystems = useMemo(
    () => project.worldSystems || createDefaultWorldSystems(project),
    [project],
  );

  const [state, setState] = useState<RuntimeGameState>(() => {
    const base = createInitialRuntimeState(project);
    if (initialJumpPageId && project.pages.some((p) => p.id === initialJumpPageId)) {
      return {
        ...base,
        prologueDone: true,
        currentPageId: initialJumpPageId,
        lineIndex: 0,
      };
    }
    return base;
  });
  const [revealedWordCount, setRevealedWordCount] = useState(0);
  const [portraitModalChar, setPortraitModalChar] = useState<Character | null>(null);
  const [dropOpen, setDropOpen] = useState(false);
  const [dropTab, setDropTab] = useState<string>('resources');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [codexOpen, setCodexOpen] = useState(false);
  const [legacyOpen, setLegacyOpen] = useState(false);
  const [codexCategory, setCodexCategory] = useState<string>('All');
  const [footerInboxType, setFooterInboxType] = useState<InboxBucket | null>(null);
  const [struckTerms, setStruckTerms] = useState<Record<string, boolean>>({});
  const [declassifiedBars, setDeclassifiedBars] = useState<Record<string, boolean>>({});
  const [stampAnim, setStampAnim] = useState<'none' | 'approved' | 'vetoed'>('none');
  const [newsPageIdx, setNewsPageIdx] = useState(0);
  const [hasDrawnSig, setHasDrawnSig] = useState(false);
  const [drawnSigUrl, setDrawnSigUrl] = useState('');
  const [timedLeft, setTimedLeft] = useState<number | null>(null);
  const [corkDraft, setCorkDraft] = useState('');
  const [slotNotice, setSlotNotice] = useState('');
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingSigRef = useRef(false);
  const sigStrokeMovedRef = useRef(false);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    project.prologue.startingPresets[0]?.id || '',
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [activeBottomCustomTabId, setActiveBottomCustomTabId] = useState<string | null>(null);
  const [editPlayerModalOpen, setEditPlayerModalOpen] = useState(false);
  const [deviceOpen, setDeviceOpen] = useState(false);
  const [deviceTab, setDeviceTab] = useState<'country' | 'areas' | 'atlas'>('country');
  const [deviceMapId, setDeviceMapId] = useState<string>('');
  const [deviceRegionId, setDeviceRegionId] = useState<string>('');

  const playerRoleDisplay =
    state.playerRole ?? project.playerCharacter.role ?? 'Head of State';
  const playerRankDisplay =
    state.playerRank || project.playerCharacter.startingRank || playerRoleDisplay;
  const playerGenderDisplay: Gender =
    state.playerGender ?? project.playerCharacter.gender ?? 'Female';
  const canPlayerCustomizeAnything =
    project.prologue.allowCustomName ||
    (project.prologue.allowCustomGenderRole ?? true) ||
    project.prologue.allowCustomBio;

  const bottomDock: BottomDockConfig = project.bottomDock || {
    enabled: true,
    displayMode: 'both',
    tabs: [
      { id: 'dock_story', kind: 'builtin', builtinType: 'story', label: 'Story', iconId: 'pol_podium', enabled: true },
      { id: 'dock_news', kind: 'builtin', builtinType: 'news', label: 'News', iconId: 'med_newspaper', enabled: true },
      { id: 'dock_map', kind: 'builtin', builtinType: 'map', label: 'Map', iconId: 'geo_compass', enabled: true },
      { id: 'dock_country', kind: 'builtin', builtinType: 'country_overview', label: 'Country Overview', iconId: 'pol_capitol', enabled: true },
    ],
  };

  const playerHeldOffices = useMemo(
    () =>
      (state.staffAssignments || []).filter(
        (a) => a.characterId === '__player__',
      ),
    [state.staffAssignments],
  );

  const handleVisitLocation = (locationId: string, locationName: string) => {
    setState((prev) => {
      const visited = prev.visitedLocationIds || [];
      if (visited.includes(locationId)) return prev;
      return {
        ...prev,
        visitedLocationIds: [...visited, locationId],
        decisionHistory: [
          {
            id: uid('dec'),
            timestamp: Date.now(),
            pageNumber: currentPage?.pageNumber ?? 1,
            category: 'executive',
            summary: `Visited location: ${locationName}`,
          },
          ...prev.decisionHistory,
        ],
      };
    });
  };

  // Executive Powers Form State
  const [execNewOrgName, setExecNewOrgName] = useState('');
  const [execNewOrgType, setExecNewOrgType] = useState<OrgType>('Political Party');
  const [execNewOrgParent, setExecNewOrgParent] = useState('');
  const [execNewOrgDesc, setExecNewOrgDesc] = useState('');
  const [execMergeSource, setExecMergeSource] = useState('');
  const [execMergeTarget, setExecMergeTarget] = useState('');
  const [execMergeName, setExecMergeName] = useState('');
  const [execHireName, setExecHireName] = useState('');
  const [execHireRole, setExecHireRole] = useState('');
  const [execHireOrg, setExecHireOrg] = useState('');
  const [execHireOfficeId, setExecHireOfficeId] = useState('');
  const [execLocSource, setExecLocSource] = useState('');
  const [execLocTarget, setExecLocTarget] = useState('');
  const [execLocName, setExecLocName] = useState('');
  const [activeInstDoc, setActiveInstDoc] = useState<{
    ownerName: string;
    ownerSealUrl?: string;
    ownerSealIconId?: string;
    doc: InstitutionalDocument;
  } | null>(null);

  // Parliamentary Floor & Constitutional Vote State
  const [billDraftTitle, setBillDraftTitle] = useState('National Infrastructure & Transparency Act');
  const [billWhipStance, setBillWhipStance] = useState<'compromise' | 'pressure' | 'concession'>('compromise');
  const [lastVoteBreakdown, setLastVoteBreakdown] = useState<{
    title: string;
    billType: 'Statute' | 'Constitutional Amendment';
    requiredPct: number;
    ayes: number;
    nays: number;
    abstains: number;
    passed: boolean;
    parties: Array<{ name: string; color: string; seats: number; vote: 'Aye' | 'Nay' | 'Abstain' }>;
  } | null>(null);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Load saved runtime progress for this project if present (unless jumping directly to a playtest page)
  useEffect(() => {
    let mounted = true;
    if (initialJumpPageId) return;
    loadRuntimeState(project.id).then((saved) => {
      if (mounted && saved && saved.projectId === project.id) {
        setState({
          ...saved,
          locations:
            saved.locations ||
            project.locations.map((l) => ({
              ...l,
              alerts: l.alerts ? l.alerts.map((a) => ({ ...a })) : undefined,
              documents: l.documents ? l.documents.map((d) => ({ ...d })) : undefined,
            })),
        });
      }
    });
    return () => {
      mounted = false;
    };
  }, [project.id, initialJumpPageId]);

  // Persist runtime state locally
  useEffect(() => {
    saveRuntimeState(state);
  }, [state]);

  const currentPage = useMemo(
    () =>
      project.pages.find((p) => p.id === state.currentPageId) || project.pages[0],
    [project.pages, state.currentPageId],
  );

  const activeLine = currentPage?.lines[state.lineIndex];
  const activeLineText = useMemo(
    () =>
      activeLine
        ? formatDynamicText(activeLine.text, state, project.variables)
        : '',
    [activeLine, state, project.variables],
  );
  const activeWords = useMemo(
    () => (activeLineText ? activeLineText.split(/\s+/) : []),
    [activeLineText],
  );

  const isTyping =
    state.settings.wordByWord &&
    !state.settings.instantText &&
    revealedWordCount < activeWords.length;

  useEffect(() => {
    if (!state.prologueDone || !activeLineText) return;
    if (state.settings.instantText || !state.settings.wordByWord) {
      setRevealedWordCount(activeWords.length);
      return;
    }
    setRevealedWordCount(1);
    const cadenceMs =
      activeLine?.cadence === 'frantic'
        ? 25
        : activeLine?.cadence === 'clipped'
        ? 34
        : activeLine?.cadence === 'regal'
        ? 62
        : 45;
    const id = window.setInterval(() => {
      setRevealedWordCount((prev) => {
        if (prev >= activeWords.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 1;
      });
    }, cadenceMs);
    return () => window.clearInterval(id);
  }, [
    state.currentPageId,
    state.lineIndex,
    state.prologueDone,
    state.settings.wordByWord,
    state.settings.instantText,
    activeLineText,
    activeWords.length,
    activeLine?.cadence,
  ]);

  const headerVars = useMemo(
    () =>
      project.variables
        .filter((v) => v.showInHeader)
        .sort((a, b) => a.headerPosition - b.headerPosition)
        .slice(0, 5),
    [project.variables],
  );

  const activePopupItem = useMemo(
    () =>
      state.popupQueue.find((q) => q.instanceId === state.activePopupInstanceId) ||
      null,
    [state.popupQueue, state.activePopupInstanceId],
  );

  const activePopupTpl: PopupTemplate | null = useMemo(() => {
    if (!activePopupItem) return null;
    if (activePopupItem.popupId === '__auto_newspaper__') {
      return {
        id: '__auto_newspaper__',
        type: 'newspaper',
        title: 'Special Edition',
        blocking: false,
        publisherName: activePopupItem.dynamicPublisher || 'The Capital Chronicle',
        headline: activePopupItem.dynamicHeadline || 'EXECUTIVE UPDATE',
        body: activePopupItem.dynamicBody || '',
      };
    }
    const tpl = project.popups.find((p) => p.id === activePopupItem.popupId);
    if (!tpl || !isPopupExisting(tpl, state)) return null;
    return tpl;
  }, [activePopupItem, project.popups, state]);

  const existingOrganisations = useMemo(
    () => state.organisations.filter((o) => isOrganisationExisting(o, state)),
    [state],
  );

  const runtimeLocations = useMemo(
    () => state.locations || project.locations || [],
    [state.locations, project.locations],
  );

  const existingLocations = useMemo(
    () => runtimeLocations.filter((l) => isLocationExisting(l, state)),
    [runtimeLocations, state],
  );

  const openInstitutionalDoc = (
    doc: InstitutionalDocument,
    ownerName: string,
    ownerSealUrl?: string,
    ownerSealIconId?: string,
  ) => {
    if (doc.linkedPopupId) {
      const tpl = project.popups.find((p) => p.id === doc.linkedPopupId);
      if (tpl && isPopupExisting(tpl, state)) {
        const inst: IssuedPopupItem = {
          instanceId: uid('popdoc'),
          popupId: tpl.id,
          resolved: false,
          issuedAt: Date.now(),
        };
        setState((prev) => ({
          ...prev,
          popupQueue: [...prev.popupQueue, inst],
          activePopupInstanceId: inst.instanceId,
        }));
        setDropOpen(false);
        setDeviceOpen(false);
        return;
      }
    }
    setActiveInstDoc({ ownerName, ownerSealUrl, ownerSealIconId, doc });
  };

  const evaluateMilestones = (nextState: RuntimeGameState): RuntimeGameState => {
    const unlockedIds = [...(nextState.unlockedAchievementIds || [])];
    for (const ach of worldSystems.achievements) {
      if (!unlockedIds.includes(ach.id) && evaluateCondition(ach.condition, nextState)) {
        unlockedIds.push(ach.id);
      }
    }
    let endingId = nextState.triggeredEndingId;
    if (!endingId) {
      for (const end of worldSystems.endings) {
        if (evaluateCondition(end.condition, nextState)) {
          endingId = end.id;
          break;
        }
      }
    }
    return {
      ...nextState,
      unlockedAchievementIds: unlockedIds,
      triggeredEndingId: endingId,
    };
  };

  const navigateToPage = (
    pageId: string,
    baseState: RuntimeGameState,
    mergeBackId?: string,
  ): RuntimeGameState => {
    const dest = project.pages.find((p) => p.id === pageId);
    if (!dest) return baseState;
    const nextQueue = [...baseState.popupQueue];
    let nextActivePopup = baseState.activePopupInstanceId;

    // Tick Delayed Consequence Echo Queue
    const remainingEchoes = [];
    for (const echo of baseState.echoQueue || []) {
      const nextCount = echo.triggerAfterVisits - 1;
      if (nextCount <= 0) {
        const echoInst: IssuedPopupItem = {
          instanceId: uid('echo'),
          popupId: echo.popupId || '__auto_newspaper__',
          resolved: false,
          issuedAt: Date.now(),
          dynamicPublisher: 'Echoes of Mandate',
          dynamicHeadline: echo.headline,
          dynamicBody: `Consequence of earlier policy: ${echo.headline}`,
        };
        nextQueue.push(echoInst);
        if (!nextActivePopup && echo.popupId) {
          const tpl = project.popups.find((p) => p.id === echo.popupId);
          if (tpl?.blocking) nextActivePopup = echoInst.instanceId;
        }
      } else {
        remainingEchoes.push({ ...echo, triggerAfterVisits: nextCount });
      }
    }

    if (dest.triggerPopupId) {
      const tpl = project.popups.find((p) => p.id === dest.triggerPopupId);
      if (tpl && isPopupExisting(tpl, baseState)) {
        const inst: IssuedPopupItem = {
          instanceId: uid('poprun'),
          popupId: tpl.id,
          resolved: false,
          issuedAt: Date.now(),
        };
        nextQueue.push(inst);
        if (tpl.blocking) {
          nextActivePopup = inst.instanceId;
        }
        if (tpl.type === 'call') {
          playSoundEffect(
            tpl.callDevice === 'telephone' ? 'phone_rotary' : 'phone_chime',
            baseState.soundEnabled ?? true,
          );
        } else {
          playSoundEffect('paper', baseState.soundEnabled ?? true);
        }
      }
    }

    const advanceDays =
      dest.calendarAdvanceDays ?? worldSystems.calendar.daysPerPage ?? 7;

    let nextMapOverride = baseState.mapActiveOverride;
    if (dest.mapBehavior === 'activate') {
      nextMapOverride = true;
    } else if (dest.mapBehavior === 'deactivate') {
      nextMapOverride = false;
    }

    const updated: RuntimeGameState = {
      ...baseState,
      currentPageId: dest.id,
      lineIndex: 0,
      dayCount: (baseState.dayCount ?? 0) + advanceDays,
      echoQueue: remainingEchoes,
      pendingMergeBackPageId: mergeBackId ?? dest.mergeBackPageId,
      visitedPageNumbers: baseState.visitedPageNumbers.includes(dest.pageNumber)
        ? baseState.visitedPageNumbers
        : [...baseState.visitedPageNumbers, dest.pageNumber],
      popupQueue: nextQueue,
      activePopupInstanceId: nextActivePopup,
      mapActiveOverride: nextMapOverride,
      activeMapId: dest.activeMapId || baseState.activeMapId,
    };
    return evaluateMilestones(updated);
  };

  useEffect(() => {
    setNewsPageIdx(0);
    setHasDrawnSig(false);
    setDrawnSigUrl('');
    setDeclassifiedBars({});
  }, [activePopupItem?.instanceId]);

  const applyThresholdRules = (baseState: RuntimeGameState): RuntimeGameState => {
    const rules = project.thresholdRules || [];
    for (const rule of rules) {
      if (
        rule.targetPageId &&
        rule.targetPageId !== baseState.currentPageId &&
        evaluateCondition(rule.condition, baseState)
      ) {
        const jumped = navigateToPage(rule.targetPageId, baseState, undefined);
        return {
          ...jumped,
          decisionHistory: [
            {
              id: uid('dec'),
              timestamp: Date.now(),
              pageNumber: currentPage?.pageNumber ?? 1,
              category: 'executive',
              summary: `Threshold Triggered: ${rule.label}`,
            },
            ...jumped.decisionHistory,
          ],
        };
      }
    }
    return baseState;
  };

  const beginSigStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    isDrawingSigRef.current = true;
  };

  const moveSigStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingSigRef.current) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    ctx.lineTo(x, y);
    ctx.stroke();
    sigStrokeMovedRef.current = true;
    if (!hasDrawnSig) setHasDrawnSig(true);
  };

  const endSigStroke = () => {
    if (!isDrawingSigRef.current) return;
    isDrawingSigRef.current = false;
    const canvas = sigCanvasRef.current;
    if (canvas && sigStrokeMovedRef.current) {
      setDrawnSigUrl(canvas.toDataURL('image/png'));
    }
  };

  const clearSignature = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    sigStrokeMovedRef.current = false;
    setHasDrawnSig(false);
    setDrawnSigUrl('');
  };

  const handleRestart = async () => {
    await clearRuntimeState(project.id);
    setState(createInitialRuntimeState(project));
    setMoreOpen(false);
    setSettingsOpen(false);
    setDropOpen(false);
    setLegacyOpen(false);
  };

  const handleTapStoryArea = () => {
    if (!currentPage || activePopupTpl) return;
    if (isTyping) {
      setRevealedWordCount(activeWords.length);
      return;
    }
    if (state.lineIndex < currentPage.lines.length - 1) {
      playSoundEffect('typewriter', state.soundEnabled ?? true);
      setState((prev) => ({ ...prev, lineIndex: prev.lineIndex + 1 }));
      return;
    }
    // End of lines on page: if no choices, handle merge back or nextPageId
    if (currentPage.choices.length === 0) {
      const target =
        state.pendingMergeBackPageId ||
        currentPage.mergeBackPageId ||
        resolveDestinationPage(currentPage.nextPageId, undefined, currentPage, state);
      if (target) {
        playSoundEffect('click', state.soundEnabled ?? true);
        setState((prev) => navigateToPage(target, prev, undefined));
      }
    }
  };

  const handleSelectChoice = (choice: StoryChoice) => {
    if (activePopupTpl?.blocking) return;
    if (evaluateCondition(choice.lockCondition, state)) return;
    playSoundEffect('click', state.soundEnabled ?? true);

    let nextState = applyEffects(choice.effects, state, project.variables, project);
    const shift = choice.compassShift;
    const prevCompass = nextState.compass || { authority: 0, market: 0, reform: 0 };
    const nextEchoes = [...(nextState.echoQueue || [])];
    if (choice.echoDelayPages && choice.echoDelayPages > 0 && choice.echoHeadline) {
      nextEchoes.push({
        id: uid('echo_q'),
        triggerAfterVisits: choice.echoDelayPages,
        popupId: choice.echoPopupId,
        headline: choice.echoHeadline,
      });
    }

    nextState = {
      ...nextState,
      chosenChoiceIds: [...nextState.chosenChoiceIds, choice.id],
      compass: shift
        ? {
            authority: prevCompass.authority + (shift.authority || 0),
            market: prevCompass.market + (shift.market || 0),
            reform: prevCompass.reform + (shift.reform || 0),
          }
        : prevCompass,
      echoQueue: nextEchoes,
      decisionHistory: [
        {
          id: uid('dec'),
          timestamp: Date.now(),
          pageNumber: currentPage?.pageNumber ?? 1,
          category: 'choice',
          summary: choice.label,
        },
        ...nextState.decisionHistory,
      ],
    };

    if (choice.isConsequenceFlow && choice.consequencePageId) {
      const mergeTarget = resolveDestinationPage(
        choice.mergeBackPageId,
        choice,
        currentPage,
        nextState,
      );
      nextState = navigateToPage(
        choice.consequencePageId,
        nextState,
        mergeTarget,
      );
    } else {
      const dest = resolveDestinationPage(
        choice.targetPageId,
        choice,
        currentPage,
        nextState,
      );
      if (dest) {
        nextState = navigateToPage(dest, nextState, undefined);
      }
    }
    nextState.codexEntries = resyncCodexInRuntime(nextState, project);
    nextState = evaluateMilestones(applyThresholdRules(nextState));
    setState(nextState);
  };

  const handlePressQaOption = (opt: PressQuestionOption) => {
    if (!activePopupItem || !activePopupTpl) return;
    playSoundEffect('gavel', state.soundEnabled ?? true);
    let nextState = applyEffects(opt.effects, state, project.variables, project);
    nextState = {
      ...nextState,
      popupQueue: activePopupTpl.vanishAfterRead
        ? nextState.popupQueue.filter((q) => q.instanceId !== activePopupItem.instanceId)
        : nextState.popupQueue.map((q) =>
            q.instanceId === activePopupItem.instanceId
              ? { ...q, resolved: true, resolution: `${opt.stance}: ${opt.label}` }
              : q,
          ),
      activePopupInstanceId: undefined,
      decisionHistory: [
        {
          id: uid('dec'),
          timestamp: Date.now(),
          pageNumber: currentPage?.pageNumber ?? 1,
          category: 'popup',
          summary: `Press Q&A [${opt.stance}]: ${opt.label}`,
          detail: opt.response,
        },
        ...nextState.decisionHistory,
      ],
    };
    nextState.codexEntries = resyncCodexInRuntime(nextState, project);
    nextState = evaluateMilestones(applyThresholdRules(nextState));
    setState(nextState);
  };

  const resolvePopup = (
    outcome: 'approve' | 'deny' | 'close' | 'accept_call' | 'reject_call' | 'sign_contract',
  ) => {
    if (!activePopupItem || !activePopupTpl) return;
    const isStampAction =
      STAMP_POPUP_TYPES.includes(activePopupTpl.type) &&
      (outcome === 'approve' || outcome === 'deny' || outcome === 'sign_contract');

    if (isStampAction) {
      playSoundEffect(
        activePopupTpl.waxSealEnabled ? 'wax' : 'stamp',
        state.soundEnabled ?? true,
      );
    } else {
      playSoundEffect('paper', state.soundEnabled ?? true);
    }

    const finalize = () => {
      let nextState = { ...state };
      let resText = 'Reviewed';
      let redirectPage: string | undefined;

      if (outcome === 'approve') {
        nextState = applyEffects(
          activePopupTpl.approveEffects,
          nextState,
          project.variables,
          project,
        );
        resText =
          activePopupTpl.approveLabel ||
          (activePopupTpl.type === 'legislative'
            ? activePopupTpl.billMode === 'vote_veto'
              ? 'Voted For'
              : 'Issued'
            : DEFAULT_POPUP_LABELS[activePopupTpl.type]?.approve || 'Approved');
        redirectPage = activePopupTpl.approveTargetPageId;
      } else if (outcome === 'deny') {
        nextState = applyEffects(
          activePopupTpl.denyEffects,
          nextState,
          project.variables,
          project,
        );
        resText =
          activePopupTpl.denyLabel ||
          (activePopupTpl.type === 'legislative'
            ? 'Vetoed'
            : DEFAULT_POPUP_LABELS[activePopupTpl.type]?.deny || 'Denied');
        redirectPage = activePopupTpl.denyTargetPageId;
      } else if (outcome === 'accept_call') {
        resText = 'Accepted Call';
        redirectPage = activePopupTpl.acceptTargetPageId;
      } else if (outcome === 'reject_call') {
        resText = 'Rejected Call';
      } else if (outcome === 'sign_contract') {
        const terms = activePopupTpl.contractTerms || [];
        let acceptedCount = 0;
        for (const t of terms) {
          if (struckTerms[t.id]) {
            nextState = applyEffects(t.strikeEffects, nextState, project.variables, project);
          } else {
            acceptedCount++;
            nextState = applyEffects(t.acceptEffects, nextState, project.variables, project);
          }
        }
        resText = `Signed Contract (${acceptedCount}/${terms.length} terms kept)`;
      }

      nextState.popupQueue = activePopupTpl.vanishAfterRead
        ? nextState.popupQueue.filter((q) => q.instanceId !== activePopupItem.instanceId)
        : nextState.popupQueue.map((q) =>
            q.instanceId === activePopupItem.instanceId
              ? { ...q, resolved: true, resolution: resText }
              : q,
          );
      nextState.activePopupInstanceId = undefined;
      if (outcome !== 'close') {
        nextState.decisionHistory = [
          {
            id: uid('dec'),
            timestamp: Date.now(),
            pageNumber: currentPage?.pageNumber ?? 1,
            category: activePopupTpl.type === 'contract' ? 'contract' : 'popup',
            summary: `${activePopupTpl.title}: ${resText}`,
          },
          ...nextState.decisionHistory,
        ];
      }
      if (redirectPage) {
        nextState = navigateToPage(redirectPage, nextState);
      }
      nextState.codexEntries = resyncCodexInRuntime(nextState, project);
      nextState = evaluateMilestones(applyThresholdRules(nextState));
      setStampAnim('none');
      setStruckTerms({});
      setState(nextState);
    };

    if (isStampAction) {
      setStampAnim(outcome === 'deny' ? 'vetoed' : 'approved');
      window.setTimeout(finalize, state.settings.instantText ? 120 : 680);
    } else {
      finalize();
    }
  };

  const unreadByType = useMemo(() => {
    const map: Record<InboxBucket, IssuedPopupItem[]> = {
      report: [],
      newspaper: [],
      legislative: [],
      letter: [],
      call: [],
      contract: [],
    };
    for (const q of state.popupQueue) {
      if (q.popupId === '__auto_newspaper__') {
        map.newspaper.push(q);
      } else {
        const tpl = project.popups.find((p) => p.id === q.popupId);
        if (tpl && isPopupExisting(tpl, state)) {
          map[getPopupBucket(tpl.type)].push(q);
        }
      }
    }
    return map;
  }, [state, project.popups]);

  const visibleCodex = useMemo(() => {
    return state.codexEntries.filter((entry) => {
      if (!entry.visible) return false;
      if (
        entry.unlockAtPageNumber &&
        !state.visitedPageNumbers.includes(entry.unlockAtPageNumber)
      ) {
        return false;
      }
      if (entry.unlockCondition && !evaluateCondition(entry.unlockCondition, state)) {
        return false;
      }
      if (codexCategory !== 'All' && entry.category !== codexCategory) return false;
      return true;
    });
  }, [state, codexCategory]);

  // Swipe left/right support for Drop Menu
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = Math.abs(e.changedTouches[0].clientY - touchStartRef.current.y);
    if (dx > 64 && dy < 48 && touchStartRef.current.x < 90) {
      setDropOpen(true);
    } else if (dx < -64 && dy < 48 && dropOpen) {
      setDropOpen(false);
    }
    touchStartRef.current = null;
  };

  const visibleLines = currentPage
    ? currentPage.lines.slice(0, state.lineIndex + 1)
    : [];
  const allLinesRevealed =
    !currentPage ||
    (state.lineIndex >= currentPage.lines.length - 1 && !isTyping);

  const isLocLockedForTimer = Boolean(
    currentPage?.requiredLocationId &&
      !(state.visitedLocationIds || []).includes(currentPage.requiredLocationId),
  );

  // Timed Crisis Countdown effect
  useEffect(() => {
    const sec = currentPage?.timedSeconds;
    if (
      !state.prologueDone ||
      isLocLockedForTimer ||
      !allLinesRevealed ||
      !sec ||
      sec <= 0 ||
      currentPage.choices.length === 0 ||
      Boolean(activePopupTpl)
    ) {
      setTimedLeft(null);
      return;
    }
    setTimedLeft(sec);
    const id = window.setInterval(() => {
      setTimedLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.clearInterval(id);
          const fallbackChoice =
            currentPage.choices.find((c) => c.id === currentPage.timedDefaultChoiceId) ||
            currentPage.choices.find(
              (c) =>
                !evaluateCondition(c.hideCondition, state) &&
                !evaluateCondition(c.lockCondition, state),
            );
          if (fallbackChoice) {
            handleSelectChoice(fallbackChoice);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    state.currentPageId,
    isLocLockedForTimer,
    allLinesRevealed,
    state.prologueDone,
    Boolean(activePopupTpl),
  ]);

  const activeTheme: ReadingThemeMode =
    state.readingTheme || worldSystems.playerExperience.defaultReadingTheme || 'editorial';
  const themeRootClass =
    activeTheme === 'bunker_dark'
      ? 'bg-slate-950 text-slate-100'
      : activeTheme === 'high_contrast'
      ? 'bg-white text-black'
      : activeTheme === 'dyslexia'
      ? 'bg-[#FDF8EC] text-stone-950 tracking-wide'
      : 'bg-[#F4F2EC] text-slate-900';

  const calendarInfo = formatCalendarDate(project, state.dayCount ?? 0);

  const effectiveMapEnabled = useMemo(() => {
    if (currentPage?.mapBehavior === 'activate') return true;
    if (currentPage?.mapBehavior === 'deactivate') return false;
    if (state.mapActiveOverride !== undefined && state.mapActiveOverride !== null) {
      return state.mapActiveOverride;
    }
    return worldSystems.mapsEnabled ?? true;
  }, [currentPage?.mapBehavior, state.mapActiveOverride, worldSystems.mapsEnabled]);

  const availableMaps = useMemo(() => {
    if (worldSystems.maps && worldSystems.maps.length > 0) return worldSystems.maps;
    return [
      {
        id: 'map_default',
        name: `${worldSystems.nationalFlag.countryName || 'National'} Atlas`,
        subtitle: 'Primary Territory',
        mapType: 'topographic' as const,
        terrainPreset: 'peninsula' as const,
        seed: 42,
        layers: {
          relief: true,
          rivers: true,
          forests: true,
          roads: true,
          borders: true,
          cities: true,
        },
      },
    ];
  }, [worldSystems.maps, worldSystems.nationalFlag.countryName]);

  const activeAtlasMap = useMemo(() => {
    const preferredId = deviceMapId || currentPage?.activeMapId || state.activeMapId;
    return availableMaps.find((m) => m.id === preferredId) || availableMaps[0];
  }, [availableMaps, deviceMapId, currentPage?.activeMapId, state.activeMapId]);

  const regionsForActiveMap = useMemo(() => {
    const allRegions = worldSystems.mapRegions || [];
    if (!activeAtlasMap) return allRegions;
    const filtered = allRegions.filter(
      (r) => !r.mapId || r.mapId === activeAtlasMap.id,
    );
    return filtered.length > 0 ? filtered : allRegions;
  }, [worldSystems.mapRegions, activeAtlasMap]);

  const atlasSvgMarkup = useMemo(() => {
    if (!activeAtlasMap) return '';
    return buildRealisticMapSvgMarkup(activeAtlasMap, regionsForActiveMap, {
      interactive: true,
      selectedRegionId: deviceRegionId || regionsForActiveMap[0]?.id,
      regionUnrestOverrides: state.regionUnrestOverrides,
      focusedAreaId: currentPage?.focusedAreaId,
      countryName: worldSystems.countryProfile?.countryName || worldSystems.nationalFlag.countryName,
      capitalCity: worldSystems.countryProfile?.capitalCity,
    });
  }, [
    activeAtlasMap,
    regionsForActiveMap,
    deviceRegionId,
    state.regionUnrestOverrides,
    currentPage?.focusedAreaId,
    worldSystems.countryProfile?.countryName,
    worldSystems.countryProfile?.capitalCity,
    worldSystems.nationalFlag.countryName,
  ]);

  const combinedAreasList = useMemo(() => {
    const regionCards = (worldSystems.mapRegions || []).map((reg) => ({
      id: reg.id,
      source: 'region' as const,
      name: reg.name,
      subtitle: reg.terrainType || reg.climate || 'Province',
      imageUrl: reg.imageUrl,
      population: reg.populationMillions ? `${reg.populationMillions}M` : undefined,
      gdpShare: reg.gdpShare ? `${reg.gdpShare}% GDP` : undefined,
      keySite: reg.keySite,
      description: reg.description,
      unrest: state.regionUnrestOverrides?.[reg.id] ?? reg.unrest,
      mapId: reg.mapId,
      alerts: (reg.alerts || []).filter(
        (al) =>
          !(state.dismissedAlertIds || []).includes(al.id) &&
          (!al.condition || evaluateCondition(al.condition, state)),
      ) as LocationAlert[],
      documents: [] as InstitutionalDocument[],
    }));
    const codexAreas = existingLocations.map((loc) => ({
      id: loc.id,
      source: 'location' as const,
      name: loc.name,
      subtitle: [loc.terrainType, loc.level].filter(Boolean).join(' · ') || 'Location',
      imageUrl: loc.imageUrl,
      population: loc.population,
      gdpShare: loc.gdpContribution,
      keySite: undefined,
      description: loc.description,
      unrest: undefined,
      mapId: loc.mapId,
      alerts: (loc.alerts || []).filter(
        (al) =>
          !(state.dismissedAlertIds || []).includes(al.id) &&
          (!al.condition || evaluateCondition(al.condition, state)),
      ) as LocationAlert[],
      documents: (loc.documents || []).filter(
        (d) => !d.condition || evaluateCondition(d.condition, state),
      ),
    }));
    return [...regionCards, ...codexAreas];
  }, [worldSystems.mapRegions, existingLocations, state]);

  const countryStats = worldSystems.countryProfile;

  const focusedSceneArea = useMemo(() => {
    if (!currentPage?.focusedAreaId) return null;
    return (
      combinedAreasList.find((a) => a.id === currentPage.focusedAreaId) || null
    );
  }, [currentPage?.focusedAreaId, combinedAreasList]);

  const isLocationLocked = Boolean(
    currentPage?.requiredLocationId &&
      !(state.visitedLocationIds || []).includes(currentPage.requiredLocationId),
  );
  const requiredLocationObj = currentPage?.requiredLocationId
    ? combinedAreasList.find((a) => a.id === currentPage.requiredLocationId)
    : undefined;

  // Dynamic Scene Background & News/Broadcast Page Background Transformation
  const popupOverridesScene = Boolean(
    activePopupTpl &&
      (activePopupTpl.changeSceneBackground ??
        (activePopupTpl.type === 'broadcast' || activePopupTpl.type === 'newspaper')),
  );
  const effectiveAtmosphere = popupOverridesScene
    ? activePopupTpl?.sceneAtmosphereOverride ||
      (activePopupTpl?.type === 'broadcast'
        ? 'tv_news'
        : activePopupTpl?.type === 'newspaper'
        ? 'newsroom'
        : 'none')
    : currentPage?.atmosphere || 'none';
  const effectiveBgImage =
    popupOverridesScene && activePopupTpl?.sceneBackgroundImageUrl
      ? activePopupTpl.sceneBackgroundImageUrl
      : currentPage?.backgroundImageUrl;
  const hasDarkSceneBackdrop =
    Boolean(effectiveBgImage) ||
    activeTheme === 'bunker_dark' ||
    ['tv_news', 'newsroom', 'press', 'crisis', 'bunker', 'protest', 'ceremonial', 'palace', 'parliament'].includes(
      effectiveAtmosphere,
    );

  const sceneAtmosphereBackdropClass =
    effectiveAtmosphere === 'tv_news'
      ? 'bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-slate-100'
      : effectiveAtmosphere === 'newsroom'
      ? 'bg-gradient-to-br from-stone-900 via-slate-900 to-amber-950 text-stone-100'
      : effectiveAtmosphere === 'press'
      ? 'bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-slate-100'
      : effectiveAtmosphere === 'crisis'
      ? 'bg-gradient-to-br from-rose-950 via-slate-950 to-red-950 text-rose-50'
      : effectiveAtmosphere === 'ceremonial'
      ? 'bg-gradient-to-br from-amber-950 via-stone-900 to-slate-950 text-amber-50'
      : effectiveAtmosphere === 'bunker'
      ? 'bg-slate-900 text-slate-100'
      : effectiveAtmosphere === 'protest'
      ? 'bg-gradient-to-b from-slate-900 via-stone-900 to-rose-950 text-stone-100'
      : effectiveAtmosphere === 'palace'
      ? 'bg-gradient-to-b from-amber-950 via-stone-900 to-stone-950 text-amber-50'
      : effectiveAtmosphere === 'parliament'
      ? 'bg-gradient-to-b from-emerald-950 via-slate-900 to-slate-950 text-emerald-50'
      : '';

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`min-h-screen flex flex-col transition-colors ${themeRootClass}`}
    >
      {/* TOP PLAYER PROFILE & RANK BAR ABOVE HEADER */}
      {state.prologueDone && (
        <button
          type="button"
          onClick={() => setProfileModalOpen(true)}
          className="w-full px-3 sm:px-5 py-1.5 bg-slate-950 text-stone-100 border-b border-slate-800 flex items-center justify-between gap-3 text-xs hover:bg-slate-900 transition-colors text-left"
          title="Open Player Profile, Rank & Conditional Disclosures"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 border overflow-hidden"
              style={{
                backgroundColor: project.playerCharacter.colorBg || '#1E293B',
                color: project.playerCharacter.colorText || '#F8FAFC',
                borderColor: project.playerCharacter.colorAccent || '#D97706',
              }}
            >
              {project.playerCharacter.imageUrl ? (
                <img
                  src={project.playerCharacter.imageUrl}
                  alt={state.playerName || project.playerCharacter.defaultName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                (state.playerName || project.playerCharacter.defaultName || 'P')
                  .split(/\s+/)
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()
              )}
            </span>
            <span className="font-bold truncate">
              {state.playerName || project.playerCharacter.defaultName}
            </span>
            <span className="text-amber-400 font-semibold truncate">
              · {playerRankDisplay}
            </span>
            {playerHeldOffices.filter((a) => a.status === 'Active').length > 0 && (
              <span className="hidden sm:inline text-[11px] text-slate-400 truncate">
                — {playerHeldOffices
                  .filter((a) => a.status === 'Active')
                  .map((a) => a.roleTitle)
                  .join(', ')}
              </span>
            )}
          </div>
          <span className="text-[11px] font-semibold text-amber-300 shrink-0">
            Profile &amp; Rank
          </span>
        </button>
      )}

      {/* PAGE HEADER (Settings & More on opposite outer edges, max 5 stats) */}
      <header
        className="sticky top-0 z-30 border-b px-2 sm:px-4 py-2 flex items-center justify-between gap-2"
        style={{
          backgroundColor: project.headerTheme.backgroundColor,
          color: project.headerTheme.textColor,
          borderColor: project.headerTheme.borderColor,
        }}
      >
        {/* Left Edge: Settings + Drop Menu Trigger */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-white/10"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDropOpen(true)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-white/10"
            title="Open Drop Menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Up to 5 Variable Slots */}
        <div className="flex items-center justify-center flex-wrap gap-3 sm:gap-5 flex-1 min-w-0">
          {headerVars.map((v) => {
            const rawVal = state.variables[v.id] ?? v.initialValue;
            const ruleColor = getVariableRuleColor(rawVal, v);
            const pct = getVariableProgressPct(rawVal, v);
            const displayVal = formatVariableDisplay(rawVal, v, countryStats);
            return (
              <div key={v.id} className="flex flex-col items-center gap-0.5 text-xs sm:text-sm">
                <div className="flex items-center gap-1.5">
                  {(v.headerDisplay === 'icon' || v.headerDisplay === 'both') && (
                    <span style={{ color: project.headerTheme.accentColor }}>
                      <GameIcon
                        iconId={v.iconId}
                        customIconUrl={v.customIconUrl}
                        customIconText={v.customIconText}
                        customIcons={project.customIcons}
                        className="w-4 h-4"
                      />
                    </span>
                  )}
                  {(v.headerDisplay === 'name' || v.headerDisplay === 'both') && (
                    <span className="opacity-80 text-xs">{v.name}</span>
                  )}
                  <span
                    className="font-mono-tabular font-bold"
                    style={ruleColor ? { color: ruleColor } : undefined}
                  >
                    {displayVal}
                  </span>
                </div>
                {v.showProgressBar && v.type === 'number' && (
                  <div className="w-20 h-1 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: ruleColor || project.headerTheme.accentColor,
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Edge: Statecraft Field Tablet + More Button */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setDeviceTab(effectiveMapEnabled ? 'atlas' : 'country');
              setDeviceOpen(true);
            }}
            className="min-h-[40px] px-2.5 flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold whitespace-nowrap shrink-0"
            title="Open Statecraft Field Device (Country Stats, Areas & Atlas)"
          >
            <Tablet className="w-4 h-4" />
            <span className="hidden sm:inline">Device</span>
          </button>
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-white/10"
            title="More (Codex, Reports, Menu)"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* TERM CALENDAR & MARTIAL LAW SUB-BAR */}
      {state.prologueDone && (worldSystems.calendar.enabled || state.martialLawActive) && (
        <div
          className={`px-4 py-1.5 border-b text-[11px] flex items-center justify-between gap-2 ${
            state.martialLawActive
              ? 'bg-red-950 text-red-100 border-red-800'
              : activeTheme === 'bunker_dark'
              ? 'bg-slate-900 text-slate-300 border-slate-800'
              : 'bg-stone-200/60 text-stone-700 border-stone-300'
          }`}
        >
          <div className="flex items-center gap-2 font-mono-tabular">
            {worldSystems.calendar.enabled && (
              <span>
                {calendarInfo.dateLabel} · {worldSystems.calendar.termLabel} ({calendarInfo.termProgressPct}%)
              </span>
            )}
            {state.martialLawActive && (
              <span className="font-bold uppercase tracking-wider text-red-300">
                · MARTIAL LAW ACTIVE
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {state.triggeredEndingId && (
              <button
                type="button"
                onClick={() => setLegacyOpen(true)}
                className="px-2 py-0.5 rounded bg-amber-600 text-white font-semibold text-[10px]"
              >
                Ending Unlocked · View Legacy
              </button>
            )}
          </div>
        </div>
      )}

      {/* PROLOGUE SCREEN */}
      {!state.prologueDone ? (
        <main className="flex-1 max-w-2xl w-full mx-auto p-5 sm:p-8 flex flex-col justify-center space-y-6">
          <div className="bg-white border border-stone-300 rounded-2xl overflow-hidden shadow-sm">
            {project.coverImage && (
              <div className="h-52 w-full overflow-hidden bg-slate-900">
                <img
                  src={project.coverImage}
                  alt={project.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-90"
                />
              </div>
            )}
            <div className="p-6 space-y-5">
              <div className="flex items-start gap-4">
                <div
                  className="w-20 h-20 rounded-xl border-2 shadow-xs flex items-center justify-center shrink-0 text-xl font-black overflow-hidden"
                  style={{
                    backgroundColor: project.playerCharacter.colorBg || '#0F172A',
                    color: project.playerCharacter.colorText || '#F8FAFC',
                    borderColor:
                      project.playerCharacter.outfitColor ||
                      project.playerCharacter.colorAccent ||
                      '#D97706',
                  }}
                >
                  {project.playerCharacter.imageUrl ? (
                    <img
                      src={project.playerCharacter.imageUrl}
                      alt={state.playerName || project.playerCharacter.defaultName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (state.playerName || project.playerCharacter.defaultName || 'P')
                      .split(/\s+/)
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  {project.name && (
                    <div className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
                      {project.name}
                      {project.author ? ` · ${project.author}` : ''}
                    </div>
                  )}
                  <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
                    {project.prologue.title || 'Prologue'}
                  </h1>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {project.prologue.openingText}
                  </p>
                  <div className="text-xs text-slate-700 font-semibold mt-2">
                    {state.playerName || project.playerCharacter.defaultName} ·{' '}
                    <span className="text-amber-800">{playerRankDisplay}</span> ({playerGenderDisplay})
                  </div>
                </div>
              </div>

              {(project.prologue.allowCustomName ||
                (project.prologue.allowCustomGenderRole ?? true)) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.prologue.allowCustomName && (
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        Your Character Name
                      </span>
                      <input
                        type="text"
                        value={state.playerName}
                        onChange={(e) =>
                          setState((prev) => ({ ...prev, playerName: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </label>
                  )}
                  {(project.prologue.allowCustomGenderRole ?? true) && (
                    <>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          Your Title / Office
                        </span>
                        <input
                          type="text"
                          value={playerRoleDisplay}
                          onChange={(e) =>
                            setState((prev) => ({ ...prev, playerRole: e.target.value }))
                          }
                          placeholder="e.g. Chancellor, President"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </label>
                      <div className="space-y-1 sm:col-span-2">
                        <span className="text-xs font-semibold text-slate-700 block">
                          Gender
                        </span>
                        <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden bg-slate-50">
                          {(['Female', 'Male'] as Gender[]).map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() =>
                                setState((prev) => ({ ...prev, playerGender: g }))
                              }
                              className={`px-4 py-1.5 text-xs font-semibold ${
                                playerGenderDisplay === g
                                  ? 'bg-slate-900 text-white'
                                  : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {g}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {project.prologue.allowCustomBio && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Biography
                    </span>
                    <textarea
                      rows={2}
                      value={state.playerBio}
                      onChange={(e) =>
                        setState((prev) => ({ ...prev, playerBio: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Afflictions & Affiliations
                    </span>
                    <textarea
                      rows={2}
                      value={state.playerAfflictions}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          playerAfflictions: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                  </label>
                </div>
              )}

              {project.prologue.startingPresets.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Starting Mandate
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {project.prologue.startingPresets.map((pr) => (
                      <button
                        key={pr.id}
                        type="button"
                        onClick={() => setSelectedPresetId(pr.id)}
                        className={`p-3 rounded-xl border text-left transition-colors ${
                          selectedPresetId === pr.id
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-stone-50 text-slate-800 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <div className="text-xs font-bold">{pr.label}</div>
                        <div
                          className={`text-[11px] mt-1 ${
                            selectedPresetId === pr.id ? 'text-slate-300' : 'text-slate-600'
                          }`}
                        >
                          {pr.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                {onExitToEditor && (
                  <button
                    type="button"
                    onClick={onExitToEditor}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Studio
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    let nextState = { ...state, prologueDone: true };
                    const preset = project.prologue.startingPresets.find(
                      (p) => p.id === selectedPresetId,
                    );
                    if (preset) {
                      nextState = applyEffects(
                        preset.effects,
                        nextState,
                        project.variables,
                        project,
                      );
                      if (preset.affliction) {
                        nextState.playerAfflictions = preset.affliction;
                      }
                    }
                    if (currentPage?.triggerPopupId) {
                      const tpl = project.popups.find(
                        (p) => p.id === currentPage.triggerPopupId,
                      );
                      if (tpl && isPopupExisting(tpl, nextState)) {
                        const inst: IssuedPopupItem = {
                          instanceId: uid('poprun'),
                          popupId: tpl.id,
                          resolved: false,
                          issuedAt: Date.now(),
                        };
                        nextState.popupQueue = [...nextState.popupQueue, inst];
                        if (tpl.blocking) {
                          nextState.activePopupInstanceId = inst.instanceId;
                        }
                      }
                    }
                    if (currentPage?.mapBehavior === 'activate') {
                      nextState.mapActiveOverride = true;
                    } else if (currentPage?.mapBehavior === 'deactivate') {
                      nextState.mapActiveOverride = false;
                    }
                    if (currentPage?.activeMapId) {
                      nextState.activeMapId = currentPage.activeMapId;
                    }
                    nextState.codexEntries = resyncCodexInRuntime(nextState, project);
                    nextState = evaluateMilestones(applyThresholdRules(nextState));
                    setState(nextState);
                  }}
                  className="ml-auto px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-800"
                >
                  Begin Term
                </button>
              </div>
            </div>
          </div>
        </main>
      ) : (
        /* MAIN STORY GAMEPLAY (NO PAGE HEADINGS, NO VISIBLE PAGE NUMBERS) */
        <>
          <div className={`relative flex-1 flex flex-col transition-all duration-300 ${sceneAtmosphereBackdropClass}`}>
            {effectiveBgImage && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <img
                  src={effectiveBgImage}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-[1px]" />
              </div>
            )}
            <main
              onClick={handleTapStoryArea}
              className="relative z-10 flex-1 max-w-2xl w-full mx-auto px-4 py-6 space-y-4 cursor-pointer select-none"
            >
              {effectiveAtmosphere && effectiveAtmosphere !== 'none' && (
                <div
                  className={`text-[10px] font-mono-tabular uppercase tracking-widest text-center px-3 py-1 rounded-full mx-auto w-fit ${
                    effectiveAtmosphere === 'tv_news'
                      ? 'bg-red-700/90 text-white'
                      : effectiveAtmosphere === 'newsroom'
                      ? 'bg-amber-600/85 text-white'
                      : 'bg-black/35 text-stone-100'
                  }`}
                >
                  {effectiveAtmosphere === 'tv_news'
                    ? 'On Air · Live Television Broadcast'
                    : effectiveAtmosphere === 'newsroom'
                    ? 'State Press & Newsroom Wire'
                    : effectiveAtmosphere === 'palace'
                    ? 'Grand State Hall'
                    : effectiveAtmosphere === 'protest'
                    ? 'Civil Unrest Beyond the Gates'
                    : effectiveAtmosphere === 'bunker'
                    ? 'Command Situation Room'
                    : effectiveAtmosphere === 'press'
                    ? 'Press Briefing Room'
                    : effectiveAtmosphere === 'ceremonial'
                    ? 'Sovereign State Ceremony'
                    : effectiveAtmosphere === 'crisis'
                    ? 'National Emergency Protocol'
                    : 'Parliament Chamber'}
                </div>
              )}

            {focusedSceneArea && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDeviceTab('areas');
                  setDeviceOpen(true);
                }}
                className="w-full p-2.5 rounded-xl border border-stone-300 bg-white/85 hover:bg-white text-slate-900 flex items-center gap-3 text-left transition-colors"
              >
                {focusedSceneArea.imageUrl ? (
                  <img
                    src={focusedSceneArea.imageUrl}
                    alt={focusedSceneArea.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-9 rounded-lg object-cover shrink-0 border border-stone-200"
                  />
                ) : (
                  <div className="w-12 h-9 rounded-lg bg-slate-200 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-slate-600" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold truncate">{focusedSceneArea.name}</div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {focusedSceneArea.subtitle}
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-amber-800 whitespace-nowrap shrink-0">
                  Open Dossier
                </span>
              </button>
            )}

            {isLocationLocked ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="p-6 rounded-2xl border-2 border-amber-400 bg-amber-50 text-slate-900 space-y-3 text-center"
              >
                <MapPin className="w-8 h-8 text-amber-700 mx-auto" />
                <div className="text-sm font-bold">
                  Travel Required: {requiredLocationObj?.name || 'Specific Territory'}
                </div>
                <p className="text-xs text-slate-700 max-w-md mx-auto leading-relaxed">
                  {currentPage?.requiredLocationReason ||
                    `You must inspect or travel to ${requiredLocationObj?.name || 'the required location'} on the Map or Areas screen before this scene unfolds.`}
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDeviceTab(effectiveMapEnabled ? 'atlas' : 'areas');
                      setDeviceOpen(true);
                    }}
                    className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                  >
                    Open Map &amp; Areas
                  </button>
                </div>
              </div>
            ) : (
              <>
            {/* Dual-Character Confrontation Split */}
            {currentPage?.confrontationLeftCharId &&
              currentPage?.confrontationRightCharId &&
              (() => {
                const leftC = state.characters.find(
                  (c) => c.id === currentPage.confrontationLeftCharId,
                );
                const rightC = state.characters.find(
                  (c) => c.id === currentPage.confrontationRightCharId,
                );
                if (!leftC || !rightC) return null;
                return (
                  <div className="p-3 rounded-2xl bg-white/90 border border-stone-300 shadow-xs grid grid-cols-11 items-center gap-2 text-slate-900">
                    <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-10 h-10 rounded-lg border-2 shrink-0 flex items-center justify-center text-xs font-black overflow-hidden"
                        style={{
                          backgroundColor: leftC.colorBg,
                          color: leftC.colorText,
                          borderColor: leftC.outfitColor || leftC.colorAccent,
                        }}
                      >
                        {leftC.imageUrl ? (
                          <img
                            src={leftC.imageUrl}
                            alt={leftC.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          leftC.name
                            .split(/\s+/)
                            .map((w) => w[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{leftC.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">{leftC.role}</div>
                      </div>
                    </div>
                    <div className="col-span-1 text-center text-[10px] font-black uppercase text-amber-800">
                      VS
                    </div>
                    <div className="col-span-5 flex items-center justify-end gap-2.5 min-w-0 text-right">
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{rightC.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">{rightC.role}</div>
                      </div>
                      <div
                        className="w-10 h-10 rounded-lg border-2 shrink-0 flex items-center justify-center text-xs font-black overflow-hidden"
                        style={{
                          backgroundColor: rightC.colorBg,
                          color: rightC.colorText,
                          borderColor: rightC.outfitColor || rightC.colorAccent,
                        }}
                      >
                        {rightC.imageUrl ? (
                          <img
                            src={rightC.imageUrl}
                            alt={rightC.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          rightC.name
                            .split(/\s+/)
                            .map((w) => w[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}

            {visibleLines.map((line, i) => {
              const isLast = i === visibleLines.length - 1;
              const rawText = formatDynamicText(line.text, state, project.variables);
              const displayed =
                isLast && state.settings.wordByWord && !state.settings.instantText
                  ? rawText.split(/\s+/).slice(0, revealedWordCount).join(' ')
                  : rawText;

              if (line.kind === 'narrator') {
                return (
                  <div
                    key={line.id}
                    className={`py-2 px-1 text-[15px] sm:text-base leading-relaxed font-display ${
                      hasDarkSceneBackdrop ? 'text-stone-100 drop-shadow-xs' : 'text-stone-800'
                    }`}
                  >
                    {displayed}
                  </div>
                );
              }

              const char: Character | undefined =
                line.characterId === '__player__'
                  ? {
                      id: '__player__',
                      name: state.playerName || project.playerCharacter.defaultName || 'You',
                      role: playerRoleDisplay,
                      gender: playerGenderDisplay,
                      imageUrl: project.playerCharacter.imageUrl,
                      extraDetails: [
                        state.playerBio,
                        state.playerAfflictions
                          ? `Afflictions / Affiliations: ${state.playerAfflictions}`
                          : '',
                      ]
                        .filter(Boolean)
                        .join('\n\n'),
                      folder: 'Protagonist',
                      colorBg: project.playerCharacter.colorBg || '#0F172A',
                      colorText: project.playerCharacter.colorText || '#F8FAFC',
                      colorAccent: project.playerCharacter.colorAccent || '#F59E0B',
                      outfitColor: project.playerCharacter.outfitColor,
                      status: 'Active',
                      canBeReassigned: false,
                      canBeFired: false,
                      stats: state.playerStats || project.playerCharacter.stats || {},
                    }
                  : state.characters.find((c) => c.id === line.characterId);
              if (!char) {
                return (
                  <div key={line.id} className="p-3 bg-white border border-stone-200 rounded-xl text-sm text-slate-900">
                    {displayed}
                  </div>
                );
              }

              return (
                <div
                  key={line.id}
                  className="p-4 rounded-2xl border shadow-sm flex items-start gap-3.5"
                  style={{
                    backgroundColor: char.colorBg,
                    color: char.colorText,
                    borderColor: char.colorAccent,
                  }}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPortraitModalChar(char);
                    }}
                    title="Tap portrait to view character dossier"
                    className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border-2 bg-black/25 flex items-center justify-center text-sm font-black"
                    style={{ borderColor: char.outfitColor || char.colorAccent }}
                  >
                    {char.imageUrl ? (
                      <img
                        src={char.imageUrl}
                        alt={char.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      char.name
                        .split(/\s+/)
                        .map((w) => w[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center flex-wrap gap-2 mb-1">
                      <span
                        className="text-xs font-bold tracking-wide"
                        style={{ color: char.colorAccent }}
                      >
                        {char.name}
                      </span>
                      {line.emotion && line.emotion !== 'neutral' && (
                        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/20 opacity-85">
                          {line.emotion}
                        </span>
                      )}
                      {char.status !== 'Active' && (
                        <span className="text-[11px] opacity-75">· {char.status}</span>
                      )}
                    </div>
                    <p
                      className={`text-sm sm:text-[15px] leading-relaxed ${
                        line.emotion === 'whispering' ? 'italic opacity-90' : ''
                      }`}
                    >
                      {displayed}
                    </p>
                  </div>
                </div>
              );
            })}
              </>
            )}

            {!isLocationLocked && !allLinesRevealed && (
              <div className="pt-2 text-center text-xs text-stone-500">
                Tap screen to continue
              </div>
            )}
            {!isLocationLocked &&
              allLinesRevealed &&
              currentPage &&
              currentPage.choices.length === 0 &&
              (state.pendingMergeBackPageId ||
                currentPage.mergeBackPageId ||
                currentPage.nextPageId) && (
                <div className="pt-3 text-center">
                  <span className="inline-block px-4 py-2 text-xs font-semibold text-stone-700 bg-white border border-stone-300 rounded-xl">
                    Tap to proceed to next page
                  </span>
                </div>
              )}
          </main>
          </div>

          {/* FOOTER: CHOICES + POP-UP ALERT BAR + CONFIGURABLE BELOW-FOOTER DIVISIONS DOCK */}
          <footer
            className={`sticky bottom-0 z-20 backdrop-blur-md border-t px-3 py-3 ${
              activeTheme === 'bunker_dark'
                ? 'bg-slate-900/95 border-slate-800'
                : 'bg-[#F4F2EC]/95 border-stone-300'
            }`}
          >
            <div className="max-w-2xl mx-auto space-y-2.5">
              {/* Timed Crisis Countdown */}
              {!isLocationLocked && timedLeft !== null && currentPage?.timedSeconds && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-red-700">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Urgent Decision Required
                    </span>
                    <span className="font-mono-tabular">{timedLeft}s</span>
                  </div>
                  <div className="h-1.5 w-full bg-red-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-700 transition-all duration-1000"
                      style={{
                        width: `${Math.max(
                          0,
                          Math.round((timedLeft / currentPage.timedSeconds) * 100),
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Choices */}
              {!isLocationLocked && allLinesRevealed && currentPage && currentPage.choices.length > 0 && (
                <div className="space-y-2">
                  {currentPage.choices.map((ch) => {
                    if (evaluateCondition(ch.hideCondition, state)) {
                      return null;
                    }
                    const locked = evaluateCondition(ch.lockCondition, state);
                    const effectChips = ch.effects
                      .filter((eff) => {
                        if (eff.targetType !== 'variable') return false;
                        const def = project.variables.find((v) => v.id === eff.targetId);
                        return def?.showOnChoices;
                      })
                      .map((eff) => {
                        const def = project.variables.find((v) => v.id === eff.targetId);
                        const sign = eff.op === 'add' ? '+' : eff.op === 'sub' ? '-' : '=';
                        const valStr =
                          def && def.numberFormat && def.numberFormat !== 'raw'
                            ? formatVariableDisplay(eff.value, def, countryStats)
                            : String(eff.value);
                        return `${def?.name} ${sign}${valStr}`;
                      });

                    return (
                      <button
                        key={ch.id}
                        type="button"
                        disabled={locked}
                        onClick={() => handleSelectChoice(ch)}
                        className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                          locked
                            ? 'bg-stone-200 border-stone-300 text-stone-500 cursor-not-allowed'
                            : 'bg-white border-stone-300 text-slate-900 hover:bg-slate-900 hover:text-white hover:border-slate-900'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold">{ch.label}</span>
                            {(state.showHints ?? true) &&
                              ch.toneHint &&
                              ch.toneHint !== 'None' && (
                                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">
                                  {ch.toneHint}
                                </span>
                              )}
                          </div>
                          {locked && ch.lockReason && (
                            <div className="text-[11px] opacity-80 mt-0.5">
                              {ch.lockReason}
                            </div>
                          )}
                          {!locked && effectChips.length > 0 && (
                            <div className="text-[11px] opacity-75 mt-0.5 font-mono-tabular">
                              {effectChips.join(' · ')}
                            </div>
                          )}
                        </div>
                        {locked && <Lock className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Footer Pop-up Alert Drawer Buttons */}
              <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-stone-200 overflow-x-auto">
                {(
                  [
                    { type: 'report', label: 'Reports', icon: FileText },
                    { type: 'newspaper', label: 'Press', icon: Newspaper },
                    { type: 'legislative', label: 'Decrees & Bills', icon: ScrollText },
                    { type: 'letter', label: 'Mail & Memos', icon: Mail },
                    { type: 'call', label: 'Calls', icon: PhoneCall },
                    { type: 'contract', label: 'Contracts', icon: FileSignature },
                  ] as const
                ).map((item) => {
                  const items = unreadByType[item.type];
                  const unread = items.filter((q) => !q.resolved).length;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => setFooterInboxType(item.type)}
                      className="flex-1 min-w-[78px] min-h-[40px] px-2 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-800 whitespace-nowrap shrink-0"
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0 text-slate-600" />
                      <span>{item.label}</span>
                      {unread > 0 && (
                        <span className="font-mono-tabular text-[11px] font-bold text-amber-800">
                          ({unread})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </footer>

          {/* BELOW-FOOTER DIVISIONS BAR (Story, News, Map, Country Overview & Custom Tabs) */}
          {bottomDock.enabled && bottomDock.tabs.some((t) => t.enabled) && (
            <div className="bg-slate-950 text-stone-100 border-t border-slate-800 px-3 py-2">
              <div className="max-w-2xl mx-auto flex items-center justify-around gap-1.5 overflow-x-auto">
                {bottomDock.tabs
                  .filter((t) => t.enabled)
                  .map((dt) => {
                    const isActive =
                      (dt.kind === 'custom' && activeBottomCustomTabId === dt.id) ||
                      (dt.kind === 'builtin' &&
                        ((dt.builtinType === 'story' &&
                          !deviceOpen &&
                          !footerInboxType &&
                          !activeBottomCustomTabId) ||
                          (dt.builtinType === 'news' && footerInboxType === 'newspaper') ||
                          (dt.builtinType === 'map' && deviceOpen && deviceTab === 'atlas') ||
                          (dt.builtinType === 'country_overview' &&
                            deviceOpen &&
                            deviceTab === 'country')));

                    return (
                      <button
                        key={dt.id}
                        type="button"
                        onClick={() => {
                          if (dt.kind === 'builtin') {
                            setActiveBottomCustomTabId(null);
                            if (dt.builtinType === 'story') {
                              setDeviceOpen(false);
                              setFooterInboxType(null);
                            } else if (dt.builtinType === 'news') {
                              setDeviceOpen(false);
                              setFooterInboxType('newspaper');
                            } else if (dt.builtinType === 'map') {
                              setFooterInboxType(null);
                              setDeviceTab('atlas');
                              setDeviceOpen(true);
                            } else if (dt.builtinType === 'country_overview') {
                              setFooterInboxType(null);
                              setDeviceTab('country');
                              setDeviceOpen(true);
                            }
                          } else {
                            setDeviceOpen(false);
                            setFooterInboxType(null);
                            setActiveBottomCustomTabId(dt.id);
                          }
                        }}
                        title={dt.label}
                        className={`flex-1 min-w-[64px] min-h-[38px] px-2.5 py-1.5 rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-900 text-stone-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        {(bottomDock.displayMode === 'icon' ||
                          bottomDock.displayMode === 'both') && (
                          <GameIcon
                            iconId={dt.iconId}
                            customIcons={project.customIcons}
                            className="w-4 h-4 shrink-0"
                          />
                        )}
                        {(bottomDock.displayMode === 'name' ||
                          bottomDock.displayMode === 'both') && (
                          <span className="truncate">{dt.label}</span>
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}
        </>
      )}

      {/* CHARACTER DOSSIER REMINDER MODAL */}
      {portraitModalChar && (
        <div
          onClick={() => setPortraitModalChar(null)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-2xl border border-stone-300 p-5 space-y-3 shadow-xl"
          >
            <div className="flex items-center gap-3.5">
              <div
                className="w-16 h-16 rounded-xl flex items-center justify-center shrink-0 text-xl font-black border-2 overflow-hidden"
                style={{
                  backgroundColor: portraitModalChar.colorBg,
                  color: portraitModalChar.colorText,
                  borderColor: portraitModalChar.colorAccent,
                }}
              >
                {portraitModalChar.imageUrl ? (
                  <img
                    src={portraitModalChar.imageUrl}
                    alt={portraitModalChar.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  portraitModalChar.name
                    .split(/\s+/)
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()
                )}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {portraitModalChar.name}
                </h3>
                <p className="text-xs font-semibold text-amber-800">
                  {portraitModalChar.role}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {state.organisations.find(
                    (o) => o.id === portraitModalChar.organisationId,
                  )?.name || 'Unassigned'}{' '}
                  · {portraitModalChar.status}
                </p>
              </div>
            </div>
            {portraitModalChar.extraDetails && (
              <p className="text-xs text-slate-600 leading-relaxed">
                {portraitModalChar.extraDetails}
              </p>
            )}
            <button
              type="button"
              onClick={() => setPortraitModalChar(null)}
              className="w-full py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE POP-UP OVERLAY (14 OFFICIAL TEMPLATES + REALISTIC PHONES) */}
      {activePopupItem && activePopupTpl && (
        <div
          onClick={() =>
            setState((prev) => ({
              ...prev,
              activePopupInstanceId: undefined,
            }))
          }
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 pb-16 sm:pb-24 overflow-y-auto ${
            popupOverridesScene ? 'bg-black/40' : 'bg-black/65 backdrop-blur-xs'
          }`}
        >
          {activePopupTpl.type === 'call' ? (
            (() => {
              const callOrg = existingOrganisations.find(
                (o) => o.id === activePopupTpl.orgId,
              );
              const caller = state.characters.find(
                (c) => c.id === activePopupTpl.senderCharacterId,
              );
              const callBody = formatDynamicText(
                activePopupItem.dynamicBody || activePopupTpl.body,
                state,
                project.variables,
              );
              if (activePopupTpl.callDevice === 'telephone') {
                return (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-md rounded-2xl bg-[#1C1917] border-2 border-[#44403C] p-5 shadow-2xl space-y-4 text-[#F5F5F4] my-auto -translate-y-2 sm:-translate-y-4"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          activePopupInstanceId: undefined,
                        }))
                      }
                      title="Close for now (stays in inbox)"
                      aria-label="Close popup for now"
                      className="absolute top-3 right-3 p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/10"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="flex items-center justify-between bg-[#0C0A09] px-4 py-2.5 rounded-full border border-[#57534E] pr-8">
                      <span className="text-[10px] font-mono-tabular uppercase tracking-widest text-amber-400">
                        Direct Redline
                      </span>
                      <span className="text-[11px] font-mono-tabular text-stone-300">
                        {activePopupTpl.callerNumber || 'EXT. 101 — CHANCERY'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#292524] border border-[#44403C]">
                      <div className="w-16 h-16 rounded-lg bg-[#1C1917] border border-amber-500/40 overflow-hidden flex items-center justify-center shrink-0">
                        {caller?.imageUrl ? (
                          <img
                            src={caller.imageUrl}
                            alt={caller.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : callOrg?.logoUrl ? (
                          <img
                            src={callOrg.logoUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : caller ? (
                          <span className="text-lg font-black text-amber-300">
                            {caller.name
                              .split(/\s+/)
                              .map((w) => w[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()}
                          </span>
                        ) : (
                          <Phone className="w-6 h-6 text-amber-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">
                          Desk Telephone Ringing...
                        </div>
                        <div className="text-base font-bold text-white truncate">
                          {caller?.name || callOrg?.name || activePopupTpl.title}
                        </div>
                        {caller?.role && (
                          <div className="text-[11px] text-stone-400 truncate">
                            {caller.role}
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="p-3 rounded-xl bg-[#0C0A09]/60 border border-[#44403C] text-xs text-stone-200 leading-relaxed whitespace-pre-line">
                      “{callBody}”
                    </p>

                    <div className="grid grid-cols-12 gap-3 items-center pt-1">
                      <div className="col-span-5 flex items-center justify-center">
                        <div className="w-24 h-24 rounded-full bg-[#0C0A09] border-2 border-stone-600 grid grid-cols-3 p-3 gap-1 place-items-center">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                            <span
                              key={n}
                              className="w-4 h-4 rounded-full bg-stone-800 border border-stone-600 text-[9px] font-mono-tabular flex items-center justify-center text-stone-300"
                            >
                              {n}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="col-span-7 space-y-2">
                        <button
                          type="button"
                          onClick={() => resolvePopup('accept_call')}
                          className="w-full min-h-[44px] py-2.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-2 border border-emerald-500"
                        >
                          <PhoneCall className="w-4 h-4" />
                          Pick Up Receiver
                        </button>
                        {activePopupTpl.allowRejectCall && (
                          <button
                            type="button"
                            onClick={() => resolvePopup('reject_call')}
                            className="w-full min-h-[40px] py-2 px-3 rounded-lg bg-red-900/90 hover:bg-red-800 text-red-100 text-xs font-semibold flex items-center justify-center gap-2 border border-red-700"
                          >
                            <PhoneOff className="w-3.5 h-3.5" />
                            Leave on Hook
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-[320px] rounded-[34px] bg-slate-950 border-[5px] border-slate-700 p-5 shadow-2xl space-y-4 text-white my-auto -translate-y-2 sm:-translate-y-4"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        activePopupInstanceId: undefined,
                      }))
                    }
                    title="Close for now (stays in inbox)"
                    aria-label="Close popup for now"
                    className="absolute top-3.5 right-4 p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
                    <span className="font-mono-tabular">09:42</span>
                    <div className="w-16 h-3.5 bg-black rounded-full border border-slate-800" />
                    <span>LTE · 94%</span>
                  </div>
                  <div className="pt-2 flex flex-col items-center text-center space-y-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-400 animate-pulse">
                      Incoming Call
                    </span>
                    <div className="w-20 h-20 rounded-full bg-slate-800 border-2 border-emerald-400/60 overflow-hidden flex items-center justify-center shadow-lg">
                      {caller?.imageUrl ? (
                        <img
                          src={caller.imageUrl}
                          alt={caller.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : callOrg?.logoUrl ? (
                        <img
                          src={callOrg.logoUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : caller ? (
                        <span className="text-2xl font-black text-emerald-300">
                          {caller.name
                            .split(/\s+/)
                            .map((w) => w[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                      ) : (
                        <PhoneCall className="w-7 h-7 text-emerald-300" />
                      )}
                    </div>
                    <div className="text-base font-bold">
                      {caller?.name || callOrg?.name || activePopupTpl.title}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-tabular">
                      {activePopupTpl.callerNumber || '+01 (202) 555-0148'}
                    </div>
                    {caller?.role && (
                      <div className="text-[11px] text-slate-300">{caller.role}</div>
                    )}
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-200 leading-relaxed text-center whitespace-pre-line">
                    “{callBody}”
                  </div>
                  <div className="flex items-center justify-around pt-2 pb-1">
                    {activePopupTpl.allowRejectCall && (
                      <button
                        type="button"
                        onClick={() => resolvePopup('reject_call')}
                        className="flex flex-col items-center gap-1.5 group"
                      >
                        <span className="w-14 h-14 rounded-full bg-red-600 group-hover:bg-red-500 flex items-center justify-center shadow-lg transition-colors">
                          <PhoneOff className="w-6 h-6 text-white" />
                        </span>
                        <span className="text-[11px] text-slate-300">Decline</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => resolvePopup('accept_call')}
                      className="flex flex-col items-center gap-1.5 group"
                    >
                      <span className="w-14 h-14 rounded-full bg-emerald-600 group-hover:bg-emerald-500 flex items-center justify-center shadow-lg transition-colors">
                        <PhoneCall className="w-6 h-6 text-white" />
                      </span>
                      <span className="text-[11px] text-slate-300">Accept</span>
                    </button>
                  </div>
                </div>
              );
            })()
          ) : activePopupTpl.type === 'email' ? (
            (() => {
              const emailOrg = state.organisations.find(
                (o) => o.id === activePopupTpl.orgId,
              );
              const emailSender = state.characters.find(
                (c) => c.id === activePopupTpl.senderCharacterId,
              );
              const emailAging = activePopupTpl.useAgedSeal
                ? activePopupTpl.sealAgingLevel ?? emailOrg?.sealAgingLevel ?? 45
                : activePopupTpl.sealAgingLevel ?? emailOrg?.sealAgingLevel ?? 0;
              const emailSealUrl = activePopupTpl.customSealUrl || emailOrg?.logoUrl;
              const emailSealIcon = activePopupTpl.customSealIconId || emailOrg?.logoIconId;
              return (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-lg bg-white text-slate-900 rounded-2xl border border-slate-300 overflow-hidden shadow-2xl my-auto -translate-y-2 sm:-translate-y-4"
                >
                  <div className="bg-slate-100 border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {(emailOrg || emailSealUrl || emailSealIcon) && (
                        <div
                          className="w-8 h-8 rounded-lg bg-white border border-slate-300 flex items-center justify-center overflow-hidden shrink-0"
                          style={
                            emailAging > 0
                              ? {
                                  filter: `sepia(${Math.min(1, emailAging / 100)}) contrast(${100 + Math.round(emailAging * 0.25)}%)`,
                                }
                              : undefined
                          }
                        >
                          {emailSealUrl ? (
                            <img
                              src={emailSealUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <GameIcon
                              iconId={emailSealIcon}
                              customIcons={project.customIcons}
                              className="w-4 h-4 text-slate-700"
                            />
                          )}
                        </div>
                      )}
                      <span className="text-xs font-bold text-slate-800 truncate">
                        Secure State Mail · {emailOrg?.name || 'Inbox'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          activePopupInstanceId: undefined,
                        }))
                      }
                      title="Close for now (stays in inbox)"
                      aria-label="Close popup for now"
                      className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-5 bg-slate-50 border-b border-slate-200 space-y-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {activePopupItem.dynamicTitle ||
                        activePopupTpl.subjectLine ||
                        activePopupTpl.title}
                    </h3>
                    <div className="text-xs text-slate-600 space-y-0.5">
                      <div>
                        <span className="font-semibold text-slate-800">From:</span>{' '}
                        {emailSender ? `${emailSender.name} ` : ''}
                        &lt;{activePopupTpl.senderEmail || 'desk@state.gov'}&gt;
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">To:</span>{' '}
                        {activePopupTpl.recipientName || state.playerName}
                      </div>
                    </div>
                  </div>
                  <div className="p-5 text-sm text-slate-800 whitespace-pre-line leading-relaxed max-h-[45vh] overflow-y-auto">
                    {formatDynamicText(
                      activePopupItem.dynamicBody || activePopupTpl.body,
                      state,
                      project.variables,
                    )}
                  </div>
                  <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => resolvePopup('deny')}
                      className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100"
                    >
                      {activePopupTpl.denyLabel || 'Archive'}
                    </button>
                    <button
                      type="button"
                      onClick={() => resolvePopup('approve')}
                      className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                    >
                      {activePopupTpl.approveLabel || 'Reply & Approve'}
                    </button>
                  </div>
                </div>
              );
            })()
          ) : (
            <div
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-lg rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 my-auto -translate-y-2 sm:-translate-y-4 ${
                activePopupTpl.type === 'royal_decree' ||
                activePopupTpl.type === 'abdication'
                  ? 'bg-[#FDF6E7] text-stone-900 border-4 border-double border-amber-700'
                  : activePopupTpl.type === 'broadcast'
                  ? 'bg-slate-950 text-white border-2 border-slate-700'
                  : activePopupTpl.type === 'social_feed'
                  ? 'bg-white text-slate-900 border border-sky-200'
                  : activePopupTpl.type === 'dossier'
                  ? 'bg-[#EFE6D2] text-stone-900 border-2 border-stone-500'
                  : activePopupTpl.type === 'cable'
                  ? 'bg-[#F8FAEF] text-stone-900 border border-stone-400 font-mono-tabular'
                  : activePopupTpl.type === 'warrant'
                  ? 'bg-[#FEF2F2] text-stone-900 border-2 border-red-800'
                  : activePopupTpl.type === 'treaty'
                  ? 'bg-[#ECFDF5] text-stone-900 border-4 border-double border-emerald-800'
                  : activePopupTpl.type === 'memo'
                  ? 'bg-[#FFFBEB] text-stone-900 border border-amber-300'
                  : 'bg-[#FAF7F0] text-slate-900 border border-stone-300'
              }`}
            >
              {stampAnim !== 'none' && (
                <div
                  className={`animate-stamp-slam pointer-events-none absolute top-5 right-6 border-4 px-3 py-1 font-mono-tabular text-sm font-black uppercase tracking-widest ${
                    stampAnim === 'approved'
                      ? 'border-emerald-700 text-emerald-700'
                      : 'border-red-700 text-red-700'
                  }`}
                >
                  {stampAnim === 'approved'
                    ? activePopupTpl.approveLabel || 'APPROVED'
                    : activePopupTpl.denyLabel || 'VETOED'}
                </div>
              )}

              {activePopupTpl.waxSealEnabled && (
                <div
                  className="pointer-events-none absolute -bottom-3 right-6 w-12 h-12 rounded-full flex items-center justify-center shadow-md border-2 border-white/40 text-white"
                  style={{ backgroundColor: activePopupTpl.waxSealColor || '#991B1B' }}
                  title="Official Wax Seal"
                >
                  <Crown className="w-5 h-5" />
                </div>
              )}

              {(activePopupTpl.type === 'royal_decree' ||
                activePopupTpl.type === 'abdication') && (
                <div className="flex items-center justify-center gap-2 text-amber-800">
                  <Crown className="w-5 h-5" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em]">
                    {activePopupTpl.type === 'abdication'
                      ? 'Instrument of Abdication'
                      : 'Royal Decree & Proclamation'}
                  </span>
                  <Crown className="w-5 h-5" />
                </div>
              )}

              {activePopupTpl.type === 'broadcast' && (
                <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-red-700 text-white text-[11px] font-bold uppercase tracking-wider">
                  <span>ON AIR · {activePopupTpl.broadcastChannel || 'STATE TELEVISION'}</span>
                  <span className="font-mono-tabular">LIVE</span>
                </div>
              )}

              {/* Header with Org / Aged Seal */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-300">
                <div className="flex items-center gap-3 min-w-0">
                  {(() => {
                    const org = state.organisations.find(
                      (o) => o.id === activePopupTpl.orgId,
                    );
                    const sealUrl = activePopupTpl.customSealUrl || org?.logoUrl;
                    const sealIconId = activePopupTpl.customSealIconId || org?.logoIconId;
                    const aging = activePopupTpl.useAgedSeal
                      ? activePopupTpl.sealAgingLevel ?? org?.sealAgingLevel ?? 45
                      : activePopupTpl.sealAgingLevel ?? org?.sealAgingLevel ?? 0;
                    return org || sealUrl || sealIconId ? (
                      <div
                        className="w-11 h-11 rounded-lg bg-stone-200 flex items-center justify-center overflow-hidden shrink-0 border border-stone-300"
                        style={
                          aging > 0
                            ? {
                                filter: `sepia(${Math.min(1, aging / 100)}) contrast(${100 + Math.round(aging * 0.25)}%) brightness(${100 - Math.round(aging * 0.14)}%)`,
                              }
                            : undefined
                        }
                      >
                        {sealUrl ? (
                          <img src={sealUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <GameIcon
                            iconId={sealIconId}
                            customIcons={project.customIcons}
                            className="w-5 h-5 text-stone-700"
                          />
                        )}
                      </div>
                    ) : null;
                  })()}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        {activePopupTpl.type === 'newspaper'
                          ? `${
                              activePopupItem.dynamicPublisher ||
                              activePopupTpl.publisherName ||
                              'Press'
                            }${
                              !activePopupItem.dynamicHeadline && activePopupTpl.editionLabel
                                ? ` · ${activePopupTpl.editionLabel}`
                                : ''
                            }`
                          : state.organisations.find((o) => o.id === activePopupTpl.orgId)
                              ?.name || activePopupTpl.type.replace('_', ' ')}
                      </span>
                      {(activePopupTpl.documentNumber || activePopupTpl.classification) && (
                        <span className="text-[10px] font-mono-tabular font-bold text-red-800 uppercase">
                          {[activePopupTpl.documentNumber, activePopupTpl.classification]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      )}
                    </div>
                    <h3
                      className={`font-display text-lg font-bold ${
                        activePopupTpl.type === 'broadcast' ? 'text-white' : 'text-stone-900'
                      }`}
                    >
                      {activePopupTpl.type === 'newspaper'
                        ? (() => {
                            if (activePopupItem.dynamicHeadline) return activePopupItem.dynamicHeadline;
                            const cols = activePopupTpl.newspaperColumns || [];
                            if (newsPageIdx > 0 && cols[newsPageIdx - 1]) {
                              return cols[newsPageIdx - 1].headline || activePopupTpl.title;
                            }
                            return activePopupTpl.headline || activePopupTpl.title;
                          })()
                        : activePopupTpl.type === 'memo'
                        ? activePopupItem.dynamicTitle ||
                          activePopupTpl.subjectLine ||
                          activePopupTpl.title
                        : activePopupItem.dynamicTitle || activePopupTpl.title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      activePopupInstanceId: undefined,
                    }))
                  }
                  title="Close for now (stays in inbox)"
                  aria-label="Close popup for now"
                  className={`p-1.5 rounded-lg shrink-0 ${
                    activePopupTpl.type === 'broadcast'
                      ? 'text-slate-300 hover:text-white hover:bg-white/10'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-black/5'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Recipient / Signatory Block for Memo, Pardon, Directive, Order */}
              {(activePopupTpl.type === 'memo' ||
                activePopupTpl.type === 'pardon' ||
                activePopupTpl.type === 'directive' ||
                activePopupTpl.type === 'order') &&
                (activePopupTpl.recipientName || activePopupTpl.senderCharacterId) && (
                  <div className="px-3 py-2 bg-stone-200/60 rounded text-xs text-stone-700 space-y-0.5 font-mono-tabular">
                    {activePopupTpl.recipientName && (
                      <div>
                        <span className="font-bold">
                          {activePopupTpl.type === 'pardon' ? 'PETITIONER:' : 'TO:'}
                        </span>{' '}
                        {activePopupTpl.recipientName}
                      </div>
                    )}
                    {(() => {
                      const s = state.characters.find(
                        (c) => c.id === activePopupTpl.senderCharacterId,
                      );
                      return s ? (
                        <div>
                          <span className="font-bold">FROM:</span> {s.name} ({s.role})
                        </div>
                      ) : null;
                    })()}
                  </div>
                )}

              {/* MultiPaper Page Switcher */}
              {activePopupTpl.type === 'newspaper' &&
                !activePopupItem.dynamicHeadline &&
                (activePopupTpl.newspaperColumns?.length ?? 0) > 0 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    <button
                      type="button"
                      onClick={() => setNewsPageIdx(0)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
                        newsPageIdx === 0
                          ? 'bg-stone-900 text-white'
                          : 'bg-white border border-stone-300 text-stone-700'
                      }`}
                    >
                      Front Page
                    </button>
                    {(activePopupTpl.newspaperColumns || []).map((col, cIdx) => (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => setNewsPageIdx(cIdx + 1)}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
                          newsPageIdx === cIdx + 1
                            ? 'bg-stone-900 text-white'
                            : 'bg-white border border-stone-300 text-stone-700'
                        }`}
                      >
                        {col.section || `Page ${cIdx + 2}`}
                      </button>
                    ))}
                  </div>
                )}

              {/* Newspaper Image (Front Page or Active Column) */}
              {activePopupTpl.type === 'newspaper' &&
                !activePopupItem.dynamicHeadline &&
                (() => {
                  const cols = activePopupTpl.newspaperColumns || [];
                  const imgSrc =
                    newsPageIdx === 0
                      ? activePopupTpl.newspaperImageUrl
                      : cols[newsPageIdx - 1]?.imageUrl;
                  return imgSrc ? (
                    <img
                      src={imgSrc}
                      alt="Press photograph"
                      className="w-full h-44 object-cover rounded-xl border border-stone-300"
                    />
                  ) : null;
                })()}

              {/* Body */}
              <p
                className={`text-sm whitespace-pre-line leading-relaxed ${
                  activePopupTpl.type === 'broadcast' ? 'text-slate-100' : 'text-stone-800'
                }`}
              >
                {formatDynamicText(
                  (() => {
                    if (
                      activePopupTpl.type === 'newspaper' &&
                      !activePopupItem.dynamicBody &&
                      newsPageIdx > 0
                    ) {
                      const col = (activePopupTpl.newspaperColumns || [])[newsPageIdx - 1];
                      if (col) return col.body;
                    }
                    return activePopupItem.dynamicBody || activePopupTpl.body;
                  })(),
                  state,
                  project.variables,
                )}
              </p>

              {/* Broadcast Ticker */}
              {activePopupTpl.type === 'broadcast' && activePopupTpl.broadcastTicker && (
                <div className="p-2 rounded bg-slate-900 border border-amber-500/40 text-xs font-mono-tabular text-amber-300">
                  BREAKING: {activePopupTpl.broadcastTicker}
                </div>
              )}

              {/* Social Feed Meta */}
              {activePopupTpl.type === 'social_feed' && (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                  <span className="font-bold">
                    {activePopupTpl.socialHandle || '@CivicPulseOfficial'}
                  </span>
                  <span className="font-mono-tabular">
                    {(activePopupTpl.socialLikes || 1420).toLocaleString()} Reactions
                  </span>
                </div>
              )}

              {/* Dossier Interactive Tap-to-Declassify Redactions */}
              {activePopupTpl.type === 'dossier' &&
                (activePopupTpl.redactedLines?.length ?? 0) > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
                      Tap classified bars to declassify:
                    </div>
                    {(activePopupTpl.redactedLines || []).map((line, rIdx) => {
                      const open = !!declassifiedBars[`${activePopupItem.instanceId}_${rIdx}`];
                      return (
                        <button
                          key={rIdx}
                          type="button"
                          onClick={() =>
                            setDeclassifiedBars((prev) => ({
                              ...prev,
                              [`${activePopupItem.instanceId}_${rIdx}`]: !open,
                            }))
                          }
                          className={`w-full text-left p-2.5 rounded-lg text-xs font-mono-tabular transition-colors ${
                            open
                              ? 'bg-amber-50 border border-amber-400 text-stone-900'
                              : 'bg-stone-950 text-stone-950 select-none hover:bg-stone-800'
                          }`}
                        >
                          {open ? line : '████████████ [TAP TO DECLASSIFY] ████████████'}
                        </button>
                      );
                    })}
                  </div>
                )}

              {/* Warrant Metadata */}
              {activePopupTpl.type === 'warrant' && (
                <div className="p-3 rounded-lg bg-white border border-red-300 text-xs space-y-1">
                  <div>
                    <span className="font-bold text-red-900">TARGET SUBJECT:</span>{' '}
                    {activePopupTpl.warrantTarget || 'Unnamed Official'}
                  </div>
                  <div>
                    <span className="font-bold text-red-900">CHARGE:</span>{' '}
                    {activePopupTpl.warrantCharge || 'Offenses against State Security'}
                  </div>
                </div>
              )}

              {/* Treaty Partner */}
              {activePopupTpl.type === 'treaty' && activePopupTpl.treatyPartnerNation && (
                <div className="p-2.5 rounded-lg bg-white border border-emerald-300 text-xs text-emerald-950">
                  <strong>Co-Signatory State:</strong> {activePopupTpl.treatyPartnerNation}
                </div>
              )}

              {/* Petition Meter */}
              {activePopupTpl.type === 'petition' && (
                <div className="p-3 rounded-xl bg-white border border-stone-300 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Verified Signatures</span>
                    <span className="font-mono-tabular">
                      {(activePopupTpl.petitionSignatures || 12400).toLocaleString()} /{' '}
                      {(activePopupTpl.petitionGoal || 25000).toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
                    <div
                      className="h-full bg-amber-700"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            ((activePopupTpl.petitionSignatures || 12400) /
                              Math.max(1, activePopupTpl.petitionGoal || 25000)) *
                              100,
                          ),
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Hansard Parliamentary Debate Speakers */}
              {activePopupTpl.type === 'hansard' &&
                (activePopupTpl.hansardSpeakers?.length ?? 0) > 0 && (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {(activePopupTpl.hansardSpeakers || []).map((sp, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-2.5 rounded-lg bg-white border border-stone-200 text-xs space-y-0.5"
                      >
                        <div className="font-bold text-stone-900">
                          {sp.speaker}{' '}
                          <span className="font-normal text-stone-500">({sp.party})</span>
                        </div>
                        <div className="text-stone-700">“{sp.line}”</div>
                      </div>
                    ))}
                  </div>
                )}

              {/* Press Conference Q&A Stance Buttons */}
              {activePopupTpl.type === 'press_qa' &&
                (activePopupTpl.pressOptions?.length ?? 0) > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="text-[11px] font-semibold text-stone-600">
                      Reporter: {activePopupTpl.pressReporter || 'Press Corps'} — Select response stance:
                    </div>
                    {(activePopupTpl.pressOptions || []).map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handlePressQaOption(opt)}
                        className="w-full p-2.5 rounded-xl bg-white border border-stone-300 hover:bg-slate-900 hover:text-white text-left text-xs transition-colors"
                      >
                        <span className="font-bold uppercase tracking-wider mr-2 text-amber-700">
                          [{opt.stance}]
                        </span>
                        <span className="font-semibold">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                )}

              {/* Report Live Stats */}
              {activePopupTpl.type === 'report' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                  {(activePopupTpl.reportVariableIds || []).map((vid) => {
                    const def = project.variables.find((v) => v.id === vid);
                    if (!def) return null;
                    const rawVal = state.variables[vid] ?? def.initialValue;
                    const ruleColor = getVariableRuleColor(rawVal, def);
                    const pct = getVariableProgressPct(rawVal, def);
                    return (
                      <div
                        key={vid}
                        className="p-2.5 bg-white border border-stone-200 rounded-lg space-y-1.5"
                      >
                        <div className="text-[11px] text-stone-500">{def.name}</div>
                        <div
                          className={`font-mono-tabular text-base font-bold ${
                            ruleColor ? '' : 'text-stone-900'
                          }`}
                          style={ruleColor ? { color: ruleColor } : undefined}
                        >
                          {formatVariableDisplay(rawVal, def, countryStats)}
                        </div>
                        {def.showProgressBar && def.type === 'number' && (
                          <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: ruleColor || '#0F172A',
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Contract Interactive Terms (Max 7, Strike-out) */}
              {activePopupTpl.type === 'contract' && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-stone-600">
                    Tap a clause to strike it out or accept it before signing:
                  </div>
                  {(activePopupTpl.contractTerms || []).slice(0, 7).map((term, idx) => {
                    const isStruck = !!struckTerms[term.id];
                    return (
                      <button
                        key={term.id}
                        type="button"
                        disabled={!term.canStrikeOut}
                        onClick={() =>
                          setStruckTerms((prev) => ({
                            ...prev,
                            [term.id]: !prev[term.id],
                          }))
                        }
                        className={`w-full p-3 rounded-lg border text-left text-xs transition-colors ${
                          isStruck
                            ? 'bg-red-50 border-red-300 text-red-800 line-through'
                            : 'bg-white border-stone-300 text-stone-900'
                        }`}
                      >
                        <span className="font-mono-tabular font-bold mr-2">
                          {idx + 1}.
                        </span>
                        {term.text}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Interactive Finger / Mouse Signature Pad (Sovereign Mode) */}
              {activePopupTpl.requireSignatureDraw &&
                STAMP_POPUP_TYPES.includes(activePopupTpl.type) &&
                stampAnim === 'none' && (
                  <div className="p-3 bg-white border border-stone-300 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-stone-700">
                        Sign below with finger or mouse to ratify:
                      </span>
                      <button
                        type="button"
                        onClick={clearSignature}
                        className="text-xs font-semibold text-stone-500 hover:text-stone-900"
                      >
                        Clear
                      </button>
                    </div>
                    <canvas
                      ref={sigCanvasRef}
                      width={360}
                      height={88}
                      onPointerDown={beginSigStroke}
                      onPointerMove={moveSigStroke}
                      onPointerUp={endSigStroke}
                      onPointerLeave={endSigStroke}
                      style={{ touchAction: 'none' }}
                      className="w-full h-[88px] bg-[#FAF7F0] border border-dashed border-stone-300 rounded-lg cursor-crosshair"
                    />
                  </div>
                )}

              {/* Signature Animation Preview when stamped */}
              {stampAnim === 'approved' && (
                <div className="pt-2 border-t border-stone-300 flex items-center justify-between">
                  <span className="text-xs text-stone-500">Signed by {state.playerName}</span>
                  {drawnSigUrl ? (
                    <img
                      src={drawnSigUrl}
                      alt="Signature"
                      className="h-10 object-contain"
                    />
                  ) : (
                    <svg viewBox="0 0 220 44" className="w-40 h-9">
                      <path
                        d="M8,32 C24,8 34,36 48,22 C60,10 64,34 80,24 C96,14 114,32 134,20 C156,16 184,26 210,18"
                        fill="none"
                        stroke="#1e293b"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        className="animate-signature-draw"
                      />
                    </svg>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-stone-300">
                {(activePopupTpl.type === 'report' ||
                  activePopupTpl.type === 'newspaper' ||
                  activePopupTpl.type === 'broadcast' ||
                  activePopupTpl.type === 'social_feed' ||
                  (activePopupTpl.type === 'press_qa' &&
                    (!activePopupTpl.pressOptions || activePopupTpl.pressOptions.length === 0))) && (
                  <button
                    type="button"
                    onClick={() => resolvePopup('close')}
                    className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
                  >
                    Close
                  </button>
                )}

                {(activePopupTpl.type === 'memo' ||
                  activePopupTpl.type === 'dossier' ||
                  activePopupTpl.type === 'cable' ||
                  activePopupTpl.type === 'hansard') && (
                  <>
                    {(activePopupTpl.denyEffects?.length ?? 0) > 0 && (
                      <button
                        type="button"
                        onClick={() => resolvePopup('deny')}
                        className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-white border border-stone-300 text-slate-700 rounded-lg"
                      >
                        {activePopupTpl.denyLabel ||
                          DEFAULT_POPUP_LABELS[activePopupTpl.type]?.deny ||
                          'Dismiss'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        resolvePopup(
                          (activePopupTpl.approveEffects?.length ?? 0) > 0
                            ? 'approve'
                            : 'close',
                        )
                      }
                      className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
                    >
                      {activePopupTpl.approveLabel ||
                        DEFAULT_POPUP_LABELS[activePopupTpl.type]?.approve ||
                        'Acknowledge'}
                    </button>
                  </>
                )}

                {ACTIONABLE_POPUP_TYPES.includes(activePopupTpl.type) && (
                    <>
                      <button
                        type="button"
                        onClick={() => resolvePopup('deny')}
                        className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-red-700 text-white rounded-lg"
                      >
                        {activePopupTpl.denyLabel ||
                          (activePopupTpl.type === 'legislative'
                            ? 'Veto'
                            : DEFAULT_POPUP_LABELS[activePopupTpl.type]?.deny || 'Deny')}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(activePopupTpl.requireSignatureDraw && !hasDrawnSig)}
                        onClick={() => resolvePopup('approve')}
                        className={`min-h-[40px] px-4 py-2 text-xs font-semibold text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed ${
                          activePopupTpl.type === 'letter' ||
                          activePopupTpl.type === 'pardon' ||
                          activePopupTpl.type === 'treaty'
                            ? 'bg-emerald-800'
                            : 'bg-slate-900'
                        }`}
                      >
                        {activePopupTpl.approveLabel ||
                          (activePopupTpl.type === 'legislative'
                            ? activePopupTpl.billMode === 'vote_veto'
                              ? 'Vote'
                              : 'Issue'
                            : DEFAULT_POPUP_LABELS[activePopupTpl.type]?.approve ||
                              'Approve')}
                      </button>
                    </>
                  )}

                {activePopupTpl.type === 'contract' && (
                  <button
                    type="button"
                    disabled={Boolean(activePopupTpl.requireSignatureDraw && !hasDrawnSig)}
                    onClick={() => resolvePopup('sign_contract')}
                    className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Sign Contract
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* FOOTER POP-UP INBOX DRAWER */}
      {footerInboxType && (
        <div
          onClick={() => setFooterInboxType(null)}
          className="fixed inset-0 z-40 bg-black/45 flex items-center justify-center p-4 pb-16 sm:pb-24 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-stone-300 p-5 space-y-3 max-h-[75vh] overflow-y-auto shadow-2xl my-auto -translate-y-2 sm:-translate-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-stone-200">
              <h3 className="text-sm font-bold text-slate-900">
                {footerInboxType === 'legislative'
                  ? 'Decrees, Orders & Bills Inbox'
                  : footerInboxType === 'letter'
                  ? 'Mail, Memos & Emails Inbox'
                  : `${footerInboxType[0].toUpperCase() + footerInboxType.slice(1)} Inbox`}
              </h3>
              <button
                type="button"
                onClick={() => setFooterInboxType(null)}
                className="p-1 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {unreadByType[footerInboxType].length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No {footerInboxType} items received yet.
              </p>
            ) : (
              unreadByType[footerInboxType].map((item) => {
                const tpl =
                  item.popupId === '__auto_newspaper__'
                    ? {
                        title: item.dynamicHeadline || 'Capital Chronicle',
                      }
                    : project.popups.find((p) => p.id === item.popupId);
                return (
                  <button
                    key={item.instanceId}
                    type="button"
                    onClick={() => {
                      setFooterInboxType(null);
                      setState((prev) => ({
                        ...prev,
                        activePopupInstanceId: item.instanceId,
                      }));
                    }}
                    className="w-full p-3 rounded-xl border border-stone-200 hover:bg-stone-50 text-left flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {item.dynamicHeadline || tpl?.title || 'Dispatch'}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.resolved ? item.resolution : 'Pending review'}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-amber-800">Open</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* LEFT DROP MENU (RESOURCES, RECORDS, TASKS, CUSTOM + EXECUTIVE POWERS) */}
      {dropOpen && (
        <div
          onClick={() => setDropOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 flex"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-r border-slate-200"
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-10 h-10 rounded-lg border shrink-0 flex items-center justify-center text-xs font-black overflow-hidden"
                  style={{
                    backgroundColor: project.playerCharacter.colorBg || '#0F172A',
                    color: project.playerCharacter.colorText || '#F8FAFC',
                    borderColor:
                      project.playerCharacter.outfitColor ||
                      project.playerCharacter.colorAccent ||
                      '#CBD5E1',
                  }}
                >
                  {project.playerCharacter.imageUrl ? (
                    <img
                      src={project.playerCharacter.imageUrl}
                      alt={state.playerName || project.playerCharacter.defaultName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (state.playerName || project.playerCharacter.defaultName || 'P')
                      .split(/\s+/)
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {state.playerName}
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate">
                    {playerRankDisplay}
                    {state.playerAfflictions ? ` · ${state.playerAfflictions}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {canPlayerCustomizeAnything && (
                  <button
                    type="button"
                    onClick={() => setEditPlayerModalOpen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg"
                    title="Customize Your Character"
                  >
                    <Edit3 className="w-3 h-3" />
                    Edit You
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDropOpen(false)}
                  className="p-2 text-slate-500 hover:text-slate-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Compartments Tabs */}
            <div className="flex items-center gap-1 p-2 border-b border-slate-200 overflow-x-auto bg-slate-50">
              <button
                type="button"
                onClick={() => setDropTab('resources')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                  dropTab === 'resources'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                Resources
              </button>
              <button
                type="button"
                onClick={() => setDropTab('statecraft')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                  dropTab === 'statecraft'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                Statecraft & Map
              </button>
              <button
                type="button"
                onClick={() => setDropTab('parliament')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                  dropTab === 'parliament'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                Parliament & Law
              </button>
              <button
                type="button"
                onClick={() => setDropTab('corkboard')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                  dropTab === 'corkboard'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                Corkboard ({(state.corkboardNotes || []).length})
              </button>
              <button
                type="button"
                onClick={() => setDropTab('records')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                  dropTab === 'records'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                Chronicle ({state.decisionHistory.length})
              </button>
              <button
                type="button"
                onClick={() => setDropTab('tasks')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                  dropTab === 'tasks'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-200'
                }`}
              >
                Tasks ({state.tasks.length})
              </button>
              {project.dropMenu.customCompartments.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setDropTab(c.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                    dropTab === c.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {c.name}
                </button>
              ))}
              {project.specialDecisions.enabled && (
                <button
                  type="button"
                  onClick={() => setDropTab('executive')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                    dropTab === 'executive'
                      ? 'bg-amber-800 text-white'
                      : 'text-amber-900 bg-amber-50 hover:bg-amber-100'
                  }`}
                >
                  Powers
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {dropTab === 'resources' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-700">State Variables</h4>
                    {project.variables.map((v) => {
                      const val = state.variables[v.id] ?? v.initialValue;
                      const ruleColor = getVariableRuleColor(val, v);
                      const pct = getVariableProgressPct(val, v);
                      return (
                        <div
                          key={v.id}
                          className="p-2.5 border border-slate-200 rounded-lg space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <GameIcon
                                iconId={v.iconId}
                                customIconUrl={v.customIconUrl}
                                customIconText={v.customIconText}
                                customIcons={project.customIcons}
                                className="w-4 h-4 text-slate-600"
                              />
                              <span className="text-xs font-semibold">{v.name}</span>
                            </div>
                            <span
                              className="font-mono-tabular text-xs font-bold"
                              style={ruleColor ? { color: ruleColor } : undefined}
                            >
                              {formatVariableDisplay(val, v, countryStats)}
                            </span>
                          </div>
                          {v.showProgressBar && v.type === 'number' && (
                            <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${pct}%`,
                                  backgroundColor: ruleColor || '#0F172A',
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {/* Parliament Seat Balance */}
                  {existingOrganisations.some(
                    (o) =>
                      o.orgType === 'Political Party' &&
                      o.status === 'Active' &&
                      (o.seats ?? 0) > 0,
                  ) && (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                        <span>Parliament Chamber</span>
                        <span className="font-mono-tabular text-slate-600">
                          {existingOrganisations
                            .filter(
                              (o) =>
                                o.orgType === 'Political Party' &&
                                o.status === 'Active',
                            )
                            .reduce((s, o) => s + (o.seats ?? 0), 0)}{' '}
                          Seats
                        </span>
                      </div>
                      <div className="h-3 w-full rounded-full overflow-hidden bg-slate-200 flex">
                        {existingOrganisations
                          .filter(
                            (o) =>
                              o.orgType === 'Political Party' &&
                              o.status === 'Active' &&
                              (o.seats ?? 0) > 0,
                          )
                          .map((party) => (
                            <div
                              key={party.id}
                              style={{
                                flexGrow: party.seats ?? 0,
                                backgroundColor: party.partyColor || '#334155',
                              }}
                              title={`${party.name}: ${party.seats} seats`}
                            />
                          ))}
                      </div>
                      <div className="space-y-1">
                        {existingOrganisations
                          .filter(
                            (o) =>
                              o.orgType === 'Political Party' &&
                              o.status === 'Active' &&
                              (o.seats ?? 0) > 0,
                          )
                          .map((party) => (
                            <div
                              key={party.id}
                              className="flex items-center justify-between text-[11px] text-slate-700"
                            >
                              <span className="flex items-center gap-1.5 truncate">
                                <span
                                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                                  style={{ backgroundColor: party.partyColor || '#334155' }}
                                />
                                {party.name}
                              </span>
                              <span className="font-mono-tabular font-bold">
                                {party.seats}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <h4 className="text-xs font-bold text-slate-700">
                      Institutions & Departments
                    </h4>
                    {existingOrganisations.map((org) => {
                      const isPlayerHead = org.headCharacterId === '__player__';
                      const head = isPlayerHead
                        ? undefined
                        : state.characters.find((c) => c.id === org.headCharacterId);
                      const headDisplay = isPlayerHead
                        ? `${state.playerName || project.playerCharacter.defaultName} (You)`
                        : head
                        ? head.name
                        : 'Vacant';
                      const orgAssignments = (state.staffAssignments || []).filter(
                        (a) => a.organisationId === org.id && a.status === 'Active',
                      );
                      return (
                        <div
                          key={org.id}
                          className="p-2.5 border border-slate-200 rounded-lg text-xs space-y-1.5"
                        >
                          <div>
                            <div className="font-bold text-slate-900">
                              {org.name} ·{' '}
                              <span className="font-normal text-slate-500">{org.status}</span>
                            </div>
                            <div className="text-[11px] text-slate-600 mt-0.5">
                              {org.orgType} · Head: {headDisplay}
                            </div>
                          </div>
                          {org.offices && org.offices.length > 0 && (
                            <div className="pt-1.5 border-t border-slate-100 space-y-1">
                              {org.offices.map((off) => {
                                const holders = orgAssignments
                                  .filter((a) => a.officeId === off.id)
                                  .map((a) =>
                                    a.characterId === '__player__'
                                      ? state.playerName || 'You'
                                      : state.characters.find((c) => c.id === a.characterId)?.name,
                                  )
                                  .filter(Boolean) as string[];
                                const capText = off.maxHolders
                                  ? `${holders.length}/${off.maxHolders}`
                                  : `${holders.length}`;
                                return (
                                  <div
                                    key={off.id}
                                    className="flex items-center justify-between gap-2 text-[11px] bg-slate-50 px-2 py-1 rounded"
                                  >
                                    <span className="truncate font-medium text-slate-700">
                                      {formatOfficeTitle(off)}
                                    </span>
                                    <span className="text-[10px] text-slate-500 shrink-0">
                                      {!off.availableForAppointments
                                        ? 'Closed'
                                        : holders.length > 0
                                          ? holders.join(', ')
                                          : `Open (${capText})`}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                          {(org.documents || []).filter((d) => !d.condition || evaluateCondition(d.condition, state)).length > 0 && (
                            <div className="pt-1.5 border-t border-slate-100 space-y-1">
                              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Departmental Documents
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {(org.documents || [])
                                  .filter((d) => !d.condition || evaluateCondition(d.condition, state))
                                  .map((doc) => (
                                    <button
                                      key={doc.id}
                                      type="button"
                                      onClick={() =>
                                        openInstitutionalDoc(
                                          doc,
                                          org.name,
                                          org.logoUrl,
                                          org.logoIconId,
                                        )
                                      }
                                      className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 rounded"
                                    >
                                      <FileText className="w-3 h-3 shrink-0" />
                                      <span>{doc.title}</span>
                                    </button>
                                  ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STATECRAFT & NATIONAL MAP DRAWER */}
              {dropTab === 'statecraft' && (
                <div className="space-y-4">
                  {/* National Flag & Currency Emblem */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Flag className="w-3.5 h-3.5" />
                        {worldSystems.nationalFlag.countryName}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playSoundEffect('gavel', state.soundEnabled ?? true);
                          setState((prev) => ({
                            ...prev,
                            martialLawActive: !prev.martialLawActive,
                            decisionHistory: [
                              {
                                id: uid('dec'),
                                timestamp: Date.now(),
                                pageNumber: currentPage?.pageNumber ?? 1,
                                category: 'executive',
                                summary: !prev.martialLawActive
                                  ? 'Declared Nationwide Martial Law'
                                  : 'Lifted Martial Law',
                              },
                              ...prev.decisionHistory,
                            ],
                          }));
                        }}
                        className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                          state.martialLawActive
                            ? 'bg-red-700 text-white'
                            : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                        }`}
                      >
                        {state.martialLawActive ? 'Lift Martial Law' : 'Martial Law'}
                      </button>
                    </div>
                    <NationalFlagPreview
                      flag={worldSystems.nationalFlag}
                      customIcons={project.customIcons}
                      className="w-full h-24"
                    />
                  </div>

                  {/* Country Profile Quick Brief */}
                  {countryStats && (
                    <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2 text-xs">
                      <div className="font-bold text-slate-900">
                        {countryStats.officialTitle} · Capital: {countryStats.capitalCity}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono-tabular">
                        <div className="p-1.5 bg-slate-50 rounded">
                          Nominal GDP:{' '}
                          <strong>
                            {formatBillionsAmount(countryStats.gdpBillions, countryStats)}
                          </strong>{' '}
                          ({countryStats.gdpGrowthPct >= 0 ? '+' : ''}
                          {countryStats.gdpGrowthPct}%)
                        </div>
                        <div className="p-1.5 bg-slate-50 rounded">
                          Population: <strong>{countryStats.populationMillions}M</strong>
                        </div>
                        <div className="p-1.5 bg-slate-50 rounded">
                          Currency: <strong>{countryStats.currencyCode}</strong>
                        </div>
                        <div className="p-1.5 bg-slate-50 rounded">
                          Debt/GDP: <strong>{countryStats.debtToGdpPct}%</strong> · Inf {countryStats.inflationPct}%
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDropOpen(false);
                          setDeviceTab('country');
                          setDeviceOpen(true);
                        }}
                        className="w-full py-1.5 text-[11px] font-semibold bg-slate-900 text-white rounded-lg"
                      >
                        Open Statecraft Field Device
                      </button>
                    </div>
                  )}

                  {/* Interactive Territory Map */}
                  <div className="p-3 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {activeAtlasMap?.name || 'Provincial Stability Atlas'}
                      </div>
                      {effectiveMapEnabled && availableMaps.length > 1 && (
                        <select
                          value={activeAtlasMap?.id || ''}
                          onChange={(e) => setDeviceMapId(e.target.value)}
                          className="text-[11px] px-2 py-0.5 border border-slate-300 rounded bg-white"
                        >
                          {availableMaps.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                    {!effectiveMapEnabled ? (
                      <div className="p-4 rounded-lg bg-slate-100 border border-slate-200 text-center space-y-1">
                        <div className="text-xs font-bold text-slate-700">Atlas Offline</div>
                        <p className="text-[11px] text-slate-500">
                          Maps are disabled globally or deactivated for this scene.
                        </p>
                      </div>
                    ) : (
                      <div
                        className="w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-100 [&_svg]:w-full [&_svg]:h-auto cursor-pointer"
                        onClick={(e) => {
                          const el = (e.target as HTMLElement).closest('[data-region-id]');
                          const rid = el?.getAttribute('data-region-id');
                          if (rid) setDeviceRegionId(rid);
                        }}
                        dangerouslySetInnerHTML={{ __html: atlasSvgMarkup }}
                      />
                    )}
                    <div className="space-y-1.5">
                      {regionsForActiveMap.map((reg) => {
                        const unrest = state.regionUnrestOverrides?.[reg.id] ?? reg.unrest;
                        return (
                          <div key={reg.id} className="flex items-center justify-between text-[11px] border-t border-slate-100 pt-1 gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {reg.imageUrl && (
                                <img
                                  src={reg.imageUrl}
                                  alt={reg.name}
                                  referrerPolicy="no-referrer"
                                  className="w-7 h-7 rounded object-cover shrink-0 border border-slate-200"
                                />
                              )}
                              <span className="font-semibold text-slate-700 truncate">{reg.name}</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="font-mono-tabular">Unrest {unrest}%</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setState((prev) => ({
                                    ...prev,
                                    regionUnrestOverrides: {
                                      ...(prev.regionUnrestOverrides || {}),
                                      [reg.id]: Math.max(0, unrest - 10),
                                    },
                                  }))
                                }
                                className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200"
                              >
                                Pacify
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Treasury Budget Live Sliders */}
                  <div className="p-3 border border-slate-200 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5" />
                      Fiscal Budget Allocation
                    </div>
                    {worldSystems.budgetLines.map((line) => {
                      const val = state.budgetAllocations?.[line.id] ?? line.allocationPct;
                      return (
                        <div key={line.id} className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="font-medium text-slate-700">{line.department}</span>
                            <span className="font-mono-tabular font-bold">{val}%</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={60}
                            value={val}
                            onChange={(e) => {
                              const nextVal = Number(e.target.value);
                              setState((prev) => ({
                                ...prev,
                                budgetAllocations: {
                                  ...(prev.budgetAllocations || {}),
                                  [line.id]: nextVal,
                                },
                              }));
                            }}
                            className="w-full accent-slate-900"
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Foreign Nations & Intelligence Black Files */}
                  <div className="p-3 border border-slate-200 rounded-xl space-y-2.5">
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" />
                      Foreign Envoys & Black Files
                    </div>
                    {worldSystems.foreignNations.map((nat) => (
                      <div key={nat.id} className="flex items-center justify-between text-[11px] p-2 bg-slate-50 rounded-lg">
                        <span className="font-semibold text-slate-800">{nat.name}</span>
                        <span className="font-mono-tabular text-slate-600">
                          {nat.treatyStatus} ({nat.relation > 0 ? `+${nat.relation}` : nat.relation})
                        </span>
                      </div>
                    ))}
                    {worldSystems.blackFiles.map((bf) => {
                      const unlocked = (state.unlockedBlackFileIds || []).includes(bf.id);
                      return (
                        <div key={bf.id} className="p-2.5 rounded-lg border border-stone-300 bg-[#FAF7F0] space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-mono-tabular font-bold text-red-800">
                              {bf.codeName} · {bf.classification}
                            </span>
                            {!unlocked && (
                              <button
                                type="button"
                                onClick={() => {
                                  playSoundEffect('paper', state.soundEnabled ?? true);
                                  setState((prev) => ({
                                    ...prev,
                                    unlockedBlackFileIds: [
                                      ...(prev.unlockedBlackFileIds || []),
                                      bf.id,
                                    ],
                                  }));
                                }}
                                className="px-2 py-0.5 text-[10px] font-bold bg-slate-900 text-white rounded flex items-center gap-1"
                              >
                                <Unlock className="w-3 h-3" />
                                Declassify
                              </button>
                            )}
                          </div>
                          <div className="font-semibold text-stone-900">{bf.subject}</div>
                          <div className="text-[11px] text-stone-700 leading-relaxed">
                            {unlocked ? bf.revealedContent : bf.redactedSummary}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Sovereign Banknote Preview */}
                  <BanknotePreview note={worldSystems.banknoteDesign} project={project} />
                </div>
              )}

              {/* CONSPIRACY CORKBOARD */}
              {dropTab === 'corkboard' && (
                <div className="space-y-3">
                  <div className="text-xs font-bold text-slate-800">
                    Investigative & Strategy Corkboard
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={corkDraft}
                      onChange={(e) => setCorkDraft(e.target.value)}
                      placeholder="Pin a note or suspicion..."
                      className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!corkDraft.trim()) return;
                        setState((prev) => ({
                          ...prev,
                          corkboardNotes: [corkDraft.trim(), ...(prev.corkboardNotes || [])],
                        }));
                        setCorkDraft('');
                      }}
                      className="px-3 py-1.5 text-xs font-semibold bg-amber-700 text-white rounded-lg flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Pin
                    </button>
                  </div>
                  {(state.corkboardNotes || []).length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">
                      No notes pinned yet. Track leaks, blackmail, or election targets here.
                    </p>
                  ) : (
                    (state.corkboardNotes || []).map((note, nIdx) => (
                      <div
                        key={nIdx}
                        className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-xs text-stone-900 flex items-start justify-between gap-2"
                      >
                        <span>{note}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              corkboardNotes: (prev.corkboardNotes || []).filter(
                                (_, idx) => idx !== nIdx,
                              ),
                            }))
                          }
                          className="text-red-700 hover:text-red-900"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {dropTab === 'records' && (
                <div className="space-y-4">
                  {/* Political Compass & Medals Summary */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5" />
                        Your Reign So Far
                      </span>
                      <button
                        type="button"
                        onClick={() => setLegacyOpen(true)}
                        className="text-[11px] font-semibold text-amber-800 hover:underline"
                      >
                        Open Legacy Card
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 text-[11px] text-center font-mono-tabular">
                      <div className="p-1.5 bg-white rounded border border-slate-200">
                        <div className="text-slate-500">Auth</div>
                        <div className="font-bold">{state.compass?.authority ?? 0}</div>
                      </div>
                      <div className="p-1.5 bg-white rounded border border-slate-200">
                        <div className="text-slate-500">Market</div>
                        <div className="font-bold">{state.compass?.market ?? 0}</div>
                      </div>
                      <div className="p-1.5 bg-white rounded border border-slate-200">
                        <div className="text-slate-500">Reform</div>
                        <div className="font-bold">{state.compass?.reform ?? 0}</div>
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      State Medals Unlocked: {(state.unlockedAchievementIds || []).length} /{' '}
                      {worldSystems.achievements.length}
                    </div>
                  </div>

                  <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" />
                    Decision History
                  </h4>
                  {state.decisionHistory.length === 0 ? (
                    <p className="text-xs text-slate-500">No decisions recorded yet.</p>
                  ) : (
                    state.decisionHistory.map((dec) => (
                      <div
                        key={dec.id}
                        className="p-3 border border-slate-200 rounded-lg space-y-0.5"
                      >
                        <div className="text-xs font-semibold text-slate-900">
                          {dec.summary}
                        </div>
                        {dec.detail && (
                          <div className="text-[11px] text-slate-600">{dec.detail}</div>
                        )}
                        <div className="text-[10px] text-slate-400 uppercase">
                          {dec.category}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {dropTab === 'tasks' && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <ListTodo className="w-3.5 h-3.5" />
                    Active Tasks
                  </h4>
                  {state.tasks.length === 0 ? (
                    <p className="text-xs text-slate-500">All tasks completed.</p>
                  ) : (
                    state.tasks.map((t, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 p-2.5 border border-slate-200 rounded-lg text-xs"
                      >
                        <span>{t}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              tasks: prev.tasks.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-emerald-700 hover:text-emerald-900"
                          title="Mark complete"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {project.dropMenu.customCompartments
                .filter((c) => c.id === dropTab)
                .map((comp) => (
                  <div key={comp.id} className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-900">{comp.name}</h4>
                    <p className="text-xs text-slate-600">{comp.description}</p>
                    <div className="space-y-2">
                      {comp.notes.map((n, i) => (
                        <div
                          key={i}
                          className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800"
                        >
                          {n}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

              {/* PARLIAMENT FLOOR & CONSTITUTIONAL REFORM DRAWER */}
              {dropTab === 'parliament' && (() => {
                const activeParties = existingOrganisations.filter(
                  (o) => o.orgType === 'Political Party' && o.status === 'Active' && (o.seats ?? 0) > 0,
                );
                const totalSeats = activeParties.reduce((s, p) => s + (p.seats ?? 0), 0);
                const clauses = state.constitutionalClauses && state.constitutionalClauses.length > 0
                  ? state.constitutionalClauses
                  : worldSystems.constitutionalClauses || [];

                const runFloorVote = (
                  title: string,
                  billType: 'Statute' | 'Constitutional Amendment',
                  requiredPct: number,
                  clauseId?: string,
                ) => {
                  const cleanTitle = title.trim() || 'Parliamentary Resolution';
                  const partyVotes = (
                    activeParties.length > 0
                      ? activeParties
                      : [
                          { id: 'gov_bench', name: 'Governing Bench', seats: 56, partyColor: '#0F766E', headCharacterId: state.characters[0]?.id },
                          { id: 'opp_bench', name: 'Opposition Caucus', seats: 44, partyColor: '#991B1B' },
                        ]
                  ).map((party, idx) => {
                    const seats = party.seats ?? 10;
                    const isPlayerLeader = party.headCharacterId === '__player__';
                    const leader =
                      party.headCharacterId && !isPlayerLeader
                        ? state.characters.find((c) => c.id === party.headCharacterId)
                        : undefined;
                    const leaderLoyalty = isPlayerLeader ? 85 : Number(leader?.stats?.Loyalty ?? 50);
                    const isGoverning =
                      idx === 0 ||
                      isPlayerLeader ||
                      Boolean(leader && leader.status === 'Active' && leaderLoyalty >= 50);
                    let score = isGoverning ? 68 : 34;
                    if (billWhipStance === 'compromise') score += isGoverning ? 8 : 22;
                    if (billWhipStance === 'pressure') score += isGoverning ? 18 : -10;
                    if (billWhipStance === 'concession') score += isGoverning ? -4 : 30;
                    if (billType === 'Constitutional Amendment') score -= 8;

                    const vote: 'Aye' | 'Nay' | 'Abstain' =
                      score >= 55 ? 'Aye' : score >= 44 ? 'Abstain' : 'Nay';
                    return {
                      name: party.name,
                      color: party.partyColor || '#334155',
                      seats,
                      vote,
                    };
                  });

                  const ayes = partyVotes.filter((v) => v.vote === 'Aye').reduce((s, v) => s + v.seats, 0);
                  const nays = partyVotes.filter((v) => v.vote === 'Nay').reduce((s, v) => s + v.seats, 0);
                  const abstains = partyVotes.filter((v) => v.vote === 'Abstain').reduce((s, v) => s + v.seats, 0);
                  const seatDenominator = Math.max(1, ayes + nays);
                  const passed = (ayes / seatDenominator) * 100 >= requiredPct;

                  playSoundEffect(passed ? 'gavel' : 'stamp', state.soundEnabled ?? true);
                  setLastVoteBreakdown({
                    title: cleanTitle,
                    billType,
                    requiredPct,
                    ayes,
                    nays,
                    abstains,
                    passed,
                    parties: partyVotes,
                  });

                  const currPage = project.pages.find((p) => p.id === state.currentPageId);
                  setState((prev) => {
                    const nextClauses = clauseId && passed
                      ? (prev.constitutionalClauses && prev.constitutionalClauses.length > 0
                          ? prev.constitutionalClauses
                          : clauses
                        ).map((cl) =>
                          cl.id === clauseId
                            ? {
                                ...cl,
                                currentText: cl.proposedText,
                                amendedCount: (cl.amendedCount || 0) + 1,
                              }
                            : cl,
                        )
                      : prev.constitutionalClauses;

                    const nextCodex = [...prev.codexEntries];
                    if (passed) {
                      const statuteIdx = nextCodex.findIndex((e) => e.id === 'cdx_enacted_statutes');
                      const entryLine = `${billType === 'Constitutional Amendment' ? 'AMENDMENT' : 'STATUTE'}: ${cleanTitle} (${ayes} Aye / ${nays} Nay / ${abstains} Abstain)`;
                      if (statuteIdx >= 0) {
                        nextCodex[statuteIdx] = {
                          ...nextCodex[statuteIdx],
                          content: `${entryLine}\n\n${nextCodex[statuteIdx].content}`,
                        };
                      } else {
                        nextCodex.push({
                          id: 'cdx_enacted_statutes',
                          title: 'Enacted Statutes & Constitutional Amendments',
                          category: 'Constitutional Law',
                          linkedType: 'custom',
                          content: entryLine,
                          visible: true,
                          amendments: [],
                        });
                      }
                    }

                    return {
                      ...prev,
                      constitutionalClauses: nextClauses,
                      codexEntries: nextCodex,
                      enactedBills: [
                        {
                          id: uid('bill'),
                          title: cleanTitle,
                          billType,
                          ayes,
                          nays,
                          abstains,
                          passed,
                          dayNumber: prev.dayCount ?? 0,
                        },
                        ...(prev.enactedBills || []),
                      ],
                      decisionHistory: [
                        {
                          id: uid('dec'),
                          timestamp: Date.now(),
                          pageNumber: currPage?.pageNumber ?? 1,
                          category: 'executive',
                          summary: `${passed ? 'Passed' : 'Defeated'} ${billType}: ${cleanTitle}`,
                          detail: `Roll-call tally: ${ayes} Aye · ${nays} Nay · ${abstains} Abstain (${requiredPct}% threshold)`,
                        },
                        ...prev.decisionHistory,
                      ],
                    };
                  });
                };

                return (
                  <div className="space-y-4">
                    {/* Seat Composition Header */}
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                        <span>Assembly Composition</span>
                        <span className="font-mono-tabular text-slate-600">{totalSeats || 100} Seats</span>
                      </div>
                      {activeParties.length > 0 && (
                        <div className="h-3 w-full rounded-full overflow-hidden bg-slate-200 flex">
                          {activeParties.map((party) => (
                            <div
                              key={party.id}
                              style={{
                                flexGrow: party.seats ?? 0,
                                backgroundColor: party.partyColor || '#334155',
                              }}
                              title={`${party.name}: ${party.seats} seats`}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Floor Vote Simulator */}
                    <div className="p-3 border border-slate-200 rounded-xl space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        <Gavel className="w-4 h-4 text-amber-800" />
                        <span>Table Parliamentary Bill</span>
                      </div>
                      <input
                        type="text"
                        value={billDraftTitle}
                        onChange={(e) => setBillDraftTitle(e.target.value)}
                        placeholder="Bill or resolution title..."
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={billWhipStance}
                          onChange={(e) => setBillWhipStance(e.target.value as 'compromise' | 'pressure' | 'concession')}
                          className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="compromise">Coalition Compromise (Broad Whip)</option>
                          <option value="pressure">Executive Pressure (Party Discipline)</option>
                          <option value="concession">Opposition Concession (Cross-Bench)</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => runFloorVote(billDraftTitle, 'Statute', 50)}
                          className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
                        >
                          Call Vote
                        </button>
                      </div>

                      {lastVoteBreakdown && (
                        <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-900 truncate">{lastVoteBreakdown.title}</span>
                            <span
                              className={`font-semibold px-2 py-0.5 rounded text-[10px] ${
                                lastVoteBreakdown.passed
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {lastVoteBreakdown.passed ? 'PASSED' : 'DEFEATED'} ({lastVoteBreakdown.requiredPct}% req.)
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-700">
                            <span>Aye: {lastVoteBreakdown.ayes}</span>
                            <span>Nay: {lastVoteBreakdown.nays}</span>
                            <span>Abstain: {lastVoteBreakdown.abstains}</span>
                          </div>
                          <div className="space-y-1 pt-1 border-t border-slate-200">
                            {lastVoteBreakdown.parties.map((pv, i) => (
                              <div key={i} className="flex items-center justify-between text-[11px]">
                                <span className="flex items-center gap-1.5 truncate text-slate-700">
                                  <span
                                    className="w-2 h-2 rounded-sm shrink-0"
                                    style={{ backgroundColor: pv.color }}
                                  />
                                  {pv.name} ({pv.seats})
                                </span>
                                <span
                                  className={`font-semibold ${
                                    pv.vote === 'Aye'
                                      ? 'text-emerald-700'
                                      : pv.vote === 'Nay'
                                        ? 'text-red-700'
                                        : 'text-slate-500'
                                  }`}
                                >
                                  {pv.vote}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Constitutional Clauses & Amendments */}
                    {clauses.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-200">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                          <ScrollText className="w-3.5 h-3.5 text-amber-800" />
                          <span>Constitutional Articles &amp; Amendments</span>
                        </div>
                        {clauses.map((clause) => (
                          <div
                            key={clause.id}
                            className="p-2.5 border border-slate-200 rounded-xl bg-slate-50 space-y-1.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-slate-900">
                                {clause.articleNumber}: {clause.title}
                              </span>
                              <span className="text-[10px] font-mono-tabular text-slate-500 shrink-0">
                                {clause.category} · {clause.requiredMajorityPct}% req.
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-700 leading-relaxed">
                              {clause.currentText}
                            </p>
                            {clause.proposedText && clause.proposedText !== clause.currentText && (
                              <div className="pt-1.5 border-t border-slate-200 space-y-1.5">
                                <p className="text-[11px] text-amber-900">
                                  <span className="font-semibold">Proposed Reform:</span> {clause.proposedText}
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    runFloorVote(
                                      `${clause.articleNumber} Reform (${clause.title})`,
                                      'Constitutional Amendment',
                                      clause.requiredMajorityPct,
                                      clause.id,
                                    )
                                  }
                                  className="w-full py-1.5 text-[11px] font-semibold bg-amber-800 hover:bg-amber-900 text-white rounded-lg"
                                >
                                  Put Amendment to Floor Vote ({clause.requiredMajorityPct}%)
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Recent Bills Ledger */}
                    {(state.enactedBills || []).length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-slate-200">
                        <div className="text-xs font-bold text-slate-700">Session Vote Ledger</div>
                        {(state.enactedBills || []).slice(0, 6).map((b) => (
                          <div
                            key={b.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px]"
                          >
                            <span className="truncate font-medium text-slate-800">{b.title}</span>
                            <span
                              className={`font-mono-tabular font-semibold shrink-0 ${
                                b.passed ? 'text-emerald-700' : 'text-red-700'
                              }`}
                            >
                              {b.passed ? 'Passed' : 'Failed'} ({b.ayes}-{b.nays})
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* SPECIAL IN-GAME DECISIONS (EXECUTIVE POWERS) */}
              {dropTab === 'executive' && project.specialDecisions.enabled && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2 text-amber-900">
                    <ShieldAlert className="w-4 h-4" />
                    <span className="text-xs font-bold">
                      Executive & Institutional Powers
                    </span>
                  </div>

                  {/* Create Party / Department / Sub-office */}
                  {(project.specialDecisions.canCreateParty ||
                    project.specialDecisions.canCreateDepartment) && (
                    <div className="p-3 border border-slate-200 rounded-xl space-y-2">
                      <div className="text-xs font-bold text-slate-800">
                        Charter Party, Department or Sub-Office
                      </div>
                      <input
                        type="text"
                        value={execNewOrgName}
                        onChange={(e) => setExecNewOrgName(e.target.value)}
                        placeholder="Institution name"
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      />
                      <select
                        value={execNewOrgType}
                        onChange={(e) => setExecNewOrgType(e.target.value as OrgType)}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      >
                        {project.specialDecisions.canCreateParty && (
                          <option value="Political Party">Political Party</option>
                        )}
                        {project.specialDecisions.canCreateDepartment && (
                          <>
                            <option value="Government Department">
                              Government Department
                            </option>
                            <option value="Sub-Office">Government Agency / Sub-Office</option>
                          </>
                        )}
                      </select>
                      {execNewOrgType === 'Sub-Office' && (
                        <select
                          value={execNewOrgParent}
                          onChange={(e) => setExecNewOrgParent(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                        >
                          <option value="">Parent Department...</option>
                          {existingOrganisations
                            .filter((o) => o.status === 'Active')
                            .map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.name}
                              </option>
                            ))}
                        </select>
                      )}
                      <input
                        type="text"
                        value={execNewOrgDesc}
                        onChange={(e) => setExecNewOrgDesc(e.target.value)}
                        placeholder="Mandate / description"
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!execNewOrgName.trim()) return;
                          setState((prev) =>
                            executeCreateOrganisation(prev, project, {
                              name: execNewOrgName,
                              orgType: execNewOrgType,
                              parentOrgId: execNewOrgParent || undefined,
                              description: execNewOrgDesc,
                            }),
                          );
                          setExecNewOrgName('');
                          setExecNewOrgDesc('');
                        }}
                        className="w-full py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
                      >
                        Issue Charter
                      </button>
                    </div>
                  )}

                  {/* Ban Party / Dissolve Department */}
                  {(project.specialDecisions.canBanParty ||
                    project.specialDecisions.canDissolveDepartment) && (
                    <div className="p-3 border border-slate-200 rounded-xl space-y-2">
                      <div className="text-xs font-bold text-slate-800">
                        Ban Parties or Dissolve Departments
                      </div>
                      {existingOrganisations
                        .filter((o) => o.status === 'Active')
                        .map((o) => {
                          const canBan =
                            o.orgType === 'Political Party' &&
                            project.specialDecisions.canBanParty;
                          const canDissolve =
                            o.orgType !== 'Political Party' &&
                            project.specialDecisions.canDissolveDepartment;
                          if (!canBan && !canDissolve) return null;
                          return (
                            <div
                              key={o.id}
                              className="flex items-center justify-between gap-2 text-xs py-1"
                            >
                              <span className="truncate">{o.name}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setState((prev) =>
                                    executeBanOrDissolveOrganisation(
                                      prev,
                                      project,
                                      o.id,
                                      canBan ? 'Banned' : 'Dissolved',
                                    ),
                                  )
                                }
                                className="px-2 py-1 text-[11px] font-semibold bg-red-700 text-white rounded"
                              >
                                {canBan ? 'Ban' : 'Dissolve'}
                              </button>
                            </div>
                          );
                        })}
                    </div>
                  )}

                  {/* Merge Departments */}
                  {project.specialDecisions.canMergeDepartments && (
                    <div className="p-3 border border-slate-200 rounded-xl space-y-2">
                      <div className="text-xs font-bold text-slate-800">
                        Merge Departments & Agencies
                      </div>
                      <select
                        value={execMergeSource}
                        onChange={(e) => setExecMergeSource(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      >
                        <option value="">Source to absorb...</option>
                        {existingOrganisations
                          .filter((o) => o.status === 'Active')
                          .map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.name}
                            </option>
                          ))}
                      </select>
                      <select
                        value={execMergeTarget}
                        onChange={(e) => setExecMergeTarget(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      >
                        <option value="">Target institution (Active or Merger-Only)...</option>
                        {state.organisations
                          .filter(
                            (o) =>
                              o.id !== execMergeSource &&
                              (o.status === 'Active' ||
                                o.status === 'Dormant' ||
                                o.onlyForMerger),
                          )
                          .map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.name}
                              {o.status === 'Dormant' || o.onlyForMerger
                                ? ' (Merger-Only Target)'
                                : ''}
                            </option>
                          ))}
                      </select>
                      <input
                        type="text"
                        value={execMergeName}
                        onChange={(e) => setExecMergeName(e.target.value)}
                        placeholder="Merged name (optional)"
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!execMergeSource || !execMergeTarget) return;
                          setState((prev) =>
                            executeMergeOrganisations(
                              prev,
                              project,
                              execMergeSource,
                              execMergeTarget,
                              execMergeName,
                            ),
                          );
                          setExecMergeSource('');
                          setExecMergeTarget('');
                          setExecMergeName('');
                        }}
                        className="w-full py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
                      >
                        Execute Merger
                      </button>
                    </div>
                  )}

                  {/* Merge or Abolish Buildings & Sites */}
                  {(project.specialDecisions.canMergeDepartments ||
                    project.specialDecisions.canDissolveDepartment) &&
                    runtimeLocations.length > 0 && (
                      <div className="p-3 border border-slate-200 rounded-xl space-y-2.5">
                        <div className="text-xs font-bold text-slate-800">
                          Merge or Abolish Buildings &amp; Sites
                        </div>
                        {project.specialDecisions.canMergeDepartments && (
                          <div className="space-y-1.5 pb-2 border-b border-slate-100">
                            <select
                              value={execLocSource}
                              onChange={(e) => setExecLocSource(e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                            >
                              <option value="">Source building/site to merge...</option>
                              {existingLocations.map((l) => (
                                <option key={l.id} value={l.id}>
                                  {l.name} ({l.level})
                                </option>
                              ))}
                            </select>
                            <select
                              value={execLocTarget}
                              onChange={(e) => setExecLocTarget(e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                            >
                              <option value="">Target building/site (Active or Merger-Only)...</option>
                              {runtimeLocations
                                .filter(
                                  (l) =>
                                    l.id !== execLocSource &&
                                    ((l.status || 'Active') === 'Active' ||
                                      l.status === 'Dormant' ||
                                      l.onlyForMerger),
                                )
                                .map((l) => (
                                  <option key={l.id} value={l.id}>
                                    {l.name}
                                    {l.status === 'Dormant' || l.onlyForMerger
                                      ? ' (Merger-Only Target)'
                                      : ''}
                                  </option>
                                ))}
                            </select>
                            <input
                              type="text"
                              value={execLocName}
                              onChange={(e) => setExecLocName(e.target.value)}
                              placeholder="Merged building/site name (optional)"
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!execLocSource || !execLocTarget) return;
                                setState((prev) =>
                                  executeMergeLocations(
                                    prev,
                                    project,
                                    execLocSource,
                                    execLocTarget,
                                    execLocName,
                                  ),
                                );
                                setExecLocSource('');
                                setExecLocTarget('');
                                setExecLocName('');
                              }}
                              className="w-full py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
                            >
                              Merge Buildings / Sites
                            </button>
                          </div>
                        )}
                        {project.specialDecisions.canDissolveDepartment &&
                          existingLocations.length > 0 && (
                            <div className="space-y-1 max-h-36 overflow-y-auto">
                              {existingLocations.map((loc) => (
                                <div
                                  key={loc.id}
                                  className="flex items-center justify-between gap-2 text-xs py-1"
                                >
                                  <span className="truncate">
                                    {loc.name}{' '}
                                    <span className="text-[10px] text-slate-400">
                                      ({loc.level})
                                    </span>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setState((prev) =>
                                        executeAbolishLocation(prev, project, loc.id),
                                      )
                                    }
                                    className="px-2 py-0.5 text-[11px] font-semibold bg-red-700 text-white rounded shrink-0"
                                  >
                                    Abolish
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                      </div>
                    )}

                  {/* Alter Characters (Hire, Fire, Promote, Demote, Reassign, Kill) */}
                  <div className="p-3 border border-slate-200 rounded-xl space-y-2.5">
                    <div className="text-xs font-bold text-slate-800">
                      Personnel Decisions (Synced with Codex & Offices)
                    </div>
                    {project.specialDecisions.canHireCharacter && (
                      <div className="p-2 bg-slate-50 rounded-lg space-y-1.5">
                        <input
                          type="text"
                          value={execHireName}
                          onChange={(e) => setExecHireName(e.target.value)}
                          placeholder="Appoint new official name"
                          className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                        />
                        <input
                          type="text"
                          value={execHireRole}
                          onChange={(e) => setExecHireRole(e.target.value)}
                          placeholder="Title / Role"
                          className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                        />
                        <select
                          value={execHireOrg}
                          onChange={(e) => {
                            setExecHireOrg(e.target.value);
                            setExecHireOfficeId('');
                          }}
                          className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                        >
                          <option value="">Assign to Institution...</option>
                          {existingOrganisations
                            .filter((o) => o.status === 'Active')
                            .map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.name}
                              </option>
                            ))}
                        </select>
                        {(() => {
                          const selectedOrgObj = state.organisations.find((o) => o.id === execHireOrg);
                          if (!selectedOrgObj?.offices?.length) return null;
                          return (
                            <select
                              value={execHireOfficeId}
                              onChange={(e) => {
                                const oid = e.target.value;
                                setExecHireOfficeId(oid);
                                const off = selectedOrgObj.offices?.find((x) => x.id === oid);
                                if (off && !execHireRole.trim()) {
                                  setExecHireRole(formatOfficeTitle(off));
                                }
                              }}
                              className="w-full px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                            >
                              <option value="">Select Specific Office Seat (optional)...</option>
                              {selectedOrgObj.offices.map((off) => {
                                const held = (state.staffAssignments || []).filter(
                                  (a) =>
                                    a.organisationId === selectedOrgObj.id &&
                                    a.officeId === off.id &&
                                    a.status === 'Active',
                                ).length;
                                const isFull = off.maxHolders !== null && held >= off.maxHolders;
                                return (
                                  <option
                                    key={off.id}
                                    value={off.id}
                                    disabled={!off.availableForAppointments || (isFull && off.maxHolders !== 1)}
                                  >
                                    {formatOfficeTitle(off)} ({off.maxHolders ? `${held}/${off.maxHolders}` : `${held}`}{!off.availableForAppointments ? ' · Closed' : isFull ? ' · Full' : ''})
                                  </option>
                                );
                              })}
                            </select>
                          );
                        })()}
                        <button
                          type="button"
                          onClick={() => {
                            if (!execHireName.trim()) return;
                            const newChar: Character = {
                              id: uid('char'),
                              name: execHireName.trim(),
                              role: execHireRole.trim() || 'Appointed Official',
                              gender: 'Female',
                              extraDetails: 'Appointed during term.',
                              folder: 'Cabinet',
                              colorBg: '#1E293B',
                              colorText: '#F8FAFC',
                              colorAccent: '#D97706',
                              status: 'Active',
                              canBeReassigned: true,
                              canBeFired: true,
                              stats: { Loyalty: 65 },
                            };
                            setState((prev) =>
                              executeAlterCharacter(
                                { ...prev, characters: [...prev.characters, newChar] },
                                project,
                                newChar.id,
                                'hire',
                                {
                                  newOrgId: execHireOrg || undefined,
                                  officeId: execHireOfficeId || undefined,
                                },
                              ),
                            );
                            setExecHireName('');
                            setExecHireRole('');
                            setExecHireOfficeId('');
                          }}
                          className="w-full py-1 text-xs font-semibold bg-slate-900 text-white rounded"
                        >
                          Hire / Appoint
                        </button>
                      </div>
                    )}

                    {state.characters.map((ch) => (
                      <div
                        key={ch.id}
                        className="p-2 border border-slate-200 rounded-lg space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold">{ch.name}</span>
                          <span className="text-[11px] text-slate-500">{ch.status}</span>
                        </div>
                        <div className="text-[11px] text-slate-600">{ch.role}</div>
                        <div className="flex flex-wrap gap-1">
                          {project.specialDecisions.canPromoteDemoteCharacter &&
                            ch.status === 'Active' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setState((prev) =>
                                      executeAlterCharacter(
                                        prev,
                                        project,
                                        ch.id,
                                        'promote',
                                        { newRole: `Senior ${ch.role}` },
                                      ),
                                    )
                                  }
                                  className="px-2 py-0.5 text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200 rounded"
                                >
                                  Promote
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setState((prev) =>
                                      executeAlterCharacter(
                                        prev,
                                        project,
                                        ch.id,
                                        'demote',
                                        { newRole: `Junior ${ch.role}` },
                                      ),
                                    )
                                  }
                                  className="px-2 py-0.5 text-[11px] bg-slate-100 text-slate-700 border border-slate-200 rounded"
                                >
                                  Demote
                                </button>
                              </>
                            )}
                          {project.specialDecisions.canReassignCharacter &&
                            ch.canBeReassigned &&
                            ch.status === 'Active' && (
                              <select
                                value=""
                                onChange={(e) => {
                                  if (!e.target.value) return;
                                  const [orgId, officeId] = e.target.value.split('::');
                                  setState((prev) =>
                                    executeAlterCharacter(
                                      prev,
                                      project,
                                      ch.id,
                                      'reassign',
                                      { newOrgId: orgId, officeId: officeId || undefined },
                                    ),
                                  );
                                }}
                                className="px-1.5 py-0.5 text-[11px] bg-white border border-slate-300 rounded max-w-[180px]"
                              >
                                <option value="">Reassign to...</option>
                                {existingOrganisations
                                  .filter((o) => o.status === 'Active')
                                  .map((o) =>
                                    o.offices && o.offices.length > 0 ? (
                                      <optgroup key={o.id} label={o.name}>
                                        <option value={o.id}>{o.name} (General Staff)</option>
                                        {o.offices
                                          .filter((off) => off.availableForAppointments)
                                          .map((off) => {
                                            const held = (state.staffAssignments || []).filter(
                                              (a) =>
                                                a.organisationId === o.id &&
                                                a.officeId === off.id &&
                                                a.status === 'Active',
                                            ).length;
                                            const isFull =
                                              off.maxHolders !== null &&
                                              off.maxHolders !== 1 &&
                                              held >= off.maxHolders;
                                            return (
                                              <option
                                                key={off.id}
                                                value={`${o.id}::${off.id}`}
                                                disabled={isFull}
                                              >
                                                {formatOfficeTitle(off)} ({off.maxHolders ? `${held}/${off.maxHolders}` : `${held}`})
                                              </option>
                                            );
                                          })}
                                      </optgroup>
                                    ) : (
                                      <option key={o.id} value={o.id}>
                                        {o.name}
                                      </option>
                                    ),
                                  )}
                              </select>
                            )}
                          {project.specialDecisions.canFireCharacter &&
                            ch.canBeFired &&
                            ch.status === 'Active' && (
                              <button
                                type="button"
                                onClick={() =>
                                  setState((prev) =>
                                    executeAlterCharacter(prev, project, ch.id, 'fire'),
                                  )
                                }
                                className="px-2 py-0.5 text-[11px] bg-amber-50 text-amber-900 border border-amber-200 rounded"
                              >
                                Fire
                              </button>
                            )}
                          {project.specialDecisions.canKillCharacter &&
                            ch.status !== 'Deceased' && (
                              <button
                                type="button"
                                onClick={() =>
                                  setState((prev) =>
                                    executeAlterCharacter(prev, project, ch.id, 'kill'),
                                  )
                                }
                                className="px-2 py-0.5 text-[11px] bg-red-50 text-red-800 border border-red-200 rounded"
                              >
                                Eliminate
                              </button>
                            )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* SETTINGS MODAL */}
      {settingsOpen && (
        <div
          onClick={() => setSettingsOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white text-slate-900 rounded-2xl border border-slate-200 p-5 space-y-3 my-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Game Settings</h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="p-1 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl cursor-pointer">
              <span className="text-xs font-semibold text-slate-800">
                Word-by-Word Dialogue Reveal
              </span>
              <input
                type="checkbox"
                checked={state.settings.wordByWord}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, wordByWord: e.target.checked },
                  }))
                }
                className="w-4 h-4 accent-slate-900"
              />
            </label>
            <label className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl cursor-pointer">
              <span className="text-xs font-semibold text-slate-800">
                Instant Text (No Motion)
              </span>
              <input
                type="checkbox"
                checked={state.settings.instantText}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, instantText: e.target.checked },
                  }))
                }
                className="w-4 h-4 accent-slate-900"
              />
            </label>
            <label className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl cursor-pointer">
              <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                {state.soundEnabled ?? true ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
                Synthesized Audio Effects
              </span>
              <input
                type="checkbox"
                checked={state.soundEnabled ?? true}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, soundEnabled: e.target.checked }))
                }
                className="w-4 h-4 accent-slate-900"
              />
            </label>
            <label className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl cursor-pointer">
              <span className="text-xs font-semibold text-slate-800">
                Show Choice Tone Hints
              </span>
              <input
                type="checkbox"
                checked={state.showHints ?? true}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, showHints: e.target.checked }))
                }
                className="w-4 h-4 accent-slate-900"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Reading Theme</span>
              <select
                value={activeTheme}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    readingTheme: e.target.value as ReadingThemeMode,
                  }))
                }
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-xl bg-white"
              >
                <option value="editorial">Editorial Paper</option>
                <option value="dyslexia">Warm Dyslexia-Friendly</option>
                <option value="high_contrast">High Contrast Ink</option>
                <option value="bunker_dark">Situation Room Dark</option>
              </select>
            </label>

            {/* Multi-Slot Local Save Archive */}
            <div className="p-3 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <Save className="w-3.5 h-3.5" />
                  Save Archive Slots
                </span>
                {worldSystems.playerExperience.ironmanMode && (
                  <span className="text-[10px] text-red-700 uppercase">Ironman Locked</span>
                )}
              </div>
              {worldSystems.playerExperience.ironmanMode ? (
                <p className="text-[11px] text-slate-500">
                  Ironman Mode is enabled for this campaign — manual save slots are disabled.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-1.5">
                  {[1, 2, 3].map((slot) => {
                    const key = `chancery_slot_${project.id}_${slot}`;
                    const hasData = typeof window !== 'undefined' && !!localStorage.getItem(key);
                    return (
                      <div key={slot} className="p-2 border border-slate-200 rounded-lg space-y-1 text-center">
                        <div className="text-[10px] font-bold text-slate-700">Slot {slot}</div>
                        <button
                          type="button"
                          onClick={() => {
                            localStorage.setItem(key, JSON.stringify(state));
                            setSlotNotice(`Saved Slot ${slot}`);
                          }}
                          className="w-full py-1 text-[10px] font-semibold bg-slate-900 text-white rounded"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          disabled={!hasData}
                          onClick={() => {
                            const raw = localStorage.getItem(key);
                            if (raw) {
                              setState(JSON.parse(raw));
                              setSlotNotice(`Loaded Slot ${slot}`);
                              setSettingsOpen(false);
                            }
                          }}
                          className="w-full py-1 text-[10px] font-semibold bg-slate-100 text-slate-800 rounded disabled:opacity-40"
                        >
                          Load
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
              {slotNotice && (
                <div className="text-[11px] font-semibold text-emerald-700">{slotNotice}</div>
              )}
            </div>

            {/* Playtest Debugger (Editor Mode Only) */}
            {onExitToEditor && (
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="text-[11px] font-bold text-amber-900 uppercase">
                  Studio Playtest Debugger
                </div>
                <select
                  value={state.currentPageId}
                  onChange={(e) => {
                    setState((prev) =>
                      navigateToPage(e.target.value, { ...prev, prologueDone: true }),
                    );
                    setSettingsOpen(false);
                  }}
                  className="w-full px-2 py-1.5 text-xs bg-white border border-amber-300 rounded-lg"
                >
                  {project.pages.map((p) => (
                    <option key={p.id} value={p.id}>
                      Jump to Page #{p.pageNumber}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-1.5">
                  {project.variables.slice(0, 4).map((v) => (
                    <div key={v.id} className="flex items-center justify-between bg-white px-2 py-1 rounded border border-amber-200 text-[11px]">
                      <span className="truncate">{v.name}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              variables: {
                                ...prev.variables,
                                [v.id]: Number(prev.variables[v.id] ?? 0) - 10,
                              },
                            }))
                          }
                          className="px-1 bg-slate-100 rounded"
                        >
                          -
                        </button>
                        <span className="font-mono-tabular font-bold">
                          {String(state.variables[v.id] ?? v.initialValue)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setState((prev) => ({
                              ...prev,
                              variables: {
                                ...prev.variables,
                                [v.id]: Number(prev.variables[v.id] ?? 0) + 10,
                              },
                            }))
                          }
                          className="px-1 bg-slate-100 rounded"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {canPlayerCustomizeAnything && (
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  setEditPlayerModalOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Customize Your Character
              </button>
            )}
            <button
              type="button"
              onClick={handleRestart}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart Campaign
            </button>
            {onExitToEditor && (
              <button
                type="button"
                onClick={onExitToEditor}
                className="w-full py-2.5 text-xs font-semibold bg-slate-900 text-white rounded-xl"
              >
                Return to Editor
              </button>
            )}
          </div>
        </div>
      )}

      {/* MORE MENU MODAL (Codex, Reports, Legacy, Exit) */}
      {moreOpen && (
        <div
          onClick={() => setMoreOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 p-5 space-y-2.5"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">More</h3>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="p-1 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                setCodexOpen(true);
              }}
              className="w-full flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-900"
            >
              <BookOpen className="w-4 h-4" />
              Open State Codex & Constitutional Law
            </button>
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                setLegacyOpen(true);
              }}
              className="w-full flex items-center gap-2.5 p-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-950"
            >
              <Award className="w-4 h-4" />
              Reign Legacy, Compass & Medals
            </button>
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                setFooterInboxType('report');
              }}
              className="w-full flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-900"
            >
              <FileText className="w-4 h-4" />
              View Reports ({unreadByType.report.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                setFooterInboxType('newspaper');
              }}
              className="w-full flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-900"
            >
              <Newspaper className="w-4 h-4" />
              Newspapers & Broadcasts ({unreadByType.newspaper.length})
            </button>
            {onExitToEditor && (
              <button
                type="button"
                onClick={onExitToEditor}
                className="w-full flex items-center gap-2.5 p-3 rounded-xl bg-slate-900 text-white text-xs font-semibold"
              >
                <Gavel className="w-4 h-4" />
                Return to Editor Studio
              </button>
            )}
          </div>
        </div>
      )}

      {/* LEGACY REPORT & POLITICAL COMPASS MODAL */}
      {legacyOpen && (
        <div
          onClick={() => setLegacyOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#FAF7F0] text-stone-900 rounded-2xl border-2 border-stone-400 p-6 space-y-4 shadow-2xl my-auto"
          >
            <div className="flex items-start justify-between gap-2 border-b border-stone-300 pb-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-amber-800">
                  State Historical Assessment
                </div>
                <h3 className="font-display text-xl font-bold">
                  {worldSystems.endings.find((e) => e.id === state.triggeredEndingId)
                    ?.title || `${state.playerName} — Reign in Progress`}
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  {worldSystems.endings.find((e) => e.id === state.triggeredEndingId)
                    ?.subtitle ||
                    `${calendarInfo.dateLabel} · ${state.decisionHistory.length} executive acts recorded`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLegacyOpen(false)}
                className="p-1 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <NationalFlagPreview
                flag={worldSystems.nationalFlag}
                customIcons={project.customIcons}
                className="w-full h-28"
              />
              {/* 2D Compass SVG */}
              <div className="p-2 bg-white rounded-xl border border-stone-300">
                <div className="text-[10px] font-bold uppercase text-center text-stone-500 mb-1">
                  Political Compass
                </div>
                <svg viewBox="0 0 120 120" className="w-28 h-28 mx-auto">
                  <rect x="10" y="10" width="100" height="100" fill="#F8FAFC" stroke="#CBD5E1" />
                  <line x1="60" y1="10" x2="60" y2="110" stroke="#94A3B8" strokeDasharray="2 2" />
                  <line x1="10" y1="60" x2="110" y2="60" stroke="#94A3B8" strokeDasharray="2 2" />
                  <text x="60" y="8" fontSize="6" textAnchor="middle" fill="#475569">Authority</text>
                  <text x="60" y="118" fontSize="6" textAnchor="middle" fill="#475569">Liberty</text>
                  <circle
                    cx={Math.max(15, Math.min(105, 60 + (state.compass?.market ?? 0) * 1.2))}
                    cy={Math.max(15, Math.min(105, 60 - (state.compass?.authority ?? 0) * 1.2))}
                    r="5"
                    fill="#B45309"
                  />
                </svg>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-stone-800">
                State Medals & Achievements ({(state.unlockedAchievementIds || []).length}/
                {worldSystems.achievements.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {worldSystems.achievements.map((ach) => {
                  const unlocked = (state.unlockedAchievementIds || []).includes(ach.id);
                  return (
                    <div
                      key={ach.id}
                      className={`p-2.5 rounded-lg border flex items-center gap-2.5 text-xs ${
                        unlocked
                          ? 'bg-amber-50 border-amber-400 text-stone-900'
                          : 'bg-stone-100 border-stone-200 text-stone-400'
                      }`}
                    >
                      <GameIcon
                        iconId={ach.iconId}
                        customIcons={project.customIcons}
                        className="w-5 h-5 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold truncate">{ach.title}</div>
                        <div className="text-[10px] truncate">{ach.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {((state.staffAssignments || []).some((a) => a.status === 'Active') ||
              (state.enactedBills || []).length > 0) && (
              <div className="p-3 bg-white border border-stone-300 rounded-xl space-y-2">
                <div className="text-xs font-bold text-stone-800">
                  Institutional &amp; Legislative Epitaph
                </div>
                {(state.staffAssignments || []).filter((a) => a.status === 'Active').length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                      Serving Officeholders
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[11px] text-stone-700">
                      {(state.staffAssignments || [])
                        .filter((a) => a.status === 'Active')
                        .slice(0, 6)
                        .map((a) => {
                          const holderLabel =
                            a.characterId === '__player__'
                              ? `${state.playerName || project.playerCharacter.defaultName} (You)`
                              : state.characters.find((c) => c.id === a.characterId)?.name ||
                                'Official';
                          return (
                            <span key={a.id} className="bg-stone-100 px-2 py-0.5 rounded">
                              {holderLabel} · {a.roleTitle}
                            </span>
                          );
                        })}
                    </div>
                  </div>
                )}
                {(state.enactedBills || []).length > 0 && (
                  <div className="space-y-1 pt-1 border-t border-stone-200">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                      Parliamentary Record ({(state.enactedBills || []).filter((b) => b.passed).length} Passed)
                    </div>
                    <div className="space-y-0.5 text-[11px] text-stone-700">
                      {(state.enactedBills || []).slice(0, 4).map((b) => (
                        <div key={b.id} className="flex justify-between gap-2">
                          <span className="truncate">{b.title}</span>
                          <span className="font-mono-tabular shrink-0">
                            {b.passed ? 'Passed' : 'Defeated'} ({b.ayes}-{b.nays})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setLegacyOpen(false)}
              className="w-full py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl"
            >
              Close Assessment
            </button>
          </div>
        </div>
      )}

      {/* CODEX READER MODAL */}
      {codexOpen && (
        <div
          onClick={() => setCodexOpen(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#FAF7F0] text-stone-900 rounded-2xl border border-stone-300 p-5 space-y-4 max-h-[85vh] flex flex-col"
          >
            <div className="flex items-center justify-between pb-2 border-b border-stone-300">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-stone-700" />
                <h3 className="font-display text-lg font-bold text-stone-900">
                  Codex & State Archives
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCodexOpen(false)}
                className="p-1 text-stone-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {[
                'All',
                'Executive',
                'Legislative',
                'Judicial',
                'Security',
                'Monarchy',
                'Political Parties',
                'NGOs & Business',
                'Locations',
                'Characters',
                'Constitutional Law',
                'Lore',
              ].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCodexCategory(cat)}
                  className={`px-2.5 py-1 text-xs rounded-md whitespace-nowrap ${
                    codexCategory === cat
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'bg-white border border-stone-300 text-stone-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {visibleCodex.length === 0 ? (
                <p className="text-xs text-stone-500 py-8 text-center">
                  No unlocked entries in this category yet.
                </p>
              ) : (
                visibleCodex.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-4 bg-white border border-stone-200 rounded-xl space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-sm font-bold text-stone-900">
                        {entry.title}
                      </h4>
                      <span className="text-[11px] text-stone-500">{entry.category}</span>
                    </div>
                    <p className="text-xs text-stone-700 whitespace-pre-line leading-relaxed">
                      {entry.content}
                    </p>
                    {entry.amendments
                      .filter(
                        (a) =>
                          !a.triggerPageNumber ||
                          state.visitedPageNumbers.includes(a.triggerPageNumber),
                      )
                      .map((amd) => (
                        <div
                          key={amd.id}
                          className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg text-xs"
                        >
                          <div className="font-bold text-amber-900">
                            [{amd.actionType}] {amd.title}
                          </div>
                          <div className="text-stone-700 mt-0.5">{amd.text}</div>
                        </div>
                      ))}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* PLAYER SELF-CUSTOMIZATION MODAL (MID-CAMPAIGN) */}
      {editPlayerModalOpen && (
        <div
          onClick={() => setEditPlayerModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white text-slate-900 rounded-2xl border border-slate-200 p-5 space-y-4 shadow-2xl my-auto"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">
                Customize Your Character
              </h3>
              <button
                type="button"
                onClick={() => setEditPlayerModalOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3.5">
              <div
                className="w-14 h-14 rounded-xl border-2 shrink-0 flex items-center justify-center text-lg font-black"
                style={{
                  backgroundColor: project.playerCharacter.colorBg || '#0F172A',
                  color: project.playerCharacter.colorText || '#F8FAFC',
                  borderColor: project.playerCharacter.colorAccent || '#D97706',
                }}
              >
                {(state.playerName || project.playerCharacter.defaultName || 'P')
                  .split(/\s+/)
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {state.playerName || project.playerCharacter.defaultName}
                </div>
                <div className="text-xs font-semibold text-amber-800">
                  {playerRankDisplay}
                </div>
              </div>
            </div>

            {project.prologue.allowCustomName && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">Name</span>
                <input
                  type="text"
                  value={state.playerName}
                  onChange={(e) =>
                    setState((prev) => ({ ...prev, playerName: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </label>
            )}

            {(project.prologue.allowCustomGenderRole ?? true) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Title / Office
                  </span>
                  <input
                    type="text"
                    value={playerRoleDisplay}
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, playerRole: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </label>
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-700 block">
                    Gender
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden bg-slate-50">
                    {(['Female', 'Male'] as Gender[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() =>
                          setState((prev) => ({ ...prev, playerGender: g }))
                        }
                        className={`px-3 py-1.5 text-xs font-semibold ${
                          playerGenderDisplay === g
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {project.prologue.allowCustomBio && (
              <>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Biography
                  </span>
                  <textarea
                    rows={2}
                    value={state.playerBio}
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, playerBio: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Afflictions &amp; Affiliations
                  </span>
                  <input
                    type="text"
                    value={state.playerAfflictions}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        playerAfflictions: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </label>
              </>
            )}

            <button
              type="button"
              onClick={() => setEditPlayerModalOpen(false)}
              className="w-full py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* IN-GAME STATECRAFT FIELD TABLET / DISPATCH DEVICE */}
      {deviceOpen && (
        <div
          onClick={() => setDeviceOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-slate-900 rounded-3xl border-4 border-slate-700 p-2 sm:p-3 shadow-2xl my-auto max-h-[92vh] flex flex-col"
          >
            {/* Device Screen */}
            <div className="bg-[#F6F3EC] text-slate-900 rounded-2xl overflow-hidden flex flex-col flex-1 min-h-0">
              {/* Top Bezel Bar */}
              <div className="px-4 py-3 bg-slate-950 text-stone-100 flex items-center justify-between gap-4 border-b border-slate-800">
                <div className="flex items-center gap-3 min-w-0">
                  <NationalFlagPreview
                    flag={worldSystems.nationalFlag}
                    customIcons={project.customIcons}
                    className="w-11 h-7 shrink-0 rounded-sm"
                  />
                  {worldSystems.nationalFlag.coatOfArmsUrl && (
                    <img
                      src={worldSystems.nationalFlag.coatOfArmsUrl}
                      alt="Coat of Arms"
                      className="w-8 h-8 object-contain shrink-0 bg-white/10 rounded p-0.5"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">
                      {countryStats?.officialTitle || worldSystems.nationalFlag.countryName}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      Capital: {countryStats?.capitalCity || 'Capital'} · {calendarInfo.dateLabel}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeviceOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                >
                  Close Device
                </button>
              </div>

              {/* Segmented Navigation Tabs */}
              <div className="px-4 py-2 bg-stone-200/80 border-b border-stone-300 flex items-center gap-1.5 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setDeviceTab('country')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                    deviceTab === 'country'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white/70 text-slate-700 hover:bg-white'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  Country Stats
                </button>
                <button
                  type="button"
                  onClick={() => setDeviceTab('areas')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                    deviceTab === 'areas'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white/70 text-slate-700 hover:bg-white'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Areas &amp; Pictures ({combinedAreasList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDeviceTab('atlas')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                    deviceTab === 'atlas'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white/70 text-slate-700 hover:bg-white'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  {effectiveMapEnabled ? 'Interactive Atlas' : 'Atlas (Offline)'}
                </button>
              </div>

              {/* Screen Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
                {deviceTab === 'country' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
                      <div className="p-4 bg-white border border-stone-300 rounded-xl flex flex-col justify-between gap-3">
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="min-w-0">
                            <div className="text-[11px] font-semibold text-stone-500">
                              National Government
                            </div>
                            <div className="font-display text-lg font-bold text-slate-900 mt-0.5">
                              {countryStats?.officialTitle || worldSystems.nationalFlag.countryName}
                            </div>
                            <div className="text-xs text-stone-600 mt-1">
                              {countryStats?.governmentType || 'Presidential Republic'}
                            </div>
                          </div>
                          {worldSystems.nationalFlag.coatOfArmsUrl && (
                            <img
                              src={worldSystems.nationalFlag.coatOfArmsUrl}
                              alt="National Coat of Arms"
                              className="w-14 h-14 object-contain shrink-0"
                            />
                          )}
                        </div>
                        <div className="pt-2 border-t border-stone-200 space-y-1 text-xs text-stone-700">
                          <div>
                            Capital City: <strong>{countryStats?.capitalCity || '—'}</strong>
                          </div>
                          <div>
                            {countryStats?.headOfStateTitle || 'Head of State'}:{' '}
                            <strong>{countryStats?.headOfState || state.playerName || 'Executive'}</strong>
                          </div>
                          {countryStats?.deputyHeadOfState && (
                            <div className="text-[11px] text-stone-600">
                              {countryStats?.deputyHeadOfStateTitle || 'Deputy Head of State'}:{' '}
                              <strong>{countryStats.deputyHeadOfState}</strong>
                            </div>
                          )}
                          {countryStats?.headOfGovernment && (
                            <div>
                              {countryStats?.headOfGovernmentTitle || 'Chancellor / Head of Gov.'}:{' '}
                              <strong>{countryStats.headOfGovernment}</strong>
                            </div>
                          )}
                          {countryStats?.deputyHeadOfGovernment && (
                            <div className="text-[11px] text-stone-600">
                              {countryStats?.deputyHeadOfGovernmentTitle || 'Deputy Chancellor'}:{' '}
                              <strong>{countryStats.deputyHeadOfGovernment}</strong>
                            </div>
                          )}
                          {(countryStats?.additionalLeaders || []).map((ldr) => (
                            <div key={ldr.id} className="text-[11px] text-stone-600">
                              {ldr.title}: <strong>{ldr.name}</strong>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {[
                          {
                            label: 'Nominal GDP',
                            val: formatBillionsAmount(countryStats?.gdpBillions ?? 248, countryStats),
                            sub: `${(countryStats?.gdpGrowthPct ?? 3.1) >= 0 ? '+' : ''}${countryStats?.gdpGrowthPct ?? 3.1}% annual`,
                          },
                          {
                            label: 'Population',
                            val: `${countryStats?.populationMillions ?? 34.6}M`,
                            sub: `${countryStats?.areaSqKm?.toLocaleString() || '412,800'} km²`,
                          },
                          {
                            label: 'Currency',
                            val: countryStats?.currencyCode || 'SRN',
                            sub: countryStats?.currencyName || 'Sovereign Ren',
                          },
                          {
                            label: 'Central Reserves',
                            val:
                              countryStats?.treasuryReserves ||
                              formatBillionsAmount(41.2, countryStats),
                            sub: `Debt ${countryStats?.debtToGdpPct ?? 46.5}% GDP`,
                          },
                          {
                            label: 'Inflation',
                            val: `${countryStats?.inflationPct ?? 4.2}%`,
                            sub: 'Consumer Index',
                          },
                          {
                            label: 'Unemployment',
                            val: `${countryStats?.unemploymentPct ?? 6.8}%`,
                            sub: 'National Labor',
                          },
                          {
                            label: 'Literacy Rate',
                            val: `${countryStats?.literacyPct ?? 91.4}%`,
                            sub: 'Adult Population',
                          },
                          {
                            label: 'Primary Exports',
                            val: 'Trade Basket',
                            sub: countryStats?.keyExports || 'Steel, Grain, Energy',
                          },
                        ].map((metric) => (
                          <div
                            key={metric.label}
                            className="p-3 bg-white border border-stone-300 rounded-xl space-y-0.5"
                          >
                            <div className="text-[11px] text-stone-500">{metric.label}</div>
                            <div className="text-base font-bold font-mono-tabular text-slate-900 truncate">
                              {metric.val}
                            </div>
                            <div className="text-[11px] text-stone-600 truncate">
                              {metric.sub}
                            </div>
                          </div>
                        ))}
                        <div
                          className="p-3 rounded-xl border space-y-0.5 col-span-2 sm:col-span-4 flex flex-wrap items-center justify-between gap-2"
                          style={{
                            backgroundColor: `${countryStats?.reserveCurrencyColor || '#0F766E'}14`,
                            borderColor: `${countryStats?.reserveCurrencyColor || '#0F766E'}45`,
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="px-2 py-0.5 rounded text-[11px] font-bold text-white font-mono-tabular"
                              style={{
                                backgroundColor: countryStats?.reserveCurrencyColor || '#0F766E',
                              }}
                            >
                              {countryStats?.reserveCurrencyCode || 'GRU'}
                            </span>
                            <span className="text-xs font-semibold text-slate-800">
                              {countryStats?.reserveCurrencyName || 'Global Reserve Unit'}
                            </span>
                          </div>
                          <div
                            className="text-xs font-bold font-mono-tabular"
                            style={{ color: countryStats?.reserveCurrencyColor || '#0F766E' }}
                          >
                            1 {countryStats?.reserveCurrencyCode || 'GRU'} ={' '}
                            {(countryStats?.exchangeRateToReserve ?? 1.42).toFixed(2)}{' '}
                            {countryStats?.currencyCode || 'SVM'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                      <BanknotePreview note={worldSystems.banknoteDesign} project={project} />
                      <div className="p-4 bg-white border border-stone-300 rounded-xl space-y-2.5">
                        <div className="text-xs font-bold text-slate-900">
                          Current State Variables
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {project.variables.map((v) => {
                            const val = state.variables[v.id] ?? v.initialValue;
                            const ruleColor = getVariableRuleColor(val, v);
                            const pct = getVariableProgressPct(val, v);
                            return (
                              <div
                                key={v.id}
                                className="px-2.5 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs space-y-1"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-stone-700 truncate">{v.name}</span>
                                  <span
                                    className="font-mono-tabular font-bold text-slate-900"
                                    style={ruleColor ? { color: ruleColor } : undefined}
                                  >
                                    {formatVariableDisplay(val, v, countryStats)}
                                  </span>
                                </div>
                                {v.showProgressBar && v.type === 'number' && (
                                  <div className="w-full h-1 rounded-full bg-stone-200 overflow-hidden">
                                    <div
                                      className="h-full rounded-full"
                                      style={{
                                        width: `${pct}%`,
                                        backgroundColor: ruleColor || '#0F172A',
                                      }}
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Constitutional Branches & Institutions Overview */}
                    {existingOrganisations.length > 0 && (
                      <div className="p-4 bg-white border border-stone-300 rounded-xl space-y-3">
                        <div className="text-xs font-bold text-slate-900">
                          Constitutional Branches &amp; Sovereign Institutions
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {HIERARCHY_BRANCHES.map((branch) => {
                            const branchOrgs = existingOrganisations.filter(
                              (o) =>
                                (o.hierarchyBranch || inferHierarchyBranch(o)) === branch,
                            );
                            if (branchOrgs.length === 0) return null;
                            return (
                              <div
                                key={branch}
                                className="p-3 bg-stone-50 border border-stone-200 rounded-lg space-y-1.5"
                              >
                                <div className="text-[11px] font-bold text-amber-900">
                                  {branch} ({branchOrgs.length})
                                </div>
                                {branchOrgs.slice(0, 4).map((o) => {
                                  const headName =
                                    o.headCharacterId === '__player__'
                                      ? state.playerName || project.playerCharacter.defaultName
                                      : state.characters.find(
                                          (c) => c.id === o.headCharacterId,
                                        )?.name;
                                    return (
                                      <div key={o.id} className="space-y-1">
                                        <div
                                          className="flex items-center justify-between text-[11px] text-stone-700 gap-2"
                                        >
                                          <div className="min-w-0">
                                            <div className="truncate font-semibold">{o.name}</div>
                                            {o.motto && (
                                              <div className="text-[10px] italic text-amber-800 truncate">
                                                &ldquo;{o.motto}&rdquo;
                                              </div>
                                            )}
                                          </div>
                                          <span className="text-stone-500 shrink-0 truncate max-w-[120px]">
                                            {headName || o.status}
                                          </span>
                                        </div>
                                        {(o.documents || []).filter((d) => !d.condition || evaluateCondition(d.condition, state)).length > 0 && (
                                          <div className="flex flex-wrap gap-1 pl-1">
                                            {(o.documents || [])
                                              .filter((d) => !d.condition || evaluateCondition(d.condition, state))
                                              .map((doc) => (
                                                <button
                                                  key={doc.id}
                                                  type="button"
                                                  onClick={() =>
                                                    openInstitutionalDoc(
                                                      doc,
                                                      o.name,
                                                      o.logoUrl,
                                                      o.logoIconId,
                                                    )
                                                  }
                                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 rounded"
                                                >
                                                  <FileText className="w-2.5 h-2.5 shrink-0" />
                                                  <span>{doc.title}</span>
                                                </button>
                                              ))}
                                          </div>
                                        )}
                                      </div>
                                    );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Foreign / Other Countries Diplomatic Roster */}
                    {worldSystems.foreignNations.length > 0 && (
                      <div className="p-4 bg-white border border-stone-300 rounded-xl space-y-3">
                        <div className="text-xs font-bold text-slate-900">
                          Other Countries &amp; Diplomatic Missions
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {worldSystems.foreignNations.map((nat) => (
                            <div
                              key={nat.id}
                              className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-1.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-7 h-5 rounded border border-stone-300 overflow-hidden flex flex-col shrink-0">
                                    <div className="flex-1" style={{ backgroundColor: nat.flagColor }} />
                                    <div className="flex-1" style={{ backgroundColor: nat.flagSecondaryColor || '#F8FAFC' }} />
                                    <div className="flex-1" style={{ backgroundColor: nat.flagAccentColor || nat.flagColor }} />
                                  </div>
                                  <span className="font-bold text-slate-900 truncate">
                                    {nat.name}
                                  </span>
                                </div>
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white border border-stone-300 shrink-0">
                                  {nat.treatyStatus}
                                </span>
                              </div>
                              <div className="text-[11px] text-stone-600">
                                {nat.government}
                                {nat.leaderName
                                  ? ` · ${nat.leaderTitle || 'Leader'} ${nat.leaderName}`
                                  : ''}
                              </div>
                              {(nat.gdpBillions !== undefined ||
                                nat.currencyCode ||
                                nat.populationMillions !== undefined) && (
                                <div className="flex flex-wrap gap-2 text-[10px] font-mono-tabular text-stone-700">
                                  {nat.gdpBillions !== undefined && (
                                    <span>
                                      GDP:{' '}
                                      {formatBillionsAmount(nat.gdpBillions, {
                                        currencyCode: nat.currencyCode,
                                      })}
                                    </span>
                                  )}
                                  {nat.populationMillions !== undefined && (
                                    <span>Pop: {nat.populationMillions}M</span>
                                  )}
                                  {nat.currencyName && (
                                    <span>
                                      {nat.currencyName} ({nat.currencyCode || ''})
                                    </span>
                                  )}
                                </div>
                              )}
                              {nat.notes && (
                                <p className="text-[11px] text-stone-600 leading-snug">
                                  {nat.notes}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {deviceTab === 'areas' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {combinedAreasList.length === 0 ? (
                      <div className="col-span-full py-10 text-center text-xs text-stone-500">
                        No provinces or codex areas configured for this scenario.
                      </div>
                    ) : (
                      combinedAreasList.map((area) => {
                        const isFocused = currentPage?.focusedAreaId === area.id;
                        const visited = (state.visitedLocationIds || []).includes(area.id);
                        return (
                          <div
                            key={`${area.source}_${area.id}`}
                            className={`bg-white border rounded-xl overflow-hidden flex flex-col ${
                              isFocused
                                ? 'border-amber-700 ring-1 ring-amber-700'
                                : 'border-stone-300'
                            }`}
                          >
                            {area.imageUrl ? (
                              <img
                                src={area.imageUrl}
                                alt={area.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-40 object-cover border-b border-stone-200"
                              />
                            ) : (
                              <div className="w-full h-28 bg-gradient-to-br from-slate-800 to-slate-700 text-stone-200 flex flex-col items-center justify-center gap-1 border-b border-stone-200">
                                <MapPin className="w-5 h-5 opacity-75" />
                                <span className="text-xs font-medium">{area.name}</span>
                              </div>
                            )}
                            <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                              <div className="space-y-1.5">
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="font-display text-base font-bold text-slate-900">
                                    {area.name}
                                  </h4>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {visited && (
                                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                                        Visited
                                      </span>
                                    )}
                                    {isFocused && (
                                      <span className="text-[11px] font-semibold text-amber-800 whitespace-nowrap">
                                        Current Scene
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="text-xs text-stone-500 flex flex-wrap gap-x-2 gap-y-0.5">
                                  <span>{area.subtitle}</span>
                                  {area.population && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono-tabular">Pop. {area.population}</span>
                                    </>
                                  )}
                                  {area.gdpShare && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono-tabular">{area.gdpShare}</span>
                                    </>
                                  )}
                                </div>
                                {area.description && (
                                  <p className="text-xs text-stone-700 leading-relaxed">
                                    {area.description}
                                  </p>
                                )}

                                {/* Location Alerts */}
                                {area.alerts && area.alerts.length > 0 && (
                                  <div className="space-y-1.5 pt-1">
                                    {area.alerts.map((al) => (
                                      <div
                                        key={al.id}
                                        className={`p-2 rounded-lg border text-[11px] space-y-1 ${
                                          al.severity === 'critical'
                                            ? 'bg-red-50 border-red-300 text-red-950'
                                            : al.severity === 'warning'
                                            ? 'bg-amber-50 border-amber-300 text-amber-950'
                                            : 'bg-sky-50 border-sky-200 text-sky-950'
                                        }`}
                                      >
                                        <div className="flex items-center justify-between gap-2 font-bold">
                                          <span className="flex items-center gap-1 min-w-0">
                                            <AlertTriangle className="w-3 h-3 shrink-0" />
                                            <span className="truncate">{al.title}</span>
                                          </span>
                                          {al.vanishAfterRead && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setState((prev) => ({
                                                  ...prev,
                                                  dismissedAlertIds: [
                                                    ...(prev.dismissedAlertIds || []),
                                                    al.id,
                                                  ],
                                                }))
                                              }
                                              title="Mark read & dismiss"
                                              className="px-1.5 py-0.5 text-[10px] rounded bg-black/10 hover:bg-black/20 shrink-0"
                                            >
                                              Dismiss
                                            </button>
                                          )}
                                        </div>
                                        <div>{al.message}</div>
                                        {al.targetPageId && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setDeviceOpen(false);
                                              setState((prev) => {
                                                const visited = prev.visitedLocationIds || [];
                                                const nextVisited = visited.includes(area.id)
                                                  ? visited
                                                  : [...visited, area.id];
                                                const nextDismissed = al.vanishAfterRead
                                                  ? [
                                                      ...(prev.dismissedAlertIds || []),
                                                      al.id,
                                                    ]
                                                  : prev.dismissedAlertIds || [];
                                                const nextHistory = visited.includes(area.id)
                                                  ? prev.decisionHistory
                                                  : [
                                                      {
                                                        id: uid('dec'),
                                                        timestamp: Date.now(),
                                                        pageNumber: currentPage?.pageNumber ?? 1,
                                                        category: 'executive' as const,
                                                        summary: `Visited location: ${area.name}`,
                                                      },
                                                      ...prev.decisionHistory,
                                                    ];
                                                const jumped = navigateToPage(
                                                  al.targetPageId!,
                                                  {
                                                    ...prev,
                                                    visitedLocationIds: nextVisited,
                                                    dismissedAlertIds: nextDismissed,
                                                    decisionHistory: nextHistory,
                                                  },
                                                  undefined,
                                                );
                                                return evaluateMilestones(applyThresholdRules(jumped));
                                              });
                                            }}
                                            className="px-2 py-0.5 text-[10px] font-bold bg-slate-900 text-white rounded"
                                          >
                                            Respond to Briefing
                                          </button>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Building / Site Attached Documents */}
                                {area.documents && area.documents.length > 0 && (
                                  <div className="space-y-1.5 pt-1.5 border-t border-stone-200">
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                                      Documents &amp; Directives ({area.documents.length})
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                      {area.documents.map((doc) => (
                                        <button
                                          key={doc.id}
                                          type="button"
                                          onClick={() => openInstitutionalDoc(doc, area.name)}
                                          className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 rounded"
                                        >
                                          <FileText className="w-3 h-3 shrink-0" />
                                          <span>
                                            {doc.docType}: {doc.title}
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="pt-2 border-t border-stone-200 flex items-center justify-between gap-2 flex-wrap">
                                {area.unrest !== undefined ? (
                                  <span className="text-xs font-mono-tabular text-stone-700">
                                    Unrest: <strong>{area.unrest}%</strong>
                                  </span>
                                ) : (
                                  <span className="text-xs text-stone-500">
                                    {area.keySite || 'Verified Territory'}
                                  </span>
                                )}
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleVisitLocation(area.id, area.name)}
                                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                                      visited
                                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                        : 'bg-amber-800 hover:bg-amber-900 text-white'
                                    }`}
                                  >
                                    {visited ? 'Inspected' : 'Travel Here'}
                                  </button>
                                  {area.source === 'region' && effectiveMapEnabled && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (area.mapId) setDeviceMapId(area.mapId);
                                        setDeviceRegionId(area.id);
                                        setDeviceTab('atlas');
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap"
                                    >
                                      Atlas
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {deviceTab === 'atlas' && (
                  <>
                    {!effectiveMapEnabled ? (
                      <div className="p-8 bg-white border border-stone-300 rounded-xl text-center space-y-3">
                        <MapIcon className="w-8 h-8 text-stone-400 mx-auto" />
                        <h4 className="font-display text-lg font-bold text-slate-900">
                          Tactical Atlas Unavailable
                        </h4>
                        <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed">
                          Cartographic navigation is turned off globally or deactivated for this scene.
                          Country statistics and pictured area dossiers remain available on the other tabs.
                        </p>
                        <div className="flex justify-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setDeviceTab('country')}
                            className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
                          >
                            View Country Stats
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeviceTab('areas')}
                            className="px-4 py-2 text-xs font-semibold bg-white border border-stone-300 text-slate-800 rounded-lg"
                          >
                            View Areas &amp; Pictures
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="font-display text-base font-bold text-slate-900">
                              {activeAtlasMap?.name}
                            </h4>
                            <p className="text-xs text-stone-600">
                              {activeAtlasMap?.subtitle || 'Tap a territory marker to view area details, alerts, and travel actions.'}
                            </p>
                          </div>
                          {availableMaps.length > 1 && (
                            <div className="flex flex-wrap gap-1.5">
                              {availableMaps.map((m) => (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => setDeviceMapId(m.id)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                                    activeAtlasMap?.id === m.id
                                      ? 'bg-slate-900 text-white'
                                      : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-100'
                                  }`}
                                >
                                  {m.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                          <div
                            className="lg:col-span-7 bg-white border border-stone-300 rounded-xl overflow-hidden shadow-xs [&_svg]:w-full [&_svg]:h-auto cursor-pointer"
                            onClick={(e) => {
                              const el = (e.target as HTMLElement).closest('[data-region-id]');
                              const rid = el?.getAttribute('data-region-id');
                              if (rid) setDeviceRegionId(rid);
                            }}
                            dangerouslySetInnerHTML={{ __html: atlasSvgMarkup }}
                          />

                          <div className="lg:col-span-5 space-y-3">
                            {(() => {
                              const activeReg =
                                regionsForActiveMap.find((r) => r.id === deviceRegionId) ||
                                regionsForActiveMap[0];
                              if (!activeReg) {
                                return (
                                  <div className="p-4 bg-white border border-stone-300 rounded-xl text-xs text-stone-500">
                                    No regions assigned to this map.
                                  </div>
                                );
                              }
                              const regUnrest =
                                state.regionUnrestOverrides?.[activeReg.id] ?? activeReg.unrest;
                              const activeAlerts = (activeReg.alerts || []).filter(
                                (al) =>
                                  !(state.dismissedAlertIds || []).includes(al.id) &&
                                  (!al.condition || evaluateCondition(al.condition, state)),
                              );
                              const regVisited = (state.visitedLocationIds || []).includes(activeReg.id);
                              return (
                                <div className="bg-white border border-stone-300 rounded-xl overflow-hidden">
                                  {activeReg.imageUrl && (
                                    <img
                                      src={activeReg.imageUrl}
                                      alt={activeReg.name}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-36 object-cover border-b border-stone-200"
                                    />
                                  )}
                                  <div className="p-4 space-y-2.5">
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <h5 className="font-display text-base font-bold text-slate-900">
                                          {activeReg.name}
                                        </h5>
                                        <div className="text-xs text-stone-500">
                                          {activeReg.terrainType || activeReg.climate || 'Territory'}
                                          {activeReg.keySite ? ` · ${activeReg.keySite}` : ''}
                                        </div>
                                      </div>
                                      <span className="font-mono-tabular text-xs font-bold text-slate-800">
                                        {regUnrest}% Unrest
                                      </span>
                                    </div>
                                    {activeReg.description && (
                                      <p className="text-xs text-stone-700 leading-relaxed">
                                        {activeReg.description}
                                      </p>
                                    )}
                                    {activeAlerts.length > 0 && (
                                      <div className="space-y-1.5">
                                        {activeAlerts.map((al) => (
                                          <div
                                            key={al.id}
                                            className={`p-2 rounded-lg border text-[11px] space-y-1 ${
                                              al.severity === 'critical'
                                                ? 'bg-red-50 border-red-300 text-red-950'
                                                : al.severity === 'warning'
                                                ? 'bg-amber-50 border-amber-300 text-amber-950'
                                                : 'bg-sky-50 border-sky-200 text-sky-950'
                                            }`}
                                          >
                                            <div className="flex items-center justify-between gap-2 font-bold">
                                              <span className="truncate">{al.title}</span>
                                              {al.vanishAfterRead && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    setState((prev) => ({
                                                      ...prev,
                                                      dismissedAlertIds: [
                                                        ...(prev.dismissedAlertIds || []),
                                                        al.id,
                                                      ],
                                                    }))
                                                  }
                                                  className="px-1.5 py-0.5 text-[10px] rounded bg-black/10 hover:bg-black/20 shrink-0"
                                                >
                                                  Dismiss
                                                </button>
                                              )}
                                            </div>
                                            <div>{al.message}</div>
                                            {al.targetPageId && (
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setDeviceOpen(false);
                                                  setState((prev) => {
                                                    const visited = prev.visitedLocationIds || [];
                                                    const nextVisited = visited.includes(activeReg.id)
                                                      ? visited
                                                      : [...visited, activeReg.id];
                                                    const nextDismissed = al.vanishAfterRead
                                                      ? [
                                                          ...(prev.dismissedAlertIds || []),
                                                          al.id,
                                                        ]
                                                      : prev.dismissedAlertIds || [];
                                                    const nextHistory = visited.includes(activeReg.id)
                                                      ? prev.decisionHistory
                                                      : [
                                                          {
                                                            id: uid('dec'),
                                                            timestamp: Date.now(),
                                                            pageNumber: currentPage?.pageNumber ?? 1,
                                                            category: 'executive' as const,
                                                            summary: `Visited location: ${activeReg.name}`,
                                                          },
                                                          ...prev.decisionHistory,
                                                        ];
                                                    const jumped = navigateToPage(
                                                      al.targetPageId!,
                                                      {
                                                        ...prev,
                                                        visitedLocationIds: nextVisited,
                                                        dismissedAlertIds: nextDismissed,
                                                        decisionHistory: nextHistory,
                                                      },
                                                      undefined,
                                                    );
                                                    return evaluateMilestones(applyThresholdRules(jumped));
                                                  });
                                                }}
                                                className="px-2 py-0.5 text-[10px] font-bold bg-slate-900 text-white rounded"
                                              >
                                                Respond to Dispatch
                                              </button>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                    <div className="grid grid-cols-2 gap-2 text-xs font-mono-tabular pt-1">
                                      <div className="p-2 bg-stone-50 rounded-lg border border-stone-200">
                                        Control: <strong>{activeReg.control}</strong>
                                      </div>
                                      <div className="p-2 bg-stone-50 rounded-lg border border-stone-200">
                                        GDP Share: <strong>{activeReg.gdpShare ?? 12}%</strong>
                                      </div>
                                    </div>
                                    <div className="flex gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleVisitLocation(activeReg.id, activeReg.name)}
                                        className={`flex-1 py-2 text-xs font-semibold rounded-lg ${
                                          regVisited
                                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                            : 'bg-amber-800 hover:bg-amber-900 text-white'
                                        }`}
                                      >
                                        {regVisited ? 'Visited Territory' : 'Travel / Inspect'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          playSoundEffect('gavel', state.soundEnabled ?? true);
                                          setState((prev) => ({
                                            ...prev,
                                            regionUnrestOverrides: {
                                              ...(prev.regionUnrestOverrides || {}),
                                              [activeReg.id]: Math.max(0, regUnrest - 10),
                                            },
                                          }));
                                        }}
                                        className="flex-1 py-2 text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg"
                                      >
                                        Pacify (-10%)
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}

                            <div className="bg-white border border-stone-300 rounded-xl p-3 space-y-1.5">
                              <div className="text-xs font-bold text-stone-700">
                                Regions on Map
                              </div>
                              {regionsForActiveMap.map((r) => {
                                const rUnrest = state.regionUnrestOverrides?.[r.id] ?? r.unrest;
                                const isSel = (deviceRegionId || regionsForActiveMap[0]?.id) === r.id;
                                return (
                                  <button
                                    key={r.id}
                                    type="button"
                                    onClick={() => setDeviceRegionId(r.id)}
                                    className={`w-full px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between ${
                                      isSel
                                        ? 'bg-slate-900 text-white'
                                        : 'bg-stone-50 hover:bg-stone-100 text-slate-800'
                                    }`}
                                  >
                                    <span className="font-medium truncate">{r.name}</span>
                                    <span className="font-mono-tabular shrink-0">{rUnrest}%</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PLAYER PROFILE, RANK & CONDITIONAL DISCLOSURES MODAL */}
      {profileModalOpen && (
        <div
          onClick={() => setProfileModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white text-slate-900 rounded-2xl border border-slate-300 p-5 space-y-4 shadow-2xl my-auto max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div
                  className="w-14 h-14 rounded-xl border-2 flex items-center justify-center text-lg font-black shrink-0 overflow-hidden"
                  style={{
                    backgroundColor: project.playerCharacter.colorBg || '#0F172A',
                    color: project.playerCharacter.colorText || '#F8FAFC',
                    borderColor: project.playerCharacter.colorAccent || '#D97706',
                  }}
                >
                  {project.playerCharacter.imageUrl ? (
                    <img
                      src={project.playerCharacter.imageUrl}
                      alt={state.playerName || project.playerCharacter.defaultName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (state.playerName || project.playerCharacter.defaultName || 'P')
                      .split(/\s+/)
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {state.playerName || project.playerCharacter.defaultName}
                  </h3>
                  <div className="text-xs font-semibold text-amber-800">
                    {playerRankDisplay} · {playerGenderDisplay}
                  </div>
                  {playerRoleDisplay !== playerRankDisplay && (
                    <div className="text-[11px] text-slate-500">{playerRoleDisplay}</div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {state.playerBio && (
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Official Biography
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{state.playerBio}</p>
              </div>
            )}

            {state.playerAfflictions && (
              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-950">
                <strong>Mandates &amp; Afflictions:</strong> {state.playerAfflictions}
              </div>
            )}

            {/* Held Offices */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                State Appointments Held ({playerHeldOffices.length})
              </div>
              {playerHeldOffices.length === 0 ? (
                <div className="text-xs text-slate-500">
                  Serving under primary constitutional mandate ({playerRoleDisplay}).
                </div>
              ) : (
                <div className="space-y-1">
                  {playerHeldOffices.map((a) => {
                    const orgName =
                      state.organisations.find((o) => o.id === a.organisationId)?.name ||
                      'State Organ';
                    return (
                      <div
                        key={a.id}
                        className="flex items-center justify-between px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                      >
                        <span className="font-semibold text-slate-800">
                          {a.roleTitle} · {orgName}
                        </span>
                        <span
                          className={`text-[10px] font-bold ${
                            a.status === 'Active' ? 'text-emerald-700' : 'text-slate-400'
                          }`}
                        >
                          {a.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Personal Stats */}
            {Object.keys(state.playerStats || project.playerCharacter.stats || {}).length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Personal Profile Attributes
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(
                    state.playerStats || project.playerCharacter.stats || {},
                  ).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs"
                    >
                      <span className="text-slate-600">{k}</span>
                      <span className="font-mono-tabular font-bold text-slate-900">
                        {String(v)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Conditional Profile Texts & Disclosures */}
            {(project.playerCharacter.conditionalClauses || []).length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Profile Records &amp; Disclosures
                </div>
                {(() => {
                  const clauses = project.playerCharacter.conditionalClauses || [];
                  const unlocked = clauses.filter(
                    (cl) => !cl.condition || evaluateCondition(cl.condition, state),
                  );
                  return (
                    <>
                      {unlocked.map((cl) => (
                        <div
                          key={cl.id}
                          className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-0.5"
                        >
                          <div className="text-xs font-bold text-amber-900">{cl.label}</div>
                          <p className="text-xs text-slate-700 leading-relaxed">{cl.text}</p>
                        </div>
                      ))}
                      {clauses.length > unlocked.length && (
                        <div className="text-[11px] text-slate-400 italic">
                          {clauses.length - unlocked.length} additional dossier note(s) remain locked until specific events occur.
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              {canPlayerCustomizeAnything && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileModalOpen(false);
                    setEditPlayerModalOpen(true);
                  }}
                  className="px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg"
                >
                  Edit Details
                </button>
              )}
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM BOTTOM DOCK TAB MODAL */}
      {activeBottomCustomTabId && (() => {
        const dt = bottomDock.tabs.find((x) => x.id === activeBottomCustomTabId);
        if (!dt) return null;
        return (
          <div
            onClick={() => setActiveBottomCustomTabId(null)}
            className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white text-slate-900 rounded-2xl border border-slate-300 p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <GameIcon iconId={dt.iconId} customIcons={project.customIcons} className="w-4 h-4 text-amber-800" />
                  <h3 className="text-sm font-bold text-slate-900">
                    {dt.customTitle || dt.label}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveBottomCustomTabId(null)}
                  className="p-1 text-slate-500 hover:text-slate-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {dt.customBody && (
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                  {dt.customBody}
                </p>
              )}
              {(dt.variableIds || []).length > 0 && (
                <div className="space-y-2">
                  {(dt.variableIds || []).map((vid) => {
                    const v = project.variables.find((x) => x.id === vid);
                    if (!v) return null;
                    const val = state.variables[v.id] ?? v.initialValue;
                    const ruleColor = getVariableRuleColor(val, v);
                    const pct = getVariableProgressPct(val, v);
                    return (
                      <div key={v.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{v.name}</span>
                          <span
                            className="font-mono-tabular font-bold"
                            style={ruleColor ? { color: ruleColor } : undefined}
                          >
                            {formatVariableDisplay(val, v, countryStats)}
                          </span>
                        </div>
                        {v.showProgressBar && v.type === 'number' && (
                          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: ruleColor || '#0F172A',
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              <button
                type="button"
                onClick={() => setActiveBottomCustomTabId(null)}
                className="w-full py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        );
      })()}

      {/* DEPARTMENT / BUILDING INSTITUTIONAL DOCUMENT MODAL */}
      {activeInstDoc && (
        <div
          onClick={() => setActiveInstDoc(null)}
          className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-[1px] flex items-center justify-center p-4 pb-16 sm:pb-24 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-[#FDFBF7] text-stone-900 rounded-2xl border-2 border-stone-400 p-6 space-y-4 shadow-2xl my-auto -translate-y-2 sm:-translate-y-4 max-h-[85vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setActiveInstDoc(null)}
              aria-label="Close document"
              title="Close"
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-700 hover:text-stone-950 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-start gap-3 pr-8 pb-3 border-b border-stone-300">
              {(activeInstDoc.ownerSealUrl || activeInstDoc.ownerSealIconId) && (
                <div className="w-11 h-11 rounded-full bg-stone-100 border border-stone-300 flex items-center justify-center overflow-hidden shrink-0">
                  {activeInstDoc.ownerSealUrl ? (
                    <img
                      src={activeInstDoc.ownerSealUrl}
                      alt={activeInstDoc.ownerName}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <GameIcon
                      iconId={activeInstDoc.ownerSealIconId}
                      customIcons={project.customIcons}
                      className="w-6 h-6 text-amber-900"
                    />
                  )}
                </div>
              )}
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">
                  <span>{activeInstDoc.doc.docType}</span>
                  {activeInstDoc.doc.documentNumber && (
                    <span>· {activeInstDoc.doc.documentNumber}</span>
                  )}
                  {activeInstDoc.doc.classification && (
                    <span className="px-1.5 py-0.5 rounded bg-red-900 text-white">
                      {activeInstDoc.doc.classification}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-stone-950">
                  {activeInstDoc.doc.title}
                </h3>
                <div className="text-[11px] text-stone-600">{activeInstDoc.ownerName}</div>
              </div>
            </div>

            <div className="text-sm text-stone-800 leading-relaxed whitespace-pre-line font-serif">
              {formatDynamicText(activeInstDoc.doc.body || '', state, project.variables)}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setActiveInstDoc(null)}
                className="px-3.5 py-2 text-xs font-semibold bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 rounded-lg"
              >
                Close
              </button>
              {(activeInstDoc.doc.effects || []).length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const docItem = activeInstDoc.doc;
                    const ownerName = activeInstDoc.ownerName;
                    setActiveInstDoc(null);
                    setState((prev) => {
                      let next = applyEffects(
                        docItem.effects,
                        prev,
                        project.variables,
                        project,
                      );
                      next = {
                        ...next,
                        decisionHistory: [
                          {
                            id: uid('dec'),
                            timestamp: Date.now(),
                            pageNumber: currentPage?.pageNumber ?? 1,
                            category: 'executive',
                            summary: `${docItem.docType}: ${docItem.title} (${ownerName})`,
                          },
                          ...next.decisionHistory,
                        ],
                      };
                      next.codexEntries = resyncCodexInRuntime(next, project);
                      return evaluateMilestones(applyThresholdRules(next));
                    });
                  }}
                  className="px-4 py-2 text-xs font-semibold bg-amber-900 hover:bg-amber-950 text-white rounded-lg"
                >
                  Enact Document
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
