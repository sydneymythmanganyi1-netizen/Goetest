import React, { useState } from 'react';
import {
  Menu,
  MoreHorizontal,
  Palette,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Sliders,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BottomDockConfig,
  BottomDockTab,
  ComparisonOp,
  CustomCompartment,
  ExportPaperSkin,
  GameProject,
  HeaderDisplayMode,
  ReadingThemeMode,
  SpecialDecisionsConfig,
  ThresholdRule,
  VariableColorRule,
  VariableDef,
  VariableNumberFormat,
  VariableType,
} from '../types/game';
import {
  BUILTIN_ICON_LIBRARY,
  GameIcon,
  ICON_CATEGORIES,
  IconCategory,
} from '../utils/icons';
import {
  formatVariableDisplay,
  getVariableProgressPct,
  getVariableRuleColor,
} from '../utils/numberFormat';
import {
  WORLD_PACK_PRESETS,
  createDefaultWorldSystems,
  parseBulkCsvRows,
} from '../utils/proceduralGenerators';
import { fileToDataUrl, uid } from '../utils/storage';
import { IconPickerModal } from './IconPickerModal';
import { ConditionEditor, EffectListEditor } from './LogicEditors';
import { LogoDesignerModal } from './LogoDesignerModal';

interface DivisionResourcesProps {
  project: GameProject;
  onUpdateProject: (next: GameProject) => void;
}

const HEADER_THEME_PRESETS = [
  {
    name: 'Sovereign Slate',
    backgroundColor: '#131A22',
    textColor: '#F4F1EA',
    accentColor: '#C28B37',
    borderColor: '#2A3441',
  },
  {
    name: 'Constitutional Ivory',
    backgroundColor: '#FAF7F0',
    textColor: '#1C1917',
    accentColor: '#991B1B',
    borderColor: '#D6D3CD',
  },
  {
    name: 'Crimson Ministry',
    backgroundColor: '#450A0A',
    textColor: '#FEF2F2',
    accentColor: '#FBBF24',
    borderColor: '#7F1D1D',
  },
  {
    name: 'Emerald Republic',
    backgroundColor: '#064E3B',
    textColor: '#ECFDF5',
    accentColor: '#A7F3D0',
    borderColor: '#047857',
  },
];

const REGIME_PRESETS: Array<{
  name: NonNullable<SpecialDecisionsConfig['regimePreset']>;
  desc: string;
  config: Partial<SpecialDecisionsConfig>;
}> = [
  {
    name: 'Parliamentary Coalition',
    desc: 'Broad multi-party cabinet governance; no political purges or party bans.',
    config: {
      enabled: true,
      canCreateParty: true,
      canBanParty: false,
      canCreateDepartment: true,
      canDissolveDepartment: true,
      canMergeDepartments: true,
      canHireCharacter: true,
      canFireCharacter: true,
      canPromoteDemoteCharacter: true,
      canReassignCharacter: true,
      canKillCharacter: false,
      autoNewspaperUpdate: true,
    },
  },
  {
    name: 'Presidential Republic',
    desc: 'Strong executive reshuffles and institutional restructuring under constitutional law.',
    config: {
      enabled: true,
      canCreateParty: true,
      canBanParty: true,
      canCreateDepartment: true,
      canDissolveDepartment: true,
      canMergeDepartments: true,
      canHireCharacter: true,
      canFireCharacter: true,
      canPromoteDemoteCharacter: true,
      canReassignCharacter: true,
      canKillCharacter: false,
      autoNewspaperUpdate: true,
    },
  },
  {
    name: 'Absolute Monarchy',
    desc: 'Unchecked royal patronage, decrees, titles, and sweeping dismissals.',
    config: {
      enabled: true,
      canCreateParty: false,
      canBanParty: true,
      canCreateDepartment: true,
      canDissolveDepartment: true,
      canMergeDepartments: true,
      canHireCharacter: true,
      canFireCharacter: true,
      canPromoteDemoteCharacter: true,
      canReassignCharacter: true,
      canKillCharacter: true,
      autoNewspaperUpdate: true,
    },
  },
  {
    name: 'Military Junta',
    desc: 'Emergency martial council with party bans, command purges, and security organs.',
    config: {
      enabled: true,
      canCreateParty: false,
      canBanParty: true,
      canCreateDepartment: true,
      canDissolveDepartment: true,
      canMergeDepartments: true,
      canHireCharacter: true,
      canFireCharacter: true,
      canPromoteDemoteCharacter: true,
      canReassignCharacter: true,
      canKillCharacter: true,
      autoNewspaperUpdate: true,
    },
  },
  {
    name: 'One-Party Directorate',
    desc: 'State apparatus merged under a single ruling party; opposition banned.',
    config: {
      enabled: true,
      canCreateParty: false,
      canBanParty: true,
      canCreateDepartment: true,
      canDissolveDepartment: true,
      canMergeDepartments: true,
      canHireCharacter: true,
      canFireCharacter: true,
      canPromoteDemoteCharacter: true,
      canReassignCharacter: true,
      canKillCharacter: true,
      autoNewspaperUpdate: true,
    },
  },
];

