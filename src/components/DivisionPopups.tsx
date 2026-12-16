import React, { useState } from 'react';
import {
  AtSign,
  Award,
  ClipboardList,
  Crown,
  FileCheck2,
  FileSignature,
  FileSpreadsheet,
  FileText,
  FileWarning,
  Gavel,
  Globe,
  Handshake,
  Image as ImageIcon,
  Landmark,
  Mail,
  MessageCircle,
  Mic,
  Newspaper,
  Palette,
  Phone,
  PhoneCall,
  PhoneOff,
  Plus,
  Radio,
  ScrollText,
  ShieldAlert,
  Siren,
  Smartphone,
  Sparkles,
  Trash2,
  Tv,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  ContractTerm,
  GameProject,
  LegislativeButtonMode,
  NewspaperColumn,
  Organisation,
  PopupTemplate,
  PopupType,
  SceneAtmosphere,
} from '../types/game';
import { GameIcon } from '../utils/icons';
import { CURATED_AREA_IMAGES } from '../utils/mapRenderer';
import {
  generateProceduralBillTitle,
  generateProceduralHeadline,
} from '../utils/proceduralGenerators';
import { compressImageFileToDataUrl, fileToDataUrl, uid } from '../utils/storage';
import { ConditionEditor, EffectListEditor } from './LogicEditors';
import { LogoDesignerModal } from './LogoDesignerModal';

interface DivisionPopupsProps {
  project: GameProject;
  onUpdateProject: (next: GameProject) => void;
}

const POPUP_META: Record<
  PopupType,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    defaultApprove?: string;
    defaultDeny?: string;
  }
> = {
  report: { label: 'Report', icon: FileText },
  call: { label: 'Phone Call', icon: PhoneCall },
  letter: {
    label: 'Letter',
    icon: Mail,
    defaultApprove: 'Approve',
    defaultDeny: 'Deny',
  },
  newspaper: { label: 'Newspaper', icon: Newspaper },
  legislative: {
    label: 'Legislative Document',
    icon: ScrollText,
    defaultApprove: 'Issue',
    defaultDeny: 'Veto',
  },
  contract: { label: 'Contract', icon: FileSignature },
  royal_decree: {
    label: 'Royal Decree',
    icon: Crown,
    defaultApprove: 'Proclaim',
    defaultDeny: 'Withhold',
  },
  executive_order: {
    label: 'Executive Order',
    icon: Landmark,
    defaultApprove: 'Sign Order',
    defaultDeny: 'Shelve',
  },
  directive: {
    label: 'Directive',
    icon: ShieldAlert,
    defaultApprove: 'Issue Directive',
    defaultDeny: 'Rescind',
  },
  pardon: {
    label: 'Pardon',
    icon: Award,
    defaultApprove: 'Grant Pardon',
    defaultDeny: 'Deny Clemency',
  },
  order: {
    label: 'Order',
    icon: Gavel,
    defaultApprove: 'Enact Order',
    defaultDeny: 'Cancel',
  },
  bill: {
    label: 'Bill',
    icon: FileSpreadsheet,
    defaultApprove: 'Pass Bill',
    defaultDeny: 'Veto Bill',
  },
  memo: {
    label: 'Memo',
    icon: ClipboardList,
    defaultApprove: 'Acknowledge',
    defaultDeny: 'Dismiss',
  },
  email: {
    label: 'Email',
    icon: AtSign,
    defaultApprove: 'Reply & Approve',
    defaultDeny: 'Archive',
  },
  dossier: {
    label: 'Intel Dossier',
    icon: FileWarning,
    defaultApprove: 'Declassify & Act',
    defaultDeny: 'Burn File',
  },
  broadcast: {
    label: 'Breaking TV/Radio',
    icon: Tv,
  },
  social_feed: {
    label: 'CivicPulse Feed',
    icon: MessageCircle,
  },
  hansard: {
    label: 'Parliament Debate',
    icon: Users,
    defaultApprove: 'Close & Vote Yes',
    defaultDeny: 'Adjourn',
  },
  cable: {
    label: 'Diplomatic Cable',
    icon: Radio,
    defaultApprove: 'Send Reply',
    defaultDeny: 'Ignore Dispatch',
  },
  warrant: {
    label: 'Arrest Warrant',
    icon: Siren,
    defaultApprove: 'Authorize Raid',
    defaultDeny: 'Quash Warrant',
  },
  press_qa: {
    label: 'Press Q&A Duel',
    icon: Mic,
  },
  petition: {
    label: 'Strike Petition',
    icon: Handshake,
    defaultApprove: 'Accept Demands',
    defaultDeny: 'Reject Petition',
  },
  treaty: {
    label: 'Foreign Treaty',
    icon: Globe,
    defaultApprove: 'Ratify Treaty',
    defaultDeny: 'Reject Pact',
  },
  abdication: {
    label: 'Abdication / Will',
    icon: Crown,
    defaultApprove: 'Sign Legacy Act',
    defaultDeny: 'Refuse Step Down',
  },
};

const ACTIONABLE_DOC_TYPES: PopupType[] = [
  'letter',
  'legislative',
  'royal_decree',
  'executive_order',
  'directive',
  'pardon',
  'order',
  'bill',
  'email',
  'dossier',
  'hansard',
  'cable',
  'warrant',
  'petition',
  'treaty',
  'abdication',
];

const STAMP_CAPABLE_TYPES: PopupType[] = [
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
];

const METADATA_DOC_TYPES: PopupType[] = [
  'royal_decree',
  'executive_order',
  'directive',
  'pardon',
  'order',
  'bill',
  'memo',
  'email',
  'legislative',
  'letter',
  'dossier',
  'cable',
  'warrant',
  'treaty',
  'abdication',
];

