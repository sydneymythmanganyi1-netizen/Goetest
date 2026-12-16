import {
  Character,
  CharacterStatus,
  CodexCategory,
  CodexEntry,
  ConditionExpr,
  DecisionRecord,
  EffectOp,
  GameProject,
  IssuedPopupItem,
  LocationItem,
  Organisation,
  OrgStatus,
  OrgType,
  PopupTemplate,
  RuntimeGameState,
  StoryChoice,
  StoryPage,
  VariableDef,
} from '../types/game';
import { formatOfficeTitle } from './orgStructures';
import { uid } from './storage';

export function evaluateCondition(
  cond: ConditionExpr | undefined,
  state: RuntimeGameState,
): boolean {
  if (!cond) return false;
  let actual: number | string | boolean | undefined;

  if (cond.source === 'variable') {
    actual = state.variables[cond.targetId];
  } else if (cond.source === 'character_stat') {
    const char = state.characters.find((c) => c.id === cond.targetId);
    actual = char && cond.statKey ? char.stats[cond.statKey] : undefined;
  } else if (cond.source === 'character_status') {
    const char = state.characters.find((c) => c.id === cond.targetId);
    actual = char?.status;
  } else if (cond.source === 'choice_made') {
    const made = state.chosenChoiceIds.includes(cond.targetId);
    actual = made;
  } else if (cond.source === 'office_holder') {
    const activeHolders = (state.staffAssignments || []).filter(
      (a) => a.officeId === cond.targetId && a.status === 'Active',
    );
    if (String(cond.value) === '__vacant__') {
      actual = activeHolders.length === 0 ? '__vacant__' : activeHolders[0].characterId;
    } else {
      const matched = activeHolders.find((a) => a.characterId === String(cond.value));
      actual = matched ? matched.characterId : activeHolders[0]?.characterId ?? '__vacant__';
    }
  } else if (cond.source === 'location_visited') {
    actual = (state.visitedLocationIds || []).includes(cond.targetId);
  } else if (cond.source === 'player_rank') {
    actual = state.playerRank || state.playerRole || '';
  } else if (cond.source === 'org_status') {
    const org = state.organisations.find((o) => o.id === cond.targetId);
    actual = org?.status;
  } else if (cond.source === 'location_status') {
    const loc = (state.locations || []).find((l) => l.id === cond.targetId);
    actual = loc ? loc.status || 'Active' : undefined;
  }

  if (actual === undefined) return false;

  const target = cond.value;
  switch (cond.op) {
    case 'eq':
      return String(actual) === String(target);
    case 'neq':
      return String(actual) !== String(target);
    case 'gt':
      return Number(actual) > Number(target);
    case 'lt':
      return Number(actual) < Number(target);
    case 'gte':
      return Number(actual) >= Number(target);
    case 'lte':
      return Number(actual) <= Number(target);
    default:
      return false;
  }
}

export function isOrganisationExisting(
  org: Organisation | undefined,
  state: RuntimeGameState,
  visitedIds: Set<string> = new Set(),
): boolean {
  if (!org) return false;
  if (visitedIds.has(org.id)) return true;
  if (org.status === 'Dormant' || (org.onlyForMerger && org.status !== 'Active')) {
    return false;
  }
  if (
    org.hideWhenInactive &&
    (org.status === 'Dissolved' || org.status === 'Merged' || org.status === 'Banned')
  ) {
    return false;
  }
  if (org.existenceCondition && !evaluateCondition(org.existenceCondition, state)) {
    return false;
  }
  if (org.parentOrgId) {
    const parent = state.organisations.find((o) => o.id === org.parentOrgId);
    if (parent) {
      visitedIds.add(org.id);
      return isOrganisationExisting(parent, state, visitedIds);
    }
  }
  return true;
}

export function isLocationExisting(
  loc: LocationItem | undefined,
  state: RuntimeGameState,
  visitedIds: Set<string> = new Set(),
): boolean {
  if (!loc) return false;
  if (visitedIds.has(loc.id)) return true;
  const st = loc.status || 'Active';
  if (st === 'Dormant' || st === 'Merged' || st === 'Abolished' || (loc.onlyForMerger && st !== 'Active')) {
    return false;
  }
  if (loc.existenceCondition && !evaluateCondition(loc.existenceCondition, state)) {
    return false;
  }
  if (loc.parentId) {
    const parent = (state.locations || []).find((l) => l.id === loc.parentId);
    if (parent) {
      visitedIds.add(loc.id);
      return isLocationExisting(parent, state, visitedIds);
    }
  }
  return true;
}

export function isPopupExisting(
  tpl: PopupTemplate | undefined | null,
  state: RuntimeGameState,
): boolean {
  if (!tpl) return false;
  if (tpl.existenceCondition && !evaluateCondition(tpl.existenceCondition, state)) {
    return false;
  }
  return true;
}

