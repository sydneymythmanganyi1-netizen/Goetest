import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  Download,
  FolderOpen,
  GitBranch,
  Landmark,
  Layers,
  MessageSquareWarning,
  Play,
  RefreshCw,
  Sliders,
  Users,
} from 'lucide-react';
import { DivisionCharacters } from './components/DivisionCharacters';
import { DivisionCodex } from './components/DivisionCodex';
import { DivisionExports } from './components/DivisionExports';
import { DivisionPopups } from './components/DivisionPopups';
import { DivisionResources } from './components/DivisionResources';
import { DivisionStatecraft } from './components/DivisionStatecraft';
import { DivisionStory } from './components/DivisionStory';
import { GamePlayer } from './components/GamePlayer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProjectHubModal } from './components/ProjectHubModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { GameProject } from './types/game';
import { createBlankProject, createStarterProject } from './utils/starterProject';
import {
  getActiveProjectId,
  loadAllProjects,
  removeProjectPermanently,
  saveProjectToStorage,
  setActiveProjectId,
} from './utils/storage';

type DivisionId =
  | 'story'
  | 'characters'
  | 'popups'
  | 'institutions'
  | 'codex'
  | 'resources'
  | 'statecraft'
  | 'exports';

const DIVISIONS: Array<{
  id: DivisionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'story', label: 'Story', icon: GitBranch },
  { id: 'characters', label: 'Characters', icon: Users },
  { id: 'popups', label: 'Pop ups', icon: MessageSquareWarning },
  { id: 'institutions', label: 'Institutions', icon: Building2 },
  { id: 'codex', label: 'Codex', icon: BookOpen },
  { id: 'resources', label: 'Game resources', icon: Sliders },
  { id: 'statecraft', label: 'Statecraft', icon: Landmark },
  { id: 'exports', label: 'Exports', icon: Download },
];

