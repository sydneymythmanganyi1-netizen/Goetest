import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Briefcase,
  Building2,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  FolderPlus,
  Globe,
  Palette,
  Plus,
  Search,
  Shield,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import {
  CodexAmendment,
  CodexCategory,
  CodexEntry,
  GameProject,
  HierarchyBranchType,
  InstitutionalDocument,
  LocationAlert,
  LocationItem,
  Organisation,
  OrganisationOffice,
  OrgStatus,
  OrgType,
  PopupType,
  StaffAssignment,
} from '../types/game';
import { BUILTIN_ICON_LIBRARY, GameIcon } from '../utils/icons';
import { syncCodexForProject } from '../utils/interconnect';
import {
  ALL_OFFICE_TITLE_OPTIONS,
  buildStarterOffices,
  CATEGORY_FOLDER_CHIPS,
  formatOfficeTitle,
  getTemplateIdForOrgType,
  HIERARCHY_BRANCHES,
  inferHierarchyBranch,
  orgMatchesFolderChip,
  STARTER_OFFICE_TEMPLATES,
} from '../utils/orgStructures';
import { CURATED_AREA_IMAGES } from '../utils/mapRenderer';
import { compressImageFileToDataUrl, fileToDataUrl, uid } from '../utils/storage';
import { IconPickerModal } from './IconPickerModal';
import { ConditionEditor, EffectListEditor } from './LogicEditors';
import { LogoDesignerModal } from './LogoDesignerModal';
import { NewOrganizationModal } from './NewOrganizationModal';

const DOC_TYPE_OPTIONS: Array<{ value: PopupType; label: string }> = [
  { value: 'executive_order', label: 'Executive Order' },
  { value: 'royal_decree', label: 'Royal Decree' },
  { value: 'directive', label: 'Directive' },
  { value: 'bill', label: 'Parliamentary Bill' },
  { value: 'legislative', label: 'Legislative Act' },
  { value: 'contract', label: 'State Contract' },
  { value: 'treaty', label: 'Treaty / Accord' },
  { value: 'memo', label: 'Cabinet Memo' },
  { value: 'letter', label: 'Official Letter' },
  { value: 'email', label: 'Internal Dispatch / Email' },
  { value: 'report', label: 'Department Report' },
  { value: 'dossier', label: 'Classified Dossier' },
  { value: 'warrant', label: 'Warrant / Authorization' },
  { value: 'petition', label: 'Charter / Petition' },
  { value: 'hansard', label: 'Transcript / Hansard' },
  { value: 'cable', label: 'Diplomatic Cable' },
  { value: 'newspaper', label: 'Press Bulletin' },
  { value: 'abdication', label: 'Succession / Abdication' },
];

