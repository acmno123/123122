import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Eye,
  Gauge,
  History,
  Navigation,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CHANGELOG_ENTRIES,
  ChangelogCategory,
  LATEST_UPDATE_LOG_HIGHLIGHTS,
  LATEST_UPDATE_LOG_VERSION,
} from '../game/changelogData';

interface UpdateLogModalProps {
  hasSeen: boolean;
  onConfirmSeen: () => void;
  onClose: () => void;
}

const SECTION_ICONS: Record<'physics' | 'cockpit' | 'traffic' | 'graphics', React.ReactNode> = {
  physics: <Gauge className="w-4 h-4 text-amber-400 shrink-0" />,
  cockpit: <Eye className="w-4 h-4 text-sky-400 shrink-0" />,
  traffic: <Navigation className="w-4 h-4 text-emerald-400 shrink-0" />,
  graphics: <Cpu className="w-4 h-4 text-violet-400 shrink-0" />,
};

const CATEGORY_TABS: Array<{ id: ChangelogCategory; label: string }> = [
  { id: 'all', label: '全部版本' },
  { id: 'ai', label: '車流與 AI' },
  { id: 'engine', label: '物理與引擎' },
  { id: 'dashboard', label: '駕駛室與介面' },
  { id: 'world', label: '地圖與世界' },
];

export const UpdateLogModal: React.FC<UpdateLogModalProps> = ({
  hasSeen,
  onConfirmSeen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'highlights' | 'history'>('highlights');
  const [historyFilter, setHistoryFilter] = useState<ChangelogCategory>('all');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onConfirmSeen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onConfirmSeen]);

  const filteredHistory =
    historyFilter === 'all'
      ? CHANGELOG_ENTRIES
      : CHANGELOG_ENTRIES.filter((entry) => entry.category === historyFilter);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-log-title"
      data-update-log-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onConfirmSeen();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060911]/88 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-white/15 bg-[#0b111c] text-slate-100 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 sm:px-6 py-4 bg-[#080c14]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold tracking-wider uppercase">
              <span className="text-amber-400">BUDAI COAST · UPDATE LOG</span>
              <span className="text-slate-600">/</span>
              <span className="text-slate-300 font-mono-num">{LATEST_UPDATE_LOG_VERSION}</span>
              <span className="text-slate-600">·</span>
              <span
                data-update-log-status={hasSeen ? 'seen' : 'unseen'}
                className={hasSeen ? 'text-emerald-400' : 'text-amber-300'}
              >
                {hasSeen ? '已檢視過此版本' : '最新版本未檢視'}
              </span>
            </div>
            <h2
              id="update-log-title"
              className="mt-1 text-lg sm:text-xl font-black text-white tracking-tight font-display"
            >
              旗艦技術更新日誌 · 物理、駕駛室、車流 AI 與畫質優化
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉更新日誌"
            className="h-9 w-9 shrink-0 rounded-lg border border-white/15 bg-[#0f172a] hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 sm:px-6 py-2.5 bg-[#0b111c]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('highlights')}
              className={`h-8 px-3.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'highlights'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-[#080c14] text-slate-300 border border-white/12 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>技術重點總覽</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`h-8 px-3.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'history'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-[#080c14] text-slate-300 border border-white/12 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>完整更新紀錄 ({CHANGELOG_ENTRIES.length})</span>
            </button>
          </div>

          {activeTab === 'history' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHistoryFilter(tab.id)}
                  className={`h-7 px-2.5 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    historyFilter === tab.id
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                      : 'bg-[#080c14] text-slate-400 border border-white/10 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
          {activeTab === 'highlights' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {LATEST_UPDATE_LOG_HIGHLIGHTS.map((section) => (
                <section
                  key={section.id}
                  className="rounded-xl border border-white/10 bg-[#080c14] p-4 flex flex-col gap-2.5"
                >
                  <div className="flex items-start gap-2.5 border-b border-white/8 pb-2.5">
                    <div className="mt-0.5">{SECTION_ICONS[section.id]}</div>
                    <div className="min-w-0">
                      <div
                        className={`text-[10px] font-bold tracking-widest uppercase ${section.accentClass}`}
                      >
                        {section.badge}
                      </div>
                      <h3 className="text-sm font-black text-white mt-0.5 leading-snug">
                        {section.title}
                      </h3>
                    </div>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                    {section.points.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-slate-500" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((entry) => (
                <div
                  key={entry.version}
                  className="rounded-xl border border-white/10 bg-[#080c14] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-2">
                    <span className="text-sm font-black text-amber-300">{entry.version}</span>
                    <span className="text-[11px] font-mono-num text-slate-400">{entry.date}</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed">
                    {entry.items.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-amber-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 sm:px-6 py-3.5 bg-[#080c14]">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${hasSeen ? 'text-emerald-400' : 'text-amber-400'}`}
            />
            <span>
              {hasSeen
                ? `已儲存檢視狀態（${LATEST_UPDATE_LOG_VERSION}），可隨時從主選單再次開啟`
                : `確認後將儲存 ${LATEST_UPDATE_LOG_VERSION} 已檢視狀態，下次啟動不再自動彈出`}
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {hasSeen && (
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 rounded-xl border border-white/15 bg-[#0f172a] hover:bg-slate-800 text-slate-200 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                關閉視窗
              </button>
            )}
            <button
              type="button"
              data-confirm-update-log="true"
              onClick={onConfirmSeen}
              className="h-10 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black tracking-wide whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {hasSeen ? '完成檢視' : '我已了解 · 標記已讀'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