export function applyEffects(
  effects: EffectOp[] | undefined,
  state: RuntimeGameState,
  variableDefs: VariableDef[],
  project?: GameProject,
): RuntimeGameState {
  if (!effects || effects.length === 0) return state;

  const nextVars = { ...state.variables };
  const nextChars = state.characters.map((c) => ({ ...c, stats: { ...c.stats } }));
  const nextOrgs = state.organisations.map((o) => ({
    ...o,
    memberIds: [...o.memberIds],
    offices: o.offices ? o.offices.map((off) => ({ ...off })) : undefined,
    documents: o.documents ? o.documents.map((d) => ({ ...d })) : undefined,
  }));
  let nextLocations = (state.locations || project?.locations || []).map((l) => ({
    ...l,
    alerts: l.alerts ? l.alerts.map((a) => ({ ...a })) : undefined,
    documents: l.documents ? l.documents.map((d) => ({ ...d })) : undefined,
  }));
  let nextAssignments = (state.staffAssignments || []).map((a) => ({ ...a }));
  const nextTasks = [...state.tasks];
  let nextRank = state.playerRank;
  let nextRole = state.playerRole;
  const nextVisitedLocations = [...(state.visitedLocationIds || [])];
  let mutOrgs = false;
  let mutLocations = false;
  const pendingPopupIds: string[] = [];

  for (const eff of effects) {
    if (eff.targetType === 'variable') {
      const def = variableDefs.find((v) => v.id === eff.targetId);
      const curr = nextVars[eff.targetId];
      if (def?.type === 'number' || typeof curr === 'number') {
        const base = Number(curr ?? 0);
        const delta = Number(eff.value ?? 0);
        let val = base;
        if (eff.op === 'add') val = base + delta;
        else if (eff.op === 'sub') val = base - delta;
        else val = delta;

        if (def?.min !== undefined) val = Math.max(def.min, val);
        if (def?.max !== undefined) val = Math.min(def.max, val);
        nextVars[eff.targetId] = val;
      } else {
        nextVars[eff.targetId] = eff.value;
      }
    } else if (eff.targetType === 'character_stat') {
      const idx = nextChars.findIndex((c) => c.id === eff.targetId);
      if (idx >= 0 && eff.statKey) {
        const char = nextChars[idx];
        const curr = char.stats[eff.statKey];
        if (typeof curr === 'number' || (eff.op !== 'set' && !Number.isNaN(Number(eff.value)))) {
          const base = Number(curr ?? 0);
          const delta = Number(eff.value ?? 0);
          let val = base;
          if (eff.op === 'add') val = base + delta;
          else if (eff.op === 'sub') val = base - delta;
          else val = delta;
          char.stats[eff.statKey] = val;
        } else {
          char.stats[eff.statKey] = eff.value;
        }
      }
    } else if (eff.targetType === 'character_status') {
      const idx = nextChars.findIndex((c) => c.id === eff.targetId);
      if (idx >= 0) {
        nextChars[idx].status = String(eff.value) as CharacterStatus;
      }
    } else if (eff.targetType === 'add_task') {
      const taskLabel = String(eff.value).trim();
      if (taskLabel && !nextTasks.includes(taskLabel)) {
        nextTasks.push(taskLabel);
      }
    } else if (eff.targetType === 'update_player_rank') {
      const rankText = String(eff.value).trim();
      if (rankText) {
        nextRank = rankText;
        if (eff.statKey === 'also_role') nextRole = rankText;
      }
    } else if (eff.targetType === 'visit_location') {
      const locId = eff.targetId || String(eff.value || '').trim();
      if (locId && !nextVisitedLocations.includes(locId)) {
        nextVisitedLocations.push(locId);
      }
    } else if (eff.targetType === 'appoint_office') {
      mutOrgs = true;
      const isPlayer = eff.targetId === '__player__';
      const charIdx = isPlayer ? -1 : nextChars.findIndex((c) => c.id === eff.targetId);
      const targetOrg = nextOrgs.find((o) => o.id === eff.orgId);
      if ((isPlayer || charIdx >= 0) && targetOrg) {
        const targetOffice = eff.officeId
          ? (targetOrg.offices || []).find((off) => off.id === eff.officeId)
          : undefined;
        const char = charIdx >= 0 ? nextChars[charIdx] : undefined;
        const officeTitle = targetOffice
          ? formatOfficeTitle(targetOffice)
          : String(eff.value || '').trim() || (char ? char.role : nextRole) || 'Official';

        if (char) {
          char.status = 'Active';
          char.organisationId = targetOrg.id;
          for (const org of nextOrgs) {
            org.memberIds = org.memberIds.filter((id) => id !== char.id);
            if (org.headCharacterId === char.id && org.id !== targetOrg.id) {
              org.headCharacterId = undefined;
            }
          }
          if (!targetOrg.memberIds.includes(char.id)) {
            targetOrg.memberIds.push(char.id);
          }
          char.role = officeTitle;
        }

        if (targetOffice?.isLeaderOffice || !targetOrg.headCharacterId) {
          targetOrg.headCharacterId = eff.targetId;
        }

        nextAssignments = nextAssignments.map((a) => {
          if (!isPlayer && a.characterId === eff.targetId && a.status === 'Active') {
            return { ...a, status: 'Former' as const };
          }
          if (
            isPlayer &&
            a.characterId === '__player__' &&
            a.organisationId === targetOrg.id &&
            (targetOffice ? a.officeId === targetOffice.id : !a.officeId) &&
            a.status === 'Active'
          ) {
            return { ...a, status: 'Former' as const };
          }
          if (
            targetOffice &&
            targetOffice.maxHolders === 1 &&
            a.organisationId === targetOrg.id &&
            a.officeId === targetOffice.id &&
            a.status === 'Active'
          ) {
            return { ...a, status: 'Former' as const };
          }
          return a;
        });

        nextAssignments.unshift({
          id: uid('stf'),
          characterId: eff.targetId,
          organisationId: targetOrg.id,
          officeId: targetOffice?.id,
          roleTitle: officeTitle,
          isLeader: Boolean(targetOffice?.isLeaderOffice || targetOrg.headCharacterId === eff.targetId),
          status: 'Active',
        });
      }
    } else if (eff.targetType === 'vacate_office') {
      mutOrgs = true;
      const targetOrg = nextOrgs.find((o) => o.id === eff.orgId);
      const officeId = eff.officeId || eff.targetId;
      nextAssignments = nextAssignments.map((a) => {
        const matchOffice = officeId ? a.officeId === officeId : targetOrg ? a.organisationId === targetOrg.id : false;
        if (matchOffice && a.status === 'Active') {
          if (targetOrg && targetOrg.headCharacterId === a.characterId) {
            targetOrg.headCharacterId = undefined;
          }
          return { ...a, status: 'Former' as const };
        }
        return a;
      });
    } else if (eff.targetType === 'merge_departments') {
      mutOrgs = true;
      const sourceId = eff.targetId;
      const destId = eff.destinationId || eff.orgId;
      const srcOrg = nextOrgs.find((o) => o.id === sourceId);
      const dstOrg = nextOrgs.find((o) => o.id === destId);
      if (srcOrg && dstOrg && srcOrg.id !== dstOrg.id) {
        const combinedMembers = Array.from(new Set([...dstOrg.memberIds, ...srcOrg.memberIds]));
        const combinedDocs = [...(dstOrg.documents || [])];
        for (const doc of srcOrg.documents || []) {
          if (!combinedDocs.some((d) => d.id === doc.id)) combinedDocs.push(doc);
        }
        const combinedOffices = [...(dstOrg.offices || [])];
        for (const off of srcOrg.offices || []) {
          if (!combinedOffices.some((o) => o.id === off.id)) combinedOffices.push(off);
        }
        const customName = typeof eff.value === 'string' ? eff.value.trim() : '';
        if (customName) dstOrg.name = customName;
        dstOrg.status = 'Active';
        dstOrg.onlyForMerger = false;
        dstOrg.memberIds = combinedMembers;
        if (combinedDocs.length > 0) dstOrg.documents = combinedDocs;
        if (combinedOffices.length > 0) dstOrg.offices = combinedOffices;
        if (!dstOrg.headCharacterId && srcOrg.headCharacterId) {
          dstOrg.headCharacterId = srcOrg.headCharacterId;
        }
        if (!dstOrg.description.includes(`Merged with ${srcOrg.name}`)) {
          dstOrg.description = `${dstOrg.description}\n\nMerged with ${srcOrg.name}.`.trim();
        }
        srcOrg.status = 'Merged';
        srcOrg.headCharacterId = undefined;
        srcOrg.memberIds = [];
        for (const org of nextOrgs) {
          if (org.parentOrgId === srcOrg.id) {
            org.parentOrgId = dstOrg.id;
          }
        }
        for (const ch of nextChars) {
          if (ch.organisationId === srcOrg.id) ch.organisationId = dstOrg.id;
          if (ch.subOfficeId === srcOrg.id) ch.subOfficeId = dstOrg.id;
        }
        nextAssignments = nextAssignments.map((a) =>
          a.organisationId === srcOrg.id ? { ...a, organisationId: dstOrg.id } : a,
        );
      }
    } else if (eff.targetType === 'abolish_department') {
      mutOrgs = true;
      const mode: OrgStatus = eff.value === 'Banned' ? 'Banned' : 'Dissolved';
      const targetOrgId = eff.targetId;
      for (const org of nextOrgs) {
        if (org.id === targetOrgId || org.parentOrgId === targetOrgId) {
          org.status = mode;
          org.headCharacterId = undefined;
          org.memberIds = [];
        }
      }
      for (const ch of nextChars) {
        if (ch.organisationId === targetOrgId || ch.subOfficeId === targetOrgId) {
          ch.status = 'Reassigned';
          if (ch.organisationId === targetOrgId) ch.organisationId = undefined;
          if (ch.subOfficeId === targetOrgId) ch.subOfficeId = undefined;
        }
      }
      nextAssignments = nextAssignments.map((a) =>
        a.organisationId === targetOrgId && a.status === 'Active'
          ? { ...a, status: 'Former' as const }
          : a,
      );
    } else if (eff.targetType === 'create_department') {
      mutOrgs = true;
      const targetOrg = nextOrgs.find((o) => o.id === eff.targetId);
      if (targetOrg) {
        targetOrg.status = 'Active';
        targetOrg.onlyForMerger = false;
        const customName = typeof eff.value === 'string' ? eff.value.trim() : '';
        if (customName) targetOrg.name = customName;
      }
    } else if (eff.targetType === 'merge_locations') {
      mutLocations = true;
      const srcId = eff.targetId;
      const dstId = eff.destinationId || eff.orgId;
      const srcLoc = nextLocations.find((l) => l.id === srcId);
      const dstLoc = nextLocations.find((l) => l.id === dstId);
      if (srcLoc && dstLoc && srcLoc.id !== dstLoc.id) {
        const customName = typeof eff.value === 'string' ? eff.value.trim() : '';
        if (customName) dstLoc.name = customName;
        dstLoc.status = 'Active';
        dstLoc.onlyForMerger = false;
        const mergedDocs = [...(dstLoc.documents || [])];
        for (const doc of srcLoc.documents || []) {
          if (!mergedDocs.some((d) => d.id === doc.id)) mergedDocs.push(doc);
        }
        if (mergedDocs.length > 0) dstLoc.documents = mergedDocs;
        const mergedAlerts = [...(dstLoc.alerts || [])];
        for (const al of srcLoc.alerts || []) {
          if (!mergedAlerts.some((a) => a.id === al.id)) mergedAlerts.push(al);
        }
        if (mergedAlerts.length > 0) dstLoc.alerts = mergedAlerts;
        if (!dstLoc.description.includes(`Merged with ${srcLoc.name}`)) {
          dstLoc.description = `${dstLoc.description}\n\nConsolidated with ${srcLoc.name}.`.trim();
        }
        srcLoc.status = 'Merged';
        srcLoc.mergedIntoLocationId = dstLoc.id;
        nextLocations = nextLocations.map((l) =>
          l.parentId === srcLoc.id ? { ...l, parentId: dstLoc.id } : l,
        );
      }
    } else if (eff.targetType === 'abolish_location') {
      mutLocations = true;
      const locId = eff.targetId;
      nextLocations = nextLocations.map((l) =>
        l.id === locId || l.parentId === locId ? { ...l, status: 'Abolished' as const } : l,
      );
    } else if (eff.targetType === 'trigger_popup') {
      if (eff.targetId) pendingPopupIds.push(eff.targetId);
    }
  }

  let nextState: RuntimeGameState = {
    ...state,
    variables: nextVars,
    characters: nextChars,
    organisations: mutOrgs ? nextOrgs : state.organisations,
    locations: mutLocations ? nextLocations : state.locations,
    staffAssignments: mutOrgs ? nextAssignments : state.staffAssignments,
    tasks: nextTasks,
    playerRank: nextRank,
    playerRole: nextRole,
    visitedLocationIds: nextVisitedLocations,
  };

  if (pendingPopupIds.length > 0 && project) {
    const nextQueue = [...nextState.popupQueue];
    let nextActivePopupId = nextState.activePopupInstanceId;
    for (const pid of pendingPopupIds) {
      const tpl = project.popups.find((p) => p.id === pid);
      if (tpl && isPopupExisting(tpl, nextState)) {
        const item: IssuedPopupItem = {
          instanceId: uid('poprun'),
          popupId: tpl.id,
          resolved: false,
          issuedAt: Date.now(),
        };
        nextQueue.push(item);
        if (tpl.blocking && !nextActivePopupId) {
          nextActivePopupId = item.instanceId;
        }
      }
    }
    nextState = {
      ...nextState,
      popupQueue: nextQueue,
      activePopupInstanceId: nextActivePopupId,
    };
  }

  return nextState;
}