export const DivisionPopups: React.FC<DivisionPopupsProps> = ({
  project,
  onUpdateProject,
}) => {
  const [selectedId, setSelectedId] = useState<string>(project.popups[0]?.id || '');
  const [previewStamp, setPreviewStamp] = useState<'none' | 'approved' | 'vetoed'>('none');
  const [previewPaperPage, setPreviewPaperPage] = useState<number>(0);
  const [sealStudioMode, setSealStudioMode] = useState<'org' | 'popup' | null>(null);

  const selected = project.popups.find((p) => p.id === selectedId) || project.popups[0];

  const createPopup = (type: PopupType) => {
    const meta = POPUP_META[type];
    const defaultBodyMap: Partial<Record<PopupType, string>> = {
      newspaper:
        'Correspondents across the capital report intense negotiations behind closed doors.',
      royal_decree:
        'By Sovereign Authority and in the name of the Realm, let it be proclaimed across all provinces that the provisions herein take immediate force upon affixing of the Royal Seal.',
      executive_order:
        'Pursuant to executive powers vested in the Office of State, all ministries and security directorates are instructed to execute the measures specified below immediately.',
      directive:
        'Operational Directive for immediate departmental compliance. Subordinate offices must submit status returns within 48 hours of issuance.',
      pardon:
        'Upon petition for executive clemency and review of state records, a full and unconditional pardon is submitted for final seal.',
      order:
        'Formal Administrative Order binding upon all named agencies, courts, and municipal authorities.',
      bill:
        'An Act presented before Parliament for statutory reading, fiscal allocation, and executive assent.',
      memo:
        'Briefing note for immediate cabinet review. Please verify attached departmental figures prior to the afternoon session.',
      email:
        'Please find attached the urgent brief requested by the Secretariat. Confirm your authorization below so our desk can proceed before markets open.',
      call: 'Urgent line from the ministry desk—we need your immediate instruction on how to proceed.',
      dossier:
        'Classified Directorate eyes-only intelligence report on covert factional funding in the northern provinces.',
      broadcast:
        'FLASH: Unscheduled live bulletin interrupting all national networks from the Parliament Press Gallery.',
      social_feed:
        'Verified rumors trending across the capital after tonight’s closed-door cabinet walkout.',
      hansard:
        'Official chamber floor transcript recorded during tonight’s emergency confidence reading.',
      cable:
        'CIPHER DISPATCH // EMBASSY DESK: Urgent diplomatic warning regarding border troop staging.',
      warrant:
        'Judicial search and detention order submitted for immediate executive countersignature.',
      press_qa:
        'Lead Capitol Correspondent: "Minister, can you confirm whether secret austerity targets were already signed?"',
      petition:
        'National Confederation of Guilds demands wage indexing and repeal of overtime penalties within 72 hours.',
      treaty:
        'Bilateral Covenant of Commerce, Non-Aggression, and Mutual Customs Verification.',
      abdication:
        'Formal Instrument of State Succession, Resignation, and Constitutional Testament.',
    };

    const newPop: PopupTemplate = {
      id: uid('pop'),
      type,
      title: `New ${meta.label}`,
      orgId: project.organisations[0]?.id,
      senderCharacterId: project.characters[0]?.id,
      blocking:
        type === 'legislative' ||
        type === 'royal_decree' ||
        type === 'executive_order' ||
        type === 'bill' ||
        type === 'press_qa' ||
        type === 'treaty',
      body: defaultBodyMap[type] || 'Formal dispatch awaiting executive review.',
      publisherName: type === 'newspaper' ? 'The Capital Chronicle' : undefined,
      headline: type === 'newspaper' ? 'ASSEMBLY FACES DECISIVE VOTE' : undefined,
      allowRejectCall: type === 'call' ? true : undefined,
      callDevice: type === 'call' ? 'smartphone' : undefined,
      callerNumber: type === 'call' ? '+01 (202) 555-0148' : undefined,
      acceptTargetPageId: type === 'call' ? project.pages[0]?.id : undefined,
      billMode: type === 'legislative' ? 'veto_issue' : undefined,
      approveLabel: meta.defaultApprove,
      denyLabel: meta.defaultDeny,
      waxSealEnabled: type === 'royal_decree' || type === 'pardon' || type === 'treaty',
      waxSealColor: '#991B1B',
      redactedLines:
        type === 'dossier'
          ? ['Transferred 1.8M Marks to [ACCOUNT #449-K]', 'Coordinated with [COLONEL VANCE] at 02:15']
          : undefined,
      broadcastChannel: type === 'broadcast' ? 'STATE TELEVISION CHANNEL 1' : undefined,
      broadcastTicker:
        type === 'broadcast'
          ? 'MARKETS PAUSE TRADING · CABINET CONVENES EMERGENCY SESSION · CITIZENS AWAIT ADDRESS'
          : undefined,
      socialHandle: type === 'social_feed' ? '@CapitalWatch · CivicPulse' : undefined,
      socialLikes: type === 'social_feed' ? 14200 : undefined,
      hansardSpeakers:
        type === 'hansard'
          ? [
              { speaker: 'Opposition Leader', party: 'Civic Bloc', line: 'Mr. Speaker, this treasury cut will shutter three regional hospitals!' },
              { speaker: 'Government Whip', party: 'Union Party', line: 'Order! Fiscal discipline prevents sovereign default!' },
            ]
          : undefined,
      warrantTarget: type === 'warrant' ? 'Director Anton Vane' : undefined,
      warrantCharge: type === 'warrant' ? 'Misappropriation of State Reserves' : undefined,
      petitionSignatures: type === 'petition' ? 48200 : undefined,
      petitionGoal: type === 'petition' ? 50000 : undefined,
      pressReporter: type === 'press_qa' ? 'Clara Thorne, Capitol Desk' : undefined,
      pressOptions:
        type === 'press_qa'
          ? [
              { label: 'Give tight no-comment & pivot to growth', stance: 'Dodge', response: 'Press murmurs skeptically.', effects: [] },
              { label: 'Spin cuts as temporary stabilization', stance: 'Spin', response: 'Headline reads cautious optimism.', effects: [] },
              { label: 'Confirm openly & promise protection', stance: 'Admit', response: 'Reporters respect transparency.', effects: [] },
              { label: 'Snap back at leaked rumors', stance: 'Snap', response: 'Heated exchange goes viral.', effects: [] },
            ]
          : undefined,
      treatyPartnerNation: type === 'treaty' ? 'Republic of Valen' : undefined,
      documentNumber:
        METADATA_DOC_TYPES.includes(type) && type !== 'email'
          ? `${type.slice(0, 3).toUpperCase()}-2026-04`
          : undefined,
      recipientName:
        type === 'memo' || type === 'email' || type === 'pardon'
          ? type === 'pardon'
            ? 'Petitioner Name / Case File'
            : 'Office of the Head of State'
          : undefined,
      senderEmail: type === 'email' ? 'chancery.desk@state.gov' : undefined,
      subjectLine:
        type === 'memo' || type === 'email'
          ? 'URGENT: Cabinet Policy Authorization'
          : undefined,
      classification:
        type === 'memo' || type === 'directive' || type === 'executive_order' || type === 'dossier'
          ? 'TOP SECRET / EYES ONLY'
          : type === 'pardon'
          ? 'Criminal / Treason Docket'
          : type === 'bill'
          ? 'Second Reading · Chamber Bill'
          : undefined,
      approveEffects: [],
      denyEffects: [],
      reportVariableIds:
        type === 'report' ? project.variables.slice(0, 3).map((v) => v.id) : undefined,
      contractTerms:
        type === 'contract'
          ? [
              {
                id: uid('term'),
                text: 'Uphold cabinet collective responsibility.',
                canStrikeOut: true,
                acceptEffects: [],
                strikeEffects: [],
              },
            ]
          : undefined,
    };
    onUpdateProject({
      ...project,
      popups: [...project.popups, newPop],
    });
    setSelectedId(newPop.id);
    setPreviewStamp('none');
  };

  const updatePopup = (id: string, patch: Partial<PopupTemplate>) => {
    onUpdateProject({
      ...project,
      popups: project.popups.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const deletePopup = (id: string) => {
    const next = project.popups.filter((p) => p.id !== id);
    onUpdateProject({ ...project, popups: next });
    setSelectedId(next[0]?.id || '');
  };

  const addContractTerm = () => {
    if (!selected) return;
    const terms = selected.contractTerms || [];
    if (terms.length >= 7) return;
    const nextTerm: ContractTerm = {
      id: uid('term'),
      text: `Clause ${terms.length + 1}`,
      canStrikeOut: true,
      acceptEffects: [],
      strikeEffects: [],
    };
    updatePopup(selected.id, { contractTerms: [...terms, nextTerm] });
  };

  const selectedOrg = project.organisations.find((o) => o.id === selected?.orgId);
  const selectedSender = project.characters.find(
    (c) => c.id === selected?.senderCharacterId,
  );

  const handleSaveDeptSeal = (
    dataUrl: string,
    logoName: string,
    agingLevel?: number,
  ) => {
    const newCustom = {
      id: uid('cicon'),
      name: logoName,
      imageUrl: dataUrl,
    };
    if (sealStudioMode === 'popup' && selected) {
      onUpdateProject({
        ...project,
        customIcons: [...project.customIcons, newCustom],
        popups: project.popups.map((p) =>
          p.id === selected.id
            ? {
                ...p,
                customSealUrl: dataUrl,
                sealAgingLevel: agingLevel ?? p.sealAgingLevel ?? 0,
              }
            : p,
        ),
      });
      return;
    }
    if (selectedOrg) {
      const nextOrgs = project.organisations.map((o) =>
        o.id === selectedOrg.id
          ? {
              ...o,
              logoUrl: dataUrl,
              sealAgingLevel: agingLevel ?? o.sealAgingLevel,
            }
          : o,
      );
      onUpdateProject({
        ...project,
        organisations: nextOrgs,
        customIcons: [...project.customIcons, newCustom],
      });
    } else {
      const newOrg: Organisation = {
        id: uid('org'),
        name: logoName,
        orgType: 'Government Department',
        status: 'Active',
        logoIconId: 'jus_scales',
        logoUrl: dataUrl,
        sealAgingLevel: agingLevel,
        description: 'Department seal created in Seal & Emblem Studio.',
        memberIds: [],
      };
      onUpdateProject({
        ...project,
        organisations: [...project.organisations, newOrg],
        customIcons: [...project.customIcons, newCustom],
        popups: selected
          ? project.popups.map((p) =>
              p.id === selected.id ? { ...p, orgId: newOrg.id } : p,
            )
          : project.popups,
      });
    }
  };

  const renderPreviewSeal = (sizeClass = 'w-10 h-10') => {
    if (!selected) return null;
    const sealUrl = selected.customSealUrl || selectedOrg?.logoUrl;
    const iconId = selected.customSealIconId || selectedOrg?.logoIconId;
    if (!sealUrl && !selectedOrg && !iconId) return null;
    const aging = selected.useAgedSeal
      ? selected.sealAgingLevel ?? selectedOrg?.sealAgingLevel ?? 55
      : selected.sealAgingLevel ?? selectedOrg?.sealAgingLevel ?? 0;
    const filterStyle =
      aging > 0
        ? {
            filter: `sepia(${((aging / 100) * 0.72).toFixed(2)}) contrast(${(
              1 -
              (aging / 100) * 0.14
            ).toFixed(2)}) brightness(${(1 - (aging / 100) * 0.08).toFixed(2)})`,
          }
        : undefined;
    return (
      <div
        className={`${sizeClass} relative rounded-lg bg-stone-200/80 flex items-center justify-center overflow-hidden shrink-0 border border-stone-300`}
        style={filterStyle}
      >
        {sealUrl ? (
          <img
            src={sealUrl}
            alt={selectedOrg?.name || selected.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <GameIcon
            iconId={iconId || 'jus_scales'}
            customIcons={project.customIcons}
            className="w-5 h-5 text-stone-700"
          />
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left List + Template Creator */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Create Pop-up Template</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            24 tactile statecraft documents, broadcasts, dossiers, Q&amp;As &amp; calls.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {(Object.keys(POPUP_META) as PopupType[]).map((t) => {
            const Icon = POPUP_META[t].icon;
            return (
              <button
                key={t}
                type="button"
                onClick={() => createPopup(t)}
                className="min-h-[38px] flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 text-left"
              >
                <Icon className="w-3.5 h-3.5 shrink-0 text-slate-600" />
                <span className="truncate">+ {POPUP_META[t].label}</span>
              </button>
            );
          })}
        </div>

        <div className="border-t border-slate-200 pt-3 space-y-1.5">
          <div className="text-xs font-semibold text-slate-600 mb-2">
            Saved Pop-ups ({project.popups.length})
          </div>
          {project.popups.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              No pop-ups created yet.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
              {project.popups.map((p) => {
                const meta = POPUP_META[p.type] || POPUP_META.report;
                const Icon = meta.icon;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(p.id);
                      setPreviewStamp('none');
                      setPreviewPaperPage(0);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-left border transition-colors ${
                      selected?.id === p.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className="w-4 h-4 shrink-0 opacity-80" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{p.title}</div>
                        <div
                          className={`text-[11px] truncate ${
                            selected?.id === p.id ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {meta.label}
                          {p.type === 'call'
                            ? ` (${p.callDevice === 'telephone' ? 'Telephone' : 'Smartphone'})`
                            : ''}{' '}
                          · {p.blocking ? 'Blocking' : 'Footer Alert'}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right Editor + Live Visual Preview */}
      <div className="lg:col-span-8 space-y-5">
        {selected ? (
          <>
            <div className="bg-white border border-slate-200 rounded-xl p-4 lg:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div>
                  <span className="text-xs font-semibold text-amber-800 uppercase tracking-wide">
                    {(POPUP_META[selected.type] || POPUP_META.report).label}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">{selected.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => deletePopup(selected.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">Title</span>
                  <input
                    type="text"
                    value={selected.title}
                    onChange={(e) => updatePopup(selected.id, { title: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </label>

                <div className="block space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      Issuing Department / Seal
                    </span>
                    <button
                      type="button"
                      onClick={() => setSealStudioMode('org')}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 hover:underline whitespace-nowrap"
                    >
                      <Palette className="w-3 h-3" />
                      {selectedOrg ? 'Edit Org Seal' : '+ Design Seal'}
                    </button>
                  </div>
                  <select
                    value={selected.orgId || ''}
                    onChange={(e) =>
                      updatePopup(selected.id, { orgId: e.target.value || undefined })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="">None</option>
                    {project.organisations.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name} ({o.orgType})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Custom / Aged Pop-up Seal Override */}
                <div className="sm:col-span-2 p-3 bg-stone-50 border border-stone-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {renderPreviewSeal('w-9 h-9')}
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Pop-up Specific / Aged Seal
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {selected.customSealUrl
                          ? 'Using custom pop-up seal override'
                          : selectedOrg
                          ? `Using ${selectedOrg.name} seal`
                          : 'Attach a custom or weathered institutional seal'}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selected.useAgedSeal ?? false}
                        onChange={(e) =>
                          updatePopup(selected.id, {
                            useAgedSeal: e.target.checked,
                            sealAgingLevel:
                              e.target.checked && !(selected.sealAgingLevel ?? 0)
                                ? 55
                                : selected.sealAgingLevel,
                          })
                        }
                        className="w-3.5 h-3.5 accent-amber-800"
                      />
                      Apply Aged Patina
                    </label>
                    <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                      Wear {selected.sealAgingLevel ?? 0}%
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selected.sealAgingLevel ?? 0}
                        onChange={(e) =>
                          updatePopup(selected.id, {
                            sealAgingLevel: Number(e.target.value),
                            useAgedSeal: Number(e.target.value) > 0,
                          })
                        }
                        className="w-20 accent-amber-800 cursor-pointer"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setSealStudioMode('popup')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-amber-900 text-white rounded-lg hover:bg-amber-800 whitespace-nowrap"
                    >
                      <Palette className="w-3.5 h-3.5" />
                      Custom Aged Seal...
                    </button>
                    {selected.customSealUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          updatePopup(selected.id, { customSealUrl: undefined })
                        }
                        className="text-xs font-medium text-rose-700 hover:underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {(selected.type === 'call' ||
                  ACTIONABLE_DOC_TYPES.includes(selected.type) ||
                  selected.type === 'contract' ||
                  selected.type === 'memo') && (
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Sender / Signatory / Caller Character
                    </span>
                    <select
                      value={selected.senderCharacterId || ''}
                      onChange={(e) =>
                        updatePopup(selected.id, {
                          senderCharacterId: e.target.value || undefined,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="">None</option>
                      {project.characters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.role})
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="flex items-center gap-2.5 p-2.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer self-end">
                  <input
                    type="checkbox"
                    checked={selected.blocking}
                    onChange={(e) =>
                      updatePopup(selected.id, { blocking: e.target.checked })
                    }
                    className="w-4 h-4 accent-slate-900"
                  />
                  <span className="text-xs font-medium text-slate-800">
                    Open immediately on trigger (players can still click X to defer)
                  </span>
                </label>

                <label className="flex items-center gap-2.5 p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg cursor-pointer self-end">
                  <input
                    type="checkbox"
                    checked={selected.vanishAfterRead ?? false}
                    onChange={(e) =>
                      updatePopup(selected.id, { vanishAfterRead: e.target.checked })
                    }
                    className="w-4 h-4 accent-amber-800"
                  />
                  <span className="text-xs font-medium text-slate-800">
                    Vanish once read / resolved (disappears from inbox)
                  </span>
                </label>

                <div className="sm:col-span-2 p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                  <ConditionEditor
                    label="Condition to Exist in Press / Inbox (Optional — leave empty to always exist)"
                    project={project}
                    condition={selected.existenceCondition}
                    onChange={(cond) =>
                      updatePopup(selected.id, { existenceCondition: cond })
                    }
                  />
                  <p className="text-[11px] text-slate-500">
                    If set, this dispatch only triggers and stays visible in Press/Letters/Alerts while this condition holds true.
                  </p>
                </div>
              </div>

              {/* Phone Call Specific (Smartphone vs Landline Telephone) */}
              {selected.type === 'call' && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Phone Hardware Style
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updatePopup(selected.id, { callDevice: 'smartphone' })
                          }
                          className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-lg border ${
                            (selected.callDevice || 'smartphone') === 'smartphone'
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-300'
                          }`}
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          Smartphone
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updatePopup(selected.id, { callDevice: 'telephone' })
                          }
                          className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-lg border ${
                            selected.callDevice === 'telephone'
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-300'
                          }`}
                        >
                          <Phone className="w-3.5 h-3.5" />
                          Desk Telephone
                        </button>
                      </div>
                    </div>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        Caller Number / Extension
                      </span>
                      <input
                        type="text"
                        value={selected.callerNumber || ''}
                        onChange={(e) =>
                          updatePopup(selected.id, { callerNumber: e.target.value })
                        }
                        placeholder="e.g. +01 (202) 555-0148 or SECURE LINE #4"
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono-tabular"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex items-center gap-2.5 p-2.5 bg-white border border-slate-200 rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selected.allowRejectCall ?? true}
                        onChange={(e) =>
                          updatePopup(selected.id, { allowRejectCall: e.target.checked })
                        }
                        className="w-4 h-4 accent-slate-900"
                      />
                      <span className="text-xs font-medium text-slate-800">
                        Show Reject Call Button (On/Off)
                      </span>
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        Accept Call Leads To Page
                      </span>
                      <select
                        value={selected.acceptTargetPageId || ''}
                        onChange={(e) =>
                          updatePopup(selected.id, {
                            acceptTargetPageId: e.target.value || undefined,
                          })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="">Stay on current page</option>
                        {project.pages.map((p) => (
                          <option key={p.id} value={p.id}>
                            Page #{p.pageNumber} — {(p.lines[0]?.text || '').slice(0, 35)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              )}

              {/* State Instruments, Memo & Email Metadata */}
              {METADATA_DOC_TYPES.includes(selected.type) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  {selected.type === 'email' ? (
                    <>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          Sender Email Address (From)
                        </span>
                        <input
                          type="text"
                          value={selected.senderEmail || ''}
                          onChange={(e) =>
                            updatePopup(selected.id, { senderEmail: e.target.value })
                          }
                          placeholder="minister@treasury.gov"
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono-tabular"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          Recipient Email / Name (To)
                        </span>
                        <input
                          type="text"
                          value={selected.recipientName || ''}
                          onChange={(e) =>
                            updatePopup(selected.id, { recipientName: e.target.value })
                          }
                          placeholder="chancellor@state.gov"
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                        />
                      </label>
                      <label className="block space-y-1 sm:col-span-2">
                        <span className="text-xs font-semibold text-slate-700">
                          Email Subject Line
                        </span>
                        <input
                          type="text"
                          value={selected.subjectLine || ''}
                          onChange={(e) =>
                            updatePopup(selected.id, { subjectLine: e.target.value })
                          }
                          placeholder="RE: Emergency Budget Allocation"
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                        />
                      </label>
                    </>
                  ) : (
                    <>
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          {selected.type === 'royal_decree'
                            ? 'Proclamation / Decree No.'
                            : selected.type === 'pardon'
                            ? 'Warrant / Clemency Docket No.'
                            : selected.type === 'bill'
                            ? 'Parliamentary Bill No.'
                            : 'Reference / Docket No.'}
                        </span>
                        <input
                          type="text"
                          value={selected.documentNumber || ''}
                          onChange={(e) =>
                            updatePopup(selected.id, { documentNumber: e.target.value })
                          }
                          placeholder="e.g. EO-104 / BILL-22"
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono-tabular"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-slate-700">
                          {selected.type === 'pardon'
                            ? 'Charge / Conviction Summary'
                            : selected.type === 'bill'
                            ? 'Parliamentary Stage / Session'
                            : 'Classification / Priority'}
                        </span>
                        <input
                          type="text"
                          value={selected.classification || ''}
                          onChange={(e) =>
                            updatePopup(selected.id, { classification: e.target.value })
                          }
                          placeholder="e.g. RESTRICTED / SECOND READING"
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                        />
                      </label>

                      {(selected.type === 'memo' ||
                        selected.type === 'pardon' ||
                        selected.type === 'directive' ||
                        selected.type === 'order') && (
                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-slate-700">
                            {selected.type === 'pardon'
                              ? 'Recipient / Pardoned Citizen'
                              : 'Addressed To (Recipient)'}
                          </span>
                          <input
                            type="text"
                            value={selected.recipientName || ''}
                            onChange={(e) =>
                              updatePopup(selected.id, { recipientName: e.target.value })
                            }
                            placeholder={
                              selected.type === 'pardon'
                                ? 'Citizen full name'
                                : 'All Cabinet Ministries'
                            }
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                          />
                        </label>
                      )}

                      {selected.type === 'memo' && (
                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-slate-700">
                            Memo Subject Line (RE:)
                          </span>
                          <input
                            type="text"
                            value={selected.subjectLine || ''}
                            onChange={(e) =>
                              updatePopup(selected.id, { subjectLine: e.target.value })
                            }
                            placeholder="RE: Inter-Ministry Coordination"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                          />
                        </label>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Wax Seal Stamp & Signature Toggle + Procedural Generators */}
              {STAMP_CAPABLE_TYPES.includes(selected.type) && (
                <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-xs font-semibold text-amber-950">
                    <input
                      type="checkbox"
                      checked={!!selected.waxSealEnabled}
                      onChange={(e) =>
                        updatePopup(selected.id, { waxSealEnabled: e.target.checked })
                      }
                    />
                    Interactive Melting Wax Seal on Document
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={selected.waxSealColor || '#991B1B'}
                      onChange={(e) =>
                        updatePopup(selected.id, { waxSealColor: e.target.value })
                      }
                      className="w-7 h-7 rounded border border-amber-300 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updatePopup(selected.id, {
                          title: generateProceduralBillTitle(),
                          headline: generateProceduralHeadline(),
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-white border border-amber-300 rounded-lg hover:bg-amber-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate Law / Title
                    </button>
                  </div>
                </div>
              )}

              {/* New Tactile Pop-up Editors */}
              {selected.type === 'broadcast' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">Network / Channel</span>
                    <input
                      type="text"
                      value={selected.broadcastChannel || ''}
                      onChange={(e) => updatePopup(selected.id, { broadcastChannel: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">Lower-Third Ticker</span>
                    <input
                      type="text"
                      value={selected.broadcastTicker || ''}
                      onChange={(e) => updatePopup(selected.id, { broadcastTicker: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                  </label>
                </div>
              )}

              {selected.type === 'dossier' && (
                <div className="p-3 bg-amber-50/40 border border-amber-200 rounded-xl space-y-2">
                  <span className="text-xs font-bold text-slate-800">
                    Redacted Intelligence Lines (one per line — player taps to reveal)
                  </span>
                  <textarea
                    rows={3}
                    value={(selected.redactedLines || []).join('\n')}
                    onChange={(e) =>
                      updatePopup(selected.id, {
                        redactedLines: e.target.value.split('\n').filter(Boolean),
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                  />
                </div>
              )}

              {selected.type === 'warrant' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-rose-50/40 border border-rose-200 rounded-xl">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">Suspect / Target</span>
                    <input
                      type="text"
                      value={selected.warrantTarget || ''}
                      onChange={(e) => updatePopup(selected.id, { warrantTarget: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">Statutory Charge</span>
                    <input
                      type="text"
                      value={selected.warrantCharge || ''}
                      onChange={(e) => updatePopup(selected.id, { warrantCharge: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                  </label>
                </div>
              )}

              {selected.type === 'petition' && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">Signatures Collected</span>
                    <input
                      type="number"
                      value={selected.petitionSignatures ?? 48200}
                      onChange={(e) => updatePopup(selected.id, { petitionSignatures: Number(e.target.value) || 0 })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">Strike Threshold Goal</span>
                    <input
                      type="number"
                      value={selected.petitionGoal ?? 50000}
                      onChange={(e) => updatePopup(selected.id, { petitionGoal: Number(e.target.value) || 1 })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                    />
                  </label>
                </div>
              )}

              {selected.type === 'treaty' && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">Treaty Partner Nation</span>
                    <input
                      type="text"
                      value={selected.treatyPartnerNation || ''}
                      onChange={(e) => updatePopup(selected.id, { treatyPartnerNation: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                  </label>
                </div>
              )}

              {/* Custom Action Button Labels for letters/decrees/orders/bills/pardons/emails */}
              {ACTIONABLE_DOC_TYPES.includes(selected.type) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Approve / Issue Button Label
                    </span>
                    <input
                      type="text"
                      value={selected.approveLabel || ''}
                      onChange={(e) =>
                        updatePopup(selected.id, { approveLabel: e.target.value })
                      }
                      placeholder={POPUP_META[selected.type].defaultApprove || 'Approve'}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Deny / Veto Button Label
                    </span>
                    <input
                      type="text"
                      value={selected.denyLabel || ''}
                      onChange={(e) =>
                        updatePopup(selected.id, { denyLabel: e.target.value })
                      }
                      placeholder={POPUP_META[selected.type].defaultDeny || 'Deny'}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </label>
                </div>
              )}

              {/* Newspaper Specific (MultiPaper) */}
              {selected.type === 'newspaper' && (
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">Publisher Name</span>
                      <input
                        type="text"
                        value={selected.publisherName || ''}
                        onChange={(e) =>
                          updatePopup(selected.id, { publisherName: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">Edition / Date Line</span>
                      <input
                        type="text"
                        value={selected.editionLabel || ''}
                        onChange={(e) =>
                          updatePopup(selected.id, { editionLabel: e.target.value })
                        }
                        placeholder="e.g. Morning Edition · Vol. 12"
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">Lead Headline</span>
                      <input
                        type="text"
                        value={selected.headline || ''}
                        onChange={(e) =>
                          updatePopup(selected.id, { headline: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Upload Lead Photo / Cartoon
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await fileToDataUrl(f, 720);
                          updatePopup(selected.id, { newspaperImageUrl: url });
                        }}
                      />
                    </label>
                    {selected.newspaperImageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          updatePopup(selected.id, { newspaperImageUrl: undefined })
                        }
                        className="text-xs text-red-600 hover:underline"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Report Specific */}
              {selected.type === 'report' && (
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">
                    Statistics Reflected in Report
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {project.variables.map((v) => {
                      const active = (selected.reportVariableIds || []).includes(v.id);
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            const curr = selected.reportVariableIds || [];
                            updatePopup(selected.id, {
                              reportVariableIds: active
                                ? curr.filter((id) => id !== v.id)
                                : [...curr, v.id],
                            });
                          }}
                          className={`px-2.5 py-1.5 text-xs rounded-lg border ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-300'
                          }`}
                        >
                          {v.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Legislative Specific */}
              {selected.type === 'legislative' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Legislative Action Buttons
                    </span>
                    <select
                      value={selected.billMode || 'veto_issue'}
                      onChange={(e) =>
                        updatePopup(selected.id, {
                          billMode: e.target.value as LegislativeButtonMode,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="veto_issue">Issue / Veto</option>
                      <option value="vote_veto">Vote / Veto</option>
                    </select>
                  </label>
                </div>
              )}

              {/* TV News / News / Pop-up Page Background Transformation */}
              <div className="p-3.5 bg-slate-900/5 border border-slate-300 rounded-xl space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={
                        selected.changeSceneBackground ??
                        (selected.type === 'broadcast' || selected.type === 'newspaper')
                      }
                      onChange={(e) =>
                        updatePopup(selected.id, { changeSceneBackground: e.target.checked })
                      }
                      className="w-4 h-4 accent-slate-900"
                    />
                    <span>
                      Transform Story Page Background While This{' '}
                      {selected.type === 'broadcast'
                        ? 'TV Broadcast'
                        : selected.type === 'newspaper'
                        ? 'Newspaper'
                        : 'Pop-Up'}{' '}
                      Plays
                    </span>
                  </label>
                  {(selected.type === 'broadcast' || selected.type === 'newspaper') && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-100 text-sky-900">
                      Live News Immersion
                    </span>
                  )}
                </div>

                {(selected.changeSceneBackground ??
                  (selected.type === 'broadcast' || selected.type === 'newspaper')) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-slate-700">
                        Page Backdrop Style
                      </span>
                      <select
                        value={
                          selected.sceneAtmosphereOverride ||
                          (selected.type === 'broadcast' ? 'tv_news' : 'newsroom')
                        }
                        onChange={(e) =>
                          updatePopup(selected.id, {
                            changeSceneBackground: true,
                            sceneAtmosphereOverride: e.target.value as SceneAtmosphere,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="tv_news">TV Broadcast Studio</option>
                        <option value="newsroom">Breaking Newsroom</option>
                        <option value="press">Neon Press Hall</option>
                        <option value="crisis">Red Alert Crisis</option>
                        <option value="parliament">Parliamentary Chamber</option>
                        <option value="bunker">War Room Bunker</option>
                        <option value="protest">Rainy Protest Square</option>
                        <option value="palace">Candlelit Palace</option>
                      </select>
                    </label>

                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-700 flex items-center gap-1">
                        <ImageIcon className="w-3 h-3" /> Custom Backdrop Picture (optional)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-slate-900 text-white rounded-lg cursor-pointer hover:bg-slate-800 shrink-0">
                          <Upload className="w-3 h-3" />
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const url = await compressImageFileToDataUrl(f, 1080, 0.85);
                              updatePopup(selected.id, {
                                changeSceneBackground: true,
                                sceneBackgroundImageUrl: url,
                              });
                            }}
                          />
                        </label>
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              updatePopup(selected.id, {
                                changeSceneBackground: true,
                                sceneBackgroundImageUrl: e.target.value,
                              });
                            }
                          }}
                          className="flex-1 min-w-0 px-2 py-1.5 text-[11px] bg-white border border-slate-300 rounded-lg"
                        >
                          <option value="">Scene Preset...</option>
                          {CURATED_AREA_IMAGES.map((img) => (
                            <option key={img.id} value={img.imageUrl}>
                              {img.label}
                            </option>
                          ))}
                        </select>
                        {selected.sceneBackgroundImageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              updatePopup(selected.id, { sceneBackgroundImageUrl: undefined })
                            }
                            className="p-1.5 text-rose-700 bg-rose-50 border border-rose-200 rounded-lg"
                            title="Clear custom image"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Body Copy */}
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">
                  {selected.type === 'newspaper'
                    ? 'Article Text'
                    : selected.type === 'call'
                    ? 'Caller Opening Message'
                    : selected.type === 'email'
                    ? 'Email Message Body'
                    : 'Document / Briefing Body (supports {{player}} and {{var:Name}})'}
                </span>
                <textarea
                  rows={4}
                  value={selected.body}
                  onChange={(e) => updatePopup(selected.id, { body: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </label>

              {/* MultiPaper Secondary Pages / Columns */}
              {selected.type === 'newspaper' && (
                <div className="space-y-3 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">
                        MultiPaper Additional Columns &amp; Pages ({(selected.newspaperColumns || []).length})
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Add Parliament, Economy, Foreign Desk, or Opinion pages to flip through.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const col: NewspaperColumn = {
                          id: uid('ncol'),
                          section: 'Parliament',
                          headline: 'Backbenchers Debate Cabinet Strategy',
                          body: 'Coalition whips met late into the night ahead of tomorrow’s session.',
                        };
                        updatePopup(selected.id, {
                          newspaperColumns: [...(selected.newspaperColumns || []), col],
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Paper Page
                    </button>
                  </div>

                  {(selected.newspaperColumns || []).map((col, idx) => (
                    <div
                      key={col.id}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={col.section}
                          onChange={(e) => {
                            const next = [...(selected.newspaperColumns || [])];
                            next[idx] = { ...col, section: e.target.value };
                            updatePopup(selected.id, { newspaperColumns: next });
                          }}
                          placeholder="Section (e.g. Economy)"
                          className="w-32 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded"
                        />
                        <input
                          type="text"
                          value={col.headline}
                          onChange={(e) => {
                            const next = [...(selected.newspaperColumns || [])];
                            next[idx] = { ...col, headline: e.target.value };
                            updatePopup(selected.id, { newspaperColumns: next });
                          }}
                          placeholder="Column Headline"
                          className="flex-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updatePopup(selected.id, {
                              newspaperColumns: (selected.newspaperColumns || []).filter(
                                (c) => c.id !== col.id,
                              ),
                            });
                            setPreviewPaperPage(0);
                          }}
                          className="text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={col.body}
                        onChange={(e) => {
                          const next = [...(selected.newspaperColumns || [])];
                          next[idx] = { ...col, body: e.target.value };
                          updatePopup(selected.id, { newspaperColumns: next });
                        }}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Interactive Signature Pad & Costs / Effects */}
              {STAMP_CAPABLE_TYPES.includes(selected.type) && (
                <label className="flex items-center gap-2.5 p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selected.requireSignatureDraw ?? false}
                    onChange={(e) =>
                      updatePopup(selected.id, {
                        requireSignatureDraw: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-slate-900"
                  />
                  <span className="text-xs font-medium text-amber-950">
                    Require Interactive Finger / Mouse Signature Pad before stamping
                  </span>
                </label>
              )}

              {(ACTIONABLE_DOC_TYPES.includes(selected.type) || selected.type === 'memo') && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                  <EffectListEditor
                    title={`On ${
                      selected.approveLabel ||
                      POPUP_META[selected.type].defaultApprove ||
                      'Approve'
                    } Costs & Effects`}
                    effects={selected.approveEffects || []}
                    project={project}
                    onChange={(approveEffects) =>
                      updatePopup(selected.id, { approveEffects })
                    }
                  />
                  <EffectListEditor
                    title={`On ${
                      selected.denyLabel ||
                      POPUP_META[selected.type].defaultDeny ||
                      'Deny'
                    } Costs & Effects`}
                    effects={selected.denyEffects || []}
                    project={project}
                    onChange={(denyEffects) => updatePopup(selected.id, { denyEffects })}
                  />
                </div>
              )}

              {/* Contract Terms (Max 7) */}
              {selected.type === 'contract' && (
                <div className="space-y-3 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">
                        Contract Terms ({(selected.contractTerms || []).length}/7 max)
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Players can accept terms or strike them out before signing.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={(selected.contractTerms || []).length >= 7}
                      onClick={addContractTerm}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Term
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(selected.contractTerms || []).map((term, tIdx) => (
                      <div
                        key={term.id}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tabular text-xs font-bold text-slate-600">
                            Term {tIdx + 1}
                          </span>
                          <div className="flex items-center gap-3">
                            <label className="flex items-center gap-1.5 text-xs text-slate-700">
                              <input
                                type="checkbox"
                                checked={term.canStrikeOut}
                                onChange={(e) => {
                                  const next = [...(selected.contractTerms || [])];
                                  next[tIdx] = { ...term, canStrikeOut: e.target.checked };
                                  updatePopup(selected.id, { contractTerms: next });
                                }}
                              />
                              Can strike out
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                updatePopup(selected.id, {
                                  contractTerms: (selected.contractTerms || []).filter(
                                    (t) => t.id !== term.id,
                                  ),
                                });
                              }}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <input
                          type="text"
                          value={term.text}
                          onChange={(e) => {
                            const next = [...(selected.contractTerms || [])];
                            next[tIdx] = { ...term, text: e.target.value };
                            updatePopup(selected.id, { contractTerms: next });
                          }}
                          className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded"
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <EffectListEditor
                            title="If Accepted"
                            effects={term.acceptEffects}
                            project={project}
                            onChange={(acceptEffects) => {
                              const next = [...(selected.contractTerms || [])];
                              next[tIdx] = { ...term, acceptEffects };
                              updatePopup(selected.id, { contractTerms: next });
                            }}
                          />
                          <EffectListEditor
                            title="If Struck Out"
                            effects={term.strikeEffects}
                            project={project}
                            onChange={(strikeEffects) => {
                              const next = [...(selected.contractTerms || [])];
                              next[tIdx] = { ...term, strikeEffects };
                              updatePopup(selected.id, { contractTerms: next });
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Preview Card */}
            <div className="bg-slate-900 rounded-xl p-5 text-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">
                  Realistic Live Template Preview
                </span>
                {STAMP_CAPABLE_TYPES.includes(selected.type) && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewStamp('approved')}
                      className="px-2.5 py-1 text-xs font-medium bg-emerald-700 rounded hover:bg-emerald-600"
                    >
                      Test Approve Stamp
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewStamp('vetoed')}
                      className="px-2.5 py-1 text-xs font-medium bg-red-700 rounded hover:bg-red-600"
                    >
                      Test Veto Stamp
                    </button>
                  </div>
                )}
              </div>

              {/* REALISTIC SMARTPHONE PREVIEW */}
              {selected.type === 'call' &&
                (selected.callDevice || 'smartphone') === 'smartphone' && (
                  <div className="mx-auto w-full max-w-[310px] rounded-[34px] bg-slate-950 border-[5px] border-slate-700 p-4 shadow-2xl space-y-4 text-white">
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
                        {selectedOrg?.logoUrl ? (
                          <img
                            src={selectedOrg.logoUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : selectedSender ? (
                          <span className="font-display text-2xl font-bold text-emerald-300">
                            {selectedSender.name.trim().charAt(0).toUpperCase()}
                          </span>
                        ) : (
                          <PhoneCall className="w-7 h-7 text-emerald-300" />
                        )}
                      </div>
                      <div className="text-base font-bold">
                        {selectedSender?.name || selectedOrg?.name || selected.title}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono-tabular">
                        {selected.callerNumber || '+01 (202) 555-0148'}
                      </div>
                      {selectedSender?.role && (
                        <div className="text-[11px] text-slate-300">
                          {selectedSender.role}
                        </div>
                      )}
                    </div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-200 leading-relaxed text-center">
                      “{selected.body}”
                    </div>
                    <div className="flex items-center justify-around pt-2 pb-1">
                      {(selected.allowRejectCall ?? true) && (
                        <div className="flex flex-col items-center gap-1">
                          <span className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center shadow-lg">
                            <PhoneOff className="w-5 h-5 text-white" />
                          </span>
                          <span className="text-[10px] text-slate-300">Decline</span>
                        </div>
                      )}
                      <div className="flex flex-col items-center gap-1">
                        <span className="w-12 h-12 rounded-full bg-emerald-600 flex items-center justify-center shadow-lg">
                          <PhoneCall className="w-5 h-5 text-white" />
                        </span>
                        <span className="text-[10px] text-slate-300">Accept</span>
                      </div>
                    </div>
                  </div>
                )}

              {/* REALISTIC CLASSIC DESK TELEPHONE PREVIEW */}
              {selected.type === 'call' && selected.callDevice === 'telephone' && (
                <div className="mx-auto w-full max-w-md rounded-2xl bg-[#1C1917] border-2 border-[#44403C] p-5 shadow-2xl space-y-4 text-[#F5F5F4]">
                  {/* Handset Cradle Bar */}
                  <div className="flex items-center justify-between bg-[#0C0A09] px-4 py-2.5 rounded-full border border-[#57534E]">
                    <span className="text-[10px] font-mono-tabular uppercase tracking-widest text-amber-400">
                      Direct Redline
                    </span>
                    <span className="text-[11px] font-mono-tabular text-stone-300">
                      {selected.callerNumber || 'EXT. 101 — CHANCERY'}
                    </span>
                  </div>

                  {/* Call Display */}
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#292524] border border-[#44403C]">
                    <div className="w-14 h-14 rounded-lg bg-[#1C1917] border border-amber-500/40 overflow-hidden flex items-center justify-center shrink-0">
                      {selectedOrg?.logoUrl ? (
                        <img
                          src={selectedOrg.logoUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : selectedSender ? (
                        <span className="font-display text-xl font-bold text-amber-400">
                          {selectedSender.name.trim().charAt(0).toUpperCase()}
                        </span>
                      ) : (
                        <Phone className="w-6 h-6 text-amber-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">
                        Desk Telephone Ringing...
                      </div>
                      <div className="text-sm font-bold text-white truncate">
                        {selectedSender?.name || selectedOrg?.name || selected.title}
                      </div>
                      <div className="text-xs text-stone-300 line-clamp-2 mt-0.5">
                        “{selected.body}”
                      </div>
                    </div>
                  </div>

                  {/* Classic Dial Plate & Handset Action Keys */}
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
                      <div className="w-full py-2.5 px-3 rounded-lg bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 border border-emerald-500">
                        <PhoneCall className="w-4 h-4" />
                        Pick Up Receiver
                      </div>
                      {(selected.allowRejectCall ?? true) && (
                        <div className="w-full py-2 px-3 rounded-lg bg-red-900/90 text-red-100 text-xs font-semibold flex items-center justify-center gap-2 border border-red-700">
                          <PhoneOff className="w-3.5 h-3.5" />
                          Leave on Hook
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* REALISTIC EMAIL CLIENT PREVIEW */}
              {selected.type === 'email' && (
                <div className="bg-white text-slate-900 rounded-xl border border-slate-300 overflow-hidden shadow-xl">
                  <div className="bg-slate-100 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {renderPreviewSeal('w-7 h-7')}
                      <span className="text-xs font-bold text-slate-800">
                        Secure State Mail · Inbox
                      </span>
                    </div>
                    <span className="text-[11px] font-mono-tabular text-slate-500">
                      Today · 09:41
                    </span>
                  </div>
                  <div className="p-4 space-y-2 border-b border-slate-200 bg-slate-50/70">
                    <h4 className="text-sm font-bold text-slate-900">
                      {selected.subjectLine || selected.title}
                    </h4>
                    <div className="text-xs text-slate-600 space-y-0.5">
                      <div>
                        <span className="font-semibold text-slate-800">From:</span>{' '}
                        {selectedSender ? `${selectedSender.name} ` : ''}
                        &lt;{selected.senderEmail || 'desk@state.gov'}&gt;
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">To:</span>{' '}
                        {selected.recipientName || 'Executive Office'}
                      </div>
                    </div>
                  </div>
                  <div className="p-4 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                    {selected.body}
                  </div>
                  <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
                    <span className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg text-slate-700 bg-white">
                      {selected.denyLabel || 'Archive'}
                    </span>
                    <span className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white">
                      {selected.approveLabel || 'Reply & Approve'}
                    </span>
                  </div>
                </div>
              )}

              {/* STATE DOCUMENTS, MEMO, NEWSPAPER, REPORT, CONTRACT PREVIEW */}
              {selected.type !== 'call' && selected.type !== 'email' && (
                <div
                  className={`relative rounded-lg p-5 shadow-lg overflow-hidden ${
                    selected.type === 'royal_decree'
                      ? 'bg-[#FDF6E7] text-stone-900 border-4 border-double border-amber-700'
                      : selected.type === 'memo'
                      ? 'bg-[#FFFBEB] text-stone-900 border border-amber-300'
                      : 'bg-[#FAF7F0] text-slate-900 border border-stone-300'
                  }`}
                >
                  {previewStamp !== 'none' && (
                    <div
                      key={previewStamp}
                      className={`animate-stamp-slam pointer-events-none absolute top-4 right-5 border-4 px-3 py-1 font-mono-tabular text-sm font-black uppercase tracking-widest ${
                        previewStamp === 'approved'
                          ? 'border-emerald-700 text-emerald-700'
                          : 'border-red-700 text-red-700'
                      }`}
                    >
                      {previewStamp === 'approved'
                        ? selected.approveLabel || 'APPROVED'
                        : selected.denyLabel || 'VETOED'}
                    </div>
                  )}

                  {selected.type === 'royal_decree' && (
                    <div className="flex items-center justify-center gap-2 text-amber-800 mb-2">
                      <Crown className="w-5 h-5" />
                      <span className="text-[11px] font-bold uppercase tracking-[0.25em]">
                        Royal Decree &amp; Proclamation
                      </span>
                      <Crown className="w-5 h-5" />
                    </div>
                  )}

                  <div className="flex items-center gap-3 pb-3 border-b border-stone-300">
                    {renderPreviewSeal('w-10 h-10')}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                          {selected.type === 'newspaper'
                            ? `${selected.publisherName || 'Publisher'}${
                                selected.editionLabel ? ` · ${selected.editionLabel}` : ''
                              }`
                            : selectedOrg?.name || POPUP_META[selected.type].label}
                        </span>
                        {(selected.documentNumber || selected.classification) && (
                          <span className="text-[10px] font-mono-tabular font-bold text-red-800 uppercase">
                            {[selected.documentNumber, selected.classification]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                        )}
                      </div>
                      <h4 className="font-display text-base font-bold text-stone-900 truncate">
                        {selected.type === 'newspaper'
                          ? previewPaperPage === 0
                            ? selected.headline || selected.title
                            : (selected.newspaperColumns || [])[previewPaperPage - 1]
                                ?.headline || selected.headline
                          : selected.type === 'memo'
                          ? selected.subjectLine || selected.title
                          : selected.title}
                      </h4>
                    </div>
                  </div>

                  {(selected.type === 'memo' ||
                    selected.type === 'pardon' ||
                    selected.type === 'directive' ||
                    selected.type === 'order') &&
                    selected.recipientName && (
                      <div className="mt-2.5 px-3 py-2 bg-stone-200/60 rounded text-xs text-stone-700 space-y-0.5 font-mono-tabular">
                        <div>
                          <span className="font-bold">
                            {selected.type === 'pardon' ? 'PETITIONER:' : 'TO:'}
                          </span>{' '}
                          {selected.recipientName}
                        </div>
                        {selectedSender && (
                          <div>
                            <span className="font-bold">FROM:</span> {selectedSender.name} (
                            {selectedSender.role})
                          </div>
                        )}
                      </div>
                    )}

                  {selected.type === 'newspaper' &&
                    previewPaperPage === 0 &&
                    selected.newspaperImageUrl && (
                      <img
                        src={selected.newspaperImageUrl}
                        alt=""
                        className="mt-3 w-full h-40 object-cover rounded-lg border border-stone-300"
                      />
                    )}

                  <p className="mt-3 text-sm text-stone-800 whitespace-pre-line leading-relaxed">
                    {selected.type === 'newspaper' && previewPaperPage > 0
                      ? (selected.newspaperColumns || [])[previewPaperPage - 1]?.body || ''
                      : selected.body}
                  </p>

                  {selected.type === 'newspaper' &&
                    (selected.newspaperColumns || []).length > 0 && (
                      <div className="mt-4 pt-3 border-t border-stone-300 flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewPaperPage(0)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded ${
                            previewPaperPage === 0
                              ? 'bg-stone-900 text-white'
                              : 'bg-stone-200 text-stone-700'
                          }`}
                        >
                          Front Page
                        </button>
                        {(selected.newspaperColumns || []).map((col, idx) => (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => setPreviewPaperPage(idx + 1)}
                            className={`px-2.5 py-1 text-xs font-semibold rounded ${
                              previewPaperPage === idx + 1
                                ? 'bg-stone-900 text-white'
                                : 'bg-stone-200 text-stone-700'
                            }`}
                          >
                            {col.section || `Page ${idx + 2}`}
                          </button>
                        ))}
                      </div>
                    )}

                  {selectedSender && selected.type !== 'memo' && (
                    <div className="mt-3 text-xs text-stone-600">
                      Signed / Issued by:{' '}
                      <span className="font-semibold">{selectedSender.name}</span> ·{' '}
                      {selectedSender.role}
                    </div>
                  )}

                  {STAMP_CAPABLE_TYPES.includes(selected.type) &&
                    (previewStamp === 'approved' || selected.waxSealEnabled) && (
                      <div className="mt-4 pt-3 border-t border-stone-300 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          {selected.waxSealEnabled && (
                            <div
                              className="w-11 h-11 rounded-full border-4 border-white/40 shadow-md flex items-center justify-center text-white shrink-0"
                              style={{ backgroundColor: selected.waxSealColor || '#991B1B' }}
                            >
                              <Crown className="w-5 h-5" />
                            </div>
                          )}
                          <span className="text-xs text-stone-500">Executive Signature</span>
                        </div>
                        {previewStamp === 'approved' && (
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
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
            Select or create a pop-up template on the left.
          </div>
        )}
      </div>

      <LogoDesignerModal
        key={`${sealStudioMode}_${selected?.id}`}
        isOpen={sealStudioMode !== null}
        initialName={
          sealStudioMode === 'popup'
            ? `${selected?.title || 'Document'} Seal`
            : selectedOrg?.name || `${selected?.title || 'Department'} Seal`
        }
        initialIconId={
          selected?.customSealIconId || selectedOrg?.logoIconId || 'jus_scales'
        }
        initialAgingLevel={
          sealStudioMode === 'popup'
            ? selected?.sealAgingLevel ?? 45
            : selectedOrg?.sealAgingLevel ?? 0
        }
        onSaveLogo={handleSaveDeptSeal}
        onClose={() => setSealStudioMode(null)}
      />
    </div>
  );
};
