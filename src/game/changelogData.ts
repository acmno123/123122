export type ChangelogCategory = 'all' | 'ai' | 'dashboard' | 'engine' | 'world';

export interface ChangelogEntry {
  version: string;
  date: string;
  category: Exclude<ChangelogCategory, 'all'>;
  items: string[];
}

export interface UpdateLogTechnicalSection {
  id: 'physics' | 'cockpit' | 'traffic' | 'graphics';
  badge: string;
  title: string;
  accentClass: string;
  points: string[];
}

export const LATEST_UPDATE_LOG_VERSION = 'v4.6';
export const UPDATE_LOG_SEEN_STORAGE_KEY = 'budai_coast_update_log_seen_version';

export const LATEST_UPDATE_LOG_HIGHLIGHTS: UpdateLogTechnicalSection[] = [
  {
    id: 'physics',
    badge: 'POWERTRAIN & TRANSMISSION',
    title: '車輛動態物理 · 進退檔齒比與引擎煞車',
    accentClass: 'text-amber-400',
    points: [
      '真實 4–7 速齒比與扭力帶曲線：進檔瞬間模擬離合器切斷頓挫與轉速回落，退檔觸發自動補油拉轉（Rev-Match Blip）。',
      '引擎煞車阻力模擬（engineBrakeDecelMs2）：鬆油門滑行、踩煞車降檔與低檔高轉區間施加齒比壓縮拖曳與車身俯仰重心轉移（shiftPitchImpulse）。',
      '全轉速域即時聲浪連動：Web Audio 引擎基頻、二三階諧波與排氣回壓共振緊隨 RPM 數值與點火狀態變化，支援 G 鍵切換手自排。',
    ],
  },
  {
    id: 'cockpit',
    badge: 'FIRST-PERSON COCKPIT',
    title: '第一人稱駕駛室 · 方向盤・雙指針與點火震動',
    accentClass: 'text-sky-400',
    points: [
      '全車系 3D 內室精細建模：涵蓋三幅運動方向盤、中控導航螢幕、空調出風口、動態排檔桿與 A/B/C 柱車門內飾板。',
      '雙動態指針儀表組：同步驅動轉速針（tachNeedleMesh）與時速針（speedNeedleMesh），並優化 12 點鐘方向盤標記視角。',
      '點火震動包絡曲線（evaluateEngineStartupEnvelope）：模擬繼電器卡嗒→啟動馬達拖轉→燃燒拉轉，同步驅動鏡頭、車體滾動與方向盤高頻震動。',
    ],
  },
  {
    id: 'traffic',
    badge: 'URBAN TRAFFIC AI',
    title: '路面車流優化 · 多樣車種與避障 AI',
    accentClass: 'text-emerald-400',
    points: [
      '台式街道車陣擴編至 96 輛：整合台式小黃計程車（含發光車頂燈箱）、外送／通勤機車、冷凍宅配貨卡、都會休旅 SUV 與西濱 GT 跑車。',
      '市區加權生成與主動氣泡回收：優先充實漁市、中山路、高跟鞋公園與台17幹道，並於補車時進行車道安全距離防重疊檢測。',
      '前瞻避障與變道閃避 AI（evaluateTrafficVehicleAi）：遇停靠車輛、路障或玩家阻塞時評估相鄰車道平滑繞行；遇斑馬線行人與紅燈自動煞車並點亮煞車尾燈。',
    ],
  },
  {
    id: 'graphics',
    badge: '3A RENDERING & PERF',
    title: '畫質升級與 60FPS 效能調優',
    accentClass: 'text-violet-400',
    points: [
      'BudaiCoastalShader 整合 CAS 對比自適應銳化、Ultra 模式 4x MSAA 與最高 4096 動態陰影貼圖，夜晚路燈與車燈即時照明路面。',
      '內室與外觀零件採用 BufferGeometry 合併（mergeSimpleParts）與共用材質貼圖快取，大幅削減 Draw Calls 與 VRAM 消耗。',
      '交通 AI AABB 空間剔除、預配置零 GC 陣列與 FrameProfiler 遲滯畫質調控器，確保繁華街道仍穩定維持流暢幀率。',
    ],
  },
];

export interface MinimalStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