export function resolveDestinationPage(
  defaultTargetPageId: string | undefined,
  choice: StoryChoice | undefined,
  page: StoryPage | undefined,
  state: RuntimeGameState,
): string | undefined {
  if (choice?.delayedRedirects?.length) {
    for (const rule of choice.delayedRedirects) {
      if (evaluateCondition(rule.condition, state)) {
        return rule.targetPageId;
      }
    }
  }
  if (page?.delayedRedirects?.length) {
    for (const rule of page.delayedRedirects) {
      if (evaluateCondition(rule.condition, state)) {
        return rule.targetPageId;
      }
    }
  }
  return defaultTargetPageId;
}

export function formatCalendarDate(
  project: GameProject,
  dayCount = 0,
): { dateLabel: string; termProgressPct: number } {
  const cal = project.worldSystems?.calendar;
  const startYear = cal?.startYear ?? 1978;
  const startMonth = (cal?.startMonth ?? 1) - 1;
  const baseDate = new Date(Date.UTC(startYear, startMonth, 1));
  baseDate.setUTCDate(baseDate.getUTCDate() + Math.max(0, dayCount));
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const dateLabel = `${months[baseDate.getUTCMonth()]} ${baseDate.getUTCDate()}, ${baseDate.getUTCFullYear()}`;
  const totalTermDays = Math.max(30, (cal?.termLengthMonths ?? 48) * 30);
  const termProgressPct = Math.min(100, Math.round((dayCount / totalTermDays) * 100));
  return { dateLabel, termProgressPct };
}

