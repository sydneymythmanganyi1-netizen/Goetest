import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Copy,
  GitBranch,
  MessageSquarePlus,
  Plus,
  Trash2,
  User,
  ZoomIn,
  ZoomOut,
  Flag,
  Activity,
  Image as ImageIcon,
  Play,
  Upload,
  X,
} from 'lucide-react';
import {
  ChoiceToneHint,
  DelayedRedirect,
  DialogueEmotion,
  DialogueLine,
  GameProject,
  SceneAtmosphere,
  SpeechCadence,
  StoryChoice,
  StoryPage,
} from '../types/game';
import { CURATED_AREA_IMAGES } from '../utils/mapRenderer';
import { analyzeStoryGraph } from '../utils/proceduralGenerators';
import { compressImageFileToDataUrl, uid } from '../utils/storage';
import { ConditionEditor, EffectListEditor } from './LogicEditors';

interface DivisionStoryProps {
  project: GameProject;
  onUpdateProject: (next: GameProject) => void;
  onJumpTestPage?: (pageId: string) => void;
}

export const DivisionStory: React.FC<DivisionStoryProps> = ({
  project,
  onUpdateProject,
  onJumpTestPage,
}) => {
  const [selectedPageId, setSelectedPageId] = useState<string>(
    project.startPageId || project.pages[0]?.id || '',
  );
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 24, y: 24 });
  const [viewMode, setViewMode] = useState<'split' | 'canvas' | 'editor'>('split');
  const [auditOpen, setAuditOpen] = useState(false);

  const auditReport = useMemo(
    () => (auditOpen ? analyzeStoryGraph(project) : null),
    [auditOpen, project],
  );

  const draggingNodeRef = useRef<{
    pageId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const panningRef = useRef<{
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  } | null>(null);

  const selectedPage = useMemo(
    () => project.pages.find((p) => p.id === selectedPageId) || project.pages[0],
    [project.pages, selectedPageId],
  );

  const nextPageNumber = useMemo(() => {
    const maxNum = project.pages.reduce((m, p) => Math.max(m, p.pageNumber), 0);
    return maxNum + 1;
  }, [project.pages]);

  const updatePage = (pageId: string, patch: Partial<StoryPage>) => {
    onUpdateProject({
      ...project,
      pages: project.pages.map((p) => (p.id === pageId ? { ...p, ...patch } : p)),
    });
  };

  const handleAddPage = (isConsequence = false) => {
    const newPage: StoryPage = {
      id: uid('page'),
      pageNumber: nextPageNumber,
      isConsequencePage: isConsequence,
      x: Math.round(120 + (project.pages.length % 4) * 280),
      y: Math.round(80 + Math.floor(project.pages.length / 4) * 210),
      lines: [
        {
          id: uid('line'),
          kind: 'narrator',
          text: isConsequence
            ? 'The immediate consequences of your decision unfold.'
            : 'New scene unfolds.',
        },
      ],
      choices: [],
      delayedRedirects: [],
    };
    onUpdateProject({
      ...project,
      pages: [...project.pages, newPage],
    });
    setSelectedPageId(newPage.id);
  };

  const handleDuplicatePage = (source: StoryPage) => {
    const cloned: StoryPage = {
      ...source,
      id: uid('page'),
      pageNumber: nextPageNumber,
      x: source.x + 56,
      y: source.y + 56,
      lines: source.lines.map((l) => ({ ...l, id: uid('line') })),
      choices: source.choices.map((c) => ({
        ...c,
        id: uid('ch'),
        effects: [...c.effects],
        delayedRedirects: c.delayedRedirects.map((d) => ({ ...d, id: uid('dr') })),
      })),
      delayedRedirects: source.delayedRedirects.map((d) => ({ ...d, id: uid('dr') })),
    };
    onUpdateProject({
      ...project,
      pages: [...project.pages, cloned],
    });
    setSelectedPageId(cloned.id);
  };

  const handleDeletePage = (pageId: string) => {
    if (project.pages.length <= 1) return;
    const remaining = project.pages.filter((p) => p.id !== pageId);
    const nextStart = project.startPageId === pageId ? remaining[0].id : project.startPageId;
    onUpdateProject({
      ...project,
      startPageId: nextStart,
      pages: remaining,
    });
    if (selectedPageId === pageId) {
      setSelectedPageId(remaining[0].id);
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-node-card]')) return;
    panningRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingNodeRef.current) {
      const d = draggingNodeRef.current;
      const dx = (e.clientX - d.startX) / zoom;
      const dy = (e.clientY - d.startY) / zoom;
      onUpdateProject({
        ...project,
        pages: project.pages.map((p) =>
          p.id === d.pageId
            ? { ...p, x: Math.max(0, Math.round(d.origX + dx)), y: Math.max(0, Math.round(d.origY + dy)) }
            : p,
        ),
      });
      return;
    }
    if (panningRef.current) {
      const p = panningRef.current;
      setPan({
        x: p.origPanX + (e.clientX - p.startX),
        y: p.origPanY + (e.clientY - p.startY),
      });
    }
  };

  const handleCanvasPointerUp = () => {
    draggingNodeRef.current = null;
    panningRef.current = null;
  };

  // Compute SVG links for Twine graph
  const edges = useMemo(() => {
    const list: Array<{
      id: string;
      fromX: number;
      fromY: number;
      toX: number;
      toY: number;
      kind: 'choice' | 'consequence' | 'merge' | 'redirect' | 'next';
      label?: string;
    }> = [];
    const nodeW = 224;
    const nodeH = 112;
    const byId = new Map(project.pages.map((p) => [p.id, p]));

    for (const p of project.pages) {
      for (const ch of p.choices) {
        if (ch.isConsequenceFlow && ch.consequencePageId && byId.has(ch.consequencePageId)) {
          const to = byId.get(ch.consequencePageId)!;
          list.push({
            id: `${p.id}_${ch.id}_cons`,
            fromX: p.x + nodeW,
            fromY: p.y + nodeH / 2,
            toX: to.x,
            toY: to.y + nodeH / 2,
            kind: 'consequence',
          });
        } else if (ch.targetPageId && byId.has(ch.targetPageId)) {
          const to = byId.get(ch.targetPageId)!;
          list.push({
            id: `${p.id}_${ch.id}_norm`,
            fromX: p.x + nodeW,
            fromY: p.y + nodeH / 2,
            toX: to.x,
            toY: to.y + nodeH / 2,
            kind: 'choice',
          });
        }
        if (ch.isConsequenceFlow && ch.mergeBackPageId && ch.consequencePageId && byId.has(ch.consequencePageId) && byId.has(ch.mergeBackPageId)) {
          const cons = byId.get(ch.consequencePageId)!;
          const merge = byId.get(ch.mergeBackPageId)!;
          list.push({
            id: `${ch.id}_merge`,
            fromX: cons.x + nodeW,
            fromY: cons.y + nodeH / 2 + 12,
            toX: merge.x,
            toY: merge.y + nodeH / 2 + 12,
            kind: 'merge',
          });
        }
        for (const dr of ch.delayedRedirects) {
          const to = byId.get(dr.targetPageId);
          if (to) {
            list.push({
              id: `${ch.id}_${dr.id}`,
              fromX: p.x + nodeW,
              fromY: p.y + nodeH - 18,
              toX: to.x,
              toY: to.y + 18,
              kind: 'redirect',
            });
          }
        }
      }
      if (p.mergeBackPageId && byId.has(p.mergeBackPageId)) {
        const to = byId.get(p.mergeBackPageId)!;
        list.push({
          id: `${p.id}_pmerge`,
          fromX: p.x + nodeW,
          fromY: p.y + nodeH / 2,
          toX: to.x,
          toY: to.y + nodeH / 2,
          kind: 'merge',
        });
      }
      if (p.nextPageId && byId.has(p.nextPageId)) {
        const to = byId.get(p.nextPageId)!;
        list.push({
          id: `${p.id}_next`,
          fromX: p.x + nodeW,
          fromY: p.y + nodeH / 2,
          toX: to.x,
          toY: to.y + nodeH / 2,
          kind: 'next',
        });
      }
    }
    return list;
  }, [project.pages]);

  const addDialogueLine = (kind: 'character' | 'narrator') => {
    if (!selectedPage) return;
    const newLine: DialogueLine = {
      id: uid('line'),
      kind,
      characterId: kind === 'character' ? project.characters[0]?.id : undefined,
      text: '',
    };
    updatePage(selectedPage.id, { lines: [...selectedPage.lines, newLine] });
  };

  const updateLine = (lineId: string, patch: Partial<DialogueLine>) => {
    if (!selectedPage) return;
    updatePage(selectedPage.id, {
      lines: selectedPage.lines.map((l) => (l.id === lineId ? { ...l, ...patch } : l)),
    });
  };

  const moveLine = (idx: number, dir: -1 | 1) => {
    if (!selectedPage) return;
    const target = idx + dir;
    if (target < 0 || target >= selectedPage.lines.length) return;
    const copy = [...selectedPage.lines];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    updatePage(selectedPage.id, { lines: copy });
  };

  const addChoice = () => {
    if (!selectedPage) return;
    const fallbackTarget =
      project.pages.find((p) => p.id !== selectedPage.id)?.id || selectedPage.id;
    const ch: StoryChoice = {
      id: uid('ch'),
      label: 'New choice',
      targetPageId: fallbackTarget,
      isConsequenceFlow: false,
      effects: [],
      delayedRedirects: [],
    };
    updatePage(selectedPage.id, { choices: [...selectedPage.choices, ch] });
  };

  const updateChoice = (choiceId: string, patch: Partial<StoryChoice>) => {
    if (!selectedPage) return;
    updatePage(selectedPage.id, {
      choices: selectedPage.choices.map((c) => (c.id === choiceId ? { ...c, ...patch } : c)),
    });
  };

  return (
    <div className="flex flex-col h-full min-h-[640px] bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleAddPage(false)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Page
          </button>
          <button
            type="button"
            onClick={() => handleAddPage(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-amber-900 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 whitespace-nowrap shrink-0"
          >
            <GitBranch className="w-4 h-4" />
            New Consequence Page
          </button>
          {selectedPage && (
            <button
              type="button"
              onClick={() => handleDuplicatePage(selectedPage)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Copy className="w-4 h-4" />
              Copy Page #{selectedPage.pageNumber}
            </button>
          )}
          <button
            type="button"
            onClick={() => setAuditOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Activity className="w-4 h-4" />
            Story Audit &amp; Stats
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center p-0.5 bg-slate-200/70 rounded-lg">
            {(['split', 'canvas', 'editor'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md capitalize whitespace-nowrap ${
                  viewMode === mode
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'split' ? 'Split' : mode === 'canvas' ? 'Graph' : 'Page Editor'}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 border border-slate-300 bg-white rounded-lg px-1 py-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.55, +(z - 0.1).toFixed(2)))}
              className="p-1.5 text-slate-600 hover:text-slate-900"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono-tabular text-slate-600 w-10 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))}
              className="p-1.5 text-slate-600 hover:text-slate-900"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Twine Node Canvas */}
        {viewMode !== 'editor' && (
          <div
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerLeave={handleCanvasPointerUp}
            className={`relative overflow-hidden bg-[#F1EFEA] select-none touch-none ${
              viewMode === 'canvas' ? 'flex-1 min-h-[540px]' : 'h-72 lg:h-auto lg:w-[48%] border-b lg:border-b-0 lg:border-r border-slate-200'
            }`}
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(15,23,42,0.12) 1px, transparent 1px)',
              backgroundSize: `${24 * zoom}px ${24 * zoom}px`,
              backgroundPosition: `${pan.x}px ${pan.y}px`,
            }}
          >
            {/* Legend */}
            <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-3 px-3 py-1.5 bg-white/90 backdrop-blur-sm border border-slate-200 rounded-lg text-[11px] text-slate-600">
              <span>Normal Link</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-700 font-medium">Merge-Back</span>
              <span aria-hidden="true">·</span>
              <span className="text-red-700 font-medium">Delayed Redirect</span>
              <span aria-hidden="true">·</span>
              <span>Numbers hidden from player</span>
            </div>

            <div
              className="absolute inset-0 origin-top-left"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              }}
            >
              <svg className="overflow-visible absolute top-0 left-0 w-1 h-1 pointer-events-none">
                <defs>
                  <marker
                    id="arrow-slate"
                    markerWidth="8"
                    markerHeight="8"
                    refX="7"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,0 L8,4 L0,8 Z" fill="#475569" />
                  </marker>
                  <marker
                    id="arrow-amber"
                    markerWidth="8"
                    markerHeight="8"
                    refX="7"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,0 L8,4 L0,8 Z" fill="#B45309" />
                  </marker>
                  <marker
                    id="arrow-red"
                    markerWidth="8"
                    markerHeight="8"
                    refX="7"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,0 L8,4 L0,8 Z" fill="#B91C1C" />
                  </marker>
                </defs>
                {edges.map((ed) => {
                  const dx = Math.max(40, Math.abs(ed.toX - ed.fromX) * 0.45);
                  const d = `M ${ed.fromX} ${ed.fromY} C ${ed.fromX + dx} ${ed.fromY}, ${
                    ed.toX - dx
                  } ${ed.toY}, ${ed.toX} ${ed.toY}`;
                  const stroke =
                    ed.kind === 'merge'
                      ? '#B45309'
                      : ed.kind === 'redirect'
                      ? '#B91C1C'
                      : ed.kind === 'consequence'
                      ? '#0F766E'
                      : '#475569';
                  const marker =
                    ed.kind === 'merge'
                      ? 'url(#arrow-amber)'
                      : ed.kind === 'redirect'
                      ? 'url(#arrow-red)'
                      : 'url(#arrow-slate)';
                  return (
                    <path
                      key={ed.id}
                      d={d}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={2}
                      strokeDasharray={
                        ed.kind === 'merge' || ed.kind === 'redirect' ? '6 4' : undefined
                      }
                      markerEnd={marker}
                    />
                  );
                })}
              </svg>

              {project.pages.map((page) => {
                const isSelected = page.id === selectedPage?.id;
                const isStart = page.id === project.startPageId;
                const previewLine = page.lines[0]?.text || 'Empty passage';
                return (
                  <div
                    key={page.id}
                    data-node-card
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelectedPageId(page.id);
                      draggingNodeRef.current = {
                        pageId: page.id,
                        startX: e.clientX,
                        startY: e.clientY,
                        origX: page.x,
                        origY: page.y,
                      };
                    }}
                    style={{ left: page.x, top: page.y, width: 224 }}
                    className={`absolute rounded-xl border bg-white p-3 cursor-grab active:cursor-grabbing transition-shadow ${
                      isSelected
                        ? 'border-slate-900 ring-2 ring-slate-900/15 shadow-md'
                        : 'border-slate-300 shadow-sm hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono-tabular text-xs font-bold text-slate-900">
                        Page #{page.pageNumber}
                      </span>
                      <span className="text-[11px] text-slate-500 truncate">
                        {isStart
                          ? 'Start'
                          : page.isConsequencePage
                          ? 'Consequence'
                          : `${page.choices.length} choices`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {previewLine}
                    </p>
                    <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{page.lines.length} lines</span>
                      <div className="flex items-center gap-1.5">
                        {page.mapBehavior === 'activate' && (
                          <span className="text-emerald-700 font-semibold">Map On</span>
                        )}
                        {page.mapBehavior === 'deactivate' && (
                          <span className="text-rose-700 font-semibold">Map Off</span>
                        )}
                        {page.triggerPopupId && <span>Pop-up</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Selected Page Inspector */}
        {viewMode !== 'canvas' && selectedPage && (
          <div className="flex-1 overflow-y-auto p-4 lg:p-5 space-y-6 bg-white">
            {/* Page Meta Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900 font-mono-tabular">
                    Page #{selectedPage.pageNumber}
                  </h2>
                  <span className="text-xs text-slate-500">
                    Internal ID only · Hidden from players
                  </span>
                </div>
                {selectedPage.creatorNote !== undefined && (
                  <p className="text-xs text-slate-500 mt-0.5">{selectedPage.creatorNote}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onJumpTestPage && (
                  <button
                    type="button"
                    onClick={() => onJumpTestPage(selectedPage.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Test This Page
                  </button>
                )}
                {project.startPageId !== selectedPage.id ? (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject({ ...project, startPageId: selectedPage.id })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Set Start Page
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-emerald-700 px-2 py-1">
                    Start Page
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleDeletePage(selectedPage.id)}
                  disabled={project.pages.length <= 1}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>

            {/* Page Behaviour Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">
                  Page Role
                </span>
                <select
                  value={selectedPage.isConsequencePage ? 'consequence' : 'normal'}
                  onChange={(e) =>
                    updatePage(selectedPage.id, {
                      isConsequencePage: e.target.value === 'consequence',
                    })
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                >
                  <option value="normal">Normal Story Page</option>
                  <option value="consequence">Consequence Page (Choice Outcome)</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">
                  Trigger Pop-up on Arrival
                </span>
                <select
                  value={selectedPage.triggerPopupId || ''}
                  onChange={(e) =>
                    updatePage(selectedPage.id, {
                      triggerPopupId: e.target.value || undefined,
                    })
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                >
                  <option value="">None</option>
                  {project.popups.map((pop) => (
                    <option key={pop.id} value={pop.id}>
                      [{pop.type.toUpperCase()}] {pop.title}
                    </option>
                  ))}
                </select>
              </label>

              {selectedPage.isConsequencePage && (
                <label className="block space-y-1 md:col-span-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Merge Back To Page (after player finishes reading)
                  </span>
                  <select
                    value={selectedPage.mergeBackPageId || ''}
                    onChange={(e) =>
                      updatePage(selectedPage.id, {
                        mergeBackPageId: e.target.value || undefined,
                      })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="">Do not auto-merge (use page choices or next page)</option>
                    {project.pages
                      .filter((p) => p.id !== selectedPage.id)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          Page #{p.pageNumber} — {(p.lines[0]?.text || '').slice(0, 40)}
                        </option>
                      ))}
                  </select>
                </label>
              )}

              <label className="block space-y-1 md:col-span-2">
                <span className="text-xs font-semibold text-slate-700">
                  Creator Note (Editor only — never visible to player)
                </span>
                <input
                  type="text"
                  value={selectedPage.creatorNote || ''}
                  onChange={(e) => updatePage(selectedPage.id, { creatorNote: e.target.value })}
                  placeholder="Optional reminder about what happens on this page"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </label>

              {/* Atmosphere, Calendar Advance, Timed Crisis, Confrontation */}
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">
                  Scene Atmosphere Preset
                </span>
                <select
                  value={selectedPage.atmosphere || 'none'}
                  onChange={(e) =>
                    updatePage(selectedPage.id, {
                      atmosphere: e.target.value as SceneAtmosphere,
                    })
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                >
                  <option value="none">Default Parchment</option>
                  <option value="palace">Candlelit Palace</option>
                  <option value="protest">Rainy Protest Square</option>
                  <option value="bunker">War Room Bunker</option>
                  <option value="press">Neon Press Hall</option>
                  <option value="parliament">Parliamentary Chamber</option>
                  <option value="tv_news">TV Broadcast Studio</option>
                  <option value="newsroom">Breaking Newsroom</option>
                  <option value="ceremonial">State Ceremony Hall</option>
                  <option value="crisis">Red Alert Crisis</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Advance Days
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={365}
                    value={selectedPage.calendarAdvanceDays ?? ''}
                    placeholder="Default (14)"
                    onChange={(e) =>
                      updatePage(selectedPage.id, {
                        calendarAdvanceDays:
                          e.target.value === '' ? undefined : Number(e.target.value),
                      })
                    }
                    className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono-tabular"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Timed Crisis (sec)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={selectedPage.timedSeconds ?? ''}
                    placeholder="Off (0)"
                    onChange={(e) =>
                      updatePage(selectedPage.id, {
                        timedSeconds:
                          e.target.value === '' ? undefined : Number(e.target.value),
                      })
                    }
                    className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-lg font-mono-tabular"
                  />
                </label>
              </div>

              {/* Page Background Picture */}
              <div className="md:col-span-2 p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <ImageIcon className="w-3.5 h-3.5 text-amber-800" />
                    Page Background Picture (Shown Behind Dialogue &amp; Story Card)
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="min-h-[32px] inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Upload Background
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await compressImageFileToDataUrl(f, 1080, 0.85);
                          updatePage(selectedPage.id, { backgroundImageUrl: url });
                        }}
                      />
                    </label>
                    {selectedPage.backgroundImageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          updatePage(selectedPage.id, { backgroundImageUrl: undefined })
                        }
                        className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg"
                      >
                        <X className="w-3.5 h-3.5" />
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={
                      selectedPage.backgroundImageUrl?.startsWith('data:')
                        ? ''
                        : selectedPage.backgroundImageUrl || ''
                    }
                    onChange={(e) =>
                      updatePage(selectedPage.id, {
                        backgroundImageUrl: e.target.value.trim() || undefined,
                      })
                    }
                    placeholder={
                      selectedPage.backgroundImageUrl?.startsWith('data:')
                        ? 'Uploaded background picture active (or paste URL / choose preset)'
                        : 'Paste image URL or select a curated political scene preset...'
                    }
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        updatePage(selectedPage.id, { backgroundImageUrl: e.target.value });
                      }
                    }}
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="">Scene Preset...</option>
                    {CURATED_AREA_IMAGES.map((img) => (
                      <option key={img.id} value={img.imageUrl}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedPage.backgroundImageUrl && (
                  <div className="relative h-24 w-full rounded-lg overflow-hidden border border-slate-300 bg-slate-900">
                    <img
                      src={selectedPage.backgroundImageUrl}
                      alt="Page background preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-80"
                    />
                    <span className="absolute bottom-1.5 left-2 px-2 py-0.5 text-[10px] font-semibold bg-slate-950/75 text-white rounded">
                      Active Page Backdrop
                    </span>
                  </div>
                )}
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">
                  Dual-Portrait Left Rival (optional)
                </span>
                <select
                  value={selectedPage.confrontationLeftCharId || ''}
                  onChange={(e) =>
                    updatePage(selectedPage.id, {
                      confrontationLeftCharId: e.target.value || undefined,
                    })
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                >
                  <option value="">None (Standard layout)</option>
                  {project.characters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">
                  Dual-Portrait Right Rival (optional)
                </span>
                <select
                  value={selectedPage.confrontationRightCharId || ''}
                  onChange={(e) =>
                    updatePage(selectedPage.id, {
                      confrontationRightCharId: e.target.value || undefined,
                    })
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                >
                  <option value="">None</option>
                  {project.characters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              {/* Per-Page Atlas & Area Visibility Controls */}
              <div className="md:col-span-2 p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Page Map Visibility
                  </span>
                  <select
                    value={selectedPage.mapBehavior || 'inherit'}
                    onChange={(e) =>
                      updatePage(selectedPage.id, {
                        mapBehavior: e.target.value as 'inherit' | 'activate' | 'deactivate',
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="inherit">Inherit (Follow State Default)</option>
                    <option value="activate">Activate Map on This Page</option>
                    <option value="deactivate">Deactivate Map on This Page</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Switch Active Map (optional)
                  </span>
                  <select
                    value={selectedPage.activeMapId || ''}
                    disabled={selectedPage.mapBehavior === 'deactivate'}
                    onChange={(e) =>
                      updatePage(selectedPage.id, {
                        activeMapId: e.target.value || undefined,
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg disabled:opacity-50"
                  >
                    <option value="">Keep Current Atlas</option>
                    {(project.worldSystems?.maps || []).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Spotlight Area / Location
                  </span>
                  <select
                    value={selectedPage.focusedAreaId || ''}
                    onChange={(e) =>
                      updatePage(selectedPage.id, {
                        focusedAreaId: e.target.value || undefined,
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="">None</option>
                    {(project.worldSystems?.mapRegions || []).map((r) => (
                      <option key={r.id} value={r.id}>
                        Region: {r.name}
                      </option>
                    ))}
                    {project.locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        Area: {loc.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Require Location Visit Before Playing Scene
                  </span>
                  <select
                    value={selectedPage.requiredLocationId || ''}
                    onChange={(e) =>
                      updatePage(selectedPage.id, {
                        requiredLocationId: e.target.value || undefined,
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="">No Travel Requirement</option>
                    {(project.worldSystems?.mapRegions || []).map((r) => (
                      <option key={r.id} value={r.id}>
                        Must Visit Region: {r.name}
                      </option>
                    ))}
                    {project.locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        Must Visit Area: {loc.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1 md:col-span-2">
                  <span className="text-[11px] font-semibold text-slate-700">
                    Travel Gate Notice (shown if player hasn&apos;t visited yet)
                  </span>
                  <input
                    type="text"
                    value={selectedPage.requiredLocationReason || ''}
                    disabled={!selectedPage.requiredLocationId}
                    onChange={(e) =>
                      updatePage(selectedPage.id, {
                        requiredLocationReason: e.target.value,
                      })
                    }
                    placeholder="e.g. Inspect the Northern Border Garrison on your Map before convening."
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg disabled:opacity-50"
                  />
                </label>
              </div>
            </div>

            {/* Dialogue & Narrator Lines */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Dialogue & Narrator Lines
                  </h3>
                  <p className="text-xs text-slate-500">
                    Players tap to reveal lines one after another. Pick characters directly from the list.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => addDialogueLine('character')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
                  >
                    <User className="w-3.5 h-3.5" />
                    Add Character Line
                  </button>
                  <button
                    type="button"
                    onClick={() => addDialogueLine('narrator')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    Add Narrator Line
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {selectedPage.lines.map((line, idx) => {
                  const isPlayerSpeaker = line.characterId === '__player__';
                  const char = project.characters.find((c) => c.id === line.characterId);
                  const previewAccent = isPlayerSpeaker
                    ? project.playerCharacter.colorAccent || '#F59E0B'
                    : char?.colorAccent;
                  return (
                    <div
                      key={line.id}
                      className="p-3 border border-slate-200 rounded-xl bg-slate-50/70 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-xs text-slate-400">
                            {idx + 1}.
                          </span>
                          <select
                            value={line.kind}
                            onChange={(e) => {
                              const k = e.target.value as 'character' | 'narrator';
                              updateLine(line.id, {
                                kind: k,
                                characterId:
                                  k === 'character'
                                    ? line.characterId || project.characters[0]?.id || '__player__'
                                    : undefined,
                              });
                            }}
                            className="px-2 py-1 text-xs bg-white border border-slate-300 rounded-md font-medium"
                          >
                            <option value="character">Character Dialogue</option>
                            <option value="narrator">Narrator / Scene Detail</option>
                          </select>

                          {line.kind === 'character' && (
                            <div className="flex items-center gap-1.5">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: previewAccent || '#64748B' }}
                              />
                              <select
                                value={line.characterId || ''}
                                onChange={(e) =>
                                  updateLine(line.id, { characterId: e.target.value })
                                }
                                className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-md font-semibold"
                                style={
                                  previewAccent
                                    ? {
                                        borderColor: previewAccent,
                                        color: '#0f172a',
                                      }
                                    : undefined
                                }
                              >
                                <option value="__player__">
                                  ★ You ({project.playerCharacter.customName || project.playerCharacter.defaultName || 'Protagonist'})
                                </option>
                                {project.characters.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.name} ({c.role})
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveLine(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLine(idx, 1)}
                            disabled={idx === selectedPage.lines.length - 1}
                            className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updatePage(selectedPage.id, {
                                lines: selectedPage.lines.filter((l) => l.id !== line.id),
                              })
                            }
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        value={line.text}
                        onChange={(e) => updateLine(line.id, { text: e.target.value })}
                        placeholder={
                          line.kind === 'narrator'
                            ? 'Describe scene (supports {{player}}, {{var:Name}}, or {{if var:Treasury >= 50}}...{{else}}...{{/if}})...'
                            : 'Write spoken dialogue (supports {{player}}, {{var:Name}}, or {{if char:Name == Fired}}...{{/if}})...'
                        }
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                      />

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {line.kind === 'character' && (
                          <>
                            <select
                              value={line.emotion || 'neutral'}
                              onChange={(e) =>
                                updateLine(line.id, {
                                  emotion: e.target.value as DialogueEmotion,
                                })
                              }
                              className="px-2 py-1 text-[11px] bg-white border border-slate-300 rounded"
                            >
                              <option value="neutral">Emotion: Neutral</option>
                              <option value="calm">Calm</option>
                              <option value="furious">Furious</option>
                              <option value="smug">Smug</option>
                              <option value="terrified">Terrified</option>
                              <option value="whispering">Whispering</option>
                            </select>
                            <select
                              value={line.cadence || 'standard'}
                              onChange={(e) =>
                                updateLine(line.id, {
                                  cadence: e.target.value as SpeechCadence,
                                })
                              }
                              className="px-2 py-1 text-[11px] bg-white border border-slate-300 rounded"
                            >
                              <option value="standard">Cadence: Standard</option>
                              <option value="clipped">Clipped Military</option>
                              <option value="regal">Slow Regal</option>
                              <option value="frantic">Frantic Speed</option>
                            </select>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const vName = project.variables[0]?.name || 'Treasury';
                            updateLine(line.id, {
                              text: `${line.text}${line.text ? ' ' : ''}{{if var:${vName} >= 50}}The coffers remain steady.{{else}}The treasury is strained.{{/if}}`,
                            });
                          }}
                          className="px-2 py-1 text-[11px] font-medium bg-white border border-slate-300 rounded hover:bg-slate-100"
                        >
                          + Insert Conditional Text
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tap-to-Next-Page when no choices */}
            {selectedPage.choices.length === 0 && !selectedPage.isConsequencePage && (
              <div className="p-3 border border-slate-200 rounded-xl bg-slate-50 space-y-2">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700">
                    Next Page on Final Tap (when page has no choices)
                  </span>
                  <select
                    value={selectedPage.nextPageId || ''}
                    onChange={(e) =>
                      updatePage(selectedPage.id, { nextPageId: e.target.value || undefined })
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="">Stay on page / End of branch</option>
                    {project.pages
                      .filter((p) => p.id !== selectedPage.id)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          Page #{p.pageNumber} — {(p.lines[0]?.text || '').slice(0, 40)}
                        </option>
                      ))}
                  </select>
                </label>
              </div>
            )}

            {/* Footer Choices */}
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Footer Choices</h3>
                  <p className="text-xs text-slate-500">
                    Configure consequence pages, merge-back, cost/effects, locks, hidden choices, and delayed later-page branching.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addChoice}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Choice
                </button>
              </div>

              {selectedPage.choices.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">
                  No choices on this page. Player can tap through lines to continue or merge back.
                </p>
              ) : (
                <div className="space-y-4">
                  {selectedPage.choices.map((ch, cIdx) => (
                    <div
                      key={ch.id}
                      className="p-3.5 border border-slate-200 rounded-xl bg-white space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-500">
                          Choice {cIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updatePage(selectedPage.id, {
                              choices: selectedPage.choices.filter((item) => item.id !== ch.id),
                            })
                          }
                          className="text-xs text-red-600 hover:text-red-800 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete Choice
                        </button>
                      </div>

                      <input
                        type="text"
                        value={ch.label}
                        onChange={(e) => updateChoice(ch.id, { label: e.target.value })}
                        placeholder="Choice button text"
                        className="w-full px-3 py-2 text-sm font-medium bg-white border border-slate-300 rounded-lg"
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <label className="block space-y-1">
                          <span className="text-xs font-semibold text-slate-700">
                            Routing Mode
                          </span>
                          <select
                            value={ch.isConsequenceFlow ? 'consequence' : 'direct'}
                            onChange={(e) =>
                              updateChoice(ch.id, {
                                isConsequenceFlow: e.target.value === 'consequence',
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                          >
                            <option value="direct">Direct to Target Page</option>
                            <option value="consequence">
                              Consequence Page → Merge Back
                            </option>
                          </select>
                        </label>

                        {!ch.isConsequenceFlow ? (
                          <label className="block space-y-1">
                            <span className="text-xs font-semibold text-slate-700">
                              Target Page
                            </span>
                            <select
                              value={ch.targetPageId}
                              onChange={(e) =>
                                updateChoice(ch.id, { targetPageId: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                            >
                              {project.pages.map((p) => (
                                <option key={p.id} value={p.id}>
                                  Page #{p.pageNumber} — {(p.lines[0]?.text || '').slice(0, 32)}
                                </option>
                              ))}
                            </select>
                          </label>
                        ) : (
                          <>
                            <label className="block space-y-1">
                              <span className="text-xs font-semibold text-slate-700">
                                1. Consequence Page
                              </span>
                              <select
                                value={ch.consequencePageId || ''}
                                onChange={(e) =>
                                  updateChoice(ch.id, { consequencePageId: e.target.value })
                                }
                                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                              >
                                <option value="">Select consequence page...</option>
                                {project.pages.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    Page #{p.pageNumber} — {(p.lines[0]?.text || '').slice(0, 30)}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="block space-y-1 md:col-span-2">
                              <span className="text-xs font-semibold text-slate-700">
                                2. Merge Back To Original / Next Page (optional)
                              </span>
                              <select
                                value={ch.mergeBackPageId || ''}
                                onChange={(e) =>
                                  updateChoice(ch.id, {
                                    mergeBackPageId: e.target.value || undefined,
                                  })
                                }
                                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                              >
                                <option value="">Do not merge back (branch permanently)</option>
                                {project.pages.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    Page #{p.pageNumber} — {(p.lines[0]?.text || '').slice(0, 32)}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </>
                        )}
                      </div>

                      <EffectListEditor
                        effects={ch.effects}
                        project={project}
                        onChange={(effects) => updateChoice(ch.id, { effects })}
                      />

                      <div className="grid grid-cols-1 gap-3 pt-2 border-t border-slate-100">
                        <ConditionEditor
                          label="Lock Choice When (shows locked, unclickable)"
                          condition={ch.lockCondition}
                          project={project}
                          onChange={(lockCondition) => updateChoice(ch.id, { lockCondition })}
                        />
                        {ch.lockCondition && (
                          <input
                            type="text"
                            value={ch.lockReason || ''}
                            onChange={(e) => updateChoice(ch.id, { lockReason: e.target.value })}
                            placeholder="Optional lock reason shown to player"
                            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                          />
                        )}
                        <ConditionEditor
                          label="Disappear / Hide Choice When (hidden completely)"
                          condition={ch.hideCondition}
                          project={project}
                          onChange={(hideCondition) => updateChoice(ch.id, { hideCondition })}
                        />
                      </div>

                      {/* Delayed Later-Page Redirects */}
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-700">
                            Delayed / Conditional Page Redirects (later-page echoes)
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const newDr: DelayedRedirect = {
                                id: uid('dr'),
                                condition: {
                                  source: 'choice_made',
                                  targetId: selectedPage.choices[0]?.id || ch.id,
                                  op: 'eq',
                                  value: true,
                                },
                                targetPageId: project.pages[0]?.id || selectedPage.id,
                              };
                              updateChoice(ch.id, {
                                delayedRedirects: [...ch.delayedRedirects, newDr],
                              });
                            }}
                            className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 rounded hover:bg-slate-50"
                          >
                            + Add Redirect Rule
                          </button>
                        </div>

                        {ch.delayedRedirects.map((dr, drIdx) => (
                          <div
                            key={dr.id}
                            className="p-2.5 bg-red-50/50 border border-red-200 rounded-lg space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-red-900">
                                Override Destination If Condition Matches
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateChoice(ch.id, {
                                    delayedRedirects: ch.delayedRedirects.filter(
                                      (_, i) => i !== drIdx,
                                    ),
                                  })
                                }
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <ConditionEditor
                              label="If Earlier Choice / State"
                              condition={dr.condition}
                              project={project}
                              onChange={(cond) => {
                                if (!cond) return;
                                const next = [...ch.delayedRedirects];
                                next[drIdx] = { ...next[drIdx], condition: cond };
                                updateChoice(ch.id, { delayedRedirects: next });
                              }}
                            />
                            <label className="block space-y-1">
                              <span className="text-[11px] font-semibold text-slate-700">
                                Redirect Instead To Page
                              </span>
                              <select
                                value={dr.targetPageId}
                                onChange={(e) => {
                                  const next = [...ch.delayedRedirects];
                                  next[drIdx] = { ...next[drIdx], targetPageId: e.target.value };
                                  updateChoice(ch.id, { delayedRedirects: next });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                              >
                                {project.pages.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    Page #{p.pageNumber} — {(p.lines[0]?.text || '').slice(0, 35)}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600">
                            Choice Tone Hint
                          </span>
                          <select
                            value={ch.toneHint || 'None'}
                            onChange={(e) =>
                              updateChoice(ch.id, {
                                toneHint: e.target.value as ChoiceToneHint,
                              })
                            }
                            className="w-full px-2 py-1.5 text-xs bg-white border border-slate-300 rounded"
                          >
                            <option value="None">None (Blind)</option>
                            <option value="Populist">Populist</option>
                            <option value="Hawkish">Hawkish</option>
                            <option value="Constitutional">Constitutional</option>
                            <option value="Pragmatic">Pragmatic</option>
                            <option value="Covert">Covert</option>
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600">
                            Echo Fallout Delay (pages)
                          </span>
                          <input
                            type="number"
                            min={0}
                            max={20}
                            value={ch.echoDelayPages ?? 0}
                            onChange={(e) =>
                              updateChoice(ch.id, {
                                echoDelayPages: Number(e.target.value) || undefined,
                              })
                            }
                            className="w-full px-2 py-1.5 text-xs bg-white border border-slate-300 rounded font-mono-tabular"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600">
                            Echo Headline
                          </span>
                          <input
                            type="text"
                            value={ch.echoHeadline || ''}
                            onChange={(e) =>
                              updateChoice(ch.id, { echoHeadline: e.target.value })
                            }
                            placeholder="Later leak headline..."
                            className="w-full px-2 py-1.5 text-xs bg-white border border-slate-300 rounded"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                        <label className="flex items-center justify-between gap-1 px-2 py-1 bg-slate-50 border border-slate-200 rounded">
                          <span>Auth</span>
                          <input
                            type="number"
                            min={-20}
                            max={20}
                            value={ch.compassShift?.authority ?? 0}
                            onChange={(e) =>
                              updateChoice(ch.id, {
                                compassShift: {
                                  authority: Number(e.target.value) || 0,
                                  market: ch.compassShift?.market ?? 0,
                                  reform: ch.compassShift?.reform ?? 0,
                                },
                              })
                            }
                            className="w-12 px-1 py-0.5 text-right bg-white border border-slate-300 rounded font-mono-tabular"
                          />
                        </label>
                        <label className="flex items-center justify-between gap-1 px-2 py-1 bg-slate-50 border border-slate-200 rounded">
                          <span>Market</span>
                          <input
                            type="number"
                            min={-20}
                            max={20}
                            value={ch.compassShift?.market ?? 0}
                            onChange={(e) =>
                              updateChoice(ch.id, {
                                compassShift: {
                                  authority: ch.compassShift?.authority ?? 0,
                                  market: Number(e.target.value) || 0,
                                  reform: ch.compassShift?.reform ?? 0,
                                },
                              })
                            }
                            className="w-12 px-1 py-0.5 text-right bg-white border border-slate-300 rounded font-mono-tabular"
                          />
                        </label>
                        <label className="flex items-center justify-between gap-1 px-2 py-1 bg-slate-50 border border-slate-200 rounded">
                          <span>Reform</span>
                          <input
                            type="number"
                            min={-20}
                            max={20}
                            value={ch.compassShift?.reform ?? 0}
                            onChange={(e) =>
                              updateChoice(ch.id, {
                                compassShift: {
                                  authority: ch.compassShift?.authority ?? 0,
                                  market: ch.compassShift?.market ?? 0,
                                  reform: Number(e.target.value) || 0,
                                },
                              })
                            }
                            className="w-12 px-1 py-0.5 text-right bg-white border border-slate-300 rounded font-mono-tabular"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Story Audit & Analytics Modal */}
      {auditOpen && auditReport && (
        <div
          onClick={() => setAuditOpen(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 p-6 space-y-4 max-h-[85vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Story Debugger &amp; Branch Analytics
                </h3>
                <p className="text-xs text-slate-500">
                  Automatic dead-end scan, broken link detector, and author word telemetry.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAuditOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="text-[11px] text-slate-500">Total Pages</div>
                <div className="font-mono-tabular text-lg font-bold">{auditReport.totalPages}</div>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="text-[11px] text-slate-500">Total Words</div>
                <div className="font-mono-tabular text-lg font-bold">{auditReport.totalWords}</div>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="text-[11px] text-slate-500">Est. Playtime</div>
                <div className="font-mono-tabular text-lg font-bold">
                  {auditReport.estimatedMinutes} min
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 border border-slate-200 rounded-xl bg-slate-50">
                <strong className="text-slate-900">Unreachable Pages:</strong>{' '}
                {auditReport.unreachablePageNumbers.length === 0
                  ? 'None (all pages reachable from start)'
                  : auditReport.unreachablePageNumbers.map((n) => `#${n}`).join(', ')}
              </div>
              <div className="p-3 border border-slate-200 rounded-xl bg-slate-50">
                <strong className="text-slate-900">Dead-End / Finale Pages:</strong>{' '}
                {auditReport.deadEndPageNumbers.length === 0
                  ? 'None'
                  : auditReport.deadEndPageNumbers.map((n) => `#${n}`).join(', ')}
              </div>
              <div className="p-3 border border-slate-200 rounded-xl bg-slate-50">
                <strong className="text-slate-900">Broken Links:</strong>{' '}
                {auditReport.brokenTargets.length === 0
                  ? 'Zero broken targets found'
                  : auditReport.brokenTargets
                      .map((b) => `Page #${b.pageNumber}: ${b.detail}`)
                      .join(' · ')}
              </div>
              <div className="p-3 border border-slate-200 rounded-xl bg-slate-50">
                <strong className="text-slate-900">Unused Hidden Variables:</strong>{' '}
                {auditReport.unusedVariableNames.length === 0
                  ? 'All variables are wired'
                  : auditReport.unusedVariableNames.join(', ')}
              </div>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-slate-800">Cast Line Distribution</h4>
              <div className="max-h-40 overflow-y-auto space-y-1">
                {auditReport.characterLineCounts.map((c) => (
                  <div
                    key={c.name}
                    className="flex items-center justify-between text-xs px-2.5 py-1 bg-slate-50 rounded"
                  >
                    <span>{c.name}</span>
                    <span className="font-mono-tabular font-bold">{c.lines} lines</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