function resolveBrowserStorage(): MinimalStorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function hasSeenUpdateLog(
  version: string = LATEST_UPDATE_LOG_VERSION,
  storage: MinimalStorageLike | null = resolveBrowserStorage()
): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(UPDATE_LOG_SEEN_STORAGE_KEY) === version;
  } catch {
    return false;
  }
}

export function markUpdateLogSeen(
  version: string = LATEST_UPDATE_LOG_VERSION,
  storage: MinimalStorageLike | null = resolveBrowserStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(UPDATE_LOG_SEEN_STORAGE_KEY, version);
    return true;
  } catch {
    return false;
  }
}

export function clearUpdateLogSeen(
  storage: MinimalStorageLike | null = resolveBrowserStorage()
): void {
  if (!storage || !storage.removeItem) return;
  try {
    storage.removeItem(UPDATE_LOG_SEEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: 'v4.6 路面車流多樣性 · 避障變道駕駛 AI · 技術更新日誌視窗',
    date: '2026-12-04',
    category: 'ai',
    items: [
      '多元台式交通車流生成：路面動態車流擴編至 96 輛，新增附車頂燈箱的「台式小黃計程車」、載箱外送機車、冷凍宅配貨卡、都會休旅 SUV 與西濱 GT 跑車，並以市區／港區權重分配與防重疊安全補車機制維持街道繁華真實感',
      '前瞻避障與變道行駛 AI：NPC 車輛能偵測前方靜止障礙、路邊停靠車輛、玩家阻擋與穿越行人；遇阻礙時自動評估 4 線道相鄰車道或 2 線道安全路幅進行轉向變道繞行，煞車時同步點亮尾燈並於路口支援綠燈左／右轉',
      '新增 UpdateLogModal 技術更新日誌視窗：遊戲啟動進入主選單自動檢查未讀版本並彈出展示車輛物理、第一人稱駕駛室、車流 AI 與畫質優化技術細節，支援一鍵標記已檢視與本機記憶狀態持久化',
    ],
  },
  {
    version: 'v4.5 進退檔引擎煞車物理 · 轉速聲浪連動 · 駕駛艙點火震動與雙動態指針',
    date: '2026-12-04',
    category: 'engine',
    items: [
      '引擎煞車物理阻力模擬：鬆油門滑行、踩煞車降檔與低檔高轉區間動態施加齒比壓縮阻力（engineBrakeDecelMs2）與換檔車身重心俯仰頓挫（shiftPitchImpulse），退檔瞬間具備顯著拖曳減速與補油拉轉手感',
      '引擎點火與轉速即時聲浪：上車與熄火重啟加入繼電器卡嗒聲→馬達壓縮拖轉→燃燒拉轉點火音效，行駛與降檔引擎煞車期間引擎基頻、諧波與排氣回壓共振皆緊密跟隨即時 RPM 數值變化',
      '第一人稱駕駛艙強化：所有四輪車、機車與快艇儀表組升級高解析雙表盤並實作轉速針與時速針（speedNeedleMesh）雙動態旋轉，三幅運動方向盤加上 12 點鐘定位標記並優化表盤視線；引擎啟動時第一人稱鏡頭、車體與方向盤同步觸發點火震動',
    ],
  },
  {
    version: 'v4.4 過場動畫任務 · 真實手自排變速 · 第一人稱駕駛艙 · 寫實車流與畫質優化',
    date: '2026-12-04',
    category: 'engine',
    items: [
      '任務電影過場動畫：接取任務、多站階段交接、差事達成與主線章節推進自動播放 2.35:1 寬銀幕多機位運鏡過場並附對白字幕與跳過鈕（Space/Enter），且播片期間自動暫停任務倒數計時',
      '互動式現場任務機制：告別單純碰點過關！支線與外送／計程車／貨運差事改為現場長按 E 卸貨點交／裝櫃／干擾海巡信標（含進度條與粒子特效）、按 H 鳴笛交貨迎客或按 E 現場拍照蒐證',
      '真實變速箱進退檔物理：實作多檔位齒比、動力扭力曲線（torqueMult）、進檔離合器瞬間降轉銜接、退檔補油拉轉與引擎煞車（engineBrakeMult）、實體升降檔音效，並支援 G 鍵切換手排與 [ / ]（或 , / .）鍵手動進退檔',
      '全車精細 3D 內室與第一人稱駕駛艙視角：所有四輪車、機車與快艇新增儀表組（含隨轉速旋轉指針）、中控導航螢幕、空調出風口、排檔桿擺動、門板與後照鏡細節，按 C 或手機選單即可切換第一人稱駕駛艙視角',
      '車流加倍與寫實畫質效能優化：路上動態車流從 44 輛倍增至 84 輛，外觀升級投射式魚眼頭燈與煞車碟盤細節；交通分離與號誌檢查導入快速 AABB 空間剔除優化幀率表現',
    ],
  },
  {
    version: 'v4.3 閑置行為樹 · 戰損儀表板 · 引擎優化',
    date: '2026-12-04',
    category: 'dashboard',
    items: [
      '閑置動畫管理器（IdleAnimationManager）：路人停下時隨機觸發「查看手機」、「伸懶腰」或「觀望天空」骨架動畫（新增 idle_gaze_sky 仰望天空姿態），並嚴格保證物品撿拾（pickup_trash）與一般互動具備最高搶佔優先級',
      '即時車輛儀表板 UI（VehicleDashboardGauge）：完整顯示類比＋數位引擎轉速（RPM）、當前檔位（R / 1–6 檔）、即時油門／煞車輸入條與氮氣條',
      '車損視覺連動：依 vehicleDamage 動態反應——中度受損時刻度與表盤微幅震動，嚴重損壞或引擎熄火時刻度劇烈震動、背光閃爍甚至斷電熄滅並顯示故障警告',
      '引擎同步與效能優化：駕駛中提升 HUD 更新頻率至 30Hz 讓轉速針與踏板回饋更流暢，並快取靜態地圖圖釘陣列與零 GC 狀態切換以降低駕駛幀時間開銷',
      '遊戲內更新日誌面板：於標題畫面與暫停選單皆可隨時查閱完整版本更新紀錄與分類篩選',
    ],
  },
  {
    version: 'v4.2 3A 海岸引擎 · 夜間閃黃燈 · 引擎回火與熄火音效',
    date: '2026-12-03',
    category: 'engine',
    items: [
      '深夜（22:00–05:00）全區路口紅綠燈自動切換為真實「閃光黃燈（flashing_yellow）」警戒模式，行人號誌熄滅',
      '3A 引擎渲染升級：BudaiCoastalShader 新增 CAS 對比自適應銳化、Ultra 品質開啟 4x 硬體 MSAA、最高 4096 陰影貼圖與海岸冷色補光',
      'AI 路人擴充「觀察四周、看手機、伸懶腰」細微環境互動動作並搭配手持手機道具，與海岸撿拾邏輯平滑相容',
      '車輛引擎轉速（RPM）與排氣管回火（Backfire）聲光同步，高速換檔或急煞依車輛損壞程度隨機觸發金屬擠壓與引擎熄火音效',
    ],
  },
  {
    version: 'v4.1 真實警匪與號誌大改版',
    date: '黃燈倒數號誌 · 高架路牌 · 破窗槍戰 · 全圖導航',
    category: 'world',
    items: [
      '紅綠燈黃燈倒數計時器：紅燈顯示 20 秒循環倒數、綠/黃燈自動關閉，左轉箭頭燈顯示獨立箭頭秒數後切回 20 秒紅燈',
      '高空懸臂深綠路牌：所有路口號誌旁與幹道皆動態掛載高於貨車淨空的單柱懸臂深綠色路牌，交流道增設單線聯絡道與號誌',
      '聚落與海岸生態擴充：北門區實景三合院與透天厝、密集區多層公寓、草地與小河流旱橋、立體層次海岸樹木',
      '海上快艇與多元挑戰：開放漁港/遊艇碼頭/商港/好美寮/北門 6 艘可駕駛快艇、海上浮標寶箱打撈與台61/台17測速門柱',
      '警員下車拔槍追擊與破窗物理：碰撞車輛不再扣人物血量，唯有警員子彈射穿車窗（玻璃先裂後碎噴飛）或命中人物才會扣血與噴血特效',
      '全圖實景與導航路線：小地圖與大地圖完整呈現河流、草地、快艇、打撈點、警力與測速門，並於戰術圖畫出導航指引路線',
      '夜色動態路燈光影：夜晚街道與魚市路燈真正點亮路面並開啟車頭遠光燈，強化電腦版 3A Bloom 與高解析陰影',
    ],
  },
  {
    version: 'v4.0 旗艦大更新',
    date: '真實 1:1 比例 · 台式街景全面進化',
    category: 'world',
    items: [
      '真實 1:1 布袋↔北門海岸比例：全區橫跨約 7.0km × 18.0km（過溝→布袋漁市/商港→好美里→南鯤鯓→井仔腳）',
      '台式雙面紅綠燈號誌：所有號誌燈箱正反雙面同步亮燈，南北/東西雙向行車都能看清燈號',
      '經典國產街車陣容：新增多世代 Toyota Altis / Camry 與 Nissan Sentra / Teana / Tiida 5D 掀背車',
      '四線道中央分隔島與路緣街屋：台17線、中山路/縣道172、商港大道升級四線道分隔島；建物貼齊人行道緣',
      '台61線雙側雙向單線交流道：西側與東側皆設北上/南下獨立 6.6m 單線匝道，合計 20 條實景匝道',
      '單人優先與自建房間連線：啟動預設離線單人 60FPS 流暢遊玩，點開連線介面可自行創建或加入房間',
    ],
  },
  {
    version: 'v3.12',
    date: '天色切換不再跳變',
    category: 'engine',
    items: ['從黃昏到夜晚等時段切換時，環境反射會先淡出再淡入，不再瞬間跳變'],
  },
  {
    version: 'v3.11',
    date: '步行與駕駛操作分離',
    category: 'dashboard',
    items: [
      '手機與平板：油門、煞車只在車內出現；步行時改為衝刺與跳躍按鈕',
      '操作鍵改用漸層與發光樣式，視覺更接近主機遊戲的 HUD',
    ],
  },
  {
    version: 'v3.10',
    date: '手機・平板介面精簡',
    category: 'dashboard',
    items: [
      '手機與平板的時間與天氣標籤平常隱藏，天氣變化時顯示 6 秒，或打開選單時顯示',
      '任務與導航合併成一行，進行中的任務會直接顯示剩餘時間，不再重複顯示兩行',
    ],
  },
  {
    version: 'v3.9',
    date: '小地圖任務標記・桌機介面整理',
    category: 'dashboard',
    items: [
      '小地圖上進行中的任務標記會放大顯示，超出範圍時釘在雷達邊緣並加上光環',
      '桌機版右下的車輛儀表只在開車或靠近車輛時顯示；鮮蚵包裹與海鹽數量只在有數量時顯示',
      '桌機版移除左上角的 FPS 文字，操作鍵說明預設收起（需要時可展開）',
      '桌機版右上角的快捷按鈕預設收起，點「快捷」即可展開（M、Esc、Tab 等快捷鍵仍然有效）',
    ],
  },
  {
    version: 'v3.8',
    date: '紅綠燈循環・時段漸變・天氣切換',
    category: 'ai',
    items: [
      '紅綠燈會依綠 12 秒、黃 3 秒、全紅 2 秒循環，路口兩個方向交替放行',
      '切換時段（T 鍵與選單）改為約數秒的平滑過渡，不再瞬間跳變；跨過午夜也會走最短路徑',
      '新增天氣切換：鍵盤 Y 鍵或手機選單「切換天氣」可立即測試陣雨與暴雨',
    ],
  },
  {
    version: 'v3.6',
    date: '天氣・日夜循環・HUD 重做',
    category: 'engine',
    items: [
      '連續日夜循環與晴朗、多雲、陣雨、暴雨雷電天氣狀態機',
      '劇情台詞隨天氣動態替換，並新增「布袋戲偶急送登台」支線任務',
    ],
  },
  {
    version: 'v3.5',
    date: '多人連線 · 100% 60FPS · GTA6 機制',
    category: 'world',
    items: [
      '真實線上多人連線 (/mp)：同房飆車、名牌同步與即時聊天',
      '高空俯衝切換主角 (V)、5 頻道車載電台 (R) 與工具輪 (Tab/Q)',
    ],
  },
];