export function formatDynamicText(
  text: string,
  state: RuntimeGameState,
  variableDefs: VariableDef[],
): string {
  // Conditional block syntax: {{if var:Treasury >= 60}}...{{else}}...{{/if}} or {{if char:Name == Fired}}...{{/if}}
  let out = text.replace(
    /\{\{if\s+(var|char):([^}]+?)\s*(>=|<=|!=|==|>|<)\s*([^}]+?)\}\}([\s\S]*?)(?:\{\{else\}\}([\s\S]*?))?\{\{\/if\}\}/gi,
    (_m, kind, key, op, rhs, truthy, falsy = '') => {
      let actual: unknown;
      const k = String(key).trim().toLowerCase();
      if (String(kind).toLowerCase() === 'var') {
        const vDef = variableDefs.find(
          (v) => v.name.toLowerCase() === k || v.id.toLowerCase() === k,
        );
        actual = vDef ? state.variables[vDef.id] : undefined;
      } else {
        const ch = state.characters.find(
          (c) => c.name.toLowerCase() === k || c.id.toLowerCase() === k,
        );
        actual = ch?.status;
      }
      const target = String(rhs).trim();
      let pass = false;
      if (actual !== undefined) {
        if (op === '==') pass = String(actual).toLowerCase() === target.toLowerCase();
        else if (op === '!=') pass = String(actual).toLowerCase() !== target.toLowerCase();
        else if (op === '>') pass = Number(actual) > Number(target);
        else if (op === '<') pass = Number(actual) < Number(target);
        else if (op === '>=') pass = Number(actual) >= Number(target);
        else if (op === '<=') pass = Number(actual) <= Number(target);
      }
      return pass ? truthy : falsy;
    },
  );

  out = out.replace(/\{\{player\}\}/g, state.playerName || 'Leader');
  out = out.replace(/\{\{role\}\}|\{\{playerRole\}\}/g, state.playerRole || 'Head of State');
  out = out.replace(/\{\{rank\}\}|\{\{playerRank\}\}/g, state.playerRank || state.playerRole || 'Head of State');
  out = out.replace(/\{\{office:([^}]+)\}\}/gi, (_m, rawKey) => {
    const key = String(rawKey).trim().toLowerCase();
    for (const org of state.organisations) {
      for (const off of org.offices || []) {
        const title = formatOfficeTitle(off).toLowerCase();
        if (off.id.toLowerCase() === key || title === key) {
          const holder = (state.staffAssignments || []).find(
            (a) => a.officeId === off.id && a.status === 'Active',
          );
          if (!holder) return 'Vacant';
          if (holder.characterId === '__player__') {
            return state.playerName || 'Protagonist';
          }
          const char = state.characters.find((c) => c.id === holder.characterId);
          return char ? char.name : 'Vacant';
        }
      }
    }
    return 'Vacant';
  });
  for (const v of variableDefs) {
    const val = state.variables[v.id];
    const tokenByName = new RegExp(`\\{\\{var:${escapeRegExp(v.name)}\\}\\}`, 'gi');
    const tokenById = new RegExp(`\\{\\{var:${escapeRegExp(v.id)}\\}\\}`, 'gi');
    out = out.replace(tokenByName, String(val ?? '')).replace(tokenById, String(val ?? ''));
  }
  return out;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function orgTypeToCodexCategory(orgType: OrgType): CodexCategory {
  switch (orgType) {
    case 'Legislative Branch':
      return 'Legislative';
    case 'Judicial Branch':
      return 'Judicial';
    case 'Executive':
    case 'Government Branch':
    case 'Government Department':
    case 'Government Agency':
    case 'Government Office':
    case 'Sub-Office':
    case 'Custom Institution':
      return 'Executive';
    case 'Security':
    case 'Police Force':
    case 'Intelligence Agency':
      return 'Security';
    case 'Monarchy':
      return 'Monarchy';
    case 'Political Party':
      return 'Political Parties';
    case 'NGO':
    case 'Business':
    case 'Media Outlet':
    case 'International Body':
      return 'NGOs & Business';
    default:
      return 'Executive';
  }
}

