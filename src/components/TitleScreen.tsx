import React, { useState } from 'react';
import {
  Box,
  ChevronDown,
  ChevronUp,
  Cloud,
  HardDrive,
  Monitor,
  Play,
  RotateCcw,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  X,
} from 'lucide-react';
import { CloudUserSummary, PlatformMode, SaveSlotId, SaveSlotSummary, TimeOfDay } from '../types/game';
import { CHANGELOG_ENTRIES } from '../game/changelogData';
import { ChangelogModal } from './ChangelogModal';
import { SaveSlotsPanel } from './SaveSlotsPanel';

interface TitleScreenProps {
  platform: PlatformMode;
  timeOfDay: TimeOfDay;
  saveSlots: SaveSlotSummary[];
  cloudUser: CloudUserSummary | null;
  cloudSyncing: boolean;
  authError?: string | null;
  hasSeenUpdateLog?: boolean;
  onOpenUpdateLog?: () => void;
  onSelectPlatform: (mode: PlatformMode) => void;
  onSelectTimeOfDay: (tod: TimeOfDay) => void;
  onStart: () => void;
  onContinueSaved: () => void;
  onLoadSlot: (slotId: SaveSlotId) => void;
  onDeleteSlot: (slotId: SaveSlotId) => void;
  onSignInGoogle: () => void;
  onSignOutGoogle: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  platform,
  timeOfDay,
  saveSlots,
  cloudUser,
  cloudSyncing,
  authError,
  hasSeenUpdateLog = true,
  onOpenUpdateLog,
  onSelectPlatform,
  onSelectTimeOfDay,
  onStart,
  onContinueSaved,
  onLoadSlot,
  onDeleteSlot,
  onSignInGoogle,
  onSignOutGoogle,
}) => {
  const [showOlderLogs, setShowOlderLogs] = useState(false);
  const [showFullChangelog, setShowFullChangelog] = useState(false);
  const [showSaveManager, setShowSaveManager] = useState(false);
  const latestSave = saveSlots[0] ?? null;

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between bg-gradient-to-r from-[#060911]/92 via-[#060911]/60 to-[#060911]/25 p-5 sm:p-8 md:p-12 overflow-y-auto">
      <div aria-hidden="true" className="budai-title-glow" />
      {/* Top Location Line (Zero-pill clean typography) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs sm:text-sm font-medium tracking-wider text-amber-400">
          嘉義縣 1:1 全境 (77.2 × 42.5km) · 布袋魚市 · 東石碼頭 · 故宮南院 · 太保高鐵 · 嘉義噴水圓環 · 曾文水庫 · 阿里山 860m
        </div>
        <div className="flex items-center gap-1.5 bg-[#0b111c]/92 border border-white/15 p-1 rounded-lg">
          {(['sunset', 'noon', 'night'] as TimeOfDay[]).map((tod) => (
            <button
              key={tod}
              onClick={() => onSelectTimeOfDay(tod)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                timeOfDay === tod
                  ? 'bg-amber-400 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tod === 'sunset' ? '黃金夕陽' : tod === 'noon' ? '海風正午' : '港灣霓虹夜'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Split: Left Title & Launch Controls + Right Visible Update Changelog */}
      <div className="my-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 py-4">
        <div className="max-w-2xl flex flex-col gap-5">
          {/* Bespoke GTA-inspired Inline SVG Title Lockup */}
          <div>
            <svg
              viewBox="0 0 650 132"
              className="w-full max-w-[500px] h-auto drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]"
              aria-label="布袋風雲 BUDAI COAST"
            >
              <defs>
                <linearGradient id="budaiGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="55%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#ea580c" />
                </linearGradient>
              </defs>
              <text
                x="4"
                y="72"
                fill="#ffffff"
                stroke="#090d16"
                strokeWidth="8"
                paintOrder="stroke"
                style={{
                  fontFamily: '"Noto Sans TC", sans-serif',
                  fontWeight: 900,
                  fontSize: '64px',
                  letterSpacing: '4px',
                }}
              >
                布袋風雲
              </text>
              <text
                x="6"
                y="118"
                fill="url(#budaiGold)"
                stroke="#090d16"
                strokeWidth="6"
                paintOrder="stroke"
                style={{
                  fontFamily: '"Chakra Petch", sans-serif',
                  fontWeight: 700,
                  fontSize: '32px',
                  letterSpacing: '2.5px',
                  fontStyle: 'italic',
                }}
              >
                BUDAI COAST · 雙主角海岸物語
              </text>
            </svg>
            <p className="text-sm sm:text-base text-slate-200 mt-3 max-w-xl leading-relaxed">
              扮演「阿海」與「小嵐」雙主角，駕馭 GLTF V8/V10 超跑縱橫 1:1 嘉義縣全境。從海平面魚塭、台灣鄉村鐵門透天聚落到海拔 860 公尺阿里山神木，體驗真實進退檔極速與打滑、動態晴雨轉場反射與海港 3D 空間音場，推進全 24 章 GTA6 式主線物語。
            </p>
          </div>

          {/* 3-Tier Graphics Selector: Desktop Ultra (Primary), Tablet HD, Mobile Smooth */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl">
            <button
              onClick={() => onSelectPlatform('desktop')}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                platform === 'desktop'
                  ? 'bg-[#0e1628] border-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.16)]'
                  : 'bg-[#0a101b]/90 border-white/12 hover:border-white/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold text-sm text-white">
                  <Monitor className="w-4 h-4 text-amber-400" />
                  電腦旗艦 3A
                </span>
                {platform === 'desktop' && (
                  <span className="text-[11px] font-bold text-amber-400">主力推薦</span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-1.5 leading-snug">
                60FPS 鎖幀硬體 MSAA、幾何合併極速渲染、台灣國產街車與雙側高架交流道
              </p>
            </button>

            <button
              onClick={() => onSelectPlatform('tablet')}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                platform === 'tablet'
                  ? 'bg-[#0e1628] border-sky-400 shadow-[0_0_24px_rgba(56,189,248,0.16)]'
                  : 'bg-[#0a101b]/90 border-white/12 hover:border-white/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold text-sm text-white">
                  <Tablet className="w-4 h-4 text-sky-400" />
                  平板均衡高畫質
                </span>
                {platform === 'tablet' && (
                  <span className="text-[11px] font-bold text-sky-400">已選擇</span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-1.5 leading-snug">
                1.5x 銳利解析、中距離高畫質陰影、寬螢幕觸控踏板與高密度街景
              </p>
            </button>

            <button
              onClick={() => onSelectPlatform('mobile')}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                platform === 'mobile'
                  ? 'bg-[#0e1628] border-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.16)]'
                  : 'bg-[#0a101b]/90 border-white/12 hover:border-white/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold text-sm text-white">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  手機流暢觸控
                </span>
                {platform === 'mobile' && (
                  <span className="text-[11px] font-bold text-emerald-400">已選擇</span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-1.5 leading-snug">
                60fps 動態空間回收、大尺寸虛擬方向盤與觸控撬鎖/破窗偷車
              </p>
            </button>
          </div>

          {/* Primary Start CTA */}
          <div className="flex flex-wrap items-center gap-3">
            {latestSave ? (
              <>
                <button
                  data-continue="true"
                  onClick={onContinueSaved}
                  className="h-12 px-7 rounded-xl bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-400 hover:brightness-105 text-slate-950 font-black text-base tracking-wide flex items-center gap-2.5 shadow-[0_10px_28px_rgba(16,185,129,0.3)] cursor-pointer transition-transform active:scale-95"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>
                    繼續進度（第 {latestSave.storyChapter} 章 · ${latestSave.cash.toLocaleString()}）
                  </span>
                </button>

                <button
                  data-start="true"
                  onClick={onStart}
                  className="h-12 px-5 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 hover:brightness-105 text-slate-950 font-black text-sm tracking-wide flex items-center gap-2 shadow-[0_8px_22px_rgba(245,158,11,0.25)] cursor-pointer transition-transform active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>新遊戲</span>
                </button>
              </>
            ) : (
              <button
                data-start="true"
                onClick={onStart}
                className="h-12 px-8 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 hover:brightness-105 text-slate-950 font-black text-base tracking-wide flex items-center gap-2.5 shadow-[0_10px_28px_rgba(245,158,11,0.3)] cursor-pointer transition-transform active:scale-95"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>進入布袋鎮（單人模式）</span>
              </button>
            )}

            <button
              type="button"
              data-save-manager="true"
              onClick={() => setShowSaveManager(true)}
              className={`h-12 px-4 rounded-xl bg-[#0b111c]/95 hover:bg-slate-800 border text-sm font-bold flex items-center gap-2 cursor-pointer ${
                cloudUser
                  ? 'border-sky-400/50 text-sky-200'
                  : 'border-white/15 text-slate-200'
              }`}
            >
              {cloudUser ? (
                <Cloud className="w-4 h-4 text-sky-400" />
              ) : (
                <HardDrive className="w-4 h-4 text-emerald-400" />
              )}
              <span>
                {cloudUser
                  ? `雲端存檔 (${saveSlots.length})`
                  : saveSlots.length > 0
                    ? `存檔紀錄 (${saveSlots.length})`
                    : '雲端 / 存檔'}
              </span>
            </button>

            <button
              onClick={() =>
                onSelectTimeOfDay(
                  timeOfDay === 'sunset' ? 'noon' : timeOfDay === 'noon' ? 'night' : 'sunset'
                )
              }
              className="h-12 px-4 rounded-xl bg-[#0b111c]/95 hover:bg-slate-800 border border-white/15 text-slate-200 text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sun className="w-4 h-4 text-amber-400" />
              <span>切換天色</span>
            </button>

            <button
              type="button"
              data-open-update-log="true"
              onClick={() => (onOpenUpdateLog ? onOpenUpdateLog() : setShowFullChangelog(true))}
              className={`h-12 px-4 rounded-xl bg-[#0b111c]/95 hover:bg-slate-800 border text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                hasSeenUpdateLog
                  ? 'border-white/15 text-slate-200'
                  : 'border-amber-400/55 text-amber-300'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{hasSeenUpdateLog ? '更新日誌 · 已檢視' : '更新日誌 · 新版未讀'}</span>
            </button>

          </div>
        </div>

        {/* Immediately Visible Update Changelog Panel */}
        <aside className="w-full lg:w-[370px] shrink-0 rounded-2xl border border-amber-400/30 bg-[#0b111c]/92 p-4 shadow-2xl text-slate-100">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-black tracking-wide text-white">更新日誌 · Update Log</h2>
            </div>
            <span className="text-[11px] font-bold text-amber-300">{CHANGELOG_ENTRIES[0].version}</span>
          </div>

          <div className="mt-3 space-y-3 max-h-[260px] lg:max-h-[340px] overflow-y-auto pr-1">
            {(showOlderLogs ? CHANGELOG_ENTRIES : [CHANGELOG_ENTRIES[0]]).map((entry) => (
              <div key={entry.version} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-300">{entry.version}</span>
                  <span className="text-[11px] text-slate-400">{entry.date}</span>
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

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setShowOlderLogs((v) => !v)}
              className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/10 bg-slate-900/80 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              {showOlderLogs ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>收起舊版紀錄</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>展開歷史更新</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => (onOpenUpdateLog ? onOpenUpdateLog() : setShowFullChangelog(true))}
              className="px-3 rounded-lg border border-amber-400/35 bg-amber-500/10 py-1.5 text-[11px] font-bold text-amber-300 hover:bg-amber-500/20 cursor-pointer shrink-0 whitespace-nowrap"
            >
              完整檢視
            </button>
          </div>
        </aside>
      </div>

      {/* Single Flat Control-Hint Line */}
      <div className="text-xs text-slate-300 tracking-wide">
        {platform === 'desktop'
          ? 'WASD 駕駛移動 · V 高空切主角 · Tab/Q 工具輪 · R 車載電台 · F5 快速存檔 · L 多人連線 · F 上下車/偷車 · E 互動/拍照 · M 地圖'
          : '左下虛擬搖桿轉向 · 右下油門/煞車/氮氣加速 · 上方選單可保存進度、切換工具輪、電台、多人連線與地圖'}
      </div>

      {/* Save Slots & Google Cloud Sync Modal */}
      {showSaveManager && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060911]/88 p-4">
          <div className="w-full max-w-lg bg-[#0f172a] border border-white/15 rounded-2xl p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div>
                <div className="text-[11px] font-bold tracking-wider text-amber-400 uppercase">
                  SAVE DATA · 存檔管理
                </div>
                <h2 className="text-lg font-black text-white mt-0.5">本機與 Google 雲端進度</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSaveManager(false)}
                aria-label="關閉存檔管理"
                className="h-9 w-9 rounded-lg bg-[#080c14] hover:bg-slate-800 border border-white/15 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <SaveSlotsPanel
              mode="title"
              saveSlots={saveSlots}
              cloudUser={cloudUser}
              cloudSyncing={cloudSyncing}
              authError={authError}
              onLoadSlot={(slotId) => {
                setShowSaveManager(false);
                onLoadSlot(slotId);
              }}
              onDeleteSlot={onDeleteSlot}
              onSignInGoogle={onSignInGoogle}
              onSignOutGoogle={onSignOutGoogle}
            />
          </div>
        </div>
      )}
      {showFullChangelog && (
        <ChangelogModal onClose={() => setShowFullChangelog(false)} />
      )}
    </div>
  );
};
