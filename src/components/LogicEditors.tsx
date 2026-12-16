import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  ComparisonOp,
  ConditionExpr,
  EffectOp,
  GameProject,
} from '../types/game';
import { formatOfficeTitle } from '../utils/orgStructures';

interface EffectListEditorProps {
  effects: EffectOp[];
  project: GameProject;
  onChange: (next: EffectOp[]) => void;
  title?: string;
}

export const EffectListEditor: React.FC<EffectListEditorProps> = ({
  effects,
  project,
  onChange,
  title = 'Costs & Effects',
}) => {
  const allAreas = [
    ...(project.worldSystems?.mapRegions || []).map((r) => ({ id: r.id, label: `Region: ${r.name}` })),
    ...project.locations.map((l) => ({ id: l.id, label: `Location: ${l.name}` })),
  ];

  const addEffect = () => {
    const firstVar = project.variables[0];
    onChange([
      ...effects,
      {
        targetType: 'variable',
        targetId: firstVar ? firstVar.id : '',
        op: firstVar?.type === 'number' ? 'add' : 'set',
        value: firstVar?.type === 'boolean' ? true : firstVar?.type === 'number' ? 5 : '',
      },
    ]);
  };

  const updateAt = (idx: number, patch: Partial<EffectOp>) => {
    const next = [...effects];
    next[idx] = { ...next[idx], ...patch };
    onChange(next);
  };

  const removeAt = (idx: number) => {
    onChange(effects.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">{title}</span>
        <button
          type="button"
          onClick={addEffect}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Effect
        </button>
      </div>
      {effects.length === 0 ? (
        <p className="text-xs text-slate-500">No costs or effects (optional).</p>
      ) : (
        <div className="space-y-2">
          {effects.map((eff, idx) => {
            const selectedVar = project.variables.find((v) => v.id === eff.targetId);
            const selectedChar = project.characters.find((c) => c.id === eff.targetId);
            const charStatKeys = selectedChar ? Object.keys(selectedChar.stats) : [];
            const selectedOrg = project.organisations.find((o) => o.id === eff.orgId);

            return (
              <div
                key={idx}
                className="flex flex-wrap items-center gap-1.5 p-2 bg-slate-50 border border-slate-200 rounded"
              >
                <select
                  value={eff.targetType}
                  onChange={(e) => {
                    const t = e.target.value as EffectOp['targetType'];
                    if (t === 'variable') {
                      const fv = project.variables[0];
                      updateAt(idx, {
                        targetType: t,
                        targetId: fv?.id || '',
                        op: fv?.type === 'number' ? 'add' : 'set',
                        value: fv?.type === 'number' ? 5 : fv?.type === 'boolean' ? true : '',
                      });
                    } else if (t === 'character_stat') {
                      const fc = project.characters[0];
                      const fk = fc ? Object.keys(fc.stats)[0] || 'Loyalty' : 'Loyalty';
                      updateAt(idx, {
                        targetType: t,
                        targetId: fc?.id || '',
                        statKey: fk,
                        op: 'add',
                        value: 5,
                      });
                    } else if (t === 'character_status') {
                      const fc = project.characters[0];
                      updateAt(idx, {
                        targetType: t,
                        targetId: fc?.id || '',
                        op: 'set',
                        value: 'Fired',
                      });
                    } else if (t === 'appoint_office') {
                      const fc = project.characters[0];
                      const fo = project.organisations[0];
                      const foff = fo?.offices?.[0];
                      updateAt(idx, {
                        targetType: 'appoint_office',
                        targetId: fc?.id || '',
                        orgId: fo?.id || '',
                        officeId: foff?.id || '',
                        op: 'set',
                        value: foff ? formatOfficeTitle(foff) : 'Minister',
                      });
                    } else if (t === 'vacate_office') {
                      const fo = project.organisations[0];
                      const foff = fo?.offices?.[0];
                      updateAt(idx, {
                        targetType: 'vacate_office',
                        targetId: foff?.id || '',
                        orgId: fo?.id || '',
                        officeId: foff?.id || '',
                        op: 'set',
                        value: true,
                      });
                    } else if (t === 'update_player_rank') {
                      updateAt(idx, {
                        targetType: 'update_player_rank',
                        targetId: '__player__',
                        statKey: 'also_role',
                        op: 'set',
                        value: 'Supreme Chancellor',
                      });
                    } else if (t === 'visit_location') {
                      updateAt(idx, {
                        targetType: 'visit_location',
                        targetId: allAreas[0]?.id || '',
                        op: 'set',
                        value: true,
                      });
                    } else if (t === 'merge_departments') {
                      const o1 = project.organisations[0];
                      const o2 = project.organisations[1] || o1;
                      updateAt(idx, {
                        targetType: 'merge_departments',
                        targetId: o1?.id || '',
                        destinationId: o2?.id || '',
                        op: 'set',
                        value: '',
                      });
                    } else if (t === 'abolish_department') {
                      updateAt(idx, {
                        targetType: 'abolish_department',
                        targetId: project.organisations[0]?.id || '',
                        op: 'set',
                        value: 'Dissolved',
                      });
                    } else if (t === 'create_department') {
                      const dormant = project.organisations.find((o) => o.status === 'Dormant' || o.onlyForMerger) || project.organisations[0];
                      updateAt(idx, {
                        targetType: 'create_department',
                        targetId: dormant?.id || '',
                        op: 'set',
                        value: '',
                      });
                    } else if (t === 'merge_locations') {
                      const l1 = project.locations[0];
                      const l2 = project.locations[1] || l1;
                      updateAt(idx, {
                        targetType: 'merge_locations',
                        targetId: l1?.id || '',
                        destinationId: l2?.id || '',
                        op: 'set',
                        value: '',
                      });
                    } else if (t === 'abolish_location') {
                      updateAt(idx, {
                        targetType: 'abolish_location',
                        targetId: project.locations[0]?.id || '',
                        op: 'set',
                        value: 'Abolished',
                      });
                    } else if (t === 'trigger_popup') {
                      updateAt(idx, {
                        targetType: 'trigger_popup',
                        targetId: project.popups[0]?.id || '',
                        op: 'set',
                        value: true,
                      });
                    } else {
                      updateAt(idx, {
                        targetType: 'add_task',
                        targetId: 'task',
                        op: 'set',
                        value: 'New objective',
                      });
                    }
                  }}
                  className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                >
                  <option value="variable">Variable</option>
                  <option value="character_stat">Character Stat</option>
                  <option value="character_status">Character Status</option>
                  <option value="appoint_office">Appoint Character to Office</option>
                  <option value="vacate_office">Vacate / Remove Officeholder</option>
                  <option value="merge_departments">Merge Departments / Institutions</option>
                  <option value="abolish_department">Abolish / Dissolve Department</option>
                  <option value="create_department">Establish / Activate Department</option>
                  <option value="merge_locations">Merge Buildings / Locations</option>
                  <option value="abolish_location">Abolish / Demolish Building</option>
                  <option value="trigger_popup">Issue / Open Document (Pop-up)</option>
                  <option value="update_player_rank">Change Player Rank / Title</option>
                  <option value="visit_location">Mark Location Visited</option>
                  <option value="add_task">Add Drop-Menu Task</option>
                </select>

                {eff.targetType === 'variable' && (
                  <>
                    <select
                      value={eff.targetId}
                      onChange={(e) => updateAt(idx, { targetId: e.target.value })}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[140px]"
                    >
                      {project.variables.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={eff.op}
                      onChange={(e) => updateAt(idx, { op: e.target.value as EffectOp['op'] })}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    >
                      {selectedVar?.type === 'number' && (
                        <>
                          <option value="add">+</option>
                          <option value="sub">-</option>
                        </>
                      )}
                      <option value="set">=</option>
                    </select>
                    {selectedVar?.type === 'boolean' ? (
                      <select
                        value={String(eff.value)}
                        onChange={(e) => updateAt(idx, { value: e.target.value === 'true' })}
                        className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                      >
                        <option value="true">True</option>
                        <option value="false">False</option>
                      </select>
                    ) : (
                      <input
                        type={selectedVar?.type === 'number' ? 'number' : 'text'}
                        value={String(eff.value)}
                        onChange={(e) =>
                          updateAt(idx, {
                            value:
                              selectedVar?.type === 'number'
                                ? Number(e.target.value)
                                : e.target.value,
                          })
                        }
                        className="w-20 px-2 py-1 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                      />
                    )}
                  </>
                )}

                {eff.targetType === 'character_stat' && (
                  <>
                    <select
                      value={eff.targetId}
                      onChange={(e) => {
                        const c = project.characters.find((ch) => ch.id === e.target.value);
                        const fk = c ? Object.keys(c.stats)[0] || 'Loyalty' : 'Loyalty';
                        updateAt(idx, { targetId: e.target.value, statKey: fk });
                      }}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[140px]"
                    >
                      {project.characters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={eff.statKey || ''}
                      list={`char-stats-${idx}`}
                      placeholder="Stat name"
                      onChange={(e) => updateAt(idx, { statKey: e.target.value })}
                      className="w-24 px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    />
                    <datalist id={`char-stats-${idx}`}>
                      {charStatKeys.map((k) => (
                        <option key={k} value={k} />
                      ))}
                    </datalist>
                    <select
                      value={eff.op}
                      onChange={(e) => updateAt(idx, { op: e.target.value as EffectOp['op'] })}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    >
                      <option value="add">+</option>
                      <option value="sub">-</option>
                      <option value="set">=</option>
                    </select>
                    <input
                      type="number"
                      value={Number(eff.value ?? 0)}
                      onChange={(e) => updateAt(idx, { value: Number(e.target.value) })}
                      className="w-16 px-2 py-1 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                    />
                  </>
                )}

                {eff.targetType === 'character_status' && (
                  <>
                    <select
                      value={eff.targetId}
                      onChange={(e) => updateAt(idx, { targetId: e.target.value })}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    >
                      {project.characters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={String(eff.value)}
                      onChange={(e) => updateAt(idx, { value: e.target.value })}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    >
                      <option value="Active">Active</option>
                      <option value="Fired">Fired</option>
                      <option value="Reassigned">Reassigned</option>
                      <option value="Resigned">Resigned</option>
                      <option value="Deceased">Deceased</option>
                    </select>
                  </>
                )}

                {eff.targetType === 'appoint_office' && (
                  <>
                    <select
                      value={eff.targetId}
                      onChange={(e) => updateAt(idx, { targetId: e.target.value })}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[140px]"
                    >
                      <option value="__player__">★ You (Protagonist)</option>
                      {project.characters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <span className="text-[11px] text-slate-500">to</span>
                    <select
                      value={eff.orgId || ''}
                      onChange={(e) => {
                        const o = project.organisations.find((org) => org.id === e.target.value);
                        updateAt(idx, {
                          orgId: e.target.value,
                          officeId: o?.offices?.[0]?.id || '',
                        });
                      }}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[140px]"
                    >
                      {project.organisations.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                    {selectedOrg?.offices && selectedOrg.offices.length > 0 && (
                      <select
                        value={eff.officeId || ''}
                        onChange={(e) => updateAt(idx, { officeId: e.target.value })}
                        className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[140px]"
                      >
                        <option value="">General Staff</option>
                        {selectedOrg.offices.map((off) => (
                          <option key={off.id} value={off.id}>
                            {formatOfficeTitle(off)}
                          </option>
                        ))}
                      </select>
                    )}
                  </>
                )}

                {eff.targetType === 'vacate_office' && (
                  <>
                    <select
                      value={eff.orgId || ''}
                      onChange={(e) => {
                        const o = project.organisations.find((org) => org.id === e.target.value);
                        const firstOff = o?.offices?.[0]?.id || '';
                        updateAt(idx, {
                          orgId: e.target.value,
                          officeId: firstOff,
                          targetId: firstOff,
                        });
                      }}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[140px]"
                    >
                      {project.organisations.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                    {selectedOrg?.offices && selectedOrg.offices.length > 0 && (
                      <select
                        value={eff.officeId || ''}
                        onChange={(e) =>
                          updateAt(idx, { officeId: e.target.value, targetId: e.target.value })
                        }
                        className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[150px]"
                      >
                        <option value="">All Seats in Institution</option>
                        {selectedOrg.offices.map((off) => (
                          <option key={off.id} value={off.id}>
                            {formatOfficeTitle(off)}
                          </option>
                        ))}
                      </select>
                    )}
                  </>
                )}

                {eff.targetType === 'update_player_rank' && (
                  <input
                    type="text"
                    value={String(eff.value)}
                    onChange={(e) => updateAt(idx, { value: e.target.value })}
                    placeholder="New Rank / Official Title"
                    className="flex-1 min-w-[140px] px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                  />
                )}

                {eff.targetType === 'visit_location' && (
                  <select
                    value={eff.targetId}
                    onChange={(e) => updateAt(idx, { targetId: e.target.value })}
                    className="flex-1 min-w-[140px] px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                  >
                    {allAreas.length === 0 && <option value="">No areas defined</option>}
                    {allAreas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                )}

                {eff.targetType === 'merge_departments' && (
                  <>
                    <select
                      value={eff.targetId}
                      onChange={(e) => updateAt(idx, { targetId: e.target.value })}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[140px]"
                    >
                      {project.organisations.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                    <span className="text-[11px] text-slate-500">into</span>
                    <select
                      value={eff.destinationId || eff.orgId || ''}
                      onChange={(e) =>
                        updateAt(idx, { destinationId: e.target.value, orgId: e.target.value })
                      }
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[155px]"
                    >
                      {project.organisations
                        .filter((o) => o.id !== eff.targetId)
                        .map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                            {o.status === 'Dormant' || o.onlyForMerger ? ' (Merger-Only)' : ''}
                          </option>
                        ))}
                    </select>
                    <input
                      type="text"
                      value={String(eff.value || '')}
                      onChange={(e) => updateAt(idx, { value: e.target.value })}
                      placeholder="New merged name (opt.)"
                      className="w-32 px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    />
                  </>
                )}

                {eff.targetType === 'abolish_department' && (
                  <>
                    <select
                      value={eff.targetId}
                      onChange={(e) => updateAt(idx, { targetId: e.target.value })}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[160px]"
                    >
                      {project.organisations.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={String(eff.value || 'Dissolved')}
                      onChange={(e) => updateAt(idx, { value: e.target.value })}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    >
                      <option value="Dissolved">Abolish / Dissolve</option>
                      <option value="Banned">Ban / Outlaw</option>
                    </select>
                  </>
                )}

                {eff.targetType === 'create_department' && (
                  <>
                    <select
                      value={eff.targetId}
                      onChange={(e) => updateAt(idx, { targetId: e.target.value })}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[160px]"
                    >
                      {project.organisations.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                          {o.status === 'Dormant' || o.onlyForMerger ? ' (Dormant)' : ''}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={String(eff.value || '')}
                      onChange={(e) => updateAt(idx, { value: e.target.value })}
                      placeholder="Optional new name"
                      className="w-32 px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    />
                  </>
                )}

                {eff.targetType === 'merge_locations' && (
                  <>
                    <select
                      value={eff.targetId}
                      onChange={(e) => updateAt(idx, { targetId: e.target.value })}
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[140px]"
                    >
                      {project.locations.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name} ({l.level})
                        </option>
                      ))}
                    </select>
                    <span className="text-[11px] text-slate-500">into</span>
                    <select
                      value={eff.destinationId || eff.orgId || ''}
                      onChange={(e) =>
                        updateAt(idx, { destinationId: e.target.value, orgId: e.target.value })
                      }
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[155px]"
                    >
                      {project.locations
                        .filter((l) => l.id !== eff.targetId)
                        .map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.name}
                            {l.status === 'Dormant' || l.onlyForMerger ? ' (Merger-Only)' : ''}
                          </option>
                        ))}
                    </select>
                    <input
                      type="text"
                      value={String(eff.value || '')}
                      onChange={(e) => updateAt(idx, { value: e.target.value })}
                      placeholder="New site name (opt.)"
                      className="w-32 px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    />
                  </>
                )}

                {eff.targetType === 'abolish_location' && (
                  <select
                    value={eff.targetId}
                    onChange={(e) => updateAt(idx, { targetId: e.target.value })}
                    className="flex-1 min-w-[150px] px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                  >
                    {project.locations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} ({l.level})
                      </option>
                    ))}
                  </select>
                )}

                {eff.targetType === 'trigger_popup' && (
                  <select
                    value={eff.targetId}
                    onChange={(e) => updateAt(idx, { targetId: e.target.value })}
                    className="flex-1 min-w-[160px] px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                  >
                    {project.popups.length === 0 && <option value="">No documents created</option>}
                    {project.popups.map((p) => (
                      <option key={p.id} value={p.id}>
                        [{p.type}] {p.title}
                      </option>
                    ))}
                  </select>
                )}

                {eff.targetType === 'add_task' && (
                  <input
                    type="text"
                    value={String(eff.value)}
                    onChange={(e) => updateAt(idx, { value: e.target.value })}
                    placeholder="Task description"
                    className="flex-1 min-w-[140px] px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                  />
                )}

                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  className="p-1 text-slate-400 hover:text-red-600 ml-auto"
                  title="Remove effect"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface ConditionEditorProps {
  condition?: ConditionExpr;
  project: GameProject;
  onChange: (next: ConditionExpr | undefined) => void;
  label: string;
}

export const ConditionEditor: React.FC<ConditionEditorProps> = ({
  condition,
  project,
  onChange,
  label,
}) => {
  const allChoices = project.pages.flatMap((p) =>
    p.choices.map((c) => ({
      id: c.id,
      label: `Page #${p.pageNumber}: ${c.label.slice(0, 32)}`,
    })),
  );
  const allOffices = project.organisations.flatMap((org) =>
    (org.offices || []).map((off) => ({
      id: off.id,
      label: `${org.name} — ${formatOfficeTitle(off)}`,
    })),
  );
  const allAreas = [
    ...(project.worldSystems?.mapRegions || []).map((r) => ({ id: r.id, label: `Region: ${r.name}` })),
    ...project.locations.map((l) => ({ id: l.id, label: `Location: ${l.name}` })),
  ];

  const toggleEnable = () => {
    if (condition) {
      onChange(undefined);
    } else {
      const fv = project.variables[0];
      onChange({
        source: 'variable',
        targetId: fv?.id || '',
        op: 'lt',
        value: fv?.type === 'number' ? 30 : true,
      });
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        <button
          type="button"
          onClick={toggleEnable}
          className={`px-2.5 py-1 text-xs font-medium rounded border whitespace-nowrap shrink-0 ${
            condition
              ? 'bg-amber-50 border-amber-300 text-amber-900'
              : 'bg-white border-slate-300 text-slate-600'
          }`}
        >
          {condition ? 'Enabled (Remove)' : 'Add Condition'}
        </button>
      </div>
      {condition && (
        <div className="flex flex-wrap items-center gap-1.5 p-2 bg-slate-50 border border-slate-200 rounded">
          <select
            value={condition.source}
            onChange={(e) => {
              const src = e.target.value as ConditionExpr['source'];
              if (src === 'variable') {
                const fv = project.variables[0];
                onChange({
                  source: src,
                  targetId: fv?.id || '',
                  op: 'lt',
                  value: fv?.type === 'number' ? 30 : true,
                });
              } else if (src === 'character_stat') {
                const fc = project.characters[0];
                onChange({
                  source: src,
                  targetId: fc?.id || '',
                  statKey: fc ? Object.keys(fc.stats)[0] || 'Loyalty' : 'Loyalty',
                  op: 'lt',
                  value: 40,
                });
              } else if (src === 'character_status') {
                const fc = project.characters[0];
                onChange({
                  source: src,
                  targetId: fc?.id || '',
                  op: 'neq',
                  value: 'Active',
                });
              } else if (src === 'office_holder') {
                onChange({
                  source: 'office_holder',
                  targetId: allOffices[0]?.id || '',
                  op: 'eq',
                  value: '__vacant__',
                });
              } else if (src === 'location_visited') {
                onChange({
                  source: 'location_visited',
                  targetId: allAreas[0]?.id || '',
                  op: 'eq',
                  value: true,
                });
              } else if (src === 'player_rank') {
                onChange({
                  source: 'player_rank',
                  targetId: '__player__',
                  op: 'eq',
                  value: project.playerCharacter.startingRank || 'Prime Minister',
                });
              } else if (src === 'org_status') {
                onChange({
                  source: 'org_status',
                  targetId: project.organisations[0]?.id || '',
                  op: 'eq',
                  value: 'Active',
                });
              } else if (src === 'location_status') {
                onChange({
                  source: 'location_status',
                  targetId: project.locations[0]?.id || '',
                  op: 'eq',
                  value: 'Active',
                });
              } else {
                onChange({
                  source: 'choice_made',
                  targetId: allChoices[0]?.id || '',
                  op: 'eq',
                  value: true,
                });
              }
            }}
            className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
          >
            <option value="variable">Variable</option>
            <option value="character_stat">Character Stat</option>
            <option value="character_status">Character Status</option>
            <option value="org_status">Department / Institution Status</option>
            <option value="location_status">Building / Location Status</option>
            <option value="office_holder">Office Seat Holder</option>
            <option value="location_visited">Location Visited</option>
            <option value="player_rank">Player Rank / Title</option>
            <option value="choice_made">Past Choice Made</option>
          </select>

          {condition.source === 'variable' && (
            <>
              <select
                value={condition.targetId}
                onChange={(e) => onChange({ ...condition, targetId: e.target.value })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[140px]"
              >
                {project.variables.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
              <select
                value={condition.op}
                onChange={(e) => onChange({ ...condition, op: e.target.value as ComparisonOp })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="eq">=</option>
                <option value="neq">!=</option>
                <option value="gt">&gt;</option>
                <option value="gte">&gt;=</option>
                <option value="lt">&lt;</option>
                <option value="lte">&lt;=</option>
              </select>
              <input
                type="text"
                value={String(condition.value)}
                onChange={(e) => {
                  const v = project.variables.find((vr) => vr.id === condition.targetId);
                  onChange({
                    ...condition,
                    value:
                      v?.type === 'number'
                        ? Number(e.target.value)
                        : v?.type === 'boolean'
                        ? e.target.value === 'true'
                        : e.target.value,
                  });
                }}
                className="w-20 px-2 py-1 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
              />
            </>
          )}

          {condition.source === 'character_stat' && (
            <>
              <select
                value={condition.targetId}
                onChange={(e) => onChange({ ...condition, targetId: e.target.value })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded max-w-[130px]"
              >
                {project.characters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={condition.statKey || ''}
                onChange={(e) => onChange({ ...condition, statKey: e.target.value })}
                placeholder="Stat"
                className="w-24 px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              />
              <select
                value={condition.op}
                onChange={(e) => onChange({ ...condition, op: e.target.value as ComparisonOp })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="lt">&lt;</option>
                <option value="lte">&lt;=</option>
                <option value="gt">&gt;</option>
                <option value="gte">&gt;=</option>
                <option value="eq">=</option>
                <option value="neq">!=</option>
              </select>
              <input
                type="number"
                value={Number(condition.value ?? 0)}
                onChange={(e) => onChange({ ...condition, value: Number(e.target.value) })}
                className="w-16 px-2 py-1 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
              />
            </>
          )}

          {condition.source === 'character_status' && (
            <>
              <select
                value={condition.targetId}
                onChange={(e) => onChange({ ...condition, targetId: e.target.value })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                {project.characters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={condition.op}
                onChange={(e) => onChange({ ...condition, op: e.target.value as ComparisonOp })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="eq">is</option>
                <option value="neq">is not</option>
              </select>
              <select
                value={String(condition.value)}
                onChange={(e) => onChange({ ...condition, value: e.target.value })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="Active">Active</option>
                <option value="Fired">Fired</option>
                <option value="Reassigned">Reassigned</option>
                <option value="Resigned">Resigned</option>
                <option value="Deceased">Deceased</option>
              </select>
            </>
          )}

          {condition.source === 'choice_made' && (
            <>
              <select
                value={condition.targetId}
                onChange={(e) => onChange({ ...condition, targetId: e.target.value })}
                className="flex-1 min-w-[150px] px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                {allChoices.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={String(condition.value)}
                onChange={(e) => onChange({ ...condition, value: e.target.value === 'true' })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="true">Was Chosen</option>
                <option value="false">Was Not Chosen</option>
              </select>
            </>
          )}

          {condition.source === 'office_holder' && (
            <>
              <select
                value={condition.targetId}
                onChange={(e) => onChange({ ...condition, targetId: e.target.value })}
                className="flex-1 min-w-[160px] px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                {allOffices.length === 0 && (
                  <option value="">No institution offices defined yet</option>
                )}
                {allOffices.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
              <select
                value={condition.op}
                onChange={(e) => onChange({ ...condition, op: e.target.value as ComparisonOp })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="eq">is</option>
                <option value="neq">is not</option>
              </select>
              <select
                value={String(condition.value)}
                onChange={(e) => onChange({ ...condition, value: e.target.value })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="__vacant__">Vacant (Empty Seat)</option>
                <option value="__player__">★ You (Protagonist)</option>
                {project.characters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </>
          )}

          {condition.source === 'location_visited' && (
            <>
              <select
                value={condition.targetId}
                onChange={(e) => onChange({ ...condition, targetId: e.target.value })}
                className="flex-1 min-w-[150px] px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                {allAreas.length === 0 && <option value="">No areas defined</option>}
                {allAreas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
              <select
                value={String(condition.value)}
                onChange={(e) => onChange({ ...condition, value: e.target.value === 'true' })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="true">Has Been Visited</option>
                <option value="false">Not Visited Yet</option>
              </select>
            </>
          )}

          {condition.source === 'player_rank' && (
            <>
              <select
                value={condition.op}
                onChange={(e) => onChange({ ...condition, op: e.target.value as ComparisonOp })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="eq">is</option>
                <option value="neq">is not</option>
              </select>
              <input
                type="text"
                value={String(condition.value)}
                onChange={(e) => onChange({ ...condition, value: e.target.value })}
                placeholder="Rank / Title"
                className="flex-1 min-w-[130px] px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              />
            </>
          )}

          {condition.source === 'org_status' && (
            <>
              <select
                value={condition.targetId}
                onChange={(e) => onChange({ ...condition, targetId: e.target.value })}
                className="flex-1 min-w-[150px] px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                {project.organisations.length === 0 && (
                  <option value="">No departments created</option>
                )}
                {project.organisations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
              <select
                value={condition.op}
                onChange={(e) => onChange({ ...condition, op: e.target.value as ComparisonOp })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="eq">is</option>
                <option value="neq">is not</option>
              </select>
              <select
                value={String(condition.value)}
                onChange={(e) => onChange({ ...condition, value: e.target.value })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="Active">Active (Exists)</option>
                <option value="Dormant">Dormant (Pre-Merger)</option>
                <option value="Merged">Merged</option>
                <option value="Dissolved">Dissolved / Abolished</option>
                <option value="Banned">Banned</option>
              </select>
            </>
          )}

          {condition.source === 'location_status' && (
            <>
              <select
                value={condition.targetId}
                onChange={(e) => onChange({ ...condition, targetId: e.target.value })}
                className="flex-1 min-w-[150px] px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                {project.locations.length === 0 && (
                  <option value="">No buildings / areas created</option>
                )}
                {project.locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.level})
                  </option>
                ))}
              </select>
              <select
                value={condition.op}
                onChange={(e) => onChange({ ...condition, op: e.target.value as ComparisonOp })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="eq">is</option>
                <option value="neq">is not</option>
              </select>
              <select
                value={String(condition.value)}
                onChange={(e) => onChange({ ...condition, value: e.target.value })}
                className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
              >
                <option value="Active">Active (Exists)</option>
                <option value="Dormant">Dormant (Pre-Merger)</option>
                <option value="Merged">Merged</option>
                <option value="Abolished">Abolished / Demolished</option>
              </select>
            </>
          )}
        </div>
      )}
    </div>
  );
};