export function syncCodexForProject(project: GameProject): CodexEntry[] {
  const existing = [...project.codexEntries];
  const assignments = project.staffAssignments || [];

  const playerDisplayName =
    project.playerCharacter.customName ||
    project.playerCharacter.defaultName ||
    'Protagonist';
  const playerRoleName = project.playerCharacter.role || 'Head of State';

  // Sync Organisations into Codex
  for (const org of project.organisations) {
    const isPlayerHead = org.headCharacterId === '__player__';
    const head = isPlayerHead
      ? undefined
      : project.characters.find((c) => c.id === org.headCharacterId);
    const parent = project.organisations.find((o) => o.id === org.parentOrgId);
    const members = project.characters.filter((c) => c.organisationId === org.id || c.subOfficeId === org.id);
    const orgAssignments = assignments.filter((a) => a.organisationId === org.id && a.status === 'Active');
    const officesSummary =
      org.offices && org.offices.length > 0
        ? `Offices:\n${org.offices
            .map((off) => {
              const holders = orgAssignments
                .filter((a) => a.officeId === off.id)
                .map((a) =>
                  a.characterId === '__player__'
                    ? playerDisplayName
                    : project.characters.find((c) => c.id === a.characterId)?.name,
                )
                .filter(Boolean);
              const capLabel = off.maxHolders ? `${holders.length}/${off.maxHolders}` : `${holders.length}`;
              const statusNote = !off.availableForAppointments ? 'Closed to new appointments' : holders.length > 0 ? holders.join(', ') : 'Vacant';
              return `• ${formatOfficeTitle(off)} [${capLabel}]: ${statusNote}`;
            })
            .join('\n')}`
        : null;

    const headLine = isPlayerHead
      ? `Current Head / Leader: ${playerDisplayName} (${playerRoleName}, Active)`
      : head
      ? `Current Head / Leader: ${head.name} (${head.role}, ${head.status})`
      : 'Head / Leader: Vacant';

    const summaryText = [
      `${org.orgType} · Status: ${org.status}`,
      org.motto ? `Motto: "${org.motto}"` : null,
      org.folders && org.folders.length > 0 ? `Folders: ${org.folders.join(', ')}` : null,
      parent ? `Parent Authority: ${parent.name}` : null,
      headLine,
      officesSummary,
      org.documents && org.documents.length > 0
        ? `Attached Documents: ${org.documents.map((d) => d.title).join(', ')}`
        : null,
      members.length > 0 ? `Assigned Personnel: ${members.map((m) => `${m.name} [${m.status}]`).join(', ')}` : null,
      org.description,
    ]
      .filter(Boolean)
      .join('\n\n');

    const idx = existing.findIndex((e) => e.linkedType === 'organisation' && e.linkedId === org.id);
    if (idx >= 0) {
      existing[idx] = {
        ...existing[idx],
        title: org.name,
        category: orgTypeToCodexCategory(org.orgType),
        content: summaryText,
      };
    } else {
      existing.push({
        id: uid('cdx'),
        title: org.name,
        category: orgTypeToCodexCategory(org.orgType),
        linkedType: 'organisation',
        linkedId: org.id,
        content: summaryText,
        visible: org.status !== 'Dormant' && !org.onlyForMerger,
        amendments: [],
      });
    }
  }

  // Sync Characters into Codex
  for (const char of project.characters) {
    const org = project.organisations.find((o) => o.id === char.organisationId);
    const sub = project.organisations.find((o) => o.id === char.subOfficeId);
    const summaryText = [
      `${char.role} · ${char.gender} · Status: ${char.status}`,
      org ? `Primary Institution: ${org.name}` : 'Unassigned to an institution',
      sub ? `Sub-Office: ${sub.name}` : null,
      char.extraDetails,
    ]
      .filter(Boolean)
      .join('\n\n');

    const idx = existing.findIndex((e) => e.linkedType === 'character' && e.linkedId === char.id);
    if (idx >= 0) {
      existing[idx] = {
        ...existing[idx],
        title: char.name,
        category: 'Characters',
        content: summaryText,
      };
    } else {
      existing.push({
        id: uid('cdx'),
        title: char.name,
        category: 'Characters',
        linkedType: 'character',
        linkedId: char.id,
        content: summaryText,
        visible: true,
        amendments: [],
      });
    }
  }

  // Sync Locations into Codex
  for (const loc of project.locations) {
    const parent = project.locations.find((l) => l.id === loc.parentId);
    const summaryText = [
      `${loc.scope === 'this_country' ? 'Domestic Territory' : 'Foreign State'} · ${loc.level}`,
      parent ? `Within: ${parent.name}` : null,
      loc.description,
      loc.notes,
    ]
      .filter(Boolean)
      .join('\n\n');

    const locDefaultVisible =
      (loc.status || 'Active') === 'Active' && !loc.onlyForMerger;
    const idx = existing.findIndex((e) => e.linkedType === 'location' && e.linkedId === loc.id);
    if (idx >= 0) {
      existing[idx] = {
        ...existing[idx],
        title: loc.name,
        category: 'Locations',
        content: summaryText,
        visible: loc.status && loc.status !== 'Active' ? false : existing[idx].visible,
      };
    } else {
      existing.push({
        id: uid('cdx'),
        title: loc.name,
        category: 'Locations',
        linkedType: 'location',
        linkedId: loc.id,
        content: summaryText,
        visible: locDefaultVisible,
        amendments: [],
      });
    }
  }

  return existing;
}

export function createInitialRuntimeState(project: GameProject): RuntimeGameState {
  const vars: Record<string, number | string | boolean> = {};
  for (const v of project.variables) {
    vars[v.id] = v.initialValue;
  }
  const startPage =
    project.pages.find((p) => p.id === project.startPageId) || project.pages[0];

  const state: RuntimeGameState = {
    projectId: project.id,
    started: true,
    prologueDone: !project.prologue.enabled,
    playerName: project.playerCharacter.customName || project.playerCharacter.defaultName || 'Leader',
    playerRole: project.playerCharacter.role || 'Head of State',
    playerRank: project.playerCharacter.startingRank || project.playerCharacter.role || 'Head of State',
    playerGender: project.playerCharacter.gender || 'Female',
    playerBio: project.playerCharacter.biography,
    playerAfflictions: project.playerCharacter.afflictions,
    playerStats: { ...(project.playerCharacter.stats || {}) },
    currentPageId: startPage ? startPage.id : '',
    lineIndex: 0,
    variables: vars,
    characters: project.characters.map((c) => ({ ...c, stats: { ...c.stats } })),
    organisations: project.organisations.map((o) => ({
      ...o,
      memberIds: [...o.memberIds],
      folders: o.folders ? [...o.folders] : undefined,
      offices: o.offices ? o.offices.map((off) => ({ ...off })) : undefined,
      documents: o.documents ? o.documents.map((d) => ({ ...d })) : undefined,
    })),
    locations: project.locations.map((l) => ({
      ...l,
      alerts: l.alerts ? l.alerts.map((a) => ({ ...a })) : undefined,
      documents: l.documents ? l.documents.map((d) => ({ ...d })) : undefined,
    })),
    staffAssignments: (project.staffAssignments || []).map((s) => ({ ...s })),
    codexEntries: syncCodexForProject(project).map((e) => ({
      ...e,
      amendments: [...e.amendments],
    })),
    chosenChoiceIds: [],
    visitedPageNumbers: startPage ? [startPage.pageNumber] : [],
    visitedLocationIds: [],
    decisionHistory: [],
    tasks: [...project.dropMenu.initialTasks],
    popupQueue: [],
    dayCount: 0,
    compass: { authority: 0, market: 0, reform: 0 },
    echoQueue: [],
    unlockedBlackFileIds: (project.worldSystems?.blackFiles || [])
      .filter((b) => b.unlockedByDefault)
      .map((b) => b.id),
    martialLawActive: project.worldSystems?.stability?.martialLawEnabled ?? false,
    budgetAllocations: Object.fromEntries(
      (project.worldSystems?.budgetLines || []).map((b) => [b.id, b.allocationPct]),
    ),
    regionUnrestOverrides: {},
    dismissedAlertIds: [],
    corkboardNotes: [],
    constitutionalClauses: (project.worldSystems?.constitutionalClauses || []).map((cl) => ({ ...cl })),
    enactedBills: [],
    unlockedAchievementIds: [],
    readingTheme: project.worldSystems?.playerExperience?.defaultReadingTheme || 'editorial',
    showHints: project.worldSystems?.playerExperience?.showChoiceToneHints ?? true,
    soundEnabled: project.worldSystems?.playerExperience?.soundEffectsEnabled ?? true,
    settings: {
      wordByWord: startPage?.wordByWordDefault ?? true,
      instantText: startPage?.instantTextDefault ?? false,
    },
  };

  if (!project.prologue.enabled && startPage?.triggerPopupId) {
    const tpl = project.popups.find((p) => p.id === startPage.triggerPopupId);
    if (tpl && isPopupExisting(tpl, state)) {
      const item: IssuedPopupItem = {
        instanceId: uid('poprun'),
        popupId: tpl.id,
        resolved: false,
        issuedAt: Date.now(),
      };
      state.popupQueue.push(item);
      if (tpl.blocking) {
        state.activePopupInstanceId = item.instanceId;
      }
    }
  }

  state.codexEntries = resyncCodexInRuntime(state, project);
  return state;
}