const InstitutionalDocsEditor: React.FC<{
  docs: InstitutionalDocument[];
  project: GameProject;
  onChange: (next: InstitutionalDocument[]) => void;
  title?: string;
}> = ({ docs, project, onChange, title = 'Documents Inside This Institution' }) => {
  const addDoc = () => {
    onChange([
      ...docs,
      {
        id: uid('doc'),
        title: 'Charter / Merger Directive',
        docType: 'directive',
        documentNumber: `DOC-${Math.floor(100 + Math.random() * 900)}`,
        classification: 'OFFICIAL',
        body: 'Outline departmental mandates, transitional rules, or merger provisions.',
      },
    ]);
  };

  return (
    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-amber-800" />
          {title} ({docs.length})
        </span>
        <button
          type="button"
          onClick={addDoc}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
        >
          <Plus className="w-3 h-3" />
          Add Document
        </button>
      </div>
      <p className="text-[11px] text-slate-500">
        Attach decrees, charters, contracts, memos, dossiers, or link Pop-up documents inside this department or building. Merged departments automatically transfer their documents into the merged institution.
      </p>
      {docs.map((doc, dIdx) => (
        <div
          key={doc.id}
          className="p-3 bg-white border border-slate-200 rounded-lg space-y-2"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="text"
              value={doc.title}
              onChange={(e) => {
                const next = [...docs];
                next[dIdx] = { ...doc, title: e.target.value };
                onChange(next);
              }}
              placeholder="Document title"
              className="flex-1 min-w-[140px] px-2 py-1 text-xs font-semibold border border-slate-300 rounded"
            />
            <select
              value={doc.docType}
              onChange={(e) => {
                const next = [...docs];
                next[dIdx] = { ...doc, docType: e.target.value as PopupType };
                onChange(next);
              }}
              className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
            >
              {DOC_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onChange(docs.filter((x) => x.id !== doc.id))}
              className="p-1 text-rose-600 hover:text-rose-800"
              title="Remove document"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={doc.documentNumber || ''}
              onChange={(e) => {
                const next = [...docs];
                next[dIdx] = { ...doc, documentNumber: e.target.value || undefined };
                onChange(next);
              }}
              placeholder="Ref # (e.g. ORD-42)"
              className="px-2 py-1 text-[11px] border border-slate-300 rounded font-mono-tabular"
            />
            <input
              type="text"
              value={doc.classification || ''}
              onChange={(e) => {
                const next = [...docs];
                next[dIdx] = { ...doc, classification: e.target.value || undefined };
                onChange(next);
              }}
              placeholder="Classification (e.g. SECRET)"
              className="px-2 py-1 text-[11px] border border-slate-300 rounded"
            />
            <select
              value={doc.linkedPopupId || ''}
              onChange={(e) => {
                const next = [...docs];
                next[dIdx] = { ...doc, linkedPopupId: e.target.value || undefined };
                onChange(next);
              }}
              className="px-2 py-1 text-[11px] border border-slate-300 rounded bg-white"
            >
              <option value="">Standalone Inline Document</option>
              {project.popups.map((p) => (
                <option key={p.id} value={p.id}>
                  Link Pop-up: {p.title}
                </option>
              ))}
            </select>
          </div>
          {!doc.linkedPopupId && (
            <textarea
              rows={2}
              value={doc.body}
              onChange={(e) => {
                const next = [...docs];
                next[dIdx] = { ...doc, body: e.target.value };
                onChange(next);
              }}
              placeholder="Document contents..."
              className="w-full px-2 py-1.5 text-[11px] border border-slate-300 rounded"
            />
          )}
          <ConditionEditor
            label="Show Document Condition (Optional)"
            project={project}
            condition={doc.condition}
            onChange={(cond) => {
              const next = [...docs];
              next[dIdx] = { ...doc, condition: cond };
              onChange(next);
            }}
          />
          {!doc.linkedPopupId && (
            <EffectListEditor
              title="Effects When Enacted / Signed (Optional)"
              effects={doc.effects || []}
              project={project}
              onChange={(effs) => {
                const next = [...docs];
                next[dIdx] = { ...doc, effects: effs };
                onChange(next);
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};

interface DivisionCodexProps {
  project: GameProject;
  onUpdateProject: (next: GameProject) => void;
  initialTab?: 'orgs' | 'institutions' | 'locations' | 'codex';
}

const ORG_TYPES: OrgType[] = [
  'Government Department',
  'Government Agency',
  'Sub-Office',
  'Political Party',
  'NGO',
  'Business',
  'Government Office',
  'Government Branch',
  'Legislative Branch',
  'Judicial Branch',
  'Executive',
  'Police Force',
  'Security',
  'Intelligence Agency',
  'Monarchy',
  'International Body',
  'Media Outlet',
  'Custom Institution',
];

const CODEX_CATEGORIES: CodexCategory[] = [
  'Legislative',
  'Judicial',
  'Executive',
  'Security',
  'Monarchy',
  'Political Parties',
  'NGOs & Business',
  'Locations',
  'Characters',
  'Constitutional Law',
  'Lore',
];

export const DivisionCodex: React.FC<DivisionCodexProps> = ({
  project,
  onUpdateProject,
  initialTab = 'orgs',
}) => {
  const [subTab, setSubTab] = useState<'orgs' | 'institutions' | 'locations' | 'codex'>(
    initialTab,
  );
  const [selectedOrgId, setSelectedOrgId] = useState<string>(
    project.organisations[0]?.id || '',
  );
  const [selectedCodexId, setSelectedCodexId] = useState<string>(
    project.codexEntries[0]?.id || '',
  );
  const [orgSearch, setOrgSearch] = useState('');
  const [activeFolderChip, setActiveFolderChip] = useState<string>('all');
  const [addingFolderChip, setAddingFolderChip] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newOrgModalOpen, setNewOrgModalOpen] = useState(false);
  const [newOrgSubMode, setNewOrgSubMode] = useState(false);
  const [orgTemplateChoice, setOrgTemplateChoice] = useState<string>('ministry');

  const [staffSearch, setStaffSearch] = useState('');
  const [addingStaffOpen, setAddingStaffOpen] = useState(false);
  const [assignCharId, setAssignCharId] = useState<string>(
    project.characters[0]?.id || '__new__',
  );
  const [assignNewCharName, setAssignNewCharName] = useState('');
  const [assignOrgId, setAssignOrgId] = useState<string>(
    project.organisations[0]?.id || '',
  );
  const [assignOfficeId, setAssignOfficeId] = useState<string>('');
  const [assignRoleTitle, setAssignRoleTitle] = useState<string>('');
  const [assignIsLeader, setAssignIsLeader] = useState<boolean>(false);

  const [hireCharName, setHireCharName] = useState('');
  const [hireCharRole, setHireCharRole] = useState('');
  const [logoDesignerOpen, setLogoDesignerOpen] = useState(false);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);

  const customFolders = project.customFolders || [];
  const staffAssignments = project.staffAssignments || [];

  const filteredOrganisations = project.organisations.filter((org) => {
    if (!orgMatchesFolderChip(org, activeFolderChip)) return false;
    const q = orgSearch.trim().toLowerCase();
    if (!q) return true;
    const officeMatch = (org.offices || []).some((off) =>
      formatOfficeTitle(off).toLowerCase().includes(q),
    );
    const staffMatch = staffAssignments
      .filter((a) => a.organisationId === org.id)
      .some((a) => {
        const ch = project.characters.find((c) => c.id === a.characterId);
        return (
          a.roleTitle.toLowerCase().includes(q) ||
          (ch?.name.toLowerCase().includes(q) ?? false)
        );
      });
    return (
      org.name.toLowerCase().includes(q) ||
      org.orgType.toLowerCase().includes(q) ||
      org.description.toLowerCase().includes(q) ||
      officeMatch ||
      staffMatch
    );
  });

  const selectedOrg =
    project.organisations.find((o) => o.id === selectedOrgId) ||
    filteredOrganisations[0] ||
    project.organisations[0];
  const selectedCodex =
    project.codexEntries.find((c) => c.id === selectedCodexId) ||
    project.codexEntries[0];

  const updateAndSync = (patch: Partial<GameProject>) => {
    const next: GameProject = { ...project, ...patch };
    next.codexEntries = syncCodexForProject(next);
    onUpdateProject(next);
  };

  const handleCreateCustomFolder = (rawName: string) => {
    const clean = rawName.trim();
    if (!clean) return;
    if (customFolders.includes(clean)) return;
    updateAndSync({ customFolders: [...customFolders, clean] });
  };

  const handleCreateOrganisationFromModal = (newOrg: Organisation) => {
    const mergedFolders = Array.from(
      new Set([...customFolders, ...(newOrg.folders || [])]),
    );
    updateAndSync({
      organisations: [...project.organisations, newOrg],
      customFolders: mergedFolders,
    });
    setSelectedOrgId(newOrg.id);
    setNewOrgModalOpen(false);
  };

  const openNewOrgModal = (asSubOffice = false) => {
    setNewOrgSubMode(asSubOffice);
    setNewOrgModalOpen(true);
  };

  const updateOrg = (id: string, patch: Partial<Organisation>) => {
    let nextChars = project.characters;
    if (patch.headCharacterId && patch.headCharacterId !== '__player__') {
      nextChars = project.characters.map((c) =>
        c.id === patch.headCharacterId
          ? {
              ...c,
              organisationId: selectedOrg?.parentOrgId || id,
              subOfficeId: selectedOrg?.parentOrgId ? id : c.subOfficeId,
              status: 'Active',
            }
          : c,
      );
    }
    const nextOrgs = project.organisations.map((o) => {
      if (o.id !== id) return o;
      const updated = { ...o, ...patch };
      if (
        patch.headCharacterId &&
        patch.headCharacterId !== '__player__' &&
        !updated.memberIds.includes(patch.headCharacterId)
      ) {
        updated.memberIds = [...updated.memberIds, patch.headCharacterId];
      }
      return updated;
    });
    updateAndSync({ organisations: nextOrgs, characters: nextChars });
  };

  const getActiveHoldersCount = (orgId: string, officeId: string) =>
    staffAssignments.filter(
      (a) =>
        a.organisationId === orgId &&
        a.officeId === officeId &&
        a.status === 'Active',
    ).length;

  const createStaffAssignment = () => {
    const targetOrg =
      project.organisations.find((o) => o.id === assignOrgId) ||
      selectedOrg ||
      project.organisations[0];
    if (!targetOrg) return;

    let charId = assignCharId;
    let nextChars = [...project.characters];
    const targetOffice = (targetOrg.offices || []).find(
      (o) => o.id === assignOfficeId,
    );
    const derivedTitle =
      assignRoleTitle.trim() ||
      (targetOffice ? formatOfficeTitle(targetOffice) : 'Official');
    const leaderFlag = assignIsLeader || Boolean(targetOffice?.isLeaderOffice);

    if (charId === '__player__') {
      // Protagonist stays tracked on playerCharacter & staffAssignments without duplicating an NPC card
    } else if (charId === '__new__' || !nextChars.some((c) => c.id === charId)) {
      if (!assignNewCharName.trim()) return;
      charId = uid('char');
      nextChars.push({
        id: charId,
        name: assignNewCharName.trim(),
        role: derivedTitle,
        gender: 'Female',
        extraDetails: `Appointed as ${derivedTitle} in ${targetOrg.name}.`,
        folder: targetOrg.name,
        colorBg: '#1E293B',
        colorText: '#F8FAFC',
        colorAccent: '#D97706',
        status: 'Active',
        canBeReassigned: true,
        canBeFired: true,
        organisationId: targetOrg.parentOrgId || targetOrg.id,
        subOfficeId: targetOrg.parentOrgId ? targetOrg.id : undefined,
        stats: { Loyalty: 65, Influence: 55 },
      });
    } else {
      nextChars = nextChars.map((c) =>
        c.id === charId
          ? {
              ...c,
              role: derivedTitle,
              organisationId: targetOrg.parentOrgId || targetOrg.id,
              subOfficeId: targetOrg.parentOrgId ? targetOrg.id : c.subOfficeId,
              status: 'Active',
            }
          : c,
      );
    }

    const newAssign: StaffAssignment = {
      id: uid('staff'),
      characterId: charId,
      organisationId: targetOrg.id,
      officeId: targetOffice?.id,
      roleTitle: derivedTitle,
      isLeader: leaderFlag,
      status: 'Active',
    };

    const nextOrgs = project.organisations.map((o) => {
      if (o.id !== targetOrg.id) return o;
      const members =
        charId !== '__player__' && !o.memberIds.includes(charId)
          ? [...o.memberIds, charId]
          : o.memberIds;
      return {
        ...o,
        memberIds: members,
        headCharacterId: leaderFlag ? charId : o.headCharacterId,
      };
    });

    updateAndSync({
      characters: nextChars,
      organisations: nextOrgs,
      staffAssignments: [newAssign, ...staffAssignments],
    });
    setAssignNewCharName('');
    setAssignRoleTitle('');
    setAddingStaffOpen(false);
  };

  const hireNewStaffIntoOrg = (org: Organisation) => {
    if (!hireCharName.trim()) return;
    const newStaffId = uid('char');
    const roleLabel = hireCharRole.trim() || 'Official';
    const newStaff = {
      id: newStaffId,
      name: hireCharName.trim(),
      role: roleLabel,
      gender: 'Female' as const,
      extraDetails: `Hired into ${org.name}.`,
      folder: org.name,
      colorBg: '#1E293B',
      colorText: '#F8FAFC',
      colorAccent: '#D97706',
      status: 'Active' as const,
      canBeReassigned: true,
      canBeFired: true,
      organisationId: org.parentOrgId || org.id,
      subOfficeId: org.parentOrgId ? org.id : undefined,
      stats: { Loyalty: 60 },
    };
    const nextOrgs = project.organisations.map((o) =>
      o.id === org.id ? { ...o, memberIds: [...o.memberIds, newStaffId] } : o,
    );
    const autoAssign: StaffAssignment = {
      id: uid('staff'),
      characterId: newStaffId,
      organisationId: org.id,
      roleTitle: roleLabel,
      isLeader: false,
      status: 'Active',
    };
    updateAndSync({
      characters: [...project.characters, newStaff],
      organisations: nextOrgs,
      staffAssignments: [autoAssign, ...staffAssignments],
    });
    setHireCharName('');
    setHireCharRole('');
  };

  const addLocation = (scope: 'this_country' | 'other_country') => {
    const loc: LocationItem = {
      id: uid('loc'),
      name: scope === 'this_country' ? 'New Province / City' : 'Foreign Nation',
      scope,
      level: scope === 'this_country' ? 'Province' : 'Country',
      description: '',
    };
    updateAndSync({ locations: [...project.locations, loc] });
  };

  const addCodexEntry = () => {
    const entry: CodexEntry = {
      id: uid('cdx'),
      title: 'New Constitutional Article',
      category: 'Constitutional Law',
      linkedType: 'custom',
      content: 'Write lore, legal statutes, or institutional rules.',
      visible: true,
      amendments: [],
    };
    onUpdateProject({
      ...project,
      codexEntries: [...project.codexEntries, entry],
    });
    setSelectedCodexId(entry.id);
  };

  const updateCodexEntry = (id: string, patch: Partial<CodexEntry>) => {
    onUpdateProject({
      ...project,
      codexEntries: project.codexEntries.map((c) =>
        c.id === id ? { ...c, ...patch } : c,
      ),
    });
  };

  const handleQuickAppoint = (
    org: Organisation,
    office: OrganisationOffice,
    characterId: string,
  ) => {
    const title = formatOfficeTitle(office);
    let nextAssignments = [...staffAssignments];
    let nextOrgs = [...project.organisations];
    let nextChars = [...project.characters];

    if (characterId === '__vacate__') {
      nextAssignments = nextAssignments.map((a) =>
        a.organisationId === org.id &&
        (a.officeId === office.id || (!a.officeId && a.roleTitle === title)) &&
        a.status === 'Active'
          ? { ...a, status: 'Former' as const }
          : a,
      );
      if (office.isLeaderOffice) {
        nextOrgs = nextOrgs.map((o) =>
          o.id === org.id ? { ...o, headCharacterId: undefined } : o,
        );
      }
      updateAndSync({
        staffAssignments: nextAssignments,
        organisations: nextOrgs,
      });
      return;
    }

    if (office.maxHolders === 1 || office.isLeaderOffice) {
      nextAssignments = nextAssignments.map((a) =>
        a.organisationId === org.id &&
        (a.officeId === office.id || (!a.officeId && a.roleTitle === title)) &&
        a.status === 'Active'
          ? { ...a, status: 'Former' as const }
          : a,
      );
    }

    const newAssignment: StaffAssignment = {
      id: uid('staff'),
      characterId,
      organisationId: org.id,
      officeId: office.id,
      roleTitle: title,
      isLeader: office.isLeaderOffice,
      status: 'Active',
    };
    nextAssignments = [newAssignment, ...nextAssignments];

    if (characterId !== '__player__') {
      nextChars = nextChars.map((c) =>
        c.id === characterId
          ? {
              ...c,
              role: title,
              organisationId: org.parentOrgId || org.id,
              subOfficeId: org.parentOrgId ? org.id : c.subOfficeId,
              status: 'Active',
            }
          : c,
      );
    }

    nextOrgs = nextOrgs.map((o) => {
      if (o.id !== org.id) return o;
      const members =
        characterId !== '__player__' && !o.memberIds.includes(characterId)
          ? [...o.memberIds, characterId]
          : o.memberIds;
      return {
        ...o,
        memberIds: members,
        headCharacterId: office.isLeaderOffice
          ? characterId
          : o.headCharacterId,
      };
    });

    updateAndSync({
      staffAssignments: nextAssignments,
      organisations: nextOrgs,
      characters: nextChars,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center p-1 bg-slate-200/70 rounded-lg gap-0.5">
          <button
            type="button"
            onClick={() => setSubTab('institutions')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
              subTab === 'institutions'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Institutions Hierarchy ({project.organisations.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('orgs')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
              subTab === 'orgs'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Organisations &amp; Staff
          </button>
          <button
            type="button"
            onClick={() => setSubTab('locations')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
              subTab === 'locations'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Locations ({project.locations.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('codex')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
              subTab === 'codex'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Codex &amp; Amendments ({project.codexEntries.length})
          </button>
        </div>

        {(subTab === 'orgs' || subTab === 'institutions') && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openNewOrgModal(false)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add organization
            </button>
            <button
              type="button"
              onClick={() => openNewOrgModal(true)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              New Sub-Office
            </button>
            {selectedOrg && (
              <button
                type="button"
                onClick={() => setLogoDesignerOpen(true)}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 whitespace-nowrap"
              >
                <Palette className="w-4 h-4" />
                Seal &amp; Logo Studio
              </button>
            )}
          </div>
        )}
      </div>

      {/* INSTITUTIONS BRANCH HIERARCHY & QUICK APPOINTMENTS */}
      {subTab === 'institutions' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-amber-900 uppercase tracking-wider">
              <Building2 className="w-4 h-4" />
              <span>
                {project.worldSystems?.countryProfile?.countryName || 'Main Country'}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-700">Constitutional Branches</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-600">Offices &amp; Sub-Offices</span>
            </div>
            <p className="text-xs text-slate-500">
              Browse every ministry, legislature, court, and agency underneath the national hierarchy. Pick offices to appoint or vacate holders directly, or adjust seal aging.
            </p>
          </div>

          <div className="space-y-4">
            {HIERARCHY_BRANCHES.map((branch) => {
              const branchOrgs = project.organisations.filter(
                (o) => !o.parentOrgId && inferHierarchyBranch(o) === branch,
              );
              const subOnlyOrgs = project.organisations.filter(
                (o) =>
                  o.parentOrgId &&
                  inferHierarchyBranch(o) === branch &&
                  !branchOrgs.some((b) => b.id === o.parentOrgId),
              );
              const topOrgs = [...branchOrgs, ...subOnlyOrgs];
              return (
                <div
                  key={branch}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold tracking-wide uppercase">
                      <Shield className="w-4 h-4 text-amber-400" />
                      {branch}
                    </div>
                    <span className="text-[11px] text-slate-300 font-mono-tabular">
                      {topOrgs.length} {topOrgs.length === 1 ? 'Institution' : 'Institutions'}
                    </span>
                  </div>

                  {topOrgs.length === 0 ? (
                    <div className="p-4 text-xs text-slate-500 flex items-center justify-between">
                      <span>No institutions assigned to {branch} yet.</span>
                      <button
                        type="button"
                        onClick={() => openNewOrgModal(false)}
                        className="px-2.5 py-1 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50"
                      >
                        + Add into {branch}
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {topOrgs.map((org) => {
                        const childSubOffices = project.organisations.filter(
                          (sub) => sub.parentOrgId === org.id,
                        );
                        const aging = org.sealAgingLevel ?? 0;
                        const sealStyle =
                          aging > 0
                            ? {
                                filter: `sepia(${((aging / 100) * 0.72).toFixed(2)}) contrast(${(
                                  1 -
                                  (aging / 100) * 0.14
                                ).toFixed(2)})`,
                              }
                            : undefined;

                        return (
                          <div
                            key={org.id}
                            className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div
                                  className="w-10 h-10 rounded-lg bg-white border border-slate-300 flex items-center justify-center overflow-hidden shrink-0"
                                  style={sealStyle}
                                >
                                  {org.logoUrl ? (
                                    <img
                                      src={org.logoUrl}
                                      alt={org.name}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <GameIcon
                                      iconId={org.logoIconId}
                                      customIcons={project.customIcons}
                                      className="w-5 h-5 text-slate-700"
                                    />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-slate-900 truncate">
                                    {org.name}
                                  </div>
                                  {org.motto && (
                                    <div className="text-[10px] italic text-amber-800 truncate">
                                      &ldquo;{org.motto}&rdquo;
                                    </div>
                                  )}
                                  <div className="text-[11px] text-slate-500">
                                    {org.orgType} · {org.status}
                                    {aging > 0 ? ` · Aged Seal ${aging}%` : ''}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedOrgId(org.id);
                                    setLogoDesignerOpen(true);
                                  }}
                                  className="px-2 py-1 text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded hover:bg-amber-100"
                                >
                                  Seal
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedOrgId(org.id);
                                    setSubTab('orgs');
                                  }}
                                  className="px-2 py-1 text-[11px] font-semibold bg-white border border-slate-300 text-slate-800 rounded hover:bg-slate-100"
                                >
                                  Full Edit
                                </button>
                              </div>
                            </div>

                            {/* Seal Wear quick slider */}
                            <div className="flex items-center gap-2 text-[11px] text-slate-600">
                              <span className="font-semibold shrink-0">Seal Wear:</span>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                value={aging}
                                onChange={(e) =>
                                  updateOrg(org.id, {
                                    sealAgingLevel: Number(e.target.value),
                                  })
                                }
                                className="flex-1 accent-amber-800 cursor-pointer"
                              />
                              <span className="font-mono-tabular w-8 text-right">
                                {aging}%
                              </span>
                            </div>

                            {/* Offices & Direct Appointments */}
                            <div className="space-y-2 pt-2 border-t border-slate-200">
                              <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                                Offices &amp; Seat Holders
                              </div>
                              {(org.offices || []).length === 0 ? (
                                <div className="flex items-center justify-between text-[11px] text-slate-500 bg-white p-2 rounded border border-slate-200">
                                  <span>
                                    Head:{' '}
                                    {org.headCharacterId === '__player__'
                                      ? `${project.playerCharacter.customName || project.playerCharacter.defaultName} (You)`
                                      : project.characters.find(
                                          (c) => c.id === org.headCharacterId,
                                        )?.name || 'Vacant'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateOrg(org.id, {
                                        offices: buildStarterOffices(
                                          getTemplateIdForOrgType(org.orgType),
                                          org.name.replace(/^Ministry of\s+/i, ''),
                                        ),
                                      });
                                    }}
                                    className="text-amber-800 font-semibold hover:underline"
                                  >
                                    + Generate Offices
                                  </button>
                                </div>
                              ) : (
                                (org.offices || []).map((office) => {
                                  const title = formatOfficeTitle(office);
                                  const holders = staffAssignments.filter(
                                    (a) =>
                                      a.organisationId === org.id &&
                                      a.status === 'Active' &&
                                      (a.officeId === office.id ||
                                        (!a.officeId && a.roleTitle === title)),
                                  );
                                  const primaryHolderId = holders[0]?.characterId || '';
                                  return (
                                    <div
                                      key={office.id}
                                      className="p-2 bg-white border border-slate-200 rounded-lg space-y-1.5"
                                    >
                                      <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="font-bold text-slate-900 truncate">
                                          {title}
                                        </span>
                                        <span className="text-[10px] font-mono-tabular px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
                                          {holders.length}/
                                          {office.maxHolders === null
                                            ? '∞'
                                            : office.maxHolders}
                                        </span>
                                      </div>
                                      <select
                                        value={primaryHolderId}
                                        onChange={(e) =>
                                          handleQuickAppoint(
                                            org,
                                            office,
                                            e.target.value || '__vacate__',
                                          )
                                        }
                                        className="w-full px-2 py-1 text-[11px] bg-slate-50 border border-slate-300 rounded font-medium text-slate-800"
                                      >
                                        <option value="">Vacant Seat (Unappointed)</option>
                                        <option value="__player__">
                                          ★{' '}
                                          {project.playerCharacter.customName ||
                                            project.playerCharacter.defaultName}{' '}
                                          (Player Protagonist)
                                        </option>
                                        {project.characters.map((c) => (
                                          <option key={c.id} value={c.id}>
                                            {c.name} ({c.status})
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  );
                                })
                              )}
                            </div>

                            {/* Nested Sub-Offices */}
                            {childSubOffices.length > 0 && (
                              <div className="pt-2 border-t border-slate-200 space-y-1.5">
                                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                  Sub-Offices &amp; Subordinate Agencies
                                </div>
                                {childSubOffices.map((sub) => (
                                  <div
                                    key={sub.id}
                                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                                  >
                                    <span className="font-semibold text-slate-800 truncate">
                                      ↳ {sub.name}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedOrgId(sub.id);
                                        setSubTab('orgs');
                                      }}
                                      className="text-[11px] font-semibold text-amber-800 hover:underline shrink-0"
                                    >
                                      Open
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ORGANISATIONS & STAFF MANAGER */}
      {subTab === 'orgs' && (
        <div className="space-y-6">
          {/* Search & Multi-Folder Filter Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orgSearch}
                  onChange={(e) => setOrgSearch(e.target.value)}
                  placeholder="Search organizations, offices, & staff..."
                  className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>
              <span className="text-[11px] font-mono-tabular font-semibold uppercase tracking-wider text-slate-500 px-2.5 py-1 bg-slate-100 rounded-md">
                {filteredOrganisations.length}{' '}
                {filteredOrganisations.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_FOLDER_CHIPS.map((chip) => {
                const active = activeFolderChip === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setActiveFolderChip(chip.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors ${
                      active
                        ? 'bg-amber-900 text-white border-amber-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}

              {customFolders.map((folder) => {
                const chipId = `folder:${folder}`;
                const active = activeFolderChip === chipId;
                return (
                  <button
                    key={chipId}
                    type="button"
                    onClick={() => setActiveFolderChip(chipId)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-amber-50 text-amber-950 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    {folder}
                  </button>
                );
              })}

              {addingFolderChip ? (
                <div className="inline-flex items-center gap-1">
                  <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleCreateCustomFolder(newFolderName);
                        setNewFolderName('');
                        setAddingFolderChip(false);
                      }
                    }}
                    placeholder="Folder name..."
                    className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg bg-white w-36"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => {
                      handleCreateCustomFolder(newFolderName);
                      setNewFolderName('');
                      setAddingFolderChip(false);
                    }}
                    className="px-2.5 py-1 text-xs font-semibold bg-slate-900 text-white rounded-lg"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddingFolderChip(false);
                      setNewFolderName('');
                    }}
                    className="px-2 py-1 text-xs text-slate-500 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingFolderChip(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border border-dashed border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  New folder
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-2">
              {filteredOrganisations.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <p className="text-xs font-semibold text-slate-700">
                    No matching organizations
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Add an organization or clear the folder filter.
                  </p>
                </div>
              ) : (
                filteredOrganisations.map((org) => {
                  const parent = project.organisations.find(
                    (p) => p.id === org.parentOrgId,
                  );
                  const officeCount = (org.offices || []).length;
                  return (
                    <button
                      key={org.id}
                      type="button"
                      onClick={() => {
                        setSelectedOrgId(org.id);
                        setOrgTemplateChoice(getTemplateIdForOrgType(org.orgType));
                      }}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left ${
                        selectedOrg?.id === org.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-50'
                      } ${org.parentOrgId ? 'pl-6' : ''}`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                        {org.logoUrl ? (
                          <img
                            src={org.logoUrl}
                            alt={org.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <GameIcon
                            iconId={org.logoIconId}
                            customIcons={project.customIcons}
                            className="w-4 h-4"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">{org.name}</div>
                        <div
                          className={`text-[11px] truncate ${
                            selectedOrg?.id === org.id
                              ? 'text-slate-300'
                              : 'text-slate-500'
                          }`}
                        >
                          {org.orgType}
                          {parent ? ` · Under ${parent.name}` : ''}
                          {officeCount > 0 ? ` · ${officeCount} offices` : ''} ·{' '}
                          {org.status}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-8">
            {selectedOrg ? (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setLogoDesignerOpen(true)}
                      title="Open Seal & Logo Studio"
                      className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 hover:border-amber-500 flex items-center justify-center overflow-hidden transition-colors cursor-pointer shrink-0"
                    >
                      {selectedOrg.logoUrl ? (
                        <img
                          src={selectedOrg.logoUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <GameIcon
                          iconId={selectedOrg.logoIconId}
                          customIcons={project.customIcons}
                          className="w-6 h-6 text-slate-700"
                        />
                      )}
                    </button>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {selectedOrg.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 mt-1">
                        <button
                          type="button"
                          onClick={() => setLogoDesignerOpen(true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800"
                        >
                          <Palette className="w-3 h-3" />
                          Design Logo
                        </button>
                        <label className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:underline cursor-pointer">
                          <Upload className="w-3 h-3" />
                          Upload Logo Image
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const url = await fileToDataUrl(f, 300);
                              updateOrg(selectedOrg.id, { logoUrl: url });
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextOrgs = project.organisations.filter(
                        (o) => o.id !== selectedOrg.id,
                      );
                      updateAndSync({ organisations: nextOrgs });
                      setSelectedOrgId(nextOrgs[0]?.id || '');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">Name</span>
                    <input
                      type="text"
                      value={selectedOrg.name}
                      onChange={(e) =>
                        updateOrg(selectedOrg.id, { name: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Institutional Motto
                    </span>
                    <input
                      type="text"
                      value={selectedOrg.motto || ''}
                      onChange={(e) =>
                        updateOrg(selectedOrg.id, { motto: e.target.value || undefined })
                      }
                      placeholder="e.g. Protect & Serve / Lex et Veritas"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Institution Type
                    </span>
                    <select
                      value={selectedOrg.orgType}
                      onChange={(e) =>
                        updateOrg(selectedOrg.id, {
                          orgType: e.target.value as OrgType,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      {ORG_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Minister / Head of Office (from Characters)
                    </span>
                    <select
                      value={selectedOrg.headCharacterId || ''}
                      onChange={(e) =>
                        updateOrg(selectedOrg.id, {
                          headCharacterId: e.target.value || undefined,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="">Vacant</option>
                      <option value="__player__">
                        ★ {project.playerCharacter.customName || project.playerCharacter.defaultName} (Protagonist)
                      </option>
                      {project.characters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.status})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Parent Department / Branch (for Sub-Offices)
                    </span>
                    <select
                      value={selectedOrg.parentOrgId || ''}
                      onChange={(e) =>
                        updateOrg(selectedOrg.id, {
                          parentOrgId: e.target.value || undefined,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="">Top-Level Institution</option>
                      {project.organisations
                        .filter((o) => o.id !== selectedOrg.id)
                        .map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                    </select>
                  </label>

                  <div className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Icon Library Seal
                    </span>
                    <button
                      type="button"
                      onClick={() => setIconPickerOpen(true)}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100"
                    >
                      <span className="flex items-center gap-2 font-semibold text-slate-900 truncate">
                        <GameIcon
                          iconId={selectedOrg.logoIconId || 'ppl_building'}
                          customIcons={project.customIcons}
                          className="w-4 h-4"
                        />
                        {BUILTIN_ICON_LIBRARY.find((i) => i.id === selectedOrg.logoIconId)?.label ||
                          'Pick Icon'}
                      </span>
                      <span className="text-amber-800 font-semibold shrink-0">Browse...</span>
                    </button>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">Status</span>
                    <select
                      value={selectedOrg.status}
                      onChange={(e) => {
                        const nextStatus = e.target.value as OrgStatus;
                        updateOrg(selectedOrg.id, {
                          status: nextStatus,
                          onlyForMerger: nextStatus === 'Dormant' ? true : false,
                        });
                      }}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="Active">Active</option>
                      <option value="Dormant">Dormant (Exists Only After Merger / Creation)</option>
                      <option value="Dissolved">Dissolved / Abolished</option>
                      <option value="Merged">Merged</option>
                      <option value="Banned">Banned</option>
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Constitutional Hierarchy Branch
                    </span>
                    <select
                      value={inferHierarchyBranch(selectedOrg)}
                      onChange={(e) =>
                        updateOrg(selectedOrg.id, {
                          hierarchyBranch: e.target.value as HierarchyBranchType,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      {HIERARCHY_BRANCHES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Seal Aging / Archival Wear ({selectedOrg.sealAgingLevel ?? 0}%)
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={selectedOrg.sealAgingLevel ?? 0}
                      onChange={(e) =>
                        updateOrg(selectedOrg.id, {
                          sealAgingLevel: Number(e.target.value),
                        })
                      }
                      className="w-full accent-amber-800 cursor-pointer mt-2"
                    />
                  </label>

                  {selectedOrg.orgType === 'Political Party' && (
                    <>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          Parliamentary Seats
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={selectedOrg.seats ?? 0}
                          onChange={(e) =>
                            updateOrg(selectedOrg.id, {
                              seats: Math.max(0, Number(e.target.value)),
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono-tabular"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          Party Seat Color
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={selectedOrg.partyColor || '#2563EB'}
                            onChange={(e) =>
                              updateOrg(selectedOrg.id, { partyColor: e.target.value })
                            }
                            className="w-9 h-9 rounded cursor-pointer"
                          />
                          <span className="text-xs text-slate-600 font-mono-tabular">
                            {selectedOrg.partyColor || '#2563EB'}
                          </span>
                        </div>
                      </label>
                    </>
                  )}
                </div>

                {project.organisations.some(
                  (o) => o.orgType === 'Political Party' && (o.seats ?? 0) > 0,
                ) && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span>Parliament Balance</span>
                      <span className="font-mono-tabular text-slate-600">
                        {project.organisations
                          .filter((o) => o.orgType === 'Political Party' && o.status === 'Active')
                          .reduce((sum, o) => sum + (o.seats ?? 0), 0)}{' '}
                        Active Seats
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full overflow-hidden bg-slate-200 flex">
                      {project.organisations
                        .filter(
                          (o) =>
                            o.orgType === 'Political Party' &&
                            o.status === 'Active' &&
                            (o.seats ?? 0) > 0,
                        )
                        .map((party) => (
                          <div
                            key={party.id}
                            title={`${party.name}: ${party.seats} seats`}
                            style={{
                              width: `${party.seats ?? 0}%`,
                              flexGrow: party.seats ?? 0,
                              backgroundColor: party.partyColor || '#334155',
                            }}
                          />
                        ))}
                    </div>
                  </div>
                )}

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Additional Description & Powers
                  </span>
                  <textarea
                    rows={3}
                    value={selectedOrg.description}
                    onChange={(e) =>
                      updateOrg(selectedOrg.id, { description: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </label>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                  <div className="space-y-1.5 pb-2 border-b border-slate-200">
                    <label className="flex items-center gap-2 text-xs font-semibold text-amber-950 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedOrg.onlyForMerger || selectedOrg.status === 'Dormant')}
                        onChange={(e) =>
                          updateOrg(selectedOrg.id, {
                            onlyForMerger: e.target.checked,
                            status: e.target.checked ? 'Dormant' : 'Active',
                          })
                        }
                        className="w-4 h-4 accent-amber-800"
                      />
                      <span>Exists only for the purposes of a merger (dormant until merged or enacted)</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedOrg.hideWhenInactive ?? false}
                        onChange={(e) =>
                          updateOrg(selectedOrg.id, { hideWhenInactive: e.target.checked })
                        }
                        className="w-4 h-4 accent-amber-800"
                      />
                      <span>Remove from active rosters &amp; Codex once Abolished / Dissolved / Merged</span>
                    </label>
                  </div>
                  <ConditionEditor
                    label="Department Existence Condition (Optional — leave empty to always exist)"
                    project={project}
                    condition={selectedOrg.existenceCondition}
                    onChange={(cond) =>
                      updateOrg(selectedOrg.id, { existenceCondition: cond })
                    }
                  />
                  <p className="text-[11px] text-slate-500">
                    When set, this department or office only exists in government rosters, executive menus, device tabs, and Codex while this condition is true.
                  </p>
                </div>

                <InstitutionalDocsEditor
                  docs={selectedOrg.documents || []}
                  project={project}
                  onChange={(docs) => updateOrg(selectedOrg.id, { documents: docs })}
                />

                {/* Staff Manager */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold text-slate-800">
                    Staff Manager (Hire, Assign & Dismiss)
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {project.characters
                      .filter(
                        (c) =>
                          c.organisationId === selectedOrg.id ||
                          c.subOfficeId === selectedOrg.id,
                      )
                      .map((staff) => (
                        <div
                          key={staff.id}
                          className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                        >
                          <span className="font-semibold text-slate-900">
                            {staff.name}
                          </span>
                          <span className="text-slate-500">({staff.role})</span>
                          <button
                            type="button"
                            onClick={() => {
                              const nextChars = project.characters.map((c) =>
                                c.id === staff.id
                                  ? {
                                      ...c,
                                      organisationId:
                                        c.organisationId === selectedOrg.id
                                          ? undefined
                                          : c.organisationId,
                                      subOfficeId:
                                        c.subOfficeId === selectedOrg.id
                                          ? undefined
                                          : c.subOfficeId,
                                    }
                                  : c,
                              );
                              updateAndSync({ characters: nextChars });
                            }}
                            className="text-red-600 hover:text-red-800 ml-1"
                            title="Remove from office"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={hireCharName}
                      onChange={(e) => setHireCharName(e.target.value)}
                      placeholder="New staff name"
                      className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      value={hireCharRole}
                      onChange={(e) => setHireCharRole(e.target.value)}
                      placeholder="Role / Title"
                      className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => hireNewStaffIntoOrg(selectedOrg)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Hire into Office
                    </button>
                  </div>
                </div>

                {/* Custom Folders Membership */}
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      Assigned Custom Folders
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Overlap across folders without duplicating institutions
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {customFolders.length === 0 ? (
                      <span className="text-[11px] text-slate-500">
                        Use &ldquo;+ New folder&rdquo; above to create custom folders.
                      </span>
                    ) : (
                      customFolders.map((folder) => {
                        const assigned = (selectedOrg.folders || []).includes(folder);
                        return (
                          <button
                            key={folder}
                            type="button"
                            onClick={() => {
                              const curr = selectedOrg.folders || [];
                              const next = assigned
                                ? curr.filter((f) => f !== folder)
                                : [...curr, folder];
                              updateOrg(selectedOrg.id, { folders: next });
                            }}
                            className={`px-2.5 py-1 text-xs font-medium rounded-lg border ${
                              assigned
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {folder}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Organization-Specific Offices Editor */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-amber-800" />
                        Organization-Specific Offices ({(selectedOrg.offices || []).length})
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Define titles, leader seats, maximum holders, and appointment availability.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={orgTemplateChoice}
                      onChange={(e) => setOrgTemplateChoice(e.target.value)}
                      className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      {STARTER_OFFICE_TEMPLATES.map((tpl) => (
                        <option key={tpl.id} value={tpl.id}>
                          {tpl.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        updateOrg(selectedOrg.id, {
                          offices: buildStarterOffices(
                            orgTemplateChoice,
                            selectedOrg.name.replace(/^Ministry of\s+/i, ''),
                          ),
                        })
                      }
                      className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 shrink-0"
                    >
                      Apply starter structure
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const blank: OrganisationOffice = {
                          id: uid('office'),
                          titlePrefix: 'Custom Title',
                          portfolio: '',
                          isLeaderOffice: (selectedOrg.offices || []).length === 0,
                          maxHolders: 1,
                          availableForAppointments: true,
                        };
                        updateOrg(selectedOrg.id, {
                          offices: [...(selectedOrg.offices || []), blank],
                        });
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 text-slate-800 rounded-lg hover:bg-slate-50 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add office
                    </button>
                  </div>

                  {(selectedOrg.offices || []).length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(selectedOrg.offices || []).map((office) => {
                        const heldCount = getActiveHoldersCount(
                          selectedOrg.id,
                          office.id,
                        );
                        const patchOffice = (patch: Partial<OrganisationOffice>) => {
                          const nextOffices = (selectedOrg.offices || []).map((o) =>
                            o.id === office.id ? { ...o, ...patch } : o,
                          );
                          updateOrg(selectedOrg.id, { offices: nextOffices });
                        };
                        return (
                          <div
                            key={office.id}
                            className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {formatOfficeTitle(office)}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[10px] font-mono-tabular px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">
                                  {heldCount}/
                                  {office.maxHolders === null ? '∞' : office.maxHolders}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateOrg(selectedOrg.id, {
                                      offices: (selectedOrg.offices || []).filter(
                                        (o) => o.id !== office.id,
                                      ),
                                    });
                                  }}
                                  className="text-slate-400 hover:text-rose-600"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <select
                              value={office.titlePrefix}
                              onChange={(e) =>
                                patchOffice({ titlePrefix: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                            >
                              {ALL_OFFICE_TITLE_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>

                            <input
                              type="text"
                              value={office.portfolio}
                              onChange={(e) =>
                                patchOffice({ portfolio: e.target.value })
                              }
                              placeholder="Portfolio or custom title"
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                            />

                            <div className="flex items-center justify-between gap-2">
                              <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={office.isLeaderOffice}
                                  onChange={(e) =>
                                    patchOffice({ isLeaderOffice: e.target.checked })
                                  }
                                  className="w-3.5 h-3.5 accent-amber-700"
                                />
                                Leader office
                              </label>
                              <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-700">
                                Max
                                <input
                                  type="number"
                                  min={1}
                                  value={office.maxHolders ?? ''}
                                  onChange={(e) =>
                                    patchOffice({
                                      maxHolders:
                                        e.target.value === ''
                                          ? null
                                          : Math.max(1, Number(e.target.value)),
                                    })
                                  }
                                  placeholder="∞"
                                  className="w-14 px-2 py-1 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                                />
                              </label>
                            </div>

                            <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={office.availableForAppointments}
                                onChange={(e) =>
                                  patchOffice({
                                    availableForAppointments: e.target.checked,
                                  })
                                }
                                className="w-3.5 h-3.5 accent-amber-700"
                              />
                              Available for new appointments
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>

          {/* STAFF ASSIGNMENTS REGISTER */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-amber-800">
                  Staff Register
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Staff assignments ({staffAssignments.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Connect characters to institutions, appoint them into specific offices, and track current or historical leaders.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const defaultOrg = selectedOrg || project.organisations[0];
                  setAssignOrgId(defaultOrg?.id || '');
                  const firstOffice = defaultOrg?.offices?.[0];
                  setAssignOfficeId(firstOffice?.id || '');
                  setAssignRoleTitle(
                    firstOffice ? formatOfficeTitle(firstOffice) : '',
                  );
                  setAssignIsLeader(Boolean(firstOffice?.isLeaderOffice));
                  setAssignCharId(project.characters[0]?.id || '__new__');
                  setAddingStaffOpen((v) => !v);
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-amber-900 rounded-lg hover:bg-amber-800"
              >
                <Plus className="w-4 h-4" />
                Add staff
              </button>
            </div>

            {addingStaffOpen && (
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Character
                    </span>
                    <select
                      value={assignCharId}
                      onChange={(e) => setAssignCharId(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="__player__">
                        ★ {project.playerCharacter.customName || project.playerCharacter.defaultName} (Protagonist)
                      </option>
                      {project.characters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.status})
                        </option>
                      ))}
                      <option value="__new__">+ Create new character...</option>
                    </select>
                  </label>

                  {assignCharId === '__new__' && (
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-700">
                        New Official Name
                      </span>
                      <input
                        type="text"
                        value={assignNewCharName}
                        onChange={(e) => setAssignNewCharName(e.target.value)}
                        placeholder="Full name"
                        className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                      />
                    </label>
                  )}

                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Institution
                    </span>
                    <select
                      value={assignOrgId}
                      onChange={(e) => {
                        const orgId = e.target.value;
                        setAssignOrgId(orgId);
                        const found = project.organisations.find(
                          (o) => o.id === orgId,
                        );
                        const firstOff = found?.offices?.[0];
                        setAssignOfficeId(firstOff?.id || '');
                        setAssignRoleTitle(
                          firstOff ? formatOfficeTitle(firstOff) : '',
                        );
                        setAssignIsLeader(Boolean(firstOff?.isLeaderOffice));
                      }}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      {project.organisations.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Office Seat
                    </span>
                    <select
                      value={assignOfficeId}
                      onChange={(e) => {
                        const oid = e.target.value;
                        setAssignOfficeId(oid);
                        const targetOrg = project.organisations.find(
                          (o) => o.id === assignOrgId,
                        );
                        const off = (targetOrg?.offices || []).find(
                          (x) => x.id === oid,
                        );
                        if (off) {
                          setAssignRoleTitle(formatOfficeTitle(off));
                          setAssignIsLeader(off.isLeaderOffice);
                        }
                      }}
                      className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="">General Appointment (No specific seat)</option>
                      {(
                        project.organisations.find((o) => o.id === assignOrgId)
                          ?.offices || []
                      ).map((off) => {
                        const held = getActiveHoldersCount(assignOrgId, off.id);
                        const full =
                          off.maxHolders !== null && held >= off.maxHolders;
                        return (
                          <option key={off.id} value={off.id}>
                            {formatOfficeTitle(off)} ({held}/
                            {off.maxHolders === null ? '∞' : off.maxHolders}
                            {!off.availableForAppointments
                              ? ' · Closed'
                              : full
                              ? ' · Full'
                              : ' · Open'}
                            )
                          </option>
                        );
                      })}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-700">
                      Recorded Role Title
                    </span>
                    <input
                      type="text"
                      value={assignRoleTitle}
                      onChange={(e) => setAssignRoleTitle(e.target.value)}
                      placeholder="e.g. Minister of Interior"
                      className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={assignIsLeader}
                      onChange={(e) => setAssignIsLeader(e.target.checked)}
                      className="w-4 h-4 accent-amber-700"
                    />
                    Mark as active institution leader
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAddingStaffOpen(false)}
                      className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={createStaffAssignment}
                      className="px-4 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                    >
                      Save Appointment
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
                placeholder="Search staff assignments..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>

            {staffAssignments.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No staff assignments recorded yet. Click &ldquo;Add staff&rdquo; above to appoint officials to offices.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {staffAssignments
                  .filter((a) => {
                    const q = staffSearch.trim().toLowerCase();
                    if (!q) return true;
                    const playerDisplay =
                      project.playerCharacter.customName ||
                      project.playerCharacter.defaultName;
                    const holderName =
                      a.characterId === '__player__'
                        ? playerDisplay
                        : project.characters.find((c) => c.id === a.characterId)?.name || '';
                    const org = project.organisations.find(
                      (o) => o.id === a.organisationId,
                    );
                    return (
                      a.roleTitle.toLowerCase().includes(q) ||
                      holderName.toLowerCase().includes(q) ||
                      (org?.name.toLowerCase().includes(q) ?? false)
                    );
                  })
                  .map((a) => {
                    const holderName =
                      a.characterId === '__player__'
                        ? `${project.playerCharacter.customName || project.playerCharacter.defaultName} (You)`
                        : project.characters.find((c) => c.id === a.characterId)?.name ||
                          'Unknown Official';
                    const org = project.organisations.find(
                      (o) => o.id === a.organisationId,
                    );
                    return (
                      <div
                        key={a.id}
                        className="p-3 bg-white flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 flex items-center flex-wrap gap-1.5">
                            <span>{holderName}</span>
                            {a.isLeader && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-900 rounded">
                                <UserCheck className="w-3 h-3" />
                                Leader
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                                a.status === 'Active'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {a.status}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            {a.roleTitle} · {org?.name || 'Removed Institution'}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const nextStatus: 'Active' | 'Former' =
                                a.status === 'Active' ? 'Former' : 'Active';
                              updateAndSync({
                                staffAssignments: staffAssignments.map((item) =>
                                  item.id === a.id
                                    ? { ...item, status: nextStatus }
                                    : item,
                                ),
                              });
                            }}
                            className="px-2.5 py-1 text-[11px] font-medium border border-slate-300 rounded-md hover:bg-slate-50"
                          >
                            {a.status === 'Active'
                              ? 'Mark Former'
                              : 'Reactivate'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateAndSync({
                                staffAssignments: staffAssignments.filter(
                                  (item) => item.id !== a.id,
                                ),
                              })
                            }
                            className="p-1 text-slate-400 hover:text-rose-600"
                            title="Delete assignment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* LOCATIONS */}
      {subTab === 'locations' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Geography & Territory Hierarchy
              </h3>
              <p className="text-xs text-slate-500">
                Organize domestic provinces, cities, and buildings alongside foreign countries.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => addLocation('this_country')}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Domestic Location
              </button>
              <button
                type="button"
                onClick={() => addLocation('other_country')}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-800 border border-slate-300 rounded-lg"
              >
                <Globe className="w-3.5 h-3.5" />
                Add Other Country
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.locations.map((loc) => (
              <div
                key={loc.id}
                className="p-4 border border-slate-200 rounded-xl space-y-3 bg-slate-50/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600">
                    {loc.scope === 'this_country' ? 'Domestic Area' : 'Foreign Country / Region'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateAndSync({
                        locations: project.locations.filter((l) => l.id !== loc.id),
                      })
                    }
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Area Picture Preview & Picker */}
                <div className="space-y-2">
                  <div className="relative h-32 w-full rounded-lg overflow-hidden bg-slate-900 border border-slate-300 flex items-center justify-center">
                    {loc.imageUrl ? (
                      <img
                        src={loc.imageUrl}
                        alt={loc.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-slate-400">No area picture set</span>
                    )}
                    <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-black/75 hover:bg-black text-white text-[11px] font-semibold cursor-pointer">
                        <Upload className="w-3 h-3" />
                        Upload Image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await compressImageFileToDataUrl(f, 800, 0.85);
                            updateAndSync({
                              locations: project.locations.map((l) =>
                                l.id === loc.id ? { ...l, imageUrl: url } : l,
                              ),
                            });
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <select
                    value={loc.imageUrl || ''}
                    onChange={(e) =>
                      updateAndSync({
                        locations: project.locations.map((l) =>
                          l.id === loc.id
                            ? { ...l, imageUrl: e.target.value || undefined }
                            : l,
                        ),
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-[11px] bg-white border border-slate-300 rounded"
                  >
                    <option value="">Pick Suzerain / Rizia Area Art Preset...</option>
                    {CURATED_AREA_IMAGES.map((art) => (
                      <option key={art.id} value={art.imageUrl}>
                        {art.label} ({art.terrain})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={loc.name}
                    onChange={(e) =>
                      updateAndSync({
                        locations: project.locations.map((l) =>
                          l.id === loc.id ? { ...l, name: e.target.value } : l,
                        ),
                      })
                    }
                    className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded"
                  />
                  <select
                    value={loc.level}
                    onChange={(e) =>
                      updateAndSync({
                        locations: project.locations.map((l) =>
                          l.id === loc.id
                            ? { ...l, level: e.target.value as LocationItem['level'] }
                            : l,
                        ),
                      })
                    }
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  >
                    {loc.scope === 'this_country' ? (
                      <>
                        <option value="Province">1. Province</option>
                        <option value="City">2. City</option>
                        <option value="Building">3. Building / Landmark</option>
                      </>
                    ) : (
                      <option value="Country">Country</option>
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={loc.terrainType || ''}
                    onChange={(e) =>
                      updateAndSync({
                        locations: project.locations.map((l) =>
                          l.id === loc.id ? { ...l, terrainType: e.target.value } : l,
                        ),
                      })
                    }
                    placeholder="Terrain (e.g. Harbor)"
                    className="px-2 py-1 text-[11px] bg-white border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    value={loc.population || ''}
                    onChange={(e) =>
                      updateAndSync({
                        locations: project.locations.map((l) =>
                          l.id === loc.id ? { ...l, population: e.target.value } : l,
                        ),
                      })
                    }
                    placeholder="Pop (e.g. 4.2M)"
                    className="px-2 py-1 text-[11px] bg-white border border-slate-300 rounded"
                  />
                  <input
                    type="text"
                    value={loc.gdpContribution || ''}
                    onChange={(e) =>
                      updateAndSync({
                        locations: project.locations.map((l) =>
                          l.id === loc.id ? { ...l, gdpContribution: e.target.value } : l,
                        ),
                      })
                    }
                    placeholder="GDP Share (e.g. 24%)"
                    className="px-2 py-1 text-[11px] bg-white border border-slate-300 rounded"
                  />
                </div>

                {loc.scope === 'this_country' && (
                  <select
                    value={loc.parentId || ''}
                    onChange={(e) =>
                      updateAndSync({
                        locations: project.locations.map((l) =>
                          l.id === loc.id
                            ? { ...l, parentId: e.target.value || undefined }
                            : l,
                        ),
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  >
                    <option value="">Top-level region</option>
                    {project.locations
                      .filter((p) => p.id !== loc.id && p.scope === 'this_country')
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          Inside: {p.name} ({p.level})
                        </option>
                      ))}
                  </select>
                )}
                <textarea
                  rows={2}
                  value={loc.description}
                  onChange={(e) =>
                    updateAndSync({
                      locations: project.locations.map((l) =>
                        l.id === loc.id ? { ...l, description: e.target.value } : l,
                      ),
                    })
                  }
                  placeholder="Location details..."
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                />

                {/* Location Alerts */}
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                      Location Alerts ({(loc.alerts || []).length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextAlert: LocationAlert = {
                          id: uid('lalert'),
                          title: 'Local Dispatch',
                          message: 'Delegation awaiting your inspection in this territory.',
                          severity: 'info',
                        };
                        updateAndSync({
                          locations: project.locations.map((l) =>
                            l.id === loc.id
                              ? { ...l, alerts: [...(l.alerts || []), nextAlert] }
                              : l,
                          ),
                        });
                      }}
                      className="px-2 py-0.5 text-[11px] font-semibold bg-amber-100 text-amber-950 border border-amber-300 rounded hover:bg-amber-200"
                    >
                      + Add Alert
                    </button>
                  </div>
                  {(loc.alerts || []).map((al, aIdx) => (
                    <div
                      key={al.id}
                      className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={al.title}
                          onChange={(e) => {
                            const nextAlerts = [...(loc.alerts || [])];
                            nextAlerts[aIdx] = { ...al, title: e.target.value };
                            updateAndSync({
                              locations: project.locations.map((l) =>
                                l.id === loc.id ? { ...l, alerts: nextAlerts } : l,
                              ),
                            });
                          }}
                          placeholder="Alert title"
                          className="flex-1 px-2 py-1 text-[11px] font-semibold border border-slate-300 rounded"
                        />
                        <select
                          value={al.severity}
                          onChange={(e) => {
                            const nextAlerts = [...(loc.alerts || [])];
                            nextAlerts[aIdx] = {
                              ...al,
                              severity: e.target.value as LocationAlert['severity'],
                            };
                            updateAndSync({
                              locations: project.locations.map((l) =>
                                l.id === loc.id ? { ...l, alerts: nextAlerts } : l,
                              ),
                            });
                          }}
                          className="px-1.5 py-1 text-[11px] border border-slate-300 rounded bg-white"
                        >
                          <option value="info">Info / Notice</option>
                          <option value="warning">Warning / Urgent</option>
                          <option value="critical">Critical / Crisis</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            updateAndSync({
                              locations: project.locations.map((l) =>
                                l.id === loc.id
                                  ? {
                                      ...l,
                                      alerts: (l.alerts || []).filter((x) => x.id !== al.id),
                                    }
                                  : l,
                              ),
                            })
                          }
                          className="text-rose-600 p-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={al.message}
                        onChange={(e) => {
                          const nextAlerts = [...(loc.alerts || [])];
                          nextAlerts[aIdx] = { ...al, message: e.target.value };
                          updateAndSync({
                            locations: project.locations.map((l) =>
                              l.id === loc.id ? { ...l, alerts: nextAlerts } : l,
                            ),
                          });
                        }}
                        placeholder="Alert text shown on Map & Area cards"
                        className="w-full px-2 py-1 text-[11px] border border-slate-300 rounded"
                      />
                      <label className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer pt-0.5">
                        <input
                          type="checkbox"
                          checked={al.vanishAfterRead ?? false}
                          onChange={(e) => {
                            const nextAlerts = [...(loc.alerts || [])];
                            nextAlerts[aIdx] = { ...al, vanishAfterRead: e.target.checked };
                            updateAndSync({
                              locations: project.locations.map((l) =>
                                l.id === loc.id ? { ...l, alerts: nextAlerts } : l,
                              ),
                            });
                          }}
                          className="w-3.5 h-3.5 accent-amber-800"
                        />
                        <span>Vanish once read / dismissed</span>
                      </label>
                      <ConditionEditor
                        label="Show Alert Only If Condition (Optional)"
                        project={project}
                        condition={al.condition}
                        onChange={(cond) => {
                          const nextAlerts = [...(loc.alerts || [])];
                          nextAlerts[aIdx] = { ...al, condition: cond };
                          updateAndSync({
                            locations: project.locations.map((l) =>
                              l.id === loc.id ? { ...l, alerts: nextAlerts } : l,
                            ),
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>

                {/* Building / Location Merger Status & Existence */}
                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-700">
                        Site / Building Status
                      </span>
                      <select
                        value={loc.status || 'Active'}
                        onChange={(e) => {
                          const st = e.target.value as LocationItem['status'];
                          updateAndSync({
                            locations: project.locations.map((l) =>
                              l.id === loc.id
                                ? { ...l, status: st, onlyForMerger: st === 'Dormant' }
                                : l,
                            ),
                          });
                        }}
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                      >
                        <option value="Active">Active</option>
                        <option value="Dormant">Dormant (Exists Only After Merger)</option>
                        <option value="Merged">Merged</option>
                        <option value="Abolished">Abolished / Demolished</option>
                      </select>
                    </label>
                    <label className="flex items-center gap-2 text-[11px] font-semibold text-amber-950 cursor-pointer pt-4">
                      <input
                        type="checkbox"
                        checked={Boolean(loc.onlyForMerger || loc.status === 'Dormant')}
                        onChange={(e) =>
                          updateAndSync({
                            locations: project.locations.map((l) =>
                              l.id === loc.id
                                ? {
                                    ...l,
                                    onlyForMerger: e.target.checked,
                                    status: e.target.checked ? 'Dormant' : 'Active',
                                  }
                                : l,
                            ),
                          })
                        }
                        className="w-3.5 h-3.5 accent-amber-800"
                      />
                      <span>Exists only for merger</span>
                    </label>
                  </div>
                  <ConditionEditor
                    label="Site / Building Existence Condition (Optional)"
                    project={project}
                    condition={loc.existenceCondition}
                    onChange={(cond) =>
                      updateAndSync({
                        locations: project.locations.map((l) =>
                          l.id === loc.id ? { ...l, existenceCondition: cond } : l,
                        ),
                      })
                    }
                  />
                </div>

                <InstitutionalDocsEditor
                  title="Documents Inside This Building / Location"
                  docs={loc.documents || []}
                  project={project}
                  onChange={(docs) =>
                    updateAndSync({
                      locations: project.locations.map((l) =>
                        l.id === loc.id ? { ...l, documents: docs } : l,
                      ),
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CODEX MANAGEMENT & AMENDMENTS */}
      {subTab === 'codex' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Codex Pages</span>
              <button
                type="button"
                onClick={addCodexEntry}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Page
              </button>
            </div>

            <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
              {project.codexEntries.map((entry) => (
                <div
                  key={entry.id}
                  onClick={() => setSelectedCodexId(entry.id)}
                  className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border cursor-pointer ${
                    selectedCodex?.id === entry.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{entry.title}</div>
                    <div
                      className={`text-[11px] truncate ${
                        selectedCodex?.id === entry.id ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {entry.category}
                      {entry.unlockAtPageNumber ? ` · Unlocks Page #${entry.unlockAtPageNumber}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateCodexEntry(entry.id, { visible: !entry.visible });
                    }}
                    title={entry.visible ? 'Visible in Codex (click to switch off)' : 'Switched Off'}
                    className="p-1.5 rounded hover:bg-black/10 shrink-0"
                  >
                    {entry.visible ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 opacity-60" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            {selectedCodex ? (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-slate-600" />
                    <h3 className="text-base font-bold text-slate-900">
                      {selectedCodex.title}
                    </h3>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCodex.visible}
                      onChange={(e) =>
                        updateCodexEntry(selectedCodex.id, { visible: e.target.checked })
                      }
                      className="w-4 h-4 accent-slate-900"
                    />
                    Page Active in Codex
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-xs font-semibold text-slate-700">Title</span>
                    <input
                      type="text"
                      value={selectedCodex.title}
                      onChange={(e) =>
                        updateCodexEntry(selectedCodex.id, { title: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">Category</span>
                    <select
                      value={selectedCodex.category}
                      onChange={(e) =>
                        updateCodexEntry(selectedCodex.id, {
                          category: e.target.value as CodexCategory,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      {CODEX_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Restrict Until Page Number (optional)
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={selectedCodex.unlockAtPageNumber || ''}
                      onChange={(e) =>
                        updateCodexEntry(selectedCodex.id, {
                          unlockAtPageNumber: e.target.value
                            ? Number(e.target.value)
                            : undefined,
                        })
                      }
                      placeholder="Always unlocked if empty"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono-tabular"
                    />
                  </label>
                  <div className="self-end">
                    <ConditionEditor
                      label="Conditional Unlock (optional)"
                      condition={selectedCodex.unlockCondition}
                      project={project}
                      onChange={(unlockCondition) =>
                        updateCodexEntry(selectedCodex.id, { unlockCondition })
                      }
                    />
                  </div>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Codex Text
                  </span>
                  <textarea
                    rows={5}
                    value={selectedCodex.content}
                    onChange={(e) =>
                      updateCodexEntry(selectedCodex.id, { content: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </label>

                {/* Amendments */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      Constitutional Amendments (Abolish, Expand, Amend)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const amd: CodexAmendment = {
                          id: uid('amd'),
                          actionType: 'Amend',
                          title: 'New Amendment',
                          text: 'Details of the constitutional change.',
                        };
                        updateCodexEntry(selectedCodex.id, {
                          amendments: [...selectedCodex.amendments, amd],
                        });
                      }}
                      className="px-2.5 py-1 text-xs font-semibold bg-slate-900 text-white rounded-lg"
                    >
                      + Add Amendment
                    </button>
                  </div>

                  {selectedCodex.amendments.map((amd, idx) => (
                    <div
                      key={amd.id}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={amd.actionType}
                          onChange={(e) => {
                            const next = [...selectedCodex.amendments];
                            next[idx] = {
                              ...amd,
                              actionType: e.target.value as CodexAmendment['actionType'],
                            };
                            updateCodexEntry(selectedCodex.id, { amendments: next });
                          }}
                          className="px-2 py-1 text-xs bg-white border border-slate-300 rounded font-semibold"
                        >
                          <option value="Amend">Amend</option>
                          <option value="Expand">Expand</option>
                          <option value="Abolish">Abolish</option>
                          <option value="Enact">Enact</option>
                        </select>
                        <input
                          type="text"
                          value={amd.title}
                          onChange={(e) => {
                            const next = [...selectedCodex.amendments];
                            next[idx] = { ...amd, title: e.target.value };
                            updateCodexEntry(selectedCodex.id, { amendments: next });
                          }}
                          className="flex-1 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded"
                        />
                        <input
                          type="number"
                          min={1}
                          value={amd.triggerPageNumber || ''}
                          onChange={(e) => {
                            const next = [...selectedCodex.amendments];
                            next[idx] = {
                              ...amd,
                              triggerPageNumber: e.target.value
                                ? Number(e.target.value)
                                : undefined,
                            };
                            updateCodexEntry(selectedCodex.id, { amendments: next });
                          }}
                          placeholder="From Page #"
                          className="w-24 px-2 py-1 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateCodexEntry(selectedCodex.id, {
                              amendments: selectedCodex.amendments.filter(
                                (a) => a.id !== amd.id,
                              ),
                            })
                          }
                          className="text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={amd.text}
                        onChange={(e) => {
                          const next = [...selectedCodex.amendments];
                          next[idx] = { ...amd, text: e.target.value };
                          updateCodexEntry(selectedCodex.id, { amendments: next });
                        }}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      <NewOrganizationModal
        isOpen={newOrgModalOpen}
        initialSubOffice={newOrgSubMode}
        existingOrgs={project.organisations}
        availableFolders={customFolders}
        orgTypes={ORG_TYPES}
        onCreateFolder={handleCreateCustomFolder}
        onSave={handleCreateOrganisationFromModal}
        onClose={() => setNewOrgModalOpen(false)}
      />

      {selectedOrg && (
        <>
          <LogoDesignerModal
            key={`org_seal_${selectedOrg.id}`}
            isOpen={logoDesignerOpen}
            initialName={selectedOrg.name}
            initialIconId={selectedOrg.logoIconId || 'ppl_building'}
            initialMotto={selectedOrg.motto || ''}
            initialAgingLevel={selectedOrg.sealAgingLevel ?? 0}
            onSaveLogo={(dataUrl, logoName, agingLevel, mottoText) => {
              const newCustom = {
                id: uid('cicon'),
                name: logoName,
                imageUrl: dataUrl,
              };
              const nextOrgs = project.organisations.map((o) =>
                o.id === selectedOrg.id
                  ? {
                      ...o,
                      logoUrl: dataUrl,
                      motto: mottoText ?? o.motto,
                      sealAgingLevel: agingLevel ?? o.sealAgingLevel,
                    }
                  : o,
              );
              updateAndSync({
                organisations: nextOrgs,
                customIcons: [...project.customIcons, newCustom],
              });
            }}
            onClose={() => setLogoDesignerOpen(false)}
          />
          <IconPickerModal
            isOpen={iconPickerOpen}
            selectedIconId={selectedOrg.logoIconId}
            customIcons={project.customIcons}
            onSelect={(id) => updateOrg(selectedOrg.id, { logoIconId: id, logoUrl: undefined })}
            onClose={() => setIconPickerOpen(false)}
            title={`Pick Seal Icon for ${selectedOrg.name}`}
          />
        </>
      )}
    </div>
  );
};
