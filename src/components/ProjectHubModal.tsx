import React, { useState } from 'react';
import {
  ArchiveRestore,
  FolderOpen,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { GameProject } from '../types/game';
import { fileToDataUrl } from '../utils/storage';

interface ProjectHubModalProps {
  isOpen: boolean;
  projects: GameProject[];
  activeProjectId: string;
  onClose: () => void;
  onSelectProject: (id: string) => void;
  onCreateProject: (name: string, author: string) => void;
  onRenameProject: (id: string, name: string) => void;
  onUpdateProjectMeta: (id: string, patch: Partial<GameProject>) => void;
  onMoveToBin: (id: string) => void;
  onRestoreFromBin: (id: string) => void;
  onDeleteForever: (id: string) => void;
}

export const ProjectHubModal: React.FC<ProjectHubModalProps> = ({
  isOpen,
  projects,
  activeProjectId,
  onClose,
  onSelectProject,
  onCreateProject,
  onRenameProject,
  onUpdateProjectMeta,
  onMoveToBin,
  onRestoreFromBin,
  onDeleteForever,
}) => {
  const [tab, setTab] = useState<'active' | 'bin'>('active');
  const [newName, setNewName] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');

  if (!isOpen) return null;

  const activeProjects = projects.filter((p) => !p.deletedAt);
  const binnedProjects = projects.filter((p) => !!p.deletedAt);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200 p-5 space-y-5 max-h-[88vh] flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Offline Project Manager & Bin
            </h2>
            <p className="text-xs text-slate-500">
              All projects, assets, and saves stay locally on your device. No account required.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg ${
              tab === 'active'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            Projects ({activeProjects.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('bin')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg ${
              tab === 'bin'
                ? 'bg-red-800 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Bin ({binnedProjects.length})
          </button>
        </div>

        {tab === 'active' ? (
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {/* Create New Project */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Project name (optional)"
                className="flex-1 min-w-[160px] px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                placeholder="Author (optional)"
                className="w-44 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  onCreateProject(newName, newAuthor);
                  setNewName('');
                  setNewAuthor('');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Project
              </button>
            </div>

            <div className="space-y-2.5">
              {activeProjects.map((p) => {
                const isCurrent = p.id === activeProjectId;
                return (
                  <div
                    key={p.id}
                    className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                      isCurrent
                        ? 'border-slate-900 bg-slate-50'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <label className="w-12 h-14 rounded-lg overflow-hidden bg-slate-200 border border-slate-300 flex items-center justify-center cursor-pointer shrink-0">
                        {p.coverImage ? (
                          <img
                            src={p.coverImage}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Upload className="w-4 h-4 text-slate-500" />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await fileToDataUrl(f, 520);
                            onUpdateProjectMeta(p.id, { coverImage: url });
                          }}
                        />
                      </label>

                      <div className="min-w-0 flex-1">
                        {renamingId === p.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={renameText}
                              onChange={(e) => setRenameText(e.target.value)}
                              className="px-2.5 py-1 text-xs border border-slate-300 rounded"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                onRenameProject(p.id, renameText);
                                setRenamingId(null);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold bg-slate-900 text-white rounded"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {p.name || 'Untitled Project'}
                          </div>
                        )}
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {p.author ? `${p.author} · ` : ''}
                          {p.pages.length} pages · {p.characters.length} characters
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectProject(p.id);
                            onClose();
                          }}
                          className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg"
                        >
                          Open
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingId(p.id);
                          setRenameText(p.name);
                        }}
                        className="p-2 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg"
                        title="Rename project"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {activeProjects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onMoveToBin(p.id)}
                          className="p-2 text-red-600 hover:bg-red-50 border border-red-200 rounded-lg"
                          title="Move to Bin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {binnedProjects.length === 0 ? (
              <p className="text-xs text-slate-500 py-10 text-center">
                Bin is empty.
              </p>
            ) : (
              binnedProjects.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {p.name || 'Untitled Project'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Deleted {p.deletedAt ? new Date(p.deletedAt).toLocaleDateString() : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRestoreFromBin(p.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-lg"
                    >
                      <ArchiveRestore className="w-3.5 h-3.5" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteForever(p.id)}
                      className="px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 bg-white rounded-lg"
                    >
                      Delete Forever
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