function appendDecisionAndAutoNews(
  state: RuntimeGameState,
  project: GameProject,
  summary: string,
  detail: string,
  headline: string,
  articleBody: string,
): RuntimeGameState {
  const currPage = project.pages.find((p) => p.id === state.currentPageId);
  const record: DecisionRecord = {
    id: uid('dec'),
    timestamp: Date.now(),
    pageNumber: currPage?.pageNumber ?? 1,
    category: 'executive',
    summary,
    detail,
  };
  const nextQueue = [...state.popupQueue];
  if (project.specialDecisions.autoNewspaperUpdate) {
    const newsTemplate = project.popups.find((p) => p.type === 'newspaper');
    nextQueue.push({
      instanceId: uid('autonews'),
      popupId: newsTemplate?.id || '__auto_newspaper__',
      resolved: false,
      issuedAt: Date.now(),
      dynamicPublisher: newsTemplate?.publisherName || 'The Capital Chronicle',
      dynamicHeadline: headline,
      dynamicBody: articleBody,
    });
  }
  return {
    ...state,
    decisionHistory: [record, ...state.decisionHistory],
    popupQueue: nextQueue,
  };
}

export function resyncCodexInRuntime(
  state: RuntimeGameState,
  project: GameProject,
): CodexEntry[] {
  const tempProject: GameProject = {
    ...project,
    playerCharacter: {
      ...project.playerCharacter,
      customName: state.playerName || project.playerCharacter.customName,
      role: state.playerRole || project.playerCharacter.role,
    },
    characters: state.characters,
    organisations: state.organisations,
    locations: state.locations || project.locations,
    staffAssignments: state.staffAssignments,
    codexEntries: state.codexEntries,
  };
  const synced = syncCodexForProject(tempProject);
  return synced.map((entry) => {
    if (entry.linkedType === 'organisation' && entry.linkedId) {
      const org = state.organisations.find((o) => o.id === entry.linkedId);
      if (
        org &&
        (org.existenceCondition ||
          org.parentOrgId ||
          org.onlyForMerger ||
          org.hideWhenInactive ||
          org.status === 'Dormant')
      ) {
        return {
          ...entry,
          visible: isOrganisationExisting(org, state),
        };
      }
    }
    if (entry.linkedType === 'location' && entry.linkedId) {
      const loc = (state.locations || project.locations).find((l) => l.id === entry.linkedId);
      if (
        loc &&
        (loc.existenceCondition ||
          loc.parentId ||
          loc.onlyForMerger ||
          (loc.status && loc.status !== 'Active'))
      ) {
        return {
          ...entry,
          visible: isLocationExisting(loc, state),
        };
      }
    }
    return entry;
  });
}

/**
 * Interconnected Executive Powers Engine:
 * Mutates characters, organisations, codex, decision history, and optional auto-newspaper together.
 */
