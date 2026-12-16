import React, { useEffect, useState } from 'react';
import { FolderPlus, Plus, Trash2, X } from 'lucide-react';
import { Organisation, OrganisationOffice, OrgType } from '../types/game';
import {
  ALL_OFFICE_TITLE_OPTIONS,
  buildStarterOffices,
  formatOfficeTitle,
  getTemplateIdForOrgType,
  STARTER_OFFICE_TEMPLATES,
} from '../utils/orgStructures';
import { uid } from '../utils/storage';

interface NewOrganizationModalProps {
  isOpen: boolean;
  initialSubOffice?: boolean;
  existingOrgs: Organisation[];
  availableFolders: string[];
  orgTypes: OrgType[];
  onCreateFolder: (folderName: string) => void;
  onSave: (org: Organisation) => void;
  onClose: () => void;
}

export const NewOrganizationModal: React.FC<NewOrganizationModalProps> = ({
  isOpen,
  initialSubOffice = false,
  existingOrgs,
  availableFolders,
  orgTypes,
  onCreateFolder,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [motto, setMotto] = useState('');
  const [orgType, setOrgType] = useState<OrgType>(
    initialSubOffice ? 'Sub-Office' : 'Government Department',
  );
  const [parentOrgId, setParentOrgId] = useState<string>('');
  const [selectedFolders, setSelectedFolders] = useState<string[]>([]);
  const [newFolderInput, setNewFolderInput] = useState('');
  const [templateId, setTemplateId] = useState<string>(() =>
    getTemplateIdForOrgType(initialSubOffice ? 'Sub-Office' : 'Government Department'),
  );
  const [offices, setOffices] = useState<OrganisationOffice[]>(() =>
    buildStarterOffices(
      getTemplateIdForOrgType(initialSubOffice ? 'Sub-Office' : 'Government Department'),
    ),
  );
  const [officesCustomized, setOfficesCustomized] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const defaultType: OrgType = initialSubOffice ? 'Sub-Office' : 'Government Department';
    const tpl = getTemplateIdForOrgType(defaultType);
    setName('');
    setMotto('');
    setOrgType(defaultType);
    setParentOrgId(
      initialSubOffice ? existingOrgs.find((o) => !o.parentOrgId)?.id || '' : '',
    );
    setSelectedFolders([]);
    setNewFolderInput('');
    setTemplateId(tpl);
    setOffices(buildStarterOffices(tpl));
    setOfficesCustomized(false);
  }, [isOpen, initialSubOffice, existingOrgs]);

  if (!isOpen) return null;

  const handleOrgTypeChange = (nextType: OrgType) => {
    setOrgType(nextType);
    const nextTpl = getTemplateIdForOrgType(nextType);
    setTemplateId(nextTpl);
    if (!officesCustomized) {
      setOffices(buildStarterOffices(nextTpl, name.trim()));
    }
  };

  const applyStarterStructure = () => {
    setOffices(buildStarterOffices(templateId, name.trim()));
    setOfficesCustomized(false);
  };

  const toggleFolder = (folder: string) => {
    setSelectedFolders((prev) =>
      prev.includes(folder) ? prev.filter((f) => f !== folder) : [...prev, folder],
    );
  };

  const handleAddInlineFolder = () => {
    const trimmed = newFolderInput.trim();
    if (!trimmed) return;
    onCreateFolder(trimmed);
    if (!selectedFolders.includes(trimmed)) {
      setSelectedFolders((prev) => [...prev, trimmed]);
    }
    setNewFolderInput('');
  };

  const updateOffice = (id: string, patch: Partial<OrganisationOffice>) => {
    setOfficesCustomized(true);
    setOffices((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  const addBlankOffice = () => {
    setOfficesCustomized(true);
    setOffices((prev) => [
      ...prev,
      {
        id: uid('office'),
        titlePrefix: 'Custom Title',
        portfolio: '',
        isLeaderOffice: prev.length === 0,
        maxHolders: 1,
        availableForAppointments: true,
      },
    ]);
  };

  const removeOffice = (id: string) => {
    setOfficesCustomized(true);
    setOffices((prev) => prev.filter((o) => o.id !== id));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const orgName =
      name.trim() ||
      (orgType === 'Sub-Office' ? 'New Sub-Office' : 'New Ministry / Institution');
    const org: Organisation = {
      id: uid('org'),
      name: orgName,
      motto: motto.trim() || undefined,
      orgType,
      logoIconId:
        orgType === 'Monarchy'
          ? 'gov_crown'
          : orgType === 'Police Force' || orgType === 'Security' || orgType === 'Intelligence Agency'
          ? 'mil_shield_sword'
          : orgType === 'Judicial Branch'
          ? 'jus_scales'
          : 'ppl_building',
      parentOrgId: parentOrgId || undefined,
      memberIds: [],
      description: 'Institutional mandate and powers.',
      status: 'Active',
      folders: selectedFolders,
      offices,
      seats: orgType === 'Political Party' ? 25 : undefined,
      partyColor: orgType === 'Political Party' ? '#2563EB' : undefined,
    };
    onSave(org);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-amber-800">
              State Craft / Institutions
            </div>
            <h2 className="text-lg font-bold text-slate-900">New organization</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes stay on this device and are saved to the project database.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-600 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Organization Name & Motto */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800 block">
                Organization name
              </label>
              <div className="flex items-stretch rounded-xl border border-slate-300 overflow-hidden bg-white focus-within:ring-2 focus-within:ring-slate-900">
                <span className="px-3 py-2.5 text-xs font-semibold text-amber-900 bg-amber-50 border-r border-slate-200 flex items-center shrink-0">
                  {orgType === 'Sub-Office' ? 'Sub-Office' : 'Institution'}
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Department, Police Force, Party, or Agency"
                  className="flex-1 px-3 py-2.5 text-xs text-slate-900 bg-white outline-none min-w-0"
                  autoFocus
                />
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-800">
                Institutional Motto (optional)
              </span>
              <input
                type="text"
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                placeholder="e.g. Protect and Serve / Lex et Veritas"
                className="w-full px-3 py-2.5 text-xs text-slate-900 bg-white border border-slate-300 rounded-xl"
              />
            </label>
          </div>

          {/* Organization Type & Optional Parent */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-800">
                Organization type *
              </span>
              <select
                value={orgType}
                onChange={(e) => handleOrgTypeChange(e.target.value as OrgType)}
                className="w-full px-3 py-2.5 text-xs bg-white border border-slate-300 rounded-xl"
              >
                {orgTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-800">
                Parent institution (optional)
              </span>
              <select
                value={parentOrgId}
                onChange={(e) => setParentOrgId(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-white border border-slate-300 rounded-xl"
              >
                <option value="">Top-Level Institution</option>
                {existingOrgs.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} ({o.orgType})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Custom Folders */}
          <div className="space-y-2">
            <div>
              <span className="text-xs font-semibold text-slate-800 block">
                Custom folders
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Category folders come from the institution type. Custom folders can overlap without duplicating institutions.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {availableFolders.map((folder) => {
                const active = selectedFolders.includes(folder);
                return (
                  <button
                    key={folder}
                    type="button"
                    onClick={() => toggleFolder(folder)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {folder}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newFolderInput}
                onChange={(e) => setNewFolderInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddInlineFolder();
                  }
                }}
                placeholder="Create a folder in this workspace to assign it here..."
                className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl"
              />
              <button
                type="button"
                onClick={handleAddInlineFolder}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl shrink-0"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                Add folder
              </button>
            </div>
          </div>

          {/* Organization-Specific Offices */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <div>
              <span className="text-xs font-semibold text-slate-800 block">
                Organization-specific offices
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Starter structures are editable suggestions. Every organization keeps its own office titles and leadership rules.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl"
              >
                {STARTER_OFFICE_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={applyStarterStructure}
                className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-xl hover:bg-slate-800 shrink-0"
              >
                Apply starter structure
              </button>
            </div>

            <p className="text-[11px] text-slate-500">
              These offices belong to this organization. Customize titles and holder limits before saving; historical appointments keep their recorded titles.
            </p>

            {/* Office Cards */}
            <div className="space-y-3">
              {offices.map((office) => (
                <div
                  key={office.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 truncate">
                      Office title · {formatOfficeTitle(office)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeOffice(office.id)}
                      className="p-1 text-slate-400 hover:text-rose-600"
                      title="Remove office"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <select
                    value={office.titlePrefix}
                    onChange={(e) =>
                      updateOffice(office.id, { titlePrefix: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    {ALL_OFFICE_TITLE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-stretch rounded-lg border border-slate-300 overflow-hidden bg-white">
                    {office.titlePrefix !== 'Custom Title' && (
                      <span className="px-2.5 py-2 text-[11px] font-semibold text-amber-900 bg-amber-50 border-r border-slate-200 flex items-center shrink-0 max-w-[160px] truncate">
                        {office.titlePrefix.replace(/\.\.\.$/, '').trim()}
                      </span>
                    )}
                    <input
                      type="text"
                      value={office.portfolio}
                      onChange={(e) =>
                        updateOffice(office.id, { portfolio: e.target.value })
                      }
                      placeholder={
                        office.titlePrefix === 'Custom Title'
                          ? 'Enter full custom office title'
                          : 'Enter portfolio or department'
                      }
                      className="flex-1 px-2.5 py-2 text-xs text-slate-900 bg-white outline-none min-w-0"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={office.isLeaderOffice}
                      onChange={(e) =>
                        updateOffice(office.id, { isLeaderOffice: e.target.checked })
                      }
                      className="w-4 h-4 accent-amber-700"
                    />
                    Organization leader office
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-slate-600">
                      Maximum holders (blank = no limit)
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={office.maxHolders ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value;
                        updateOffice(office.id, {
                          maxHolders: raw === '' ? null : Math.max(1, Number(raw)),
                        });
                      }}
                      placeholder="No limit"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg font-mono-tabular"
                    />
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={office.availableForAppointments}
                      onChange={(e) =>
                        updateOffice(office.id, {
                          availableForAppointments: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-amber-700"
                    />
                    Available for new appointments
                  </label>
                </div>
              ))}

              <button
                type="button"
                onClick={addBlankOffice}
                className="w-full py-2.5 text-xs font-semibold text-slate-700 bg-white border border-dashed border-slate-300 rounded-xl hover:bg-slate-50 inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Custom Office Slot
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[40px] px-5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
          >
            Create Organization
          </button>
        </div>
      </form>
    </div>
  );
};
