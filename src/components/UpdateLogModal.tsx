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
  UPDATE_LOG_METRICS,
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

const SECTION_BORDER_TONE: Record<'physics' | 'cockpit' | 'traffic' | 'graphics', string> = {
  physics: 'border-amber-400/25 hover:border-amber-400/50',
  cockpit: 'border-sky-400/25 hover:border-sky-400/50',
  traffic: 'border-emerald-400/25 hover:border-emerald-400/50',
  graphics: 'border-violet-400/25 hover:border-violet-400/50',
};

const CATEGORY_TABS: Array<{ id: ChangelogCategory; label: string }> = [
  { id: 'all', label: '全部版本' },
  { id: 'world', label: '嘉義縣版圖' },
  { id: 'engine', label: '物理與引擎' },
  { id: 'ai', label: '車流與 AI' },
  { id: 'dashboard', label: '駕駛室與介面' },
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050810]/92 p-4"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-amber-400/30 bg-[#090f1b] text-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Top Hero Header */}
        <div className="relative border-b border-white/10 px-5 sm:px-6 py-4 bg-gradient-to-r from-[#080d18] via-[#0e1729] to-[#080d18]">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold tracking-wider uppercase">
                <span className="text-amber-400">BUDAI COAST × CHIAYI COUNTY · RELEASE NOTES</span>
                <span className="text-slate-600">/</span>
                <span className="text-sky-300 font-mono-num font-black">{LATEST_UPDATE_LOG_VERSION}</span>
                <span className="text-slate-600">·</span>
                <span
                  data-update-log-status={hasSeen ? 'seen' : 'unseen'}
                  className={hasSeen ? 'text-emerald-400' : 'text-amber-300'}
                >
                  {hasSeen ? '已檢視此版本' : '旗艦改版新上線'}
                </span>
              </div>
              <h2
                id="update-log-title"
                className="mt-1 text-lg sm:text-2xl font-black text-white tracking-tight font-display"
              >
                嘉義縣 1:1 全境版本 · 雙 GLTF 超跑、物理極速打滑與空間音場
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

          {/* 4-column Telemetry Metrics Strip */}
          <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {UPDATE_LOG_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="rounded-lg border border-white/10 bg-[#060a12]/90 px-3 py-2"
              >
                <div className="text-[10px] font-bold text-slate-400 tracking-wide">
                  {metric.label}
                </div>
                <div className={`mt-0.5 text-sm font-black font-mono-num ${metric.accent}`}>
                  {metric.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 sm:px-6 py-2.5 bg-[#0a101d]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('highlights')}
              className={`h-8 px-3.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'highlights'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-[#070b13] text-slate-300 border border-white/12 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{LATEST_UPDATE_LOG_VERSION} 核心突破</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`h-8 px-3.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'history'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-[#070b13] text-slate-300 border border-white/12 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>版本演進歷史 ({CHANGELOG_ENTRIES.length})</span>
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
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/45'
                      : 'bg-[#070b13] text-slate-400 border border-white/10 hover:text-slate-200'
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
                  className={`rounded-xl border bg-[#060a12] p-4 flex flex-col gap-2.5 transition-colors ${SECTION_BORDER_TONE[section.id]}`}
                >
                  <div className="flex items-start gap-2.5 border-b border-white/8 pb-2.5">
                    <div className="mt-0.5 p-1.5 rounded-lg bg-[#0d1526] border border-white/10">
                      {SECTION_ICONS[section.id]}
                    </div>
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
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-xs bg-amber-400/80" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((entry, entryIdx) => (
                <div
                  key={entry.version}
                  className={`rounded-xl border p-4 space-y-2 ${
                    entryIdx === 0
                      ? 'border-amber-400/40 bg-[#0b1322]'
                      : 'border-white/10 bg-[#060a12]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-2">
                    <div className="flex items-center gap-2">
                      {entryIdx === 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black">
                          LATEST
                        </span>
                      )}
                      <span className="text-sm font-black text-amber-300">{entry.version}</span>
                    </div>
                    <span className="text-[11px] font-mono-num text-slate-400">{entry.date}</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed">
                    {entry.items.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-xs bg-amber-400" />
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 sm:px-6 py-3.5 bg-[#070b13]">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${hasSeen ? 'text-emerald-400' : 'text-amber-400'}`}
            />
            <span>
              {hasSeen
                ? `已儲存檢視狀態（${LATEST_UPDATE_LOG_VERSION}），可隨時從主選單或暫停選單再次檢視`
                : `確認後將記錄 ${LATEST_UPDATE_LOG_VERSION} 已檢視狀態，下次進入遊戲不再自動彈出`}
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
              {hasSeen ? '完成檢視' : '開始探索嘉義縣 · 標記已讀'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
