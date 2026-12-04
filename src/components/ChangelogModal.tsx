import React, { useEffect, useState } from 'react';
import { History, X } from 'lucide-react';
import { CHANGELOG_ENTRIES, ChangelogCategory } from '../game/changelogData';

interface ChangelogModalProps {
  onClose: () => void;
}

const FILTER_OPTIONS: Array<{ id: ChangelogCategory; label: string }> = [
  { id: 'all', label: '全部版本' },
  { id: 'dashboard', label: '儀表與介面' },
  { id: 'ai', label: '路人與行為樹' },
  { id: 'engine', label: '3A 引擎與優化' },
  { id: 'world', label: '開放世界地圖' },
];

export const ChangelogModal: React.FC<ChangelogModalProps> = ({ onClose }) => {
  const [filter, setFilter] = useState<ChangelogCategory>('all');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const entries =
    filter === 'all'
      ? CHANGELOG_ENTRIES
      : CHANGELOG_ENTRIES.filter((entry) => entry.category === filter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060911]/88 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="changelog-modal-title"
        className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[#0b111c] border border-amber-400/35 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <h2
                id="changelog-modal-title"
                className="text-lg font-black text-white font-display tracking-wide"
              >
                布袋風雲 · 更新日誌
              </h2>
              <p className="text-xs text-slate-400">
                最新版本：{CHANGELOG_ENTRIES[0].version}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉更新日誌"
            className="h-9 w-9 rounded-lg bg-[#080c14] hover:bg-slate-800 border border-white/15 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-white/10 flex items-center gap-1.5 flex-wrap bg-[#080c14]/70">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`h-8 px-3 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                filter === opt.id
                  ? 'bg-amber-400 border-amber-300 text-slate-950'
                  : 'bg-[#0b111c] border-white/12 text-slate-300 hover:text-white hover:border-white/25'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {entries.map((entry, idx) => (
            <section
              key={entry.version}
              className={idx > 0 ? 'pt-5 border-t border-white/10' : ''}
            >
              <div className="flex items-baseline justify-between gap-3 flex-wrap">
                <h3 className="text-sm font-black text-amber-300">{entry.version}</h3>
                <span className="text-[11px] text-slate-400 font-mono-num">{entry.date}</span>
              </div>
              <ul className="mt-2.5 space-y-2 text-xs text-slate-200 leading-relaxed">
                {entry.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-xs bg-amber-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
