import React, { useState } from 'react';
import { BookOpen, Download, FileCode2, FileJson, Upload } from 'lucide-react';
import { GameProject } from '../types/game';
import { buildStandaloneHtml } from '../utils/exportHtml';
import { buildStoryBibleHtml } from '../utils/proceduralGenerators';
import { uid } from '../utils/storage';

interface DivisionExportsProps {
  project: GameProject;
  onImportProject: (imported: GameProject) => void;
}

export const DivisionExports: React.FC<DivisionExportsProps> = ({
  project,
  onImportProject,
}) => {
  const [exporting, setExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const downloadBlob = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportHtml = async () => {
    setExporting(true);
    setStatusMessage(null);
    try {
      const html = await buildStandaloneHtml(project);
      const slug = (project.name || 'political-game')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      downloadBlob(html, `${slug || 'political-game'}.html`, 'text/html;charset=utf-8');
      setStatusMessage(
        'Standalone offline HTML file generated and downloaded with embedded seals, flags, area photos, icons, and engine.',
      );
    } finally {
      setExporting(false);
    }
  };

  const handleExportStoryBible = () => {
    const html = buildStoryBibleHtml(project);
    const slug = (project.name || 'story-bible')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    downloadBlob(html, `${slug || 'story-bible'}-script.html`, 'text/html;charset=utf-8');
    setStatusMessage('Printable Story Bible & Script downloaded (open in browser to print/save as PDF).');
  };

  const handleExportJson = () => {
    const slug = (project.name || 'project')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    downloadBlob(
      JSON.stringify(project, null, 2),
      `${slug || 'project'}.chancery.json`,
      'application/json',
    );
    setStatusMessage('Project backup (.chancery.json) downloaded.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as GameProject;
      if (!parsed.pages || !parsed.variables) {
        setStatusMessage('Invalid project file.');
        return;
      }
      onImportProject({
        ...parsed,
        id: uid('proj'),
        deletedAt: null,
        updatedAt: Date.now(),
      });
      setStatusMessage(`Imported "${parsed.name || 'Untitled'}" offline.`);
    } catch {
      setStatusMessage('Could not parse project JSON.');
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <FileCode2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Export Standalone Offline HTML Game
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Bundles your entire story graph, characters, institutions, seals, flags, custom header theme, variables, pop-ups, contracts, codex, statecraft, and local saves into one self-contained <span className="font-mono-tabular">.html</span> file that runs anywhere completely offline.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {[
            ['Pages', project.pages.length],
            ['Characters', project.characters.length],
            ['Pop-ups', project.popups.length],
            ['Codex Entries', project.codexEntries.length],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className="p-3 bg-slate-50 border border-slate-200 rounded-lg"
            >
              <div className="text-[11px] text-slate-500">{label}</div>
              <div className="font-mono-tabular text-lg font-bold text-slate-900">
                {val}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportHtml}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-800 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {exporting ? 'Bundling Offline HTML...' : 'Export HTML Game (.html)'}
          </button>

          <button
            type="button"
            onClick={handleExportStoryBible}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-50"
          >
            <BookOpen className="w-4 h-4" />
            Export Printable Story Bible / Script
          </button>
        </div>

        {statusMessage && (
          <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
            {statusMessage}
          </p>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">
          Offline Project Backup & Transfer
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <FileJson className="w-4 h-4" />
            Download Project Backup (.json)
          </button>

          <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer">
            <Upload className="w-4 h-4" />
            Import Project Backup (.json)
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleImportJson}
            />
          </label>
        </div>
      </div>
    </div>
  );
};