export function executeAlterCharacter(
  state: RuntimeGameState,
  project: GameProject,
  characterId: string,
  action: 'fire' | 'reassign' | 'promote' | 'demote' | 'kill' | 'hire',
  opts?: { newRole?: string; newOrgId?: string; newSubOfficeId?: string; officeId?: string },
): RuntimeGameState {
  const nextChars = state.characters.map((c) => ({ ...c, stats: { ...c.stats } }));
  const nextOrgs = state.organisations.map((o) => ({ ...o, memberIds: [...o.memberIds] }));
  const idx = nextChars.findIndex((c) => c.id === characterId);
  if (idx < 0) return state;

  const char = nextChars[idx];
  let summary = '';
  let headline = '';
  let article = '';
  let assignedOfficeTitle = '';
  let assignedIsLeader = false;

  if (action === 'fire') {
    char.status = 'Fired';
    const oldOrg = nextOrgs.find((o) => o.id === char.organisationId);
    for (const org of nextOrgs) {
      if (org.headCharacterId === char.id) org.headCharacterId = undefined;
      org.memberIds = org.memberIds.filter((id) => id !== char.id);
    }
    char.organisationId = undefined;
    char.subOfficeId = undefined;
    summary = `Dismissed ${char.name} from ${oldOrg ? oldOrg.name : char.role}`;
    headline = `${char.name.toUpperCase()} DISMISSED FROM OFFICE`;
    article = `By executive order, ${char.name} has been removed from ${oldOrg ? oldOrg.name : 'public service'}. The leadership desk now stands vacant pending appointment.`;
  } else if (action === 'kill') {
    char.status = 'Deceased';
    const oldOrg = nextOrgs.find((o) => o.id === char.organisationId);
    for (const org of nextOrgs) {
      if (org.headCharacterId === char.id) org.headCharacterId = undefined;
      org.memberIds = org.memberIds.filter((id) => id !== char.id);
    }
    summary = `Ordered elimination of ${char.name} (${char.role})`;
    headline = `SHOCK IN THE CAPITAL: ${char.name.toUpperCase()} DEAD`;
    article = `Authorities confirmed the death of ${char.name}, formerly serving as ${char.role}${oldOrg ? ` at ${oldOrg.name}` : ''}. An immediate vacancy has opened.`;
  } else if (action === 'reassign' || action === 'hire') {
    char.status = 'Active';
    for (const org of nextOrgs) {
      org.memberIds = org.memberIds.filter((id) => id !== char.id);
      if (org.headCharacterId === char.id && org.id !== opts?.newOrgId) {
        org.headCharacterId = undefined;
      }
    }
    if (opts?.newOrgId) {
      char.organisationId = opts.newOrgId;
      const targetOrg = nextOrgs.find((o) => o.id === opts.newOrgId);
      if (targetOrg && !targetOrg.memberIds.includes(char.id)) {
        targetOrg.memberIds.push(char.id);
      }
      const targetOffice = opts.officeId
        ? (targetOrg?.offices || []).find((off) => off.id === opts.officeId)
        : undefined;
      if (targetOffice) {
        assignedOfficeTitle = formatOfficeTitle(targetOffice);
        assignedIsLeader = targetOffice.isLeaderOffice;
        if (!opts.newRole) {
          char.role = assignedOfficeTitle;
        }
        if (targetOffice.isLeaderOffice && targetOrg) {
          targetOrg.headCharacterId = char.id;
        }
      } else if (targetOrg && !targetOrg.headCharacterId) {
        targetOrg.headCharacterId = char.id;
        assignedIsLeader = true;
      }
    }
    if (opts?.newSubOfficeId) {
      char.subOfficeId = opts.newSubOfficeId;
    }
    if (opts?.newRole) {
      char.role = opts.newRole;
    }
    const assignedOrg = nextOrgs.find((o) => o.id === char.organisationId);
    summary = `${action === 'hire' ? 'Appointed' : 'Reassigned'} ${char.name} to ${assignedOfficeTitle || char.role}${assignedOrg ? ` (${assignedOrg.name})` : ''}`;
    headline = `CABINET RESHUFFLE: ${char.name.toUpperCase()} APPOINTED`;
    article = `${char.name} has officially assumed duties as ${assignedOfficeTitle || char.role}${assignedOrg ? ` within ${assignedOrg.name}` : ''}.`;
  } else if (action === 'promote') {
    char.status = 'Active';
    if (opts?.newRole) char.role = opts.newRole;
    const org = nextOrgs.find((o) => o.id === char.organisationId);
    if (org) org.headCharacterId = char.id;
    summary = `Promoted ${char.name} to ${char.role}${org ? ` (Head of ${org.name})` : ''}`;
    headline = `${char.name.toUpperCase()} ELEVATED TO SENIOR LEADERSHIP`;
    article = `${char.name} has been promoted to ${char.role}${org ? `, taking command of ${org.name}` : ''}.`;
  } else if (action === 'demote') {
    if (opts?.newRole) char.role = opts.newRole;
    const org = nextOrgs.find((o) => o.id === char.organisationId);
    if (org && org.headCharacterId === char.id) org.headCharacterId = undefined;
    summary = `Demoted ${char.name} to ${char.role}`;
    headline = `${char.name.toUpperCase()} STRIPPED OF SENIOR RANK`;
    article = `Following an internal directive, ${char.name} has been demoted to ${char.role}.`;
  }

  let nextAssignments = (state.staffAssignments || []).map((a) => ({ ...a }));
  if (action === 'fire' || action === 'kill') {
    nextAssignments = nextAssignments.map((a) =>
      a.characterId === char.id && a.status === 'Active' ? { ...a, status: 'Former' as const } : a,
    );
  } else if (action === 'reassign' || action === 'hire') {
    nextAssignments = nextAssignments.map((a) =>
      a.characterId === char.id && a.status === 'Active' ? { ...a, status: 'Former' as const } : a,
    );
    if (opts?.newOrgId) {
      const targetOrg = nextOrgs.find((o) => o.id === opts.newOrgId);
      const targetOffice = opts.officeId
        ? (targetOrg?.offices || []).find((off) => off.id === opts.officeId)
        : undefined;
      if (targetOffice && targetOffice.maxHolders === 1) {
        nextAssignments = nextAssignments.map((a) =>
          a.organisationId === opts.newOrgId &&
          a.officeId === targetOffice.id &&
          a.status === 'Active'
            ? { ...a, status: 'Former' as const }
            : a,
        );
      }
      nextAssignments.unshift({
        id: uid('stf'),
        characterId: char.id,
        organisationId: opts.newOrgId,
        officeId: targetOffice?.id,
        roleTitle: assignedOfficeTitle || char.role,
        isLeader: assignedIsLeader || targetOrg?.headCharacterId === char.id,
        status: 'Active',
      });
    }
  } else if (action === 'promote') {
    nextAssignments = nextAssignments.map((a) =>
      a.characterId === char.id && a.status === 'Active'
        ? { ...a, isLeader: true, roleTitle: char.role }
        : a,
    );
  } else if (action === 'demote') {
    nextAssignments = nextAssignments.map((a) =>
      a.characterId === char.id && a.status === 'Active'
        ? { ...a, isLeader: false, roleTitle: char.role }
        : a,
    );
  }

  let nextState: RuntimeGameState = {
    ...state,
    characters: nextChars,
    organisations: nextOrgs,
    staffAssignments: nextAssignments,
  };
  nextState.codexEntries = resyncCodexInRuntime(nextState, project);
  nextState = appendDecisionAndAutoNews(
    nextState,
    project,
    summary,
    `Character status: ${char.status}`,
    headline,
    article,
  );
  return nextState;
}

export function executeCreateOrganisation(
  state: RuntimeGameState,
  project: GameProject,
  payload: {
    name: string;
    orgType: OrgType;
    description: string;
    parentOrgId?: string;
    headCharacterId?: string;
  },
): RuntimeGameState {
  const newOrg: Organisation = {
    id: uid('org'),
    name: payload.name.trim(),
    orgType: payload.orgType,
    parentOrgId: payload.parentOrgId || undefined,
    headCharacterId: payload.headCharacterId || undefined,
    memberIds: payload.headCharacterId ? [payload.headCharacterId] : [],
    description: payload.description.trim() || `Established by executive decree.`,
    status: 'Active',
  };

  const nextChars = state.characters.map((c) => {
    if (c.id === payload.headCharacterId) {
      return {
        ...c,
        status: 'Active' as CharacterStatus,
        organisationId: newOrg.parentOrgId ? newOrg.parentOrgId : newOrg.id,
        subOfficeId: newOrg.parentOrgId ? newOrg.id : c.subOfficeId,
      };
    }
    return c;
  });

  let nextState: RuntimeGameState = {
    ...state,
    organisations: [...state.organisations, newOrg],
    characters: nextChars,
  };
  nextState.codexEntries = resyncCodexInRuntime(nextState, project);
  nextState = appendDecisionAndAutoNews(
    nextState,
    project,
    `Created ${newOrg.orgType}: ${newOrg.name}`,
    newOrg.description,
    `NEW ${newOrg.orgType.toUpperCase()} CHARTERED: ${newOrg.name.toUpperCase()}`,
    `The government has formally chartered ${newOrg.name} as a ${newOrg.orgType}. ${newOrg.description}`,
  );
  return nextState;
}