export default function App() {
  const [projects, setProjects] = useState<GameProject[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [division, setDivision] = useState<DivisionId>('story');
  const [mode, setMode] = useState<'editor' | 'play'>('editor');
  const [playStartPageId, setPlayStartPageId] = useState<string | undefined>(undefined);
  const [hubOpen, setHubOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadAllProjects().then(async (loaded) => {
      if (!mounted) return;
      if (loaded.length === 0) {
        const starter = createStarterProject();
        await saveProjectToStorage(starter);
        if (!mounted) return;
        setProjects([starter]);
        setActiveId(starter.id);
        setActiveProjectId(starter.id);
      } else {
        if (!mounted) return;
        setProjects(loaded);
        const savedId = getActiveProjectId();
        const activeList = loaded.filter((p) => !p.deletedAt);
        const target =
          activeList.find((p) => p.id === savedId) || activeList[0] || loaded[0];
        if (target) {
          setActiveId(target.id);
          setActiveProjectId(target.id);
        }
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const activeProject = useMemo(() => {
    const activeOnly = projects.filter((p) => !p.deletedAt);
    return (
      activeOnly.find((p) => p.id === activeId) ||
      activeOnly[0] ||
      projects[0] ||
      null
    );
  }, [projects, activeId]);

  const updateProject = (next: GameProject) => {
    const stamped = { ...next, updatedAt: Date.now() };
    setProjects((prev) => prev.map((p) => (p.id === stamped.id ? stamped : p)));
    saveProjectToStorage(stamped);
  };

  const handleCreateProject = async (name: string, author: string) => {
    const created = createBlankProject(name.trim(), author.trim());
    await saveProjectToStorage(created);
    setProjects((prev) => [created, ...prev]);
    setActiveId(created.id);
    setActiveProjectId(created.id);
    setHubOpen(false);
  };

  const handleImportProject = async (imported: GameProject) => {
    await saveProjectToStorage(imported);
    setProjects((prev) => [imported, ...prev]);
    setActiveId(imported.id);
    setActiveProjectId(imported.id);
    setDivision('story');
  };

  const handleMoveToBin = async (id: string) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    const binned = { ...target, deletedAt: Date.now() };
    await saveProjectToStorage(binned);
    const nextList = projects.map((p) => (p.id === id ? binned : p));
    setProjects(nextList);
    if (activeId === id) {
      const nextActive = nextList.find((p) => !p.deletedAt);
      if (nextActive) {
        setActiveId(nextActive.id);
        setActiveProjectId(nextActive.id);
      }
    }
  };

  const handleRestoreFromBin = async (id: string) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    const restored = { ...target, deletedAt: null, updatedAt: Date.now() };
    await saveProjectToStorage(restored);
    setProjects((prev) => prev.map((p) => (p.id === id ? restored : p)));
  };

  const handleDeleteForever = async (id: string) => {
    await removeProjectPermanently(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  if (loading || !activeProject) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F5F1] text-slate-600 text-sm">
        Loading local workspace...
      </div>
    );
  }

  if (mode === 'play') {
    return (
      <GamePlayer
        project={activeProject}
        initialJumpPageId={playStartPageId}
        onExitToEditor={() => {
          setPlayStartPageId(undefined);
          setMode('editor');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F1] text-slate-900">
      {/* 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-6 h-14 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setDivision('story');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Chancery
        </a>

        <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600">
          {DIVISIONS.slice(0, 6).map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDivision(d.id)}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                division === d.id
                  ? 'text-slate-900 font-semibold border-b-2 border-slate-900'
                  : 'hover:text-slate-900'
              }`}
            >
              {d.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMode('play')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            Play Game
          </button>
        </div>
      </header>

      {/* Studio Context Bar (Active Project, Bin, Divisions 1-6 on mobile & Exports) */}
      <div className="bg-white border-b border-slate-200 px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setHubOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span className="max-w-[180px] truncate">
              {activeProject.name || 'Untitled Project'}
            </span>
          </button>

          <span className="text-xs text-slate-500 hidden sm:inline">
            {activeProject.pages.length} pages · {activeProject.characters.length} characters ·{' '}
            {activeProject.organisations.length} institutions · Saved locally
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          <PWAInstallButton />

          <button
            type="button"
            onClick={() => setDivision('statecraft')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap ${
              division === 'statecraft'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" />
            Statecraft
          </button>

          <button
            type="button"
            onClick={() => setDivision('exports')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap ${
              division === 'exports'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            Exports
          </button>

          <button
            type="button"
            onClick={() => setHubOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" />
            Projects &amp; Bin
          </button>

          <button
            type="button"
            onClick={async () => {
              try {
                if ('caches' in window) {
                  const keys = await caches.keys();
                  await Promise.all(keys.map((k) => caches.delete(k)));
                }
                if ('serviceWorker' in navigator) {
                  const regs = await navigator.serviceWorker.getRegistrations();
                  await Promise.all(regs.map((r) => r.update().catch(() => {})));
                }
              } catch {
                // Ignore restricted storage contexts
              }
              window.location.reload();
            }}
            title="Clear cache & reload preview"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Mobile Division Bar */}
      <div className="md:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
        {DIVISIONS.map((d) => {
          const Icon = d.icon;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setDivision(d.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                division === d.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {d.label}
            </button>
          );
        })}
      </div>

      {/* Main Division Workspace */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto p-4 lg:p-6">
        {division === 'story' && (
          <DivisionStory
            project={activeProject}
            onUpdateProject={updateProject}
            onJumpTestPage={(pageId) => {
              setPlayStartPageId(pageId);
              setMode('play');
            }}
          />
        )}
        {division === 'characters' && (
          <DivisionCharacters
            project={activeProject}
            onUpdateProject={updateProject}
          />
        )}
        {division === 'popups' && (
          <DivisionPopups project={activeProject} onUpdateProject={updateProject} />
        )}
        {division === 'institutions' && (
          <DivisionCodex
            key="institutions"
            initialTab="institutions"
            project={activeProject}
            onUpdateProject={updateProject}
          />
        )}
        {division === 'codex' && (
          <DivisionCodex
            key="codex"
            initialTab="codex"
            project={activeProject}
            onUpdateProject={updateProject}
          />
        )}
        {division === 'resources' && (
          <DivisionResources
            project={activeProject}
            onUpdateProject={updateProject}
          />
        )}
        {division === 'statecraft' && (
          <DivisionStatecraft
            project={activeProject}
            onUpdateProject={updateProject}
          />
        )}
        {division === 'exports' && (
          <DivisionExports
            project={activeProject}
            onImportProject={handleImportProject}
          />
        )}
      </main>

      <ProjectHubModal
        isOpen={hubOpen}
        projects={projects}
        activeProjectId={activeProject.id}
        onClose={() => setHubOpen(false)}
        onSelectProject={(id) => {
          setActiveId(id);
          setActiveProjectId(id);
        }}
        onCreateProject={handleCreateProject}
        onRenameProject={(id, name) => {
          const found = projects.find((p) => p.id === id);
          if (found) updateProject({ ...found, name });
        }}
        onUpdateProjectMeta={(id, patch) => {
          const found = projects.find((p) => p.id === id);
          if (found) updateProject({ ...found, ...patch });
        }}
        onMoveToBin={handleMoveToBin}
        onRestoreFromBin={handleRestoreFromBin}
        onDeleteForever={handleDeleteForever}
      />

      <OfflineIndicator />
    </div>
  );
}
