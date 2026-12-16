import React, { useMemo, useState } from 'react';
import { Folder, Image as ImageIcon, Plus, Sparkles, Trash2, Upload, X } from 'lucide-react';
import {
  Character,
  CharacterRelationship,
  CharacterStatus,
  ConditionalProfileClause,
  GameProject,
  Gender,
} from '../types/game';
import { syncCodexForProject } from '../utils/interconnect';
import {
  generateProceduralName,
  generateProceduralTitle,
} from '../utils/proceduralGenerators';
import { compressImageFileToDataUrl, uid } from '../utils/storage';
import { ConditionEditor } from './LogicEditors';

interface DivisionCharactersProps {
  project: GameProject;
  onUpdateProject: (next: GameProject) => void;
}

const COLOR_PRESETS = [
  { label: 'Chancery Slate', bg: '#1E293B', text: '#F8FAFC', accent: '#38BDF8' },
  { label: 'Defense Crimson', bg: '#271A1A', text: '#FEF2F2', accent: '#DC2626' },
  { label: 'Judicial Amber', bg: '#26211A', text: '#FAF7F0', accent: '#D97706' },
  { label: 'Emerald Civic', bg: '#142620', text: '#ECFDF5', accent: '#10B981' },
  { label: 'Parchment Ink', bg: '#FAF7F0', text: '#1C1917', accent: '#78350F' },
];

