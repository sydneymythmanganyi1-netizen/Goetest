import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CustomIconItem } from '../types/game';
import {
  BUILTIN_ICON_LIBRARY,
  GameIcon,
  ICON_CATEGORIES,
  IconCategory,
} from '../utils/icons';

interface IconPickerModalProps {
  isOpen: boolean;
  selectedIconId?: string;
  customIcons?: CustomIconItem[];
  onSelect: (iconId: string) => void;
  onClose: () => void;
  title?: string;
}

export const IconPickerModal: React.FC<IconPickerModalProps> = ({
  isOpen,
  selectedIconId,
  customIcons = [],
  onSelect,
  onClose,
  title = 'Pick an Icon',
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | 'Custom' | IconCategory>('All');

  const filteredBuiltin = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BUILTIN_ICON_LIBRARY.filter((ic) => {
      if (category === 'Custom') return false;
      if (category !== 'All' && ic.category !== category) return false;
      if (q && !ic.label.toLowerCase().includes(q) && !ic.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [query, category]);

  const filteredCustom = useMemo(() => {
    if (category !== 'All' && category !== 'Custom') return [];
    const q = query.trim().toLowerCase();
    return customIcons.filter(
      (ci) => !q || ci.name.toLowerCase().includes(q),
    );
  }, [customIcons, query, category]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 p-5 space-y-4 max-h-[85vh] flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">
              {BUILTIN_ICON_LIBRARY.length + customIcons.length} icons available offline — tap any icon to select.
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

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search icons (e.g. shield, justice, coin, crown, press, spy)..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          />
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory('All')}
            className={`min-h-[38px] px-2.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
              category === 'All'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All ({BUILTIN_ICON_LIBRARY.length})
          </button>
          {customIcons.length > 0 && (
            <button
              type="button"
              onClick={() => setCategory('Custom')}
              className={`min-h-[38px] px-2.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                category === 'Custom'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Designed &amp; Uploaded ({customIcons.length})
            </button>
          )}
          {ICON_CATEGORIES.map((cat) => {
            const count = BUILTIN_ICON_LIBRARY.filter((i) => i.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[38px] px-2.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Icon Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5 pr-1">
          {filteredCustom.map((ci) => {
            const active = selectedIconId === ci.id;
            return (
              <button
                key={ci.id}
                type="button"
                onClick={() => {
                  onSelect(ci.id);
                  onClose();
                }}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <img
                  src={ci.imageUrl}
                  alt={ci.name}
                  className="w-7 h-7 object-cover rounded"
                />
                <span className="text-[11px] font-medium truncate w-full text-center">
                  {ci.name}
                </span>
              </button>
            );
          })}

          {filteredBuiltin.map((ic) => {
            const active = selectedIconId === ic.id;
            return (
              <button
                key={ic.id}
                type="button"
                onClick={() => {
                  onSelect(ic.id);
                  onClose();
                }}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <GameIcon iconId={ic.id} className="w-6 h-6" />
                <span className="text-[11px] font-medium truncate w-full text-center">
                  {ic.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