export function executeBanOrDissolveOrganisation(
  state: RuntimeGameState,
  project: GameProject,
  orgId: string,
  mode: 'Banned' | 'Dissolved',
): RuntimeGameState {
  const target = state.organisations.find((o) => o.id === orgId);
  if (!target) return state;

  const nextOrgs = state.organisations.map((o) =>
    o.id === orgId || o.parentOrgId === orgId ? { ...o, status: mode, headCharacterId: undefined, memberIds: [] } : o,
  );
  const nextChars = state.characters.map((c) => {
    if (c.organisationId === orgId || c.subOfficeId === orgId) {
      return {
        ...c,
        status: 'Reassigned' as CharacterStatus,
        organisationId: c.organisationId === orgId ? undefined : c.organisationId,
        subOfficeId: c.subOfficeId === orgId ? undefined : c.subOfficeId,
      };
    }
    return c;
  });

  let nextState: RuntimeGameState = {
    ...state,
    organisations: nextOrgs,
    characters: nextChars,
  };
  nextState.codexEntries = resyncCodexInRuntime(nextState, project);
  nextState = appendDecisionAndAutoNews(
    nextState,
    project,
    `${mode === 'Banned' ? 'Banned' : 'Dissolved'} ${target.name}`,
    `${target.orgType} status changed to ${mode}`,
    `${target.name.toUpperCase()} ${mode === 'Banned' ? 'OUTLAWED' : 'DISSOLVED'} BY DECREE`,
    `Effective immediately, ${target.name} has been ${mode.toLowerCase()}, stripping its institutional mandate and vacating all offices.`,
  );
  return nextState;
}

export function executeMergeOrganisations(
  state: RuntimeGameState,
  project: GameProject,
  sourceOrgId: string,
  targetOrgId: string,
  mergedName: string,
): RuntimeGameState {
  const source = state.organisations.find((o) => o.id === sourceOrgId);
  const target = state.organisations.find((o) => o.id === targetOrgId);
  if (!source || !target || source.id === target.id) return state;

  const combinedMembers = Array.from(new Set([...target.memberIds, ...source.memberIds]));
  const combinedDocs = [...(target.documents || [])];
  for (const doc of source.documents || []) {
    if (!combinedDocs.some((d) => d.id === doc.id)) combinedDocs.push(doc);
  }
  const combinedOffices = [...(target.offices || [])];
  for (const off of source.offices || []) {
    if (!combinedOffices.some((o) => o.id === off.id)) combinedOffices.push(off);
  }
  const nextOrgs = state.organisations.map((o) => {
    if (o.id === source.id) {
      return { ...o, status: 'Merged' as const, headCharacterId: undefined, memberIds: [] };
    }
    if (o.id === target.id) {
      return {
        ...o,
        status: 'Active' as const,
        onlyForMerger: false,
        name: mergedName.trim() || target.name,
        memberIds: combinedMembers,
        offices: combinedOffices.length > 0 ? combinedOffices : o.offices,
        documents: combinedDocs.length > 0 ? combinedDocs : o.documents,
        headCharacterId: o.headCharacterId || source.headCharacterId,
        description: `${target.description}\n\nMerged with ${source.name}.`.trim(),
      };
    }
    if (o.parentOrgId === source.id) {
      return { ...o, parentOrgId: target.id };
    }
    return o;
  });

  const nextChars = state.characters.map((c) =>
    c.organisationId === source.id || c.subOfficeId === source.id
      ? {
          ...c,
          organisationId: c.organisationId === source.id ? target.id : c.organisationId,
          subOfficeId: c.subOfficeId === source.id ? target.id : c.subOfficeId,
        }
      : c,
  );
  const nextAssignments = (state.staffAssignments || []).map((a) =>
    a.organisationId === source.id ? { ...a, organisationId: target.id } : a,
  );

  let nextState: RuntimeGameState = {
    ...state,
    organisations: nextOrgs,
    characters: nextChars,
    staffAssignments: nextAssignments,
  };
  nextState.codexEntries = resyncCodexInRuntime(nextState, project);
  nextState = appendDecisionAndAutoNews(
    nextState,
    project,
    `Merged ${source.name} into ${mergedName.trim() || target.name}`,
    'Personnel, documents, and sub-offices transferred',
    `INSTITUTIONAL CONSOLIDATION: ${source.name.toUpperCase()} MERGED`,
    `In a sweeping structural overhaul, ${source.name} has been absorbed into ${mergedName.trim() || target.name}, consolidating staff and jurisdiction.`,
  );
  return nextState;
}

export function executeMergeLocations(
  state: RuntimeGameState,
  project: GameProject,
  sourceLocId: string,
  targetLocId: string,
  mergedName: string,
): RuntimeGameState {
  const list = state.locations || project.locations || [];
  const source = list.find((l) => l.id === sourceLocId);
  const target = list.find((l) => l.id === targetLocId);
  if (!source || !target || source.id === target.id) return state;

  const combinedDocs = [...(target.documents || [])];
  for (const d of source.documents || []) {
    if (!combinedDocs.some((x) => x.id === d.id)) combinedDocs.push(d);
  }
  const combinedAlerts = [...(target.alerts || [])];
  for (const a of source.alerts || []) {
    if (!combinedAlerts.some((x) => x.id === a.id)) combinedAlerts.push(a);
  }

  const nextLocations = list.map((l) => {
    if (l.id === source.id) {
      return { ...l, status: 'Merged' as const, mergedIntoLocationId: target.id };
    }
    if (l.id === target.id) {
      return {
        ...l,
        status: 'Active' as const,
        onlyForMerger: false,
        name: mergedName.trim() || target.name,
        documents: combinedDocs.length > 0 ? combinedDocs : l.documents,
        alerts: combinedAlerts.length > 0 ? combinedAlerts : l.alerts,
        description: `${target.description}\n\nConsolidated with ${source.name}.`.trim(),
      };
    }
    if (l.parentId === source.id) {
      return { ...l, parentId: target.id };
    }
    return l;
  });

  let nextState: RuntimeGameState = {
    ...state,
    locations: nextLocations,
  };
  nextState.codexEntries = resyncCodexInRuntime(nextState, project);
  nextState = appendDecisionAndAutoNews(
    nextState,
    project,
    `Merged ${source.name} into ${mergedName.trim() || target.name}`,
    `${source.level} consolidated under executive directive`,
    `SITE CONSOLIDATION: ${source.name.toUpperCase()} MERGED`,
    `${source.name} has been formally consolidated into ${mergedName.trim() || target.name}.`,
  );
  return nextState;
}

export function executeAbolishLocation(
  state: RuntimeGameState,
  project: GameProject,
  locId: string,
): RuntimeGameState {
  const list = state.locations || project.locations || [];
  const target = list.find((l) => l.id === locId);
  if (!target) return state;

  const nextLocations = list.map((l) =>
    l.id === locId || l.parentId === locId ? { ...l, status: 'Abolished' as const } : l,
  );
  let nextState: RuntimeGameState = {
    ...state,
    locations: nextLocations,
  };
  nextState.codexEntries = resyncCodexInRuntime(nextState, project);
  nextState = appendDecisionAndAutoNews(
    nextState,
    project,
    `Abolished / Decommissioned ${target.name}`,
    `${target.level} closed by state order`,
    `${target.name.toUpperCase()} DECOMMISSIONED BY DECREE`,
    `Authorities have ordered the closure and decommissioning of ${target.name}.`,
  );
  return nextState;
}