export const DivisionCharacters: React.FC<DivisionCharactersProps> = ({
  project,
  onUpdateProject,
}) => {
  const [tab, setTab] = useState<'npc' | 'player'>('npc');
  const [folderFilter, setFolderFilter] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string>(project.characters[0]?.id || '');
  const [newStatKey, setNewStatKey] = useState('');
  const [newStatVal, setNewStatVal] = useState('50');
  const [playerStatKey, setPlayerStatKey] = useState('');
  const [playerStatVal, setPlayerStatVal] = useState('50');

  const folders = useMemo(() => {
    const set = new Set<string>(['All']);
    project.characters.forEach((c) => set.add(c.folder || 'General'));
    return Array.from(set);
  }, [project.characters]);

  const filteredChars = useMemo(
    () =>
      project.characters.filter(
        (c) => folderFilter === 'All' || (c.folder || 'General') === folderFilter,
      ),
    [project.characters, folderFilter],
  );

  const selected =
    project.characters.find((c) => c.id === selectedId) || filteredChars[0] || null;

  const commitCharsAndSync = (
    nextChars: Character[],
    nextOrgs = project.organisations,
    nextAssignments = project.staffAssignments,
  ) => {
    const draft: GameProject = {
      ...project,
      characters: nextChars,
      organisations: nextOrgs,
      staffAssignments: nextAssignments,
    };
    draft.codexEntries = syncCodexForProject(draft);
    onUpdateProject(draft);
  };

  const addCharacter = () => {
    const newChar: Character = {
      id: uid('char'),
      name: 'New Official',
      role: 'Cabinet Advisor',
      gender: 'Female',
      extraDetails: '',
      folder: folderFilter === 'All' ? 'Cabinet' : folderFilter,
      colorBg: '#1E293B',
      colorText: '#F8FAFC',
      colorAccent: '#D97706',
      status: 'Active',
      canBeReassigned: true,
      canBeFired: true,
      stats: { Loyalty: 50, Influence: 50 },
    };
    commitCharsAndSync([...project.characters, newChar]);
    setSelectedId(newChar.id);
  };

  const updateCharacter = (id: string, patch: Partial<Character>) => {
    let nextOrgs = project.organisations;
    let nextAssignments = project.staffAssignments;
    const nextChars = project.characters.map((c) =>
      c.id === id ? { ...c, ...patch } : c,
    );

    if (patch.organisationId !== undefined || patch.status !== undefined) {
      const updated = nextChars.find((c) => c.id === id)!;
      nextOrgs = project.organisations.map((org) => {
        const cleanMembers = org.memberIds.filter((m) => m !== id);
        let head = org.headCharacterId;
        if (updated.status !== 'Active' && head === id) {
          head = undefined;
        }
        if (updated.status === 'Active' && updated.organisationId === org.id) {
          cleanMembers.push(id);
        } else if (head === id && updated.organisationId !== org.id) {
          head = undefined;
        }
        return { ...org, memberIds: cleanMembers, headCharacterId: head };
      });
      nextAssignments = (project.staffAssignments || []).map((a) => {
        if (a.characterId !== id || a.status !== 'Active') return a;
        if (updated.status !== 'Active' || (updated.organisationId && a.organisationId !== updated.organisationId)) {
          return { ...a, status: 'Former' as const };
        }
        return a;
      });
    }

    commitCharsAndSync(nextChars, nextOrgs, nextAssignments);
  };

  const deleteCharacter = (id: string) => {
    const nextChars = project.characters.filter((c) => c.id !== id);
    const nextOrgs = project.organisations.map((o) => ({
      ...o,
      headCharacterId: o.headCharacterId === id ? undefined : o.headCharacterId,
      memberIds: o.memberIds.filter((m) => m !== id),
    }));
    const nextAssignments = (project.staffAssignments || []).filter(
      (a) => a.characterId !== id,
    );
    commitCharsAndSync(nextChars, nextOrgs, nextAssignments);
    if (selectedId === id) {
      setSelectedId(nextChars[0]?.id || '');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setTab('npc')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'npc'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            NPC Roster ({project.characters.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('player')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              tab === 'player'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Your Character
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab === 'npc' && (
            <button
              type="button"
              onClick={addCharacter}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              New Character
            </button>
          )}
        </div>
      </div>

      {tab === 'player' ? (
        <div className="bg-white border border-slate-200 rounded-xl p-5 max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3.5">
              <div
                className="w-16 h-16 rounded-xl border-2 flex items-center justify-center shrink-0 font-display text-xl font-bold shadow-sm overflow-hidden"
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
                    alt={project.playerCharacter.customName || project.playerCharacter.defaultName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (project.playerCharacter.customName || project.playerCharacter.defaultName || 'Y')
                    .trim()
                    .charAt(0)
                    .toUpperCase()
                )}
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Your Character (&ldquo;You&rdquo;)
                </h2>
                <p className="text-xs text-slate-500">
                  Configure the protagonist&apos;s picture, identity, seniority rank, held office, conditional disclosures, dialogue colors, and stats.
                </p>
              </div>
            </div>
          </div>

          {/* Protagonist Picture Uploader / URL */}
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <ImageIcon className="w-3.5 h-3.5 text-amber-800" />
                Protagonist Picture (Optional Photo)
              </div>
              <div className="flex items-center gap-2">
                <label className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Picture
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await compressImageFileToDataUrl(f, 540, 0.88);
                      onUpdateProject({
                        ...project,
                        playerCharacter: { ...project.playerCharacter, imageUrl: url },
                      });
                    }}
                  />
                </label>
                {project.playerCharacter.imageUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject({
                        ...project,
                        playerCharacter: { ...project.playerCharacter, imageUrl: undefined },
                      })
                    }
                    className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100"
                  >
                    <X className="w-3.5 h-3.5" />
                    Remove
                  </button>
                )}
              </div>
            </div>
            <input
              type="text"
              value={
                project.playerCharacter.imageUrl?.startsWith('data:')
                  ? ''
                  : project.playerCharacter.imageUrl || ''
              }
              onChange={(e) =>
                onUpdateProject({
                  ...project,
                  playerCharacter: {
                    ...project.playerCharacter,
                    imageUrl: e.target.value.trim() || undefined,
                  },
                })
              }
              placeholder={
                project.playerCharacter.imageUrl?.startsWith('data:')
                  ? 'Uploaded photo active (paste an external image URL to replace)'
                  : 'Or paste an image URL (shows in Prologue, Profile, Confrontations & Dialogue)'
              }
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">Default Name</span>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateProject({
                      ...project,
                      playerCharacter: {
                        ...project.playerCharacter,
                        defaultName: generateProceduralName(),
                      },
                    });
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 hover:text-amber-950"
                >
                  <Sparkles className="w-3 h-3" />
                  Randomize
                </button>
              </div>
              <input
                type="text"
                value={project.playerCharacter.defaultName}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    playerCharacter: {
                      ...project.playerCharacter,
                      defaultName: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">
                Customised Name (optional preset)
              </span>
              <input
                type="text"
                value={project.playerCharacter.customName}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    playerCharacter: {
                      ...project.playerCharacter,
                      customName: e.target.value,
                    },
                  })
                }
                placeholder="Leave blank to use default or player input"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Office / Title (Role)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProject({
                      ...project,
                      playerCharacter: {
                        ...project.playerCharacter,
                        role: generateProceduralTitle(),
                      },
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 hover:text-amber-950"
                >
                  <Sparkles className="w-3 h-3" />
                  Suggest Title
                </button>
              </div>
              <input
                type="text"
                value={project.playerCharacter.role || ''}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    playerCharacter: {
                      ...project.playerCharacter,
                      role: e.target.value,
                    },
                  })
                }
                placeholder="e.g. Chancellor, President, Monarch"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Default Gender</span>
              <select
                value={project.playerCharacter.gender || 'Female'}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    playerCharacter: {
                      ...project.playerCharacter,
                      gender: e.target.value as Gender,
                    },
                  })
                }
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
            </label>

            <label className="block space-y-1 sm:col-span-2">
              <span className="text-xs font-semibold text-slate-700">
                Starting Rank / Seniority Standing
              </span>
              <input
                type="text"
                value={project.playerCharacter.startingRank || ''}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    playerCharacter: {
                      ...project.playerCharacter,
                      startingRank: e.target.value,
                    },
                  })
                }
                placeholder="e.g. Right Honourable · Privy Chancellor (can change via story decisions)"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">Biography</span>
            <textarea
              rows={3}
              value={project.playerCharacter.biography}
              onChange={(e) =>
                onUpdateProject({
                  ...project,
                  playerCharacter: {
                    ...project.playerCharacter,
                    biography: e.target.value,
                  },
                })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-700">
              Afflictions / Burdens &amp; Affiliations
            </span>
            <input
              type="text"
              value={project.playerCharacter.afflictions}
              onChange={(e) =>
                onUpdateProject({
                  ...project,
                  playerCharacter: {
                    ...project.playerCharacter,
                    afflictions: e.target.value,
                  },
                })
              }
              placeholder="e.g. Chronic Insomnia, Reformist Coalition"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </label>

          {/* Protagonist Dialogue Card Colors & Badges */}
          <div className="space-y-3 pt-3 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">
                &ldquo;You&rdquo; Dialogue Card &amp; Sash Trim
              </span>
              <div className="flex flex-wrap gap-1.5">
                {COLOR_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() =>
                      onUpdateProject({
                        ...project,
                        playerCharacter: {
                          ...project.playerCharacter,
                          colorBg: p.bg,
                          colorText: p.text,
                          colorAccent: p.accent,
                        },
                      })
                    }
                    className="px-2 py-1 text-[11px] font-medium rounded border border-slate-300 hover:bg-slate-100"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="color"
                  value={project.playerCharacter.colorBg || '#0F172A'}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      playerCharacter: {
                        ...project.playerCharacter,
                        colorBg: e.target.value,
                      },
                    })
                  }
                  className="w-7 h-7 rounded cursor-pointer border border-slate-300"
                />
                Background
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="color"
                  value={project.playerCharacter.colorText || '#F8FAFC'}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      playerCharacter: {
                        ...project.playerCharacter,
                        colorText: e.target.value,
                      },
                    })
                  }
                  className="w-7 h-7 rounded cursor-pointer border border-slate-300"
                />
                Text
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="color"
                  value={project.playerCharacter.colorAccent || '#F59E0B'}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      playerCharacter: {
                        ...project.playerCharacter,
                        colorAccent: e.target.value,
                      },
                    })
                  }
                  className="w-7 h-7 rounded cursor-pointer border border-slate-300"
                />
                Accent
              </label>
            </div>
          </div>

          {/* Conditional Profile Clauses */}
          <div className="space-y-3 pt-3 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-slate-800">
                  Conditional Profile Texts &amp; Disclosures
                </h4>
                <p className="text-[11px] text-slate-500">
                  Lines shown on the player&apos;s top Profile Dossier only when their condition is satisfied (or always shown if no condition).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const clause: ConditionalProfileClause = {
                    id: uid('pclause'),
                    label: 'Constitutional Standing',
                    text: 'Sworn defender of the Republic charter.',
                  };
                  onUpdateProject({
                    ...project,
                    playerCharacter: {
                      ...project.playerCharacter,
                      conditionalClauses: [
                        ...(project.playerCharacter.conditionalClauses || []),
                        clause,
                      ],
                    },
                  });
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Profile Clause
              </button>
            </div>
            {(project.playerCharacter.conditionalClauses || []).map((clause, idx) => (
              <div
                key={clause.id}
                className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={clause.label}
                    onChange={(e) => {
                      const next = [...(project.playerCharacter.conditionalClauses || [])];
                      next[idx] = { ...clause, label: e.target.value };
                      onUpdateProject({
                        ...project,
                        playerCharacter: {
                          ...project.playerCharacter,
                          conditionalClauses: next,
                        },
                      });
                    }}
                    placeholder="Clause heading (e.g. Emergency Mandate)"
                    className="flex-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject({
                        ...project,
                        playerCharacter: {
                          ...project.playerCharacter,
                          conditionalClauses: (
                            project.playerCharacter.conditionalClauses || []
                          ).filter((c) => c.id !== clause.id),
                        },
                      })
                    }
                    className="p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={clause.text}
                  onChange={(e) => {
                    const next = [...(project.playerCharacter.conditionalClauses || [])];
                    next[idx] = { ...clause, text: e.target.value };
                    onUpdateProject({
                      ...project,
                      playerCharacter: {
                        ...project.playerCharacter,
                        conditionalClauses: next,
                      },
                    });
                  }}
                  placeholder="Text revealed inside player's profile dossier..."
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                />
                <ConditionEditor
                  label="Show only when condition passes (optional)"
                  condition={clause.condition}
                  project={project}
                  onChange={(condition) => {
                    const next = [...(project.playerCharacter.conditionalClauses || [])];
                    next[idx] = { ...clause, condition };
                    onUpdateProject({
                      ...project,
                      playerCharacter: {
                        ...project.playerCharacter,
                        conditionalClauses: next,
                      },
                    });
                  }}
                />
              </div>
            ))}
          </div>

          {/* Protagonist Personal Stats */}
          <div className="space-y-2.5 pt-3 border-t border-slate-200">
            <h4 className="text-xs font-bold text-slate-800">
              Protagonist Personal Stats (e.g. Charisma, Resolve, Prestige)
            </h4>
            <div className="space-y-2">
              {Object.entries(project.playerCharacter.stats || {}).map(([key, val]) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700 w-36 truncate">
                    {key}
                  </span>
                  <input
                    type="text"
                    value={String(val)}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const num = Number(raw);
                      onUpdateProject({
                        ...project,
                        playerCharacter: {
                          ...project.playerCharacter,
                          stats: {
                            ...(project.playerCharacter.stats || {}),
                            [key]:
                              raw !== '' && !Number.isNaN(num) ? num : raw,
                          },
                        },
                      });
                    }}
                    className="w-28 px-2.5 py-1 text-xs border border-slate-300 rounded font-mono-tabular"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const copy = { ...(project.playerCharacter.stats || {}) };
                      delete copy[key];
                      onUpdateProject({
                        ...project,
                        playerCharacter: {
                          ...project.playerCharacter,
                          stats: copy,
                        },
                      });
                    }}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={playerStatKey}
                  onChange={(e) => setPlayerStatKey(e.target.value)}
                  placeholder="Stat name (e.g. Charisma)"
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                />
                <input
                  type="number"
                  value={playerStatVal}
                  onChange={(e) => setPlayerStatVal(e.target.value)}
                  className="w-20 px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono-tabular"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!playerStatKey.trim()) return;
                    onUpdateProject({
                      ...project,
                      playerCharacter: {
                        ...project.playerCharacter,
                        stats: {
                          ...(project.playerCharacter.stats || {}),
                          [playerStatKey.trim()]: Number(playerStatVal) || 0,
                        },
                      },
                    });
                    setPlayerStatKey('');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800"
                >
                  Add Stat
                </button>
              </div>
            </div>
          </div>

          {/* Player Self-Customization Permissions */}
          <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-amber-950">
                  Player Self-Customization Permissions
                </h4>
                <p className="text-[11px] text-amber-900/80">
                  Control what players can customize on their own in the Prologue and via &ldquo;Edit My Character&rdquo; during gameplay.
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-amber-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={project.prologue.enabled}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      prologue: {
                        ...project.prologue,
                        enabled: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 accent-amber-900"
                />
                Show Prologue Setup Screen
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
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
                  className="w-4 h-4 accent-slate-900"
                />
                Let player customize Name
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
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
                  className="w-4 h-4 accent-slate-900"
                />
                Let player choose Gender &amp; Title / Role
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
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
                  className="w-4 h-4 accent-slate-900"
                />
                Let player edit Biography &amp; Afflictions
              </label>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Folder & Character List */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {folders.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFolderFilter(f)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border ${
                    folderFilter === f
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Folder className="w-3 h-3" />
                  {f}
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              {filteredChars.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No characters in this folder.
                </p>
              ) : (
                filteredChars.map((c) => {
                  const org = project.organisations.find((o) => o.id === c.organisationId);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedId(c.id)}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-colors ${
                        selected?.id === c.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 font-display text-sm font-bold overflow-hidden"
                        style={{
                          backgroundColor: c.colorBg,
                          color: c.colorText,
                          borderColor: c.colorAccent,
                        }}
                      >
                        {c.imageUrl ? (
                          <img
                            src={c.imageUrl}
                            alt={c.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          c.name.trim().charAt(0).toUpperCase() || 'O'
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">{c.name}</div>
                        <div
                          className={`text-[11px] truncate ${
                            selected?.id === c.id ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {c.role} · {org ? org.name : c.status}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Character Detail Editor */}
          <div className="lg:col-span-8">
            {selected ? (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-16 h-16 rounded-xl border-2 flex items-center justify-center shrink-0 font-display text-xl font-bold shadow-sm overflow-hidden"
                      style={{
                        backgroundColor: selected.colorBg,
                        color: selected.colorText,
                        borderColor: selected.colorAccent,
                      }}
                    >
                      {selected.imageUrl ? (
                        <img
                          src={selected.imageUrl}
                          alt={selected.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        selected.name.trim().charAt(0).toUpperCase() || 'O'
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{selected.name}</h3>
                      <p className="text-xs text-slate-500">
                        {selected.role} · {selected.status}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateCharacter(selected.id, {
                          name: generateProceduralName(),
                          role: generateProceduralTitle(),
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Randomize Name &amp; Role
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCharacter(selected.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                {/* Character Picture Uploader / URL */}
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <ImageIcon className="w-3.5 h-3.5 text-amber-800" />
                      Character Picture (Insert Photo)
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        Upload Picture
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await compressImageFileToDataUrl(f, 540, 0.88);
                            updateCharacter(selected.id, { imageUrl: url });
                          }}
                        />
                      </label>
                      {selected.imageUrl && (
                        <button
                          type="button"
                          onClick={() => updateCharacter(selected.id, { imageUrl: undefined })}
                          className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100"
                        >
                          <X className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    type="text"
                    value={selected.imageUrl?.startsWith('data:') ? '' : selected.imageUrl || ''}
                    onChange={(e) =>
                      updateCharacter(selected.id, {
                        imageUrl: e.target.value.trim() || undefined,
                      })
                    }
                    placeholder={
                      selected.imageUrl?.startsWith('data:')
                        ? 'Uploaded photo saved offline (or paste an image URL to replace)'
                        : 'Or paste an image URL for this character (appears in dialogues, dossier, calls & confrontations)'
                    }
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">1. Name</span>
                    <input
                      type="text"
                      value={selected.name}
                      onChange={(e) =>
                        updateCharacter(selected.id, { name: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">2. Brief Role</span>
                    <input
                      type="text"
                      value={selected.role}
                      onChange={(e) =>
                        updateCharacter(selected.id, { role: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">3. Gender</span>
                    <select
                      value={selected.gender}
                      onChange={(e) =>
                        updateCharacter(selected.id, { gender: e.target.value as Gender })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">4. Folder</span>
                    <input
                      type="text"
                      value={selected.folder}
                      onChange={(e) =>
                        updateCharacter(selected.id, { folder: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Assigned Organisation / Department
                    </span>
                    <select
                      value={selected.organisationId || ''}
                      onChange={(e) =>
                        updateCharacter(selected.id, {
                          organisationId: e.target.value || undefined,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="">Unassigned</option>
                      {project.organisations
                        .filter((o) => !o.parentOrgId)
                        .map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name} ({o.orgType})
                          </option>
                        ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-slate-700">
                      Employment Status
                    </span>
                    <select
                      value={selected.status}
                      onChange={(e) =>
                        updateCharacter(selected.id, {
                          status: e.target.value as CharacterStatus,
                        })
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                    >
                      <option value="Active">Active</option>
                      <option value="Fired">Fired</option>
                      <option value="Reassigned">Reassigned</option>
                      <option value="Resigned">Resigned</option>
                      <option value="Deceased">Deceased</option>
                    </select>
                  </label>
                </div>

                {/* Decisions Permissions */}
                <div className="flex flex-wrap gap-4 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.canBeReassigned}
                      onChange={(e) =>
                        updateCharacter(selected.id, { canBeReassigned: e.target.checked })
                      }
                      className="w-4 h-4 accent-slate-900"
                    />
                    Can be reassigned (decision)
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.canBeFired}
                      onChange={(e) =>
                        updateCharacter(selected.id, { canBeFired: e.target.checked })
                      }
                      className="w-4 h-4 accent-slate-900"
                    />
                    Can be fired (decision)
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    5. Extra Details (also synced to Codex)
                  </span>
                  <textarea
                    rows={3}
                    value={selected.extraDetails}
                    onChange={(e) =>
                      updateCharacter(selected.id, { extraDetails: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </label>

                {/* Colour Template */}
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">
                      Dialogue Colour Template
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {COLOR_PRESETS.map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() =>
                            updateCharacter(selected.id, {
                              colorBg: p.bg,
                              colorText: p.text,
                              colorAccent: p.accent,
                            })
                          }
                          className="px-2 py-1 text-[11px] border border-slate-300 rounded hover:bg-slate-50"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <label className="flex items-center gap-2 text-xs text-slate-700">
                      <input
                        type="color"
                        value={selected.colorBg}
                        onChange={(e) =>
                          updateCharacter(selected.id, { colorBg: e.target.value })
                        }
                        className="w-8 h-8 rounded cursor-pointer border-0"
                      />
                      Background
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-700">
                      <input
                        type="color"
                        value={selected.colorText}
                        onChange={(e) =>
                          updateCharacter(selected.id, { colorText: e.target.value })
                        }
                        className="w-8 h-8 rounded cursor-pointer border-0"
                      />
                      Text
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-700">
                      <input
                        type="color"
                        value={selected.colorAccent}
                        onChange={(e) =>
                          updateCharacter(selected.id, { colorAccent: e.target.value })
                        }
                        className="w-8 h-8 rounded cursor-pointer border-0"
                      />
                      Accent
                    </label>
                  </div>
                  {/* Live dialogue card preview */}
                  <div
                    className="p-3.5 rounded-xl border transition-colors"
                    style={{
                      backgroundColor: selected.colorBg,
                      color: selected.colorText,
                      borderColor: selected.colorAccent,
                    }}
                  >
                    <div
                      className="text-xs font-bold mb-1"
                      style={{ color: selected.colorAccent }}
                    >
                      {selected.name} · {selected.role}
                    </div>
                    <p className="text-sm opacity-95">
                      &ldquo;Our response today will define this government&rsquo;s authority.&rdquo;
                    </p>
                  </div>
                </div>

                {/* Character Stats (can lock or hide choices) */}
                <div className="space-y-2.5 pt-2 border-t border-slate-200">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      Character Stats (can lock or hide choices)
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {Object.entries(selected.stats).map(([key, val]) => (
                      <div key={key} className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-700 w-32 truncate">
                          {key}
                        </span>
                        <input
                          type={typeof val === 'number' ? 'number' : 'text'}
                          value={String(val)}
                          onChange={(e) => {
                            const parsed =
                              typeof val === 'number' ? Number(e.target.value) : e.target.value;
                            updateCharacter(selected.id, {
                              stats: { ...selected.stats, [key]: parsed },
                            });
                          }}
                          className="w-28 px-2.5 py-1 text-xs border border-slate-300 rounded font-mono-tabular"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const copy = { ...selected.stats };
                            delete copy[key];
                            updateCharacter(selected.id, { stats: copy });
                          }}
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={newStatKey}
                        onChange={(e) => setNewStatKey(e.target.value)}
                        placeholder="Stat name (e.g. Trust)"
                        className="px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      />
                      <input
                        type="number"
                        value={newStatVal}
                        onChange={(e) => setNewStatVal(e.target.value)}
                        className="w-20 px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono-tabular"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newStatKey.trim()) return;
                          updateCharacter(selected.id, {
                            stats: {
                              ...selected.stats,
                              [newStatKey.trim()]: Number(newStatVal) || 0,
                            },
                          });
                          setNewStatKey('');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800"
                      >
                        Add Stat
                      </button>
                    </div>
                  </div>
                </div>

                {/* Relationships (Spiderweb Graph Links) */}
                <div className="space-y-2.5 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-800">
                      Political Relationships (shown in Statecraft Relationship Web)
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        const other = project.characters.find((c) => c.id !== selected.id);
                        if (!other) return;
                        const curr = selected.relationships || [];
                        updateCharacter(selected.id, {
                          relationships: [
                            ...curr,
                            { targetCharacterId: other.id, kind: 'Ally' },
                          ],
                        });
                      }}
                      className="px-2.5 py-1 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800"
                    >
                      + Add Link
                    </button>
                  </div>
                  {(selected.relationships || []).map((rel, rIdx) => (
                    <div key={rIdx} className="flex flex-wrap items-center gap-2">
                      <select
                        value={rel.kind}
                        onChange={(e) => {
                          const copy = [...(selected.relationships || [])];
                          copy[rIdx] = {
                            ...copy[rIdx],
                            kind: e.target.value as CharacterRelationship['kind'],
                          };
                          updateCharacter(selected.id, { relationships: copy });
                        }}
                        className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                      >
                        <option value="Ally">Ally</option>
                        <option value="Rival">Rival</option>
                        <option value="Family">Family</option>
                        <option value="Blackmail">Blackmail</option>
                        <option value="Mentor">Mentor</option>
                      </select>
                      <select
                        value={rel.targetCharacterId}
                        onChange={(e) => {
                          const copy = [...(selected.relationships || [])];
                          copy[rIdx] = { ...copy[rIdx], targetCharacterId: e.target.value };
                          updateCharacter(selected.id, { relationships: copy });
                        }}
                        className="flex-1 px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                      >
                        {project.characters
                          .filter((c) => c.id !== selected.id)
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          updateCharacter(selected.id, {
                            relationships: (selected.relationships || []).filter(
                              (_, i) => i !== rIdx,
                            ),
                          })
                        }
                        className="p-1 text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
                Create or select a character on the left.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