export const DivisionResources: React.FC<DivisionResourcesProps> = ({
  project,
  onUpdateProject,
}) => {
  const [subTab, setSubTab] = useState<
    'header' | 'variables' | 'dock' | 'icons' | 'dropmenu' | 'powers' | 'prologue' | 'worldpack'
  >('header');
  const [iconCat, setIconCat] = useState<'All' | IconCategory>('All');
  const [iconSearch, setIconSearch] = useState('');
  const [iconPickerVarId, setIconPickerVarId] = useState<string | null>(null);
  const [iconPickerDockTabId, setIconPickerDockTabId] = useState<string | null>(null);
  const [logoDesignerTarget, setLogoDesignerTarget] = useState<
    { mode: 'library' } | { mode: 'variable'; varId: string } | null
  >(null);
  const [logoDesignerInitIcon, setLogoDesignerInitIcon] = useState('jus_scales');
  const [quickVarName, setQuickVarName] = useState('');
  const [quickVarType, setQuickVarType] = useState<VariableType>('number');
  const [quickVarInit, setQuickVarInit] = useState('50');
  const [csvTarget, setCsvTarget] = useState<'characters' | 'locations' | 'codex'>('characters');
  const [csvInput, setCsvInput] = useState('');
  const [csvNotice, setCsvNotice] = useState('');

  const ws = project.worldSystems || createDefaultWorldSystems(project);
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

  const updateBottomDock = (patch: Partial<BottomDockConfig>) => {
    onUpdateProject({
      ...project,
      bottomDock: { ...bottomDock, ...patch },
    });
  };

  const headerVars = project.variables
    .filter((v) => v.showInHeader)
    .sort((a, b) => a.headerPosition - b.headerPosition)
    .slice(0, 5);

  const addVariable = (useQuickForm = false) => {
    const cleanName = useQuickForm ? quickVarName.trim() || 'New Variable' : 'New Variable';
    const vType: VariableType = useQuickForm ? quickVarType : 'number';
    const initVal: number | string | boolean = useQuickForm
      ? vType === 'number'
        ? Number(quickVarInit) || 0
        : vType === 'boolean'
        ? quickVarInit === 'true'
        : quickVarInit
      : 50;

    const newVar: VariableDef = {
      id: uid('var'),
      name: cleanName,
      defaultName: cleanName,
      type: vType,
      initialValue: initVal,
      min: vType === 'number' ? 0 : undefined,
      max: vType === 'number' ? 100 : undefined,
      iconId: 'jus_scales',
      showInHeader: headerVars.length < 5,
      headerPosition: headerVars.length,
      headerDisplay: 'both',
      showOnChoices: true,
    };
    onUpdateProject({ ...project, variables: [...project.variables, newVar] });
    if (useQuickForm) {
      setQuickVarName('');
      setQuickVarInit(vType === 'number' ? '50' : vType === 'boolean' ? 'false' : '');
    }
  };

  const updateVar = (id: string, patch: Partial<VariableDef>) => {
    onUpdateProject({
      ...project,
      variables: project.variables.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    });
  };

  const deleteVariable = (id: string) => {
    onUpdateProject({
      ...project,
      variables: project.variables.filter((item) => item.id !== id),
      popups: project.popups.map((p) =>
        p.reportVariableIds
          ? {
              ...p,
              reportVariableIds: p.reportVariableIds.filter((vid) => vid !== id),
            }
          : p,
      ),
      dropMenu: {
        ...project.dropMenu,
        customCompartments: project.dropMenu.customCompartments.map((c) => ({
          ...c,
          variableIds: c.variableIds.filter((vid) => vid !== id),
        })),
      },
    });
  };

  const handleUploadCustomIcon = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await fileToDataUrl(file, 160);
    const custom = {
      id: uid('cicon'),
      name: file.name.replace(/\.[^.]+$/, ''),
      imageUrl: url,
    };
    onUpdateProject({
      ...project,
      customIcons: [...project.customIcons, custom],
    });
  };

  const addCustomCompartment = () => {
    const comp: CustomCompartment = {
      id: uid('comp'),
      name: 'New Compartment',
      description: 'Custom drop-menu section.',
      variableIds: [],
      notes: ['Add operational notes here.'],
    };
    onUpdateProject({
      ...project,
      dropMenu: {
        ...project.dropMenu,
        customCompartments: [...project.dropMenu.customCompartments, comp],
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit">
        {[
          { id: 'header', label: 'PageHeader & Theme' },
          { id: 'variables', label: `Variables (${project.variables.length})` },
          { id: 'dock', label: 'Bottom Footer Dock' },
          { id: 'icons', label: `Icon Library (${BUILTIN_ICON_LIBRARY.length + project.customIcons.length})` },
          { id: 'dropmenu', label: 'Drop Menu' },
          { id: 'powers', label: 'Powers & Thresholds' },
          { id: 'prologue', label: 'Prologue' },
          { id: 'worldpack', label: 'Calendar, Audio, Packs & CSV' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
              subTab === t.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* PAGE HEADER DESIGNER */}
      {subTab === 'header' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Game PageHeader Preview (Up to 5 Variables)
              </h3>
              <p className="text-xs text-slate-500">
                Settings and More sit at opposite outer edges. Pick up to 5 variables, their position, and icon/name display.
              </p>
            </div>

            <div
              className="rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2 shadow-sm"
              style={{
                backgroundColor: project.headerTheme.backgroundColor,
                color: project.headerTheme.textColor,
                borderColor: project.headerTheme.borderColor,
              }}
            >
              <button
                type="button"
                className="p-2 rounded-lg opacity-85 hover:opacity-100 shrink-0"
                title="Settings (left edge)"
              >
                <Settings className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center flex-wrap gap-3 sm:gap-5 flex-1 min-w-0">
                {headerVars.map((v) => {
                  const ruleColor = getVariableRuleColor(v.initialValue, v);
                  const pct = getVariableProgressPct(v.initialValue, v);
                  const displayVal = formatVariableDisplay(v.initialValue, v, ws.countryProfile);
                  return (
                    <div key={v.id} className="flex flex-col items-center gap-0.5 text-xs">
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
                          <span className="opacity-80">{v.name}</span>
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

              <button
                type="button"
                className="p-2 rounded-lg opacity-85 hover:opacity-100 shrink-0"
                title="More (right edge)"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            {/* Header Slot Assignments + Quick Add / Delete Variables */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-800">
                  Header Slots, Display Mode &amp; Quick Variables ({project.variables.length})
                </h4>
                <button
                  type="button"
                  onClick={() => addVariable(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Variable
                </button>
              </div>

              {/* Inline Quick Variable Creator */}
              <div className="flex flex-wrap items-center gap-2 p-2.5 bg-slate-100/80 border border-slate-200 rounded-lg">
                <input
                  type="text"
                  value={quickVarName}
                  onChange={(e) => setQuickVarName(e.target.value)}
                  placeholder="New variable name (e.g. Stability, Debt)"
                  className="flex-1 min-w-[170px] px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                />
                <select
                  value={quickVarType}
                  onChange={(e) => {
                    const t = e.target.value as VariableType;
                    setQuickVarType(t);
                    setQuickVarInit(t === 'number' ? '50' : t === 'boolean' ? 'false' : '');
                  }}
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                >
                  <option value="number">Number</option>
                  <option value="text">Text</option>
                  <option value="boolean">True / False</option>
                </select>
                {quickVarType === 'boolean' ? (
                  <select
                    value={quickVarInit}
                    onChange={(e) => setQuickVarInit(e.target.value)}
                    className="w-24 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  >
                    <option value="true">True</option>
                    <option value="false">False</option>
                  </select>
                ) : (
                  <input
                    type={quickVarType === 'number' ? 'number' : 'text'}
                    value={quickVarInit}
                    onChange={(e) => setQuickVarInit(e.target.value)}
                    placeholder="Start value"
                    className="w-24 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                  />
                )}
                <button
                  type="button"
                  onClick={() => addVariable(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-amber-800 text-white rounded hover:bg-amber-900 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create &amp; Add
                </button>
              </div>

              {project.variables.length === 0 ? (
                <p className="text-xs text-slate-500 py-3 text-center">
                  No variables yet. Add one above to track stats and display them in the header.
                </p>
              ) : (
                project.variables.map((v) => (
                  <div
                    key={v.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-2.5 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer min-w-0">
                      <input
                        type="checkbox"
                        checked={v.showInHeader}
                        onChange={(e) => updateVar(v.id, { showInHeader: e.target.checked })}
                        className="w-4 h-4 accent-slate-900 shrink-0"
                      />
                      <GameIcon
                        iconId={v.iconId}
                        customIconUrl={v.customIconUrl}
                        customIconText={v.customIconText}
                        customIcons={project.customIcons}
                        className="w-4 h-4 shrink-0 text-slate-700"
                      />
                      <span className="truncate">{v.name}</span>
                      <span className="font-mono-tabular text-[11px] font-normal text-slate-500">
                        ({String(v.initialValue)})
                      </span>
                    </label>
                    <div className="flex flex-wrap items-center gap-2 ml-auto">
                      {v.showInHeader && (
                        <>
                          <select
                            value={v.headerPosition}
                            onChange={(e) =>
                              updateVar(v.id, { headerPosition: Number(e.target.value) })
                            }
                            className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                          >
                            {[0, 1, 2, 3, 4].map((pos) => (
                              <option key={pos} value={pos}>
                                Position {pos + 1}
                              </option>
                            ))}
                          </select>
                          <select
                            value={v.headerDisplay}
                            onChange={(e) =>
                              updateVar(v.id, {
                                headerDisplay: e.target.value as HeaderDisplayMode,
                              })
                            }
                            className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                          >
                            <option value="both">Icon + Name</option>
                            <option value="icon">Icon Only</option>
                            <option value="name">Name Only</option>
                          </select>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteVariable(v.id)}
                        title={`Delete ${v.name}`}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded hover:bg-red-100 whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Custom Header Colour Theme */}
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-800">
                  Custom Header Colour Theme
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {HEADER_THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() =>
                        onUpdateProject({
                          ...project,
                          headerTheme: {
                            backgroundColor: preset.backgroundColor,
                            textColor: preset.textColor,
                            accentColor: preset.accentColor,
                            borderColor: preset.borderColor,
                          },
                        })
                      }
                      className="px-2.5 py-1 text-xs border border-slate-300 rounded hover:bg-slate-50"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(
                  [
                    ['backgroundColor', 'Background'],
                    ['textColor', 'Text'],
                    ['accentColor', 'Accent'],
                    ['borderColor', 'Border'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-xs text-slate-700">
                    <input
                      type="color"
                      value={project.headerTheme[key]}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          headerTheme: { ...project.headerTheme, [key]: e.target.value },
                        })
                      }
                      className="w-8 h-8 rounded cursor-pointer"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VARIABLES MANAGER */}
      {subTab === 'variables' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">Variables Manager</h3>
              <p className="text-xs text-slate-500">
                Add, edit, or delete Number, Text, or True/False variables with custom icons, text badges, or uploaded images.
              </p>
            </div>
            <button
              type="button"
              onClick={() => addVariable(false)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              New Variable
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 p-3 bg-slate-100/80 border border-slate-200 rounded-xl">
            <input
              type="text"
              value={quickVarName}
              onChange={(e) => setQuickVarName(e.target.value)}
              placeholder="Variable name (e.g. Budget, Public Trust)"
              className="flex-1 min-w-[180px] px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            />
            <select
              value={quickVarType}
              onChange={(e) => {
                const t = e.target.value as VariableType;
                setQuickVarType(t);
                setQuickVarInit(t === 'number' ? '50' : t === 'boolean' ? 'false' : '');
              }}
              className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="number">Number</option>
              <option value="text">Text</option>
              <option value="boolean">True / False</option>
            </select>
            {quickVarType === 'boolean' ? (
              <select
                value={quickVarInit}
                onChange={(e) => setQuickVarInit(e.target.value)}
                className="w-28 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
              >
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            ) : (
              <input
                type={quickVarType === 'number' ? 'number' : 'text'}
                value={quickVarInit}
                onChange={(e) => setQuickVarInit(e.target.value)}
                placeholder="Start value"
                className="w-28 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg font-mono-tabular"
              />
            )}
            <button
              type="button"
              onClick={() => addVariable(true)}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-800 text-white rounded-lg hover:bg-amber-900 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Variable
            </button>
          </div>

          <div className="space-y-3">
            {project.variables.length === 0 && (
              <p className="text-xs text-slate-500 py-6 text-center border border-dashed border-slate-200 rounded-xl">
                No variables created yet. Add one above to get started.
              </p>
            )}
            {project.variables.map((v) => (
              <div
                key={v.id}
                className="p-4 border border-slate-200 rounded-xl bg-slate-50/70 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2 min-w-0">
                    <GameIcon
                      iconId={v.iconId}
                      customIconUrl={v.customIconUrl}
                      customIconText={v.customIconText}
                      customIcons={project.customIcons}
                      className="w-4 h-4 text-slate-700 shrink-0"
                    />
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {v.name || 'Unnamed Variable'}
                    </span>
                    <span className="text-[11px] text-slate-500 capitalize">
                      · {v.type}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteVariable(v.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Variable
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-600">
                      Display Name
                    </span>
                    <input
                      type="text"
                      value={v.name}
                      onChange={(e) => updateVar(v.id, { name: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-600">
                      Default Name
                    </span>
                    <input
                      type="text"
                      value={v.defaultName}
                      onChange={(e) => updateVar(v.id, { defaultName: e.target.value })}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-600">Type</span>
                    <select
                      value={v.type}
                      onChange={(e) => {
                        const t = e.target.value as VariableType;
                        updateVar(v.id, {
                          type: t,
                          initialValue: t === 'number' ? 50 : t === 'boolean' ? false : '',
                        });
                      }}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    >
                      <option value="number">Number</option>
                      <option value="text">Text</option>
                      <option value="boolean">True / False</option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-slate-600">
                      Initial Value
                    </span>
                    {v.type === 'boolean' ? (
                      <select
                        value={String(v.initialValue)}
                        onChange={(e) =>
                          updateVar(v.id, { initialValue: e.target.value === 'true' })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                      >
                        <option value="true">True</option>
                        <option value="false">False</option>
                      </select>
                    ) : (
                      <input
                        type={v.type === 'number' ? 'number' : 'text'}
                        value={String(v.initialValue)}
                        onChange={(e) =>
                          updateVar(v.id, {
                            initialValue:
                              v.type === 'number'
                                ? Number(e.target.value)
                                : e.target.value,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                      />
                    )}
                  </label>
                </div>

                {v.type === 'number' && (
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                      <label className="block space-y-1">
                        <span className="text-[11px] font-semibold text-slate-600">
                          Min Limit
                        </span>
                        <input
                          type="number"
                          value={v.min ?? ''}
                          onChange={(e) =>
                            updateVar(v.id, {
                              min: e.target.value === '' ? undefined : Number(e.target.value),
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[11px] font-semibold text-slate-600">
                          Max Limit
                        </span>
                        <input
                          type="number"
                          value={v.max ?? ''}
                          onChange={(e) =>
                            updateVar(v.id, {
                              max: e.target.value === '' ? undefined : Number(e.target.value),
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[11px] font-semibold text-slate-600">
                          Number Display Format
                        </span>
                        <select
                          value={v.numberFormat || 'raw'}
                          onChange={(e) =>
                            updateVar(v.id, {
                              numberFormat: e.target.value as VariableNumberFormat,
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                        >
                          <option value="raw">Exact Number</option>
                          <option value="compact">Compact (K / M / Bn / Tr)</option>
                          <option value="currency">State Currency (K/M/Bn)</option>
                        </select>
                      </label>
                      <label className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded cursor-pointer h-[31px]">
                        <input
                          type="checkbox"
                          checked={Boolean(v.showProgressBar)}
                          onChange={(e) =>
                            updateVar(v.id, { showProgressBar: e.target.checked })
                          }
                          className="w-3.5 h-3.5 accent-slate-900"
                        />
                        Show Bar Line
                      </label>
                    </div>

                    {/* Conditional Color Rules */}
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-700">
                          Conditional Number &amp; Bar Colors ({(v.colorRules || []).length})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const nextRule: VariableColorRule = {
                              id: uid('cr'),
                              op: 'lte',
                              value: 25,
                              color: '#DC2626',
                            };
                            updateVar(v.id, {
                              colorRules: [...(v.colorRules || []), nextRule],
                            });
                          }}
                          className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 rounded border border-slate-300"
                        >
                          + Add Color Rule
                        </button>
                      </div>
                      {(v.colorRules || []).map((cr, rIdx) => (
                        <div key={cr.id} className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-[11px] text-slate-500">When value is</span>
                          <select
                            value={cr.op}
                            onChange={(e) => {
                              const next = [...(v.colorRules || [])];
                              next[rIdx] = { ...cr, op: e.target.value as ComparisonOp };
                              updateVar(v.id, { colorRules: next });
                            }}
                            className="px-2 py-1 text-xs bg-slate-50 border border-slate-300 rounded font-mono-tabular"
                          >
                            <option value="lt">&lt;</option>
                            <option value="lte">&lt;=</option>
                            <option value="eq">=</option>
                            <option value="gte">&gt;=</option>
                            <option value="gt">&gt;</option>
                          </select>
                          <input
                            type="number"
                            value={cr.value}
                            onChange={(e) => {
                              const next = [...(v.colorRules || [])];
                              next[rIdx] = { ...cr, value: Number(e.target.value) || 0 };
                              updateVar(v.id, { colorRules: next });
                            }}
                            className="w-24 px-2 py-1 text-xs bg-slate-50 border border-slate-300 rounded font-mono-tabular"
                          />
                          <span className="text-[11px] text-slate-500">use color</span>
                          <input
                            type="color"
                            value={cr.color}
                            onChange={(e) => {
                              const next = [...(v.colorRules || [])];
                              next[rIdx] = { ...cr, color: e.target.value };
                              updateVar(v.id, { colorRules: next });
                            }}
                            className="w-7 h-7 rounded border border-slate-300 cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateVar(v.id, {
                                colorRules: (v.colorRules || []).filter((x) => x.id !== cr.id),
                              })
                            }
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIconPickerVarId(v.id)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded hover:bg-slate-50 font-semibold text-slate-800"
                    >
                      <GameIcon
                        iconId={v.iconId}
                        customIconUrl={v.customIconUrl}
                        customIconText={v.customIconText}
                        customIcons={project.customIcons}
                        className="w-4 h-4"
                      />
                      <span>
                        {BUILTIN_ICON_LIBRARY.find((ic) => ic.id === v.iconId)?.label ||
                          project.customIcons.find((ci) => ci.id === v.iconId)?.name ||
                          'Pick Icon'}
                      </span>
                      <span className="text-amber-800">Browse...</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLogoDesignerInitIcon(v.iconId || 'jus_scales');
                        setLogoDesignerTarget({ mode: 'variable', varId: v.id });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800"
                    >
                      <Palette className="w-3.5 h-3.5" />
                      Design Icon
                    </button>
                    <input
                      type="text"
                      value={v.customIconText || ''}
                      onChange={(e) =>
                        updateVar(v.id, { customIconText: e.target.value })
                      }
                      placeholder="Or text badge (Cr, HP)"
                      className="w-36 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                    />
                    <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded cursor-pointer hover:bg-slate-50">
                      <Upload className="w-3.5 h-3.5" />
                      Image Icon
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await fileToDataUrl(f, 128);
                          updateVar(v.id, { customIconUrl: url });
                        }}
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={v.showOnChoices}
                        onChange={(e) =>
                          updateVar(v.id, { showOnChoices: e.target.checked })
                        }
                      />
                      Show on Choices
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={v.showInHeader}
                        onChange={(e) =>
                          updateVar(v.id, { showInHeader: e.target.checked })
                        }
                      />
                      Show in Header
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BOTTOM FOOTER DIVISIONS DOCK */}
      {subTab === 'dock' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5 max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Below-Footer Divisions Navigation Bar
              </h3>
              <p className="text-xs text-slate-500">
                Activate or deactivate Story, News, Map, Country Overview, or custom player tabs shown below the footer. Choose icon only, name only, or both.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
              <input
                type="checkbox"
                checked={bottomDock.enabled}
                onChange={(e) => updateBottomDock({ enabled: e.target.checked })}
                className="w-4 h-4 accent-slate-900"
              />
              Activate Dock Bar
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-700">Button Display Style:</span>
              <select
                value={bottomDock.displayMode}
                onChange={(e) =>
                  updateBottomDock({ displayMode: e.target.value as HeaderDisplayMode })
                }
                className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-medium"
              >
                <option value="both">Icon + Name</option>
                <option value="icon">Icon Only</option>
                <option value="name">Name Only</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                const newTab: BottomDockTab = {
                  id: uid('dock'),
                  kind: 'custom',
                  label: 'Briefing Room',
                  iconId: 'jus_scales',
                  enabled: true,
                  customTitle: 'Custom Executive Briefing',
                  customBody: 'Strategic summary and key indicators tracked in real time.',
                  variableIds: project.variables.slice(0, 3).map((v) => v.id),
                };
                updateBottomDock({ tabs: [...bottomDock.tabs, newTab] });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Custom Division Tab
            </button>
          </div>

          <div className="space-y-2.5">
            {bottomDock.tabs.map((dt) => (
              <div
                key={dt.id}
                className="p-3.5 border border-slate-200 rounded-xl bg-slate-50/80 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={dt.enabled}
                        onChange={(e) =>
                          updateBottomDock({
                            tabs: bottomDock.tabs.map((x) =>
                              x.id === dt.id ? { ...x, enabled: e.target.checked } : x,
                            ),
                          })
                        }
                        className="w-4 h-4 accent-slate-900"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setIconPickerDockTabId(dt.id)}
                      className="w-8 h-8 rounded-lg bg-white border border-slate-300 flex items-center justify-center hover:bg-slate-100"
                      title="Change Tab Icon"
                    >
                      <GameIcon iconId={dt.iconId} customIcons={project.customIcons} className="w-4 h-4 text-slate-800" />
                    </button>
                    <input
                      type="text"
                      value={dt.label}
                      onChange={(e) =>
                        updateBottomDock({
                          tabs: bottomDock.tabs.map((x) =>
                            x.id === dt.id ? { ...x, label: e.target.value } : x,
                          ),
                        })
                      }
                      className="px-2.5 py-1 text-xs font-bold bg-white border border-slate-300 rounded-lg"
                    />
                    <span className="text-[11px] font-medium text-slate-500 capitalize">
                      {dt.kind === 'builtin'
                        ? `Built-in (${dt.builtinType?.replace('_', ' ')})`
                        : 'Custom Tab'}
                    </span>
                  </div>
                  {dt.kind === 'custom' && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBottomDock({
                          tabs: bottomDock.tabs.filter((x) => x.id !== dt.id),
                        })
                      }
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {dt.kind === 'custom' && (
                  <div className="grid grid-cols-1 gap-2 pl-6 pt-1">
                    <input
                      type="text"
                      value={dt.customTitle || ''}
                      onChange={(e) =>
                        updateBottomDock({
                          tabs: bottomDock.tabs.map((x) =>
                            x.id === dt.id ? { ...x, customTitle: e.target.value } : x,
                          ),
                        })
                      }
                      placeholder="Custom panel heading"
                      className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg"
                    />
                    <textarea
                      rows={2}
                      value={dt.customBody || ''}
                      onChange={(e) =>
                        updateBottomDock({
                          tabs: bottomDock.tabs.map((x) =>
                            x.id === dt.id ? { ...x, customBody: e.target.value } : x,
                          ),
                        })
                      }
                      placeholder="Custom content shown when player opens this division..."
                      className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                    <div className="flex flex-wrap gap-2 items-center text-[11px]">
                      <span className="font-semibold text-slate-600">Embed Variables:</span>
                      {project.variables.map((v) => {
                        const linked = (dt.variableIds || []).includes(v.id);
                        return (
                          <label key={v.id} className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200 rounded cursor-pointer">
                            <input
                              type="checkbox"
                              checked={linked}
                              onChange={(e) => {
                                const cur = dt.variableIds || [];
                                const nextIds = e.target.checked
                                  ? [...cur, v.id]
                                  : cur.filter((id) => id !== v.id);
                                updateBottomDock({
                                  tabs: bottomDock.tabs.map((x) =>
                                    x.id === dt.id ? { ...x, variableIds: nextIds } : x,
                                  ),
                                });
                              }}
                            />
                            {v.name}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ICON LIBRARY & LOGO STUDIO */}
      {subTab === 'icons' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Offline Political Icon & Seal Library
              </h3>
              <p className="text-xs text-slate-500">
                {BUILTIN_ICON_LIBRARY.length} vector political icons across {ICON_CATEGORIES.length} domains. Tap any icon to turn it into a custom seal or logo.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setLogoDesignerInitIcon('jus_scales');
                  setLogoDesignerTarget({ mode: 'library' });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-amber-800 text-white rounded-lg hover:bg-amber-900"
              >
                <Palette className="w-3.5 h-3.5" />
                Design Custom Logo / Seal
              </button>
              <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg cursor-pointer hover:bg-slate-800">
                <Upload className="w-3.5 h-3.5" />
                Upload Image Icon
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUploadCustomIcon}
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={iconSearch}
                onChange={(e) => setIconSearch(e.target.value)}
                placeholder="Search all 77 icons (e.g. shield, parliament, treaty, spy, crown)..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIconCat('All')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                iconCat === 'All'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              All ({BUILTIN_ICON_LIBRARY.length})
            </button>
            {ICON_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setIconCat(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                  iconCat === cat
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-6 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
            {BUILTIN_ICON_LIBRARY.filter((ic) => {
              if (iconCat !== 'All' && ic.category !== iconCat) return false;
              const q = iconSearch.trim().toLowerCase();
              if (q && !ic.label.toLowerCase().includes(q) && !ic.category.toLowerCase().includes(q)) {
                return false;
              }
              return true;
            }).map((ic) => (
              <button
                key={ic.id}
                type="button"
                onClick={() => {
                  setLogoDesignerInitIcon(ic.id);
                  setLogoDesignerTarget({ mode: 'library' });
                }}
                title="Click to craft a custom Logo / Seal with this icon"
                className="flex flex-col items-center justify-center gap-2 p-3.5 border border-slate-200 rounded-xl bg-slate-50 hover:bg-white hover:border-amber-700 transition-colors"
              >
                <GameIcon iconId={ic.id} className="w-6 h-6 text-slate-800" />
                <span className="text-[11px] font-semibold text-slate-700 text-center leading-tight">
                  {ic.label}
                </span>
              </button>
            ))}
          </div>

          {project.customIcons.length > 0 && (
            <div className="pt-4 border-t border-slate-200 space-y-2">
              <h4 className="text-xs font-bold text-slate-800">
                Designed Logos & Uploaded Custom Icons ({project.customIcons.length})
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                {project.customIcons.map((ci) => (
                  <div
                    key={ci.id}
                    className="relative flex flex-col items-center gap-1.5 p-3 border border-slate-200 rounded-xl bg-slate-50/70"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject({
                          ...project,
                          customIcons: project.customIcons.filter((x) => x.id !== ci.id),
                        })
                      }
                      className="absolute top-1.5 right-1.5 text-slate-400 hover:text-red-600"
                      title="Delete icon"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <img
                      src={ci.imageUrl}
                      alt={ci.name}
                      className="w-10 h-10 object-cover rounded"
                    />
                    <span className="text-[11px] font-medium text-slate-700 truncate w-full text-center">
                      {ci.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* DROP MENU CONFIG */}
      {subTab === 'dropmenu' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Menu className="w-4 h-4 text-slate-700" />
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Left Drop Menu Compartments
                </h3>
                <p className="text-xs text-slate-500">
                  Includes Resources, Records (Decision History), Tasks, plus any custom compartments you add.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={addCustomCompartment}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Add Custom Compartment
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { name: 'Resources', desc: 'Live stats, variables, and institutions overview.' },
              { name: 'Records', desc: 'Full Decision History and cabinet/office log.' },
              { name: 'Tasks', desc: 'Active objectives and pending executive items.' },
            ].map((core) => (
              <div
                key={core.name}
                className="p-3.5 border border-slate-200 rounded-xl bg-slate-50"
              >
                <div className="text-xs font-bold text-slate-900">{core.name}</div>
                <p className="text-[11px] text-slate-600 mt-1">{core.desc}</p>
              </div>
            ))}
          </div>

          {/* Initial Tasks */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Starting Tasks</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateProject({
                    ...project,
                    dropMenu: {
                      ...project.dropMenu,
                      initialTasks: [...project.dropMenu.initialTasks, 'New task'],
                    },
                  })
                }
                className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg"
              >
                + Add Task
              </button>
            </div>
            {project.dropMenu.initialTasks.map((t, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={t}
                  onChange={(e) => {
                    const next = [...project.dropMenu.initialTasks];
                    next[idx] = e.target.value;
                    onUpdateProject({
                      ...project,
                      dropMenu: { ...project.dropMenu, initialTasks: next },
                    });
                  }}
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProject({
                      ...project,
                      dropMenu: {
                        ...project.dropMenu,
                        initialTasks: project.dropMenu.initialTasks.filter(
                          (_, i) => i !== idx,
                        ),
                      },
                    })
                  }
                  className="text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Custom Compartments */}
          {project.dropMenu.customCompartments.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-slate-200">
              <h4 className="text-xs font-bold text-slate-800">Custom Compartments</h4>
              {project.dropMenu.customCompartments.map((comp, idx) => (
                <div
                  key={comp.id}
                  className="p-4 border border-slate-200 rounded-xl space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={comp.name}
                      onChange={(e) => {
                        const next = [...project.dropMenu.customCompartments];
                        next[idx] = { ...comp, name: e.target.value };
                        onUpdateProject({
                          ...project,
                          dropMenu: { ...project.dropMenu, customCompartments: next },
                        });
                      }}
                      className="px-3 py-1.5 text-xs font-bold border border-slate-300 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject({
                          ...project,
                          dropMenu: {
                            ...project.dropMenu,
                            customCompartments: project.dropMenu.customCompartments.filter(
                              (c) => c.id !== comp.id,
                            ),
                          },
                        })
                      }
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={comp.description}
                    onChange={(e) => {
                      const next = [...project.dropMenu.customCompartments];
                      next[idx] = { ...comp, description: e.target.value };
                      onUpdateProject({
                        ...project,
                        dropMenu: { ...project.dropMenu, customCompartments: next },
                      });
                    }}
                    placeholder="Compartment description"
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                  <textarea
                    rows={2}
                    value={comp.notes.join('\n')}
                    onChange={(e) => {
                      const next = [...project.dropMenu.customCompartments];
                      next[idx] = { ...comp, notes: e.target.value.split('\n') };
                      onUpdateProject({
                        ...project,
                        dropMenu: { ...project.dropMenu, customCompartments: next },
                      });
                    }}
                    placeholder="One note line per item"
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SPECIAL DECISIONS (CONSTITUTIONAL REGIME PRESETS & THRESHOLD CRISIS RULES) */}
      {subTab === 'powers' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
              <ShieldAlert className="w-5 h-5 text-amber-700" />
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Constitutional Regime Presets & Executive Powers
                </h3>
                <p className="text-xs text-slate-500">
                  Pick a government archetype or customize exact player powers. Every action automatically updates characters, departments, codex, history, and newspapers.
                </p>
              </div>
            </div>

            {/* Constitutional Regime Presets */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-800">
                1-Click Constitutional Regime Presets
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {REGIME_PRESETS.map((preset) => {
                  const active = project.specialDecisions.regimePreset === preset.name;
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() =>
                        onUpdateProject({
                          ...project,
                          specialDecisions: {
                            ...project.specialDecisions,
                            ...preset.config,
                            regimePreset: preset.name,
                          },
                        })
                      }
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="text-xs font-bold">{preset.name}</div>
                      <div
                        className={`text-[11px] mt-1 leading-snug ${
                          active ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {preset.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
              {(
                [
                  ['enabled', 'Enable Special Decisions Console in Game'],
                  ['autoNewspaperUpdate', 'Automatically Issue Newspaper Update on Action'],
                  ['canCreateParty', 'Create Political Party'],
                  ['canBanParty', 'Ban Political Party'],
                  ['canCreateDepartment', 'Create Government Department / Sub-Office'],
                  ['canDissolveDepartment', 'Dissolve / Destroy Department'],
                  ['canMergeDepartments', 'Merge Government Departments & Agencies'],
                  ['canHireCharacter', 'Hire / Appoint Character'],
                  ['canFireCharacter', 'Fire / Dismiss Character'],
                  ['canPromoteDemoteCharacter', 'Promote or Demote Character'],
                  ['canReassignCharacter', 'Reassign Character to Another Office'],
                  ['canKillCharacter', 'Eliminate / Kill Character'],
                ] as Array<[Exclude<keyof SpecialDecisionsConfig, 'regimePreset'>, string]>
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between p-3 border border-slate-200 rounded-xl bg-slate-50 cursor-pointer"
                >
                  <span className="text-xs font-semibold text-slate-800">{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(project.specialDecisions[key])}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        specialDecisions: {
                          ...project.specialDecisions,
                          regimePreset: 'Custom',
                          [key]: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-slate-900"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Global Threshold Crisis / Collapse Rules */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Global Crisis & Collapse Threshold Rules
                </h3>
                <p className="text-xs text-slate-500">
                  Automatically jump to an emergency crisis or ending page whenever a key variable crosses a threshold (e.g. Treasury ≤ 0 or Stability &lt; 10).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const firstVar = project.variables[0];
                  const newRule: ThresholdRule = {
                    id: uid('thr'),
                    label: 'State Collapse / Emergency Trigger',
                    condition: {
                      source: 'variable',
                      targetId: firstVar?.id || '',
                      op: 'lte',
                      value: 0,
                    },
                    targetPageId: project.pages[0]?.id || '',
                  };
                  onUpdateProject({
                    ...project,
                    thresholdRules: [...(project.thresholdRules || []), newRule],
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
              >
                <Plus className="w-4 h-4" />
                Add Threshold Rule
              </button>
            </div>

            {(project.thresholdRules || []).length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No global threshold rules configured yet.
              </p>
            ) : (
              <div className="space-y-3">
                {(project.thresholdRules || []).map((rule, idx) => (
                  <div
                    key={rule.id}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={rule.label}
                        onChange={(e) => {
                          const next = [...(project.thresholdRules || [])];
                          next[idx] = { ...rule, label: e.target.value };
                          onUpdateProject({ ...project, thresholdRules: next });
                        }}
                        placeholder="Crisis rule name"
                        className="flex-1 px-3 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProject({
                            ...project,
                            thresholdRules: (project.thresholdRules || []).filter(
                              (r) => r.id !== rule.id,
                            ),
                          })
                        }
                        className="text-red-600 hover:text-red-800 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <ConditionEditor
                      label="Trigger When Condition Is Met"
                      condition={rule.condition}
                      project={project}
                      onChange={(condition) => {
                        if (!condition) return;
                        const next = [...(project.thresholdRules || [])];
                        next[idx] = { ...rule, condition };
                        onUpdateProject({ ...project, thresholdRules: next });
                      }}
                    />

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700">
                        Jump Immediately To Page
                      </span>
                      <select
                        value={rule.targetPageId}
                        onChange={(e) => {
                          const next = [...(project.thresholdRules || [])];
                          next[idx] = { ...rule, targetPageId: e.target.value };
                          onUpdateProject({ ...project, thresholdRules: next });
                        }}
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                      >
                        {project.pages.map((p) => (
                          <option key={p.id} value={p.id}>
                            Page #{p.pageNumber} — {p.lines[0]?.text.slice(0, 48) || 'Empty page'}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PROLOGUE INITIALIZER */}
      {subTab === 'prologue' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-slate-700" />
              <h3 className="text-base font-bold text-slate-900">
                Prologue Initializer
              </h3>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={project.prologue.enabled}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    prologue: { ...project.prologue, enabled: e.target.checked },
                  })
                }
                className="w-4 h-4 accent-slate-900"
              />
              Enable Prologue Screen
            </label>
          </div>

          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Prologue Title</span>
              <input
                type="text"
                value={project.prologue.title}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    prologue: { ...project.prologue, title: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Opening Brief</span>
              <textarea
                rows={3}
                value={project.prologue.openingText}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    prologue: { ...project.prologue, openingText: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </label>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={project.prologue.allowCustomName}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      prologue: {
                        ...project.prologue,
                        allowCustomName: e.target.checked,
                      },
                    })
                  }
                />
                Allow player to customize character name
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={project.prologue.allowCustomGenderRole ?? true}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      prologue: {
                        ...project.prologue,
                        allowCustomGenderRole: e.target.checked,
                      },
                    })
                  }
                />
                Allow player to customize gender &amp; title/role
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={project.prologue.allowCustomBio}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      prologue: {
                        ...project.prologue,
                        allowCustomBio: e.target.checked,
                      },
                    })
                  }
                />
                Allow player to customize bio/afflictions
              </label>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Starting Political Backgrounds / Initializers
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProject({
                      ...project,
                      prologue: {
                        ...project.prologue,
                        startingPresets: [
                          ...project.prologue.startingPresets,
                          {
                            id: uid('preset'),
                            label: 'New Background',
                            description: 'Adjusts initial stats.',
                            affliction: 'Political Mandate',
                            effects: [],
                          },
                        ],
                      },
                    })
                  }
                  className="px-2.5 py-1 text-xs font-semibold bg-slate-900 text-white rounded-lg"
                >
                  + Add Preset
                </button>
              </div>
              {project.prologue.startingPresets.map((pr, idx) => (
                <div
                  key={pr.id}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={pr.label}
                      onChange={(e) => {
                        const next = [...project.prologue.startingPresets];
                        next[idx] = { ...pr, label: e.target.value };
                        onUpdateProject({
                          ...project,
                          prologue: { ...project.prologue, startingPresets: next },
                        });
                      }}
                      className="px-2.5 py-1 text-xs font-bold bg-white border border-slate-300 rounded"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject({
                          ...project,
                          prologue: {
                            ...project.prologue,
                            startingPresets: project.prologue.startingPresets.filter(
                              (p) => p.id !== pr.id,
                            ),
                          },
                        })
                      }
                      className="text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={pr.description}
                    onChange={(e) => {
                      const next = [...project.prologue.startingPresets];
                      next[idx] = { ...pr, description: e.target.value };
                      onUpdateProject({
                        ...project,
                        prologue: { ...project.prologue, startingPresets: next },
                      });
                    }}
                    placeholder="Description"
                    className="w-full px-2.5 py-1 text-xs bg-white border border-slate-300 rounded"
                  />
                  <EffectListEditor
                    effects={pr.effects}
                    project={project}
                    onChange={(effects) => {
                      const next = [...project.prologue.startingPresets];
                      next[idx] = { ...pr, effects };
                      onUpdateProject({
                        ...project,
                        prologue: { ...project.prologue, startingPresets: next },
                      });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* WORLD PACKS, CALENDAR, AUDIO, SKINS & BULK CSV IMPORTER */}
      {subTab === 'worldpack' && (
        <div className="space-y-5 max-w-4xl">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Term Calendar &amp; Timeline Engine
              </h3>
              <p className="text-xs text-slate-500">
                Automatically advances in-game Year, Month, Day, and Election Countdown as pages progress.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-600">Start Year</span>
                <input
                  type="number"
                  value={ws.calendar.startYear}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      worldSystems: {
                        ...ws,
                        calendar: { ...ws.calendar, startYear: Number(e.target.value) || 1978 },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-600">Days Per Page</span>
                <input
                  type="number"
                  value={ws.calendar.daysPerPage}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      worldSystems: {
                        ...ws,
                        calendar: { ...ws.calendar, daysPerPage: Number(e.target.value) || 14 },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-600">Term Length (Months)</span>
                <input
                  type="number"
                  value={ws.calendar.termLengthMonths}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      worldSystems: {
                        ...ws,
                        calendar: {
                          ...ws.calendar,
                          termLengthMonths: Number(e.target.value) || 48,
                        },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono-tabular"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-600">Term Label</span>
                <input
                  type="text"
                  value={ws.calendar.termLabel}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      worldSystems: {
                        ...ws,
                        calendar: { ...ws.calendar, termLabel: e.target.value },
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                />
              </label>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Player Experience, Offline Soundscape &amp; Export Skins
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <label className="flex items-center gap-2 p-3 border border-slate-200 rounded-xl bg-slate-50 font-medium">
                <input
                  type="checkbox"
                  checked={ws.playerExperience.ironmanMode}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      worldSystems: {
                        ...ws,
                        playerExperience: {
                          ...ws.playerExperience,
                          ironmanMode: e.target.checked,
                        },
                      },
                    })
                  }
                />
                Ironman Mode (Irreversible Choices)
              </label>
              <label className="flex items-center gap-2 p-3 border border-slate-200 rounded-xl bg-slate-50 font-medium">
                <input
                  type="checkbox"
                  checked={ws.playerExperience.showChoiceToneHints}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      worldSystems: {
                        ...ws,
                        playerExperience: {
                          ...ws.playerExperience,
                          showChoiceToneHints: e.target.checked,
                        },
                      },
                    })
                  }
                />
                Show Choice Political Hints
              </label>
              <label className="flex items-center gap-2 p-3 border border-slate-200 rounded-xl bg-slate-50 font-medium">
                <input
                  type="checkbox"
                  checked={ws.playerExperience.soundEffectsEnabled}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      worldSystems: {
                        ...ws,
                        playerExperience: {
                          ...ws.playerExperience,
                          soundEffectsEnabled: e.target.checked,
                        },
                      },
                    })
                  }
                />
                Offline Synthesized Sound FX
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-600">Default Reading Theme</span>
                <select
                  value={ws.playerExperience.defaultReadingTheme}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      worldSystems: {
                        ...ws,
                        playerExperience: {
                          ...ws.playerExperience,
                          defaultReadingTheme: e.target.value as ReadingThemeMode,
                        },
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="editorial">Warm Parchment Editorial</option>
                  <option value="dyslexia">Dyslexia-Friendly High Spacing</option>
                  <option value="high_contrast">Crisp High-Contrast</option>
                  <option value="bunker_dark">Midnight Bunker Dark</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-600">Export HTML Paper Skin</span>
                <select
                  value={ws.playerExperience.exportPaperSkin}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      worldSystems: {
                        ...ws,
                        playerExperience: {
                          ...ws.playerExperience,
                          exportPaperSkin: e.target.value as ExportPaperSkin,
                        },
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="parchment">Aged Sovereign Parchment</option>
                  <option value="typewriter">Cold War Typewriter</option>
                  <option value="broadsheet">Broadsheet Newspaper Ink</option>
                  <option value="executive">Modern Executive Slate</option>
                </select>
              </label>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              1-Click Starter World Packs
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {WORLD_PACK_PRESETS.map((pack) => (
                <div
                  key={pack.id}
                  className="p-4 border border-slate-200 rounded-xl bg-slate-50 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900">{pack.name}</div>
                    <p className="text-[11px] text-slate-600 mt-1">{pack.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateProject(pack.apply(project))}
                    className="w-full py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                  >
                    Apply World Pack
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                CSV / Spreadsheet Bulk Importer
              </h3>
              <p className="text-xs text-slate-500">
                Paste comma-separated lines (e.g. Name, Role, Gender, Bio, Folder, Loyalty) to import in bulk.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {(['characters', 'locations', 'codex'] as const).map((tgt) => (
                <button
                  key={tgt}
                  type="button"
                  onClick={() => setCsvTarget(tgt)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize ${
                    csvTarget === tgt
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {tgt}
                </button>
              ))}
            </div>
            <textarea
              rows={4}
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
              placeholder={
                csvTarget === 'characters'
                  ? 'Elena Voss, Interior Minister, Female, Veteran cabinet whip, Cabinet, 72'
                  : csvTarget === 'locations'
                  ? 'Iron Harbor, City, this, Key industrial naval port'
                  : 'Crown Charter, Constitutional Law, Fundamental balance between Crown and Parliament'
              }
              className="w-full px-3 py-2 text-xs font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg"
            />
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const res = parseBulkCsvRows(csvInput, csvTarget);
                  if (csvTarget === 'characters' && res.characters.length > 0) {
                    onUpdateProject({
                      ...project,
                      characters: [...project.characters, ...res.characters],
                    });
                    setCsvNotice(`Imported ${res.characters.length} characters.`);
                  } else if (csvTarget === 'locations' && res.locations.length > 0) {
                    onUpdateProject({
                      ...project,
                      locations: [...project.locations, ...res.locations],
                    });
                    setCsvNotice(`Imported ${res.locations.length} locations.`);
                  } else if (csvTarget === 'codex' && res.codexEntries.length > 0) {
                    onUpdateProject({
                      ...project,
                      codexEntries: [...project.codexEntries, ...res.codexEntries],
                    });
                    setCsvNotice(`Imported ${res.codexEntries.length} codex entries.`);
                  } else {
                    setCsvNotice('No valid rows found.');
                  }
                }}
                className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                Import CSV Rows
              </button>
              {csvNotice && <span className="text-xs text-emerald-700 font-medium">{csvNotice}</span>}
            </div>
          </div>
        </div>
      )}

      <IconPickerModal
        isOpen={Boolean(iconPickerVarId || iconPickerDockTabId)}
        selectedIconId={
          iconPickerVarId
            ? project.variables.find((v) => v.id === iconPickerVarId)?.iconId
            : bottomDock.tabs.find((t) => t.id === iconPickerDockTabId)?.iconId
        }
        customIcons={project.customIcons}
        onSelect={(iconId) => {
          if (iconPickerVarId) {
            updateVar(iconPickerVarId, { iconId, customIconUrl: undefined });
          } else if (iconPickerDockTabId) {
            updateBottomDock({
              tabs: bottomDock.tabs.map((x) =>
                x.id === iconPickerDockTabId ? { ...x, iconId } : x,
              ),
            });
          }
        }}
        onClose={() => {
          setIconPickerVarId(null);
          setIconPickerDockTabId(null);
        }}
        title={iconPickerDockTabId ? 'Pick Icon for Bottom Dock Tab' : 'Pick Icon for Variable'}
      />

      <LogoDesignerModal
        isOpen={Boolean(logoDesignerTarget)}
        initialIconId={logoDesignerInitIcon}
        initialName={
          logoDesignerTarget?.mode === 'variable'
            ? project.variables.find((v) => v.id === logoDesignerTarget.varId)?.name || 'Variable Seal'
            : 'Custom State Seal'
        }
        onSaveLogo={(dataUrl, logoName) => {
          const newIconId = uid('cicon');
          const custom = { id: newIconId, name: logoName, imageUrl: dataUrl };
          if (logoDesignerTarget?.mode === 'variable') {
            onUpdateProject({
              ...project,
              customIcons: [...project.customIcons, custom],
              variables: project.variables.map((v) =>
                v.id === logoDesignerTarget.varId
                  ? { ...v, iconId: newIconId, customIconUrl: dataUrl }
                  : v,
              ),
            });
          } else {
            onUpdateProject({
              ...project,
              customIcons: [...project.customIcons, custom],
            });
          }
        }}
        onClose={() => setLogoDesignerTarget(null)}
      />
    </div>
  );
};
