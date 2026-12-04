// GTA 化開放世界系統與效能剖析純邏輯模組（繁體中文註解）
import {
  GtaFeatureFlags,
  HornStyle,
  PerfMetricsSnapshot,
  PoliceSearchMode,
  VehicleKind,
  WeaponId,
  WeatherState,
} from '../types/game';

export interface WeaponSpec {
  id: Exclude<WeaponId, 'none'>;
  name: string;
  subtitle: string;
  price: number;
  ammoPackPrice: number;
  ammoPackCount: number;
  initialAmmo: number;
  maxAmmo: number;
  damage: number;
  cooldownSec: number;
  pellets: number;
  spreadRad: number;
  bulletSpeed: number;
  rangeMeters: number;
}

export const GUN_SHOP_ARMOR_PRICE = 200;
export const GUN_SHOP_ARMOR_GAIN = 50;

export const WEAPON_CATALOG: Record<Exclude<WeaponId, 'none'>, WeaponSpec> = {
  pistol: {
    id: 'pistol',
    name: '9mm 海岸防衛手槍',
    subtitle: '精準點射 · 高機動單手配槍',
    price: 350,
    ammoPackPrice: 60,
    ammoPackCount: 24,
    initialAmmo: 36,
    maxAmmo: 240,
    damage: 34,
    cooldownSec: 0.28,
    pellets: 1,
    spreadRad: 0.018,
    bulletSpeed: 96,
    rangeMeters: 95,
  },
  shotgun: {
    id: 'shotgun',
    name: '12G 泵動鎮暴霰彈槍',
    subtitle: '近距 5 連彈丸扇形壓制',
    price: 780,
    ammoPackPrice: 95,
    ammoPackCount: 16,
    initialAmmo: 20,
    maxAmmo: 120,
    damage: 24,
    cooldownSec: 0.72,
    pellets: 5,
    spreadRad: 0.11,
    bulletSpeed: 88,
    rangeMeters: 52,
  },
  smg: {
    id: 'smg',
    name: 'MP9 港區衝鋒槍',
    subtitle: '高速連發 · 中近距離強火力掃射',
    price: 1150,
    ammoPackPrice: 120,
    ammoPackCount: 45,
    initialAmmo: 90,
    maxAmmo: 450,
    damage: 22,
    cooldownSec: 0.11,
    pellets: 1,
    spreadRad: 0.048,
    bulletSpeed: 102,
    rangeMeters: 86,
  },
};

/** 路燈標準高度：等於 5 台汽車高度 (5 × 1.50m = 7.50m) */
export const STREETLAMP_HEIGHT_M = 7.5;

/** 撞擊紅綠燈造成連桿斷裂與燈箱燈罩四散的門檻時速 (km/h) */
export const HIGH_SPEED_SIGNAL_BREAK_KMH = 100;

export const DEFAULT_GTA_FLAGS: GtaFeatureFlags = {
  trafficAi: true,
  pedestrianLife: true,
  wantedPolice: true,
  missions: true,
  vehicleHandling: true,
  spatialAudio: true,
  visualAtmosphere: true,
};

export function createEmptyPerfMetrics(): PerfMetricsSnapshot {
  return {
    avgFps: 60,
    low1PercentFps: 60,
    p95FrameMs: 16.6,
    updateMs: 0,
    renderMs: 0,
    trafficMs: 0,
    pedsMs: 0,
    streamerMs: 0,
    particlesMs: 0,
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
  };
}

/**
 * 零 GC 幀時間剖析器：使用預配置 Float32Array(600) 統計平均 FPS、1% Low FPS 與 p95 幀時間
 */
export class FrameProfiler {
  private readonly capacity = 600;
  private readonly samples = new Float32Array(600);
  private readonly scratch = new Float32Array(600);
  private count = 0;
  private writeIdx = 0;

  private sumUpdateMs = 0;
  private sumRenderMs = 0;
  private sumTrafficMs = 0;
  private sumPedsMs = 0;
  private sumStreamerMs = 0;
  private sumParticlesMs = 0;
  private stageSamples = 0;

  public cachedSnapshot: PerfMetricsSnapshot = createEmptyPerfMetrics();

  public recordFrame(
    frameMs: number,
    updateMs: number,
    renderMs: number,
    trafficMs: number,
    pedsMs: number,
    streamerMs: number,
    particlesMs: number
  ): void {
    const clampedMs = Math.max(0.2, Math.min(250, frameMs));
    this.samples[this.writeIdx] = clampedMs;
    this.writeIdx = (this.writeIdx + 1) % this.capacity;
    if (this.count < this.capacity) this.count++;

    this.sumUpdateMs += updateMs;
    this.sumRenderMs += renderMs;
    this.sumTrafficMs += trafficMs;
    this.sumPedsMs += pedsMs;
    this.sumStreamerMs += streamerMs;
    this.sumParticlesMs += particlesMs;
    this.stageSamples++;
  }

  public computeSnapshot(
    drawCalls: number,
    triangles: number,
    geometries: number,
    textures: number
  ): PerfMetricsSnapshot {
    const n = this.count;
    if (n <= 0) {
      this.cachedSnapshot.drawCalls = drawCalls;
      this.cachedSnapshot.triangles = triangles;
      this.cachedSnapshot.geometries = geometries;
      this.cachedSnapshot.textures = textures;
      return this.cachedSnapshot;
    }

    let sumMs = 0;
    for (let i = 0; i < n; i++) {
      const v = this.samples[i];
      this.scratch[i] = v;
      sumMs += v;
    }
    const view = this.scratch.subarray(0, n);
    view.sort();

    const avgMs = sumMs / n;
    const p95Idx = Math.min(n - 1, Math.floor(n * 0.95));
    const p99Idx = Math.min(n - 1, Math.floor(n * 0.99));
    const p95Ms = view[p95Idx];
    const p99Ms = view[p99Idx];

    const denom = Math.max(1, this.stageSamples);
    this.cachedSnapshot.avgFps = Math.round((1000 / Math.max(1, avgMs)) * 10) / 10;
    this.cachedSnapshot.low1PercentFps = Math.round((1000 / Math.max(1, p99Ms)) * 10) / 10;
    this.cachedSnapshot.p95FrameMs = Math.round(p95Ms * 100) / 100;
    this.cachedSnapshot.updateMs = Math.round((this.sumUpdateMs / denom) * 100) / 100;
    this.cachedSnapshot.renderMs = Math.round((this.sumRenderMs / denom) * 100) / 100;
    this.cachedSnapshot.trafficMs = Math.round((this.sumTrafficMs / denom) * 100) / 100;
    this.cachedSnapshot.pedsMs = Math.round((this.sumPedsMs / denom) * 100) / 100;
    this.cachedSnapshot.streamerMs = Math.round((this.sumStreamerMs / denom) * 100) / 100;
    this.cachedSnapshot.particlesMs = Math.round((this.sumParticlesMs / denom) * 100) / 100;
    this.cachedSnapshot.drawCalls = drawCalls;
    this.cachedSnapshot.triangles = triangles;
    this.cachedSnapshot.geometries = geometries;
    this.cachedSnapshot.textures = textures;

    // 滑動平均每 120 幀平滑重置分段累積，避免數值遲滯過久
    if (this.stageSamples >= 120) {
      this.sumUpdateMs *= 0.5;
      this.sumRenderMs *= 0.5;
      this.sumTrafficMs *= 0.5;
      this.sumPedsMs *= 0.5;
      this.sumStreamerMs *= 0.5;
      this.sumParticlesMs *= 0.5;
      this.stageSamples = Math.floor(this.stageSamples * 0.5);
    }

    return this.cachedSnapshot;
  }
}

export interface GovernorHysteresisState {
  lowFpsDuration: number;
  highFpsDuration: number;
  cooldownRemaining: number;
}

/**
 * 帶遲滯與冷卻的效能調控器判斷：防止畫質階梯在臨界 FPS 來回震盪
 */
export function evaluateGovernorStep(
  state: GovernorHysteresisState,
  fps: number,
  dt: number
): 'step_down' | 'step_up' | 'hold' {
  if (state.cooldownRemaining > 0) {
    state.cooldownRemaining = Math.max(0, state.cooldownRemaining - dt);
    state.lowFpsDuration = 0;
    state.highFpsDuration = 0;
    return 'hold';
  }

  if (fps < 51) {
    state.lowFpsDuration += dt;
    state.highFpsDuration = 0;
    if (state.lowFpsDuration >= 2.2) {
      state.lowFpsDuration = 0;
      state.cooldownRemaining = 4.0;
      return 'step_down';
    }
  } else if (fps >= 57.5) {
    state.highFpsDuration += dt;
    state.lowFpsDuration = Math.max(0, state.lowFpsDuration - dt * 2);
    if (state.highFpsDuration >= 6.0) {
      state.highFpsDuration = 0;
      state.cooldownRemaining = 4.5;
      return 'step_up';
    }
  } else {
    // 遲滯區間 [51, 57.5)：緩慢衰減計時器，不立即切換
    state.lowFpsDuration = Math.max(0, state.lowFpsDuration - dt * 0.5);
    state.highFpsDuration = Math.max(0, state.highFpsDuration - dt * 0.5);
  }
  return 'hold';
}

/**
 * 依時段、區域與天氣計算交通車流密度倍率 (0.32 ~ 1.15)
 */
export function computeTrafficDensityMultiplier(
  worldHour: number,
  district: string,
  weather: WeatherState
): number {
  const h = ((worldHour % 24) + 24) % 24;
  // 深夜 (23:00~05:00) 車流稀少；尖峰白天與傍晚市集較密
  let timeFactor = 0.88;
  if (h >= 23 || h < 5) timeFactor = 0.42;
  else if (h >= 7 && h <= 10) timeFactor = 1.02;
  else if (h >= 16 && h <= 20) timeFactor = 1.08;

  let zoneFactor = 0.9;
  if (district.includes('魚市') || district.includes('市區') || district.includes('街') || district.includes('7-11')) {
    zoneFactor = 1.08;
  } else if (district.includes('港') || district.includes('布新')) {
    zoneFactor = 0.96;
  } else if (district.includes('鹽田') || district.includes('濕地') || district.includes('北門')) {
    zoneFactor = 0.68;
  }

  const weatherFactor = weather === 'thunderstorm' ? 0.78 : weather === 'haze' ? 0.88 : 1.0;
  return Math.max(0.32, Math.min(1.15, timeFactor * zoneFactor * weatherFactor));
}

/**
 * 判斷 NPC 車輛是否遇到玩家車輛阻擋並需煞停禮讓：
 * 當玩家車輛在路人車前方同向車道（或極近橫向切入）且尚未開走時，回傳 true 讓路人車完全停下；
 * 當玩家開走或離開前方走廊後回傳 false 恢復行駛。
 */
export function shouldTrafficYieldToPlayer(
  npcX: number,
  npcZ: number,
  npcDirX: number,
  npcDirZ: number,
  npcHalfLen: number,
  playerX: number,
  playerZ: number,
  playerSpeedMs: number,
  playerInVehicle: boolean,
  playerForwardDotNpc = 0
): boolean {
  if (!playerInVehicle) return false;
  const dx = playerX - npcX;
  const dz = playerZ - npcZ;
  const forward = dx * npcDirX + dz * npcDirZ;
  const lateral = Math.abs(dx * -npcDirZ + dz * npcDirX);

  // 位於後方或超出前瞻偵測距離：不需禮讓
  const stopHorizon = npcHalfLen + 12.5;
  if (forward < 0.8 || forward > stopHorizon) return false;

  // 同車道寬度含緩衝區 (~2.9m)
  if (lateral > 2.9) return false;

  // 若玩家已經朝同一方向高速開離 (> 5.5 m/s 且距車頭大於 8.5m 且與 NPC 同向)，不強制煞死
  if (playerSpeedMs > 5.5 && forward > npcHalfLen + 7.5 && playerForwardDotNpc > 0.6) {
    return false;
  }
  return true;
}

/**
 * 行人遇到玩家車輛時的禮讓 / 避險判斷
 */
export function shouldPedestrianYieldToPlayer(
  pedX: number,
  pedZ: number,
  walkDirX: number,
  walkDirZ: number,
  playerX: number,
  playerZ: number,
  playerSpeedMs: number,
  playerInVehicle: boolean
): 'flee' | 'yield' | 'clear' {
  if (!playerInVehicle) return 'clear';
  const dx = playerX - pedX;
  const dz = playerZ - pedZ;
  const distSq = dx * dx + dz * dz;
  if (distSq > 72) return 'clear';

  const dist = Math.sqrt(distSq);
  if (playerSpeedMs > 7.8 && dist < 7.2) {
    return 'flee';
  }
  const invD = 1 / Math.max(0.01, dist);
  const dot = (dx * walkDirX + dz * walkDirZ) * invD;
  if (dist < 4.9 && (dot > 0.25 || dist < 3.1)) {
    return 'yield';
  }
  return 'clear';
}

export const PEDESTRIAN_INTERACTION_CLEANUP_DIST_M = 42;

export type PedestrianReactionKind = 'none' | 'dodge' | 'wave' | 'chat' | 'flee';

export interface PedestrianReactionInput {
  pedX: number;
  pedZ: number;
  pedIndex: number;
  isStudent: boolean;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  playerSpeedMs: number;
  inVehicle: boolean;
  playerArmed: boolean;
  hornTriggered: boolean;
  hornRangeMeters: number;
  reactionCooldown: number;
}

export interface PedestrianReactionDecision {
  reaction: PedestrianReactionKind;
  dodgeDirX: number;
  dodgeDirZ: number;
  dodgeDistance: number;
  dodgeDurationSec: number;
  dialogueText: string | null;
  dialogueAccent: string;
  dialogueDurationSec: number;
  facePlayer: boolean;
  cooldownSec: number;
}

const HORN_DODGE_LINES = [
  '哇！差點被嚇到！',
  '喇叭這麼大聲喔！',
  '借過借過，看路啊！',
  '緊閃喔，車來啊！',
  '開慢一點啦！',
];

const HORN_WAVE_LINES = [
  '安怎啦一直叭？',
  '嘿！要去漁市嗎？',
  '這台車喇叭真響！',
  '今天海風真涼喔！',
];

const VEHICLE_PROXIMITY_DODGE_LINES = [
  '小心！靠太近了啦！',
  '哎喲喂，差點貼到！',
  '先讓車過一下！',
];

const ARMED_FLEE_LINES = [
  '救命！他手上有武器！',
  '麥衝動，我先閃了！',
];

const FOOT_CHAT_LINES = [
  '吃飽沒？蚵仔包讚喔！',
  '高跟鞋教堂那邊好多人',
  '洲南鹽場今天有曬鹽喔',
  '布袋夕陽真的水噹噹！',
  '港邊海風吹起來真舒爽',
];

const STUDENT_CHAT_LINES = [
  '等一下還要去操場跑圈',
  '放學想去魚市喝飲料',
  '這台車塗裝看起來好帥',
  '早安！今天天氣不錯呢',
];

export function getHornReactionRangeMeters(hornStyle: HornStyle, inVehicle = true): number {
  if (!inVehicle) return 14;
  if (hornStyle === 'air_horn') return 38;
  if (hornStyle === 'sport') return 32;
  if (hornStyle === 'dual_tone') return 29;
  return 26;
}

function computeLateralDodgeVector(
  pedX: number,
  pedZ: number,
  playerX: number,
  playerZ: number,
  playerYaw: number
): { dirX: number; dirZ: number } {
  const fwdX = Math.sin(playerYaw);
  const fwdZ = Math.cos(playerYaw);
  // Right-hand perpendicular vector relative to heading
  const rightX = Math.cos(playerYaw);
  const rightZ = -Math.sin(playerYaw);
  const relX = pedX - playerX;
  const relZ = pedZ - playerZ;
  const sideSign = relX * rightX + relZ * rightZ >= 0 ? 1 : -1;
  // Blend lateral sidestep with slight away push so pedestrian clears the lane
  const awayLen = Math.max(0.01, Math.hypot(relX, relZ));
  const rawX = rightX * sideSign * 0.85 + (relX / awayLen) * 0.35 - fwdX * 0.08;
  const rawZ = rightZ * sideSign * 0.85 + (relZ / awayLen) * 0.35 - fwdZ * 0.08;
  const norm = Math.max(0.01, Math.hypot(rawX, rawZ));
  return { dirX: rawX / norm, dirZ: rawZ / norm };
}

/**
 * 評估玩家鳴按喇叭或靠近路人時的閃避與對話反應
 */
export function evaluatePedestrianHornOrProximityReaction(
  input: PedestrianReactionInput
): PedestrianReactionDecision {
  const none: PedestrianReactionDecision = {
    reaction: 'none',
    dodgeDirX: 0,
    dodgeDirZ: 0,
    dodgeDistance: 0,
    dodgeDurationSec: 0,
    dialogueText: null,
    dialogueAccent: '#38bdf8',
    dialogueDurationSec: 0,
    facePlayer: false,
    cooldownSec: 0,
  };

  const dx = input.pedX - input.playerX;
  const dz = input.pedZ - input.playerZ;
  const dist = Math.hypot(dx, dz);

  // 1. 鳴按喇叭反應（即使在一般對話冷卻期間，近距離按喇叭仍可觸發驚嚇閃避）
  if (input.hornTriggered && dist <= input.hornRangeMeters) {
    const { dirX, dirZ } = computeLateralDodgeVector(
      input.pedX,
      input.pedZ,
      input.playerX,
      input.playerZ,
      input.playerYaw
    );
    const closeStartleRadius = Math.max(12, input.hornRangeMeters * 0.56);
    if (dist <= closeStartleRadius) {
      const line = HORN_DODGE_LINES[Math.abs(input.pedIndex) % HORN_DODGE_LINES.length];
      return {
        reaction: 'dodge',
        dodgeDirX: dirX,
        dodgeDirZ: dirZ,
        dodgeDistance: 2.4 + (input.pedIndex % 3) * 0.28,
        dodgeDurationSec: 1.85,
        dialogueText: line,
        dialogueAccent: '#f59e0b',
        dialogueDurationSec: 2.8,
        facePlayer: true,
        cooldownSec: 4.5,
      };
    }

    if (input.reactionCooldown <= 0.6) {
      const line = HORN_WAVE_LINES[Math.abs(input.pedIndex) % HORN_WAVE_LINES.length];
      return {
        reaction: 'wave',
        dodgeDirX: dirX,
        dodgeDirZ: dirZ,
        dodgeDistance: 0.85,
        dodgeDurationSec: 1.35,
        dialogueText: line,
        dialogueAccent: '#38bdf8',
        dialogueDurationSec: 2.8,
        facePlayer: true,
        cooldownSec: 4.2,
      };
    }
  }

  if (input.reactionCooldown > 0) {
    return none;
  }

  // 2. 玩家駕車高速／近距離逼近：橫向閃避＋警示對話
  if (input.inVehicle && dist < 5.6 && Math.abs(input.playerSpeedMs) > 2.2) {
    const { dirX, dirZ } = computeLateralDodgeVector(
      input.pedX,
      input.pedZ,
      input.playerX,
      input.playerZ,
      input.playerYaw
    );
    const line =
      VEHICLE_PROXIMITY_DODGE_LINES[
        Math.abs(input.pedIndex) % VEHICLE_PROXIMITY_DODGE_LINES.length
      ];
    return {
      reaction: 'dodge',
      dodgeDirX: dirX,
      dodgeDirZ: dirZ,
      dodgeDistance: 2.25,
      dodgeDurationSec: 1.6,
      dialogueText: line,
      dialogueAccent: '#fb7185',
      dialogueDurationSec: 2.6,
      facePlayer: true,
      cooldownSec: 4.0,
    };
  }

  // 3. 玩家步行靠近：持械觸發驚嚇逃離，徒手則轉身打招呼／在地對話
  if (!input.inVehicle && dist < 4.5) {
    if (input.playerArmed) {
      const inv = 1 / Math.max(0.01, dist);
      const line = ARMED_FLEE_LINES[Math.abs(input.pedIndex) % ARMED_FLEE_LINES.length];
      return {
        reaction: 'flee',
        dodgeDirX: dx * inv,
        dodgeDirZ: dz * inv,
        dodgeDistance: 2.0,
        dodgeDurationSec: 1.4,
        dialogueText: line,
        dialogueAccent: '#ef4444',
        dialogueDurationSec: 3.0,
        facePlayer: false,
        cooldownSec: 5.5,
      };
    }

    if (dist < 3.4) {
      const pool = input.isStudent ? STUDENT_CHAT_LINES : FOOT_CHAT_LINES;
      const line = pool[Math.abs(input.pedIndex) % pool.length];
      return {
        reaction: 'chat',
        dodgeDirX: 0,
        dodgeDirZ: 0,
        dodgeDistance: 0,
        dodgeDurationSec: 0,
        dialogueText: line,
        dialogueAccent: input.isStudent ? '#22d3ee' : '#34d399',
        dialogueDurationSec: 3.2,
        facePlayer: true,
        cooldownSec: 7.5,
      };
    }
  }

  return none;
}

export interface PedestrianCleanupDecision {
  disposeAll: boolean;
  removeSpeech: boolean;
  resetDodge: boolean;
  cleanWaterfront: boolean;
  removeWaterfrontProp: boolean;
  cleanIdle: boolean;
  removePhoneProp: boolean;
}

/**
 * 距離過遠、角色被隱藏或計時到期時，自動清理互動對話泡泡、閃避狀態、閒置手機與水域循環動作道具以防記憶體堆積
 */
export function shouldCleanupPedestrianInteraction(
  distMeters: number,
  speechTimerSec: number,
  dodgeTimerSec: number,
  isVisible: boolean,
  maxDistMeters = PEDESTRIAN_INTERACTION_CLEANUP_DIST_M,
  waterfrontTimerSec = 0,
  hasWaterfrontProp = false,
  idleTimerSec = 0,
  hasPhoneProp = false
): PedestrianCleanupDecision {
  const disposeAll = !isVisible || distMeters > maxDistMeters;
  return {
    disposeAll,
    removeSpeech: disposeAll || speechTimerSec <= 0,
    resetDodge: disposeAll || dodgeTimerSec <= 0,
    cleanWaterfront: disposeAll || (waterfrontTimerSec <= 0 && !hasWaterfrontProp),
    removeWaterfrontProp: disposeAll || !hasWaterfrontProp,
    cleanIdle: disposeAll || (idleTimerSec <= 0 && !hasPhoneProp),
    removePhoneProp: disposeAll || !hasPhoneProp,
  };
}

export type PedestrianWaterfrontActivity = 'none' | 'gaze_sea' | 'pickup_trash';

export interface PedestrianWaterfrontDecision {
  activity: PedestrianWaterfrontActivity;
  durationSec: number;
  faceWater: boolean;
  needsTrashProp: boolean;
  dialogueText: string | null;
}

const WATERFRONT_GAZE_LINES = [
  '布袋海風吹起來真舒爽',
  '看那些漁船進港囉',
  '海面閃閃發亮真水！',
];

const WATERFRONT_TRASH_LINES = [
  '隨手撿一下港邊垃圾',
  '維護布袋海岸乾淨！',
  '奇怪誰把寶特瓶丟在這',
];

/**
 * 評估靠近水域（漁市碼頭／海堤／潟湖）行人的「望海」與「撿拾垃圾」循環動作
 */
export function evaluatePedestrianWaterfrontCycle(
  nearWater: boolean,
  pedIndex: number,
  cycleIndex: number,
  inInteraction: boolean,
  isRaining = false
): PedestrianWaterfrontDecision {
  if (!nearWater || inInteraction) {
    return {
      activity: 'none',
      durationSec: 0,
      faceWater: false,
      needsTrashProp: false,
      dialogueText: null,
    };
  }
  const seed = Math.abs(pedIndex * 7 + cycleIndex * 13);
  // 下雨天較短望海、晴天與多雲時交替進行「望海」與「撿拾垃圾」
  const pickTrash = seed % 5 === 1 || seed % 5 === 4;
  if (pickTrash) {
    return {
      activity: 'pickup_trash',
      durationSec: isRaining ? 2.8 : 4.2 + (seed % 3) * 0.6,
      faceWater: true,
      needsTrashProp: true,
      dialogueText: WATERFRONT_TRASH_LINES[seed % WATERFRONT_TRASH_LINES.length],
    };
  }
  return {
    activity: 'gaze_sea',
    durationSec: isRaining ? 2.6 : 4.8 + (seed % 3) * 0.8,
    faceWater: true,
    needsTrashProp: false,
    dialogueText: WATERFRONT_GAZE_LINES[seed % WATERFRONT_GAZE_LINES.length],
  };
}

export type PedestrianIdleActivity =
  | 'none'
  | 'idle_look_around'
  | 'idle_check_phone'
  | 'idle_stretch'
  | 'idle_gaze_sky';

export interface PedestrianIdleBehaviorInput {
  isIdle: boolean;
  inGeneralInteraction: boolean;
  waterfrontActivity: PedestrianWaterfrontActivity;
  hasWaterfrontProp: boolean;
  hasPendingItemPickup?: boolean;
  isRaining: boolean;
  isStudent: boolean;
  pedIndex: number;
  roll: number;
}

export interface PedestrianIdleBehaviorDecision {
  activity: PedestrianIdleActivity;
  durationSec: number;
  needsPhoneProp: boolean;
  cooldownSec: number;
}

export interface IdleAnimationTargetState {
  idleActivity?: PedestrianIdleActivity;
  idleTimer?: number;
  idleCooldown?: number;
  idlePauseTimer?: number;
  hasPhoneProp?: boolean;
  waterfrontActivity?: PedestrianWaterfrontActivity;
  hasWaterfrontProp?: boolean;
}

/**
 * AI 路人閒置行為樹：
 * 僅在非互動且未進行水域動作／物品撿拾（pickup_trash）的閒置狀態下，
 * 隨機觸發查看手機、伸懶腰、觀望天空或觀察四周動作；
 * 與撿拾物品邏輯嚴格分級互斥，撿拾優先級永遠高於閒置動作。
 */
export function evaluatePedestrianIdleBehavior(
  input: PedestrianIdleBehaviorInput
): PedestrianIdleBehaviorDecision {
  if (
    !input.isIdle ||
    input.inGeneralInteraction ||
    input.waterfrontActivity !== 'none' ||
    input.hasWaterfrontProp ||
    input.hasPendingItemPickup
  ) {
    return {
      activity: 'none',
      durationSec: 0,
      needsPhoneProp: false,
      cooldownSec: 0,
    };
  }

  const r = Math.max(0, Math.min(0.9999, input.roll));
  let activity: PedestrianIdleActivity;
  if (input.isRaining) {
    // 雨天降低看手機比例，仍支援伸懶腰、觀望天空雨勢與觀察四周
    activity =
      r < 0.34
        ? 'idle_look_around'
        : r < 0.62
          ? 'idle_gaze_sky'
          : r < 0.84
            ? 'idle_stretch'
            : 'idle_check_phone';
  } else if (input.isStudent) {
    activity =
      r < 0.42
        ? 'idle_check_phone'
        : r < 0.7
          ? 'idle_stretch'
          : r < 0.9
            ? 'idle_gaze_sky'
            : 'idle_look_around';
  } else {
    // 停下時隨機調用：觀察四周、查看手機、觀望天空與伸懶腰
    activity =
      r < 0.32
        ? 'idle_look_around'
        : r < 0.66
          ? 'idle_check_phone'
          : r < 0.84
            ? 'idle_gaze_sky'
            : 'idle_stretch';
  }

  const baseDur = input.isRaining ? 2.4 : 3.4;
  const durationSec = baseDur + (((input.pedIndex * 7 + Math.floor(r * 100)) % 5) * 0.42);
  const cooldownSec = 4.2 + r * 4.8;

  return {
    activity,
    durationSec,
    needsPhoneProp: activity === 'idle_check_phone',
    cooldownSec,
  };
}

/**
 * 閑置動畫管理器（IdleAnimationManager）：
 * 負責在 BudaiEngine 路人行為樹中管理「停下 -> 隨機觸發查看手機 / 伸懶腰 / 觀望天空」，
 * 並保證「物品撿拾 (pickup_trash) / 一般互動」擁有絕對優先級，任何撿拾請求皆會立即搶佔並清理閑置狀態。
 */
export class IdleAnimationManager {
  private readonly idlePool: readonly Exclude<
    PedestrianIdleActivity,
    'none' | 'idle_look_around'
  >[] = ['idle_check_phone', 'idle_stretch', 'idle_gaze_sky'];

  public isBlockedByHigherPriority(input: {
    inGeneralInteraction: boolean;
    waterfrontActivity: PedestrianWaterfrontActivity;
    hasWaterfrontProp: boolean;
    hasPendingItemPickup?: boolean;
  }): boolean {
    return (
      input.inGeneralInteraction ||
      input.waterfrontActivity === 'pickup_trash' ||
      input.waterfrontActivity !== 'none' ||
      input.hasWaterfrontProp ||
      Boolean(input.hasPendingItemPickup)
    );
  }

  public chooseIdleActivity(
    input: PedestrianIdleBehaviorInput
  ): PedestrianIdleBehaviorDecision {
    if (
      !input.isIdle ||
      this.isBlockedByHigherPriority({
        inGeneralInteraction: input.inGeneralInteraction,
        waterfrontActivity: input.waterfrontActivity,
        hasWaterfrontProp: input.hasWaterfrontProp,
        hasPendingItemPickup: input.hasPendingItemPickup,
      })
    ) {
      return {
        activity: 'none',
        durationSec: 0,
        needsPhoneProp: false,
        cooldownSec: 0,
      };
    }

    const r = Math.max(0, Math.min(0.9999, input.roll));
    let activity: PedestrianIdleActivity;
    if (input.isRaining) {
      activity = r < 0.44 ? 'idle_gaze_sky' : r < 0.78 ? 'idle_stretch' : 'idle_check_phone';
    } else if (input.isStudent) {
      activity = r < 0.46 ? 'idle_check_phone' : r < 0.74 ? 'idle_stretch' : 'idle_gaze_sky';
    } else {
      const idx = Math.min(this.idlePool.length - 1, Math.floor(r * this.idlePool.length));
      activity = this.idlePool[idx];
    }

    const baseDur = input.isRaining ? 2.5 : 3.4;
    const durationSec = baseDur + (((input.pedIndex * 7 + Math.floor(r * 100)) % 5) * 0.42);
    const cooldownSec = 4.0 + r * 4.5;

    return {
      activity,
      durationSec,
      needsPhoneProp: activity === 'idle_check_phone',
      cooldownSec,
    };
  }

  public preempt(state: IdleAnimationTargetState): boolean {
    const hadIdle = Boolean(
      (state.idleActivity && state.idleActivity !== 'none') ||
        (state.idleTimer ?? 0) > 0 ||
        state.hasPhoneProp
    );
    state.idleActivity = 'none';
    state.idleTimer = 0;
    state.idlePauseTimer = 0;
    state.hasPhoneProp = false;
    return hadIdle;
  }

  public resolvePoseSpeedFactor(activity: PedestrianIdleActivity): number {
    if (activity === 'idle_look_around') return 1.55;
    if (activity === 'idle_gaze_sky') return 1.15;
    if (activity === 'idle_stretch') return 1.3;
    return 1.35;
  }
}

export interface VehicleGearRpmInput {
  speedMs: number;
  maxSpeedMs: number;
  gears: number;
  prevGear: number;
  prevThrottle: boolean;
  throttle: boolean;
  brake: boolean;
  handbrake: boolean;
  nitroActive: boolean;
  stalled: boolean;
  isBoat?: boolean;
}

export interface VehicleGearRpmResult {
  gear: number;
  rpm: number;
  upshifted: boolean;
  downshifted: boolean;
  isHighSpeedShift: boolean;
  backfireTriggered: boolean;
  backfireIntensity: number;
}

/**
 * 車輛變速箱檔位、轉速 (RPM) 與排氣管回火（Backfire）同步邏輯
 */
export function evaluateVehicleGearAndRpm(
  input: VehicleGearRpmInput
): VehicleGearRpmResult {
  const maxSpd = Math.max(8, input.maxSpeedMs);
  const absSpd = Math.abs(input.speedMs);
  const speedRatio = Math.max(0, Math.min(1.35, absSpd / maxSpd));
  const gears = Math.max(1, Math.min(7, Math.round(input.gears)));

  if (input.speedMs < -0.8) {
    const revRpm = input.stalled ? 0.06 : Math.min(0.92, 0.24 + (absSpd / 14) * 0.65);
    return {
      gear: 0,
      rpm: revRpm,
      upshifted: false,
      downshifted: false,
      isHighSpeedShift: false,
      backfireTriggered: false,
      backfireIntensity: 0,
    };
  }

  let gear = 1;
  let rpm = 0.22;
  if (gears > 1) {
    const rawProgress = Math.min(gears - 0.001, speedRatio * gears * 0.92);
    const candidateGear = Math.max(1, Math.min(gears, Math.floor(rawProgress) + 1));
    // 加入輕微換檔遲滯避免臨界速度反覆跳檔
    if (input.prevGear >= 1 && candidateGear !== input.prevGear) {
      const boundary = (Math.min(candidateGear, input.prevGear) / (gears * 0.92));
      if (candidateGear > input.prevGear && speedRatio < boundary + 0.025) {
        gear = input.prevGear;
      } else if (candidateGear < input.prevGear && speedRatio > boundary - 0.032) {
        gear = input.prevGear;
      } else {
        gear = candidateGear;
      }
    } else {
      gear = candidateGear;
    }

    const bandWidth = 1 / (gears * 0.92);
    const bandStart = (gear - 1) * bandWidth;
    const bandFrac = Math.max(0, Math.min(1.08, (speedRatio - bandStart) / bandWidth));
    const loadBoost = (input.throttle ? 0.14 : 0) + (input.nitroActive ? 0.18 : 0);
    rpm = Math.max(0.2, Math.min(1.06, 0.28 + bandFrac * 0.64 + loadBoost));
  } else {
    rpm = Math.max(0.22, Math.min(1.04, 0.24 + speedRatio * 0.68 + (input.throttle ? 0.12 : 0)));
  }

  if (input.stalled) {
    rpm = Math.max(0.05, rpm * 0.18);
  }

  const prevValidGear = Math.max(1, input.prevGear || 1);
  const upshifted = !input.stalled && gear > prevValidGear;
  const downshifted = !input.stalled && gear < prevValidGear && speedRatio > 0.24;
  const isHighSpeedShift = (upshifted || downshifted) && speedRatio >= 0.42;

  const liftOffPop =
    !input.stalled &&
    !input.isBoat &&
    input.prevThrottle &&
    !input.throttle &&
    speedRatio >= 0.48 &&
    rpm >= 0.56;
  const shiftPop =
    !input.stalled &&
    !input.isBoat &&
    gears > 1 &&
    ((upshifted && gear >= 2 && (speedRatio >= 0.34 || input.nitroActive)) ||
      (downshifted && speedRatio >= 0.45 && (input.brake || input.handbrake)));

  const backfireTriggered = Boolean(shiftPop || liftOffPop);
  const backfireIntensity = backfireTriggered
    ? Math.max(
        0.38,
        Math.min(1.0, 0.42 + speedRatio * 0.42 + (input.nitroActive ? 0.24 : 0) + (upshifted ? 0.12 : 0))
      )
    : 0;

  return {
    gear,
    rpm,
    upshifted,
    downshifted,
    isHighSpeedShift,
    backfireTriggered,
    backfireIntensity,
  };
}

export interface VehicleDamageAudioInput {
  isHighSpeedShift: boolean;
  isHardBrake: boolean;
  damage: number;
  speedRatio: number;
  kind: VehicleKind;
  randomRollCrunch: number;
  randomRollStall: number;
}

export interface VehicleDamageAudioResult {
  triggerMetallicCrunch: boolean;
  crunchStrength: number;
  triggerEngineStall: boolean;
  stallDurationSec: number;
}

/**
 * 當玩家進行高速換檔或急煞時，依車輛損壞程度隨機觸發「金屬擠壓」與「引擎熄火」音效與動力頓挫
 */
export function evaluateShiftOrBrakeDamageAudio(
  input: VehicleDamageAudioInput
): VehicleDamageAudioResult {
  const dmg = Math.max(0, Math.min(1, input.damage));
  if (
    input.kind === 'boat' ||
    (!input.isHighSpeedShift && !input.isHardBrake) ||
    input.speedRatio < 0.38 ||
    dmg <= 0.16
  ) {
    return {
      triggerMetallicCrunch: false,
      crunchStrength: 0,
      triggerEngineStall: false,
      stallDurationSec: 0,
    };
  }

  const crunchProb = Math.min(0.88, (dmg - 0.14) * (input.isHardBrake ? 0.95 : 0.72));
  const triggerMetallicCrunch = input.randomRollCrunch < crunchProb;
  const crunchStrength = triggerMetallicCrunch
    ? Math.max(0.32, Math.min(1.0, 0.28 + dmg * 0.72))
    : 0;

  const stallProb =
    dmg > 0.38
      ? Math.min(0.54, (dmg - 0.36) * (input.isHighSpeedShift ? 0.62 : 0.48))
      : 0;
  const triggerEngineStall = input.randomRollStall < stallProb;
  const stallDurationSec = triggerEngineStall ? 1.05 + dmg * 1.15 : 0;

  return {
    triggerMetallicCrunch,
    crunchStrength,
    triggerEngineStall,
    stallDurationSec,
  };
}

export type PedestrianHornEmotion = 'surprised' | 'angry';

export interface ChiayiHornReactionSpeech {
  emotion: PedestrianHornEmotion;
  line: string;
  pitch: number;
  rate: number;
}

export const CHIAYI_HORN_SURPRISED_LINES = [
  '哎喲喂呀！嚇死我啊啦！',
  '哇哩咧，喇叭按甲遐大聲！',
  '厚唷！差一點點就撞到了呢！',
  '夭壽喔！心臟差點跳出來！',
];

export const CHIAYI_HORN_ANGRY_LINES = [
  '安怎啦！是咧叭啥小喔！',
  '開慢一點會死喔，衝啥貨啦！',
  '沒看見有人在走路嗎？青冥喔！',
  '緊閃啦你，開甲像飛的一樣！',
];

/**
 * 依路人個性與車輛聲浪／車速挑選帶有嘉義在地口音語氣的驚訝或憤怒台詞與合成音高語速
 */
export function pickChiayiHornReactionLine(
  pedIndex: number,
  hornStyle: HornStyle,
  playerSpeedMs: number,
  forcedEmotion?: PedestrianHornEmotion
): ChiayiHornReactionSpeech {
  const seed = Math.abs(pedIndex * 11 + Math.round(Math.abs(playerSpeedMs) * 3));
  const angryBias = hornStyle === 'air_horn' || Math.abs(playerSpeedMs) > 9.5;
  const emotion: PedestrianHornEmotion =
    forcedEmotion ?? (angryBias ? (seed % 3 === 0 ? 'surprised' : 'angry') : seed % 2 === 0 ? 'surprised' : 'angry');

  if (emotion === 'angry') {
    const line = CHIAYI_HORN_ANGRY_LINES[seed % CHIAYI_HORN_ANGRY_LINES.length];
    return {
      emotion,
      line,
      pitch: 0.92 + (seed % 3) * 0.04,
      rate: 1.14,
    };
  }
  const line = CHIAYI_HORN_SURPRISED_LINES[seed % CHIAYI_HORN_SURPRISED_LINES.length];
  return {
    emotion,
    line,
    pitch: 1.14 + (seed % 3) * 0.05,
    rate: 1.18,
  };
}

export interface PedEnvBehavior {
  activeRatio: number;
  useUmbrella: boolean;
  briskRainWalk: boolean;
  speedMultiplier: number;
}

/**
 * 計算夜間與雨天對行人的密度、撐傘與快走影響
 */
export function computePedestrianEnvironmentFactor(
  worldHour: number,
  rainAmount: number
): PedEnvBehavior {
  const h = ((worldHour % 24) + 24) % 24;
  const isNight = h >= 21 || h < 5.5;
  const isRain = rainAmount > 0.25;
  let activeRatio = 1.0;
  if (isNight) activeRatio *= 0.48;
  if (isRain) activeRatio *= Math.max(0.45, 1.0 - rainAmount * 0.45);
  return {
    activeRatio: Math.max(0.28, Math.min(1.0, activeRatio)),
    useUmbrella: rainAmount > 0.24,
    briskRainWalk: isRain,
    speedMultiplier: isRain ? 1.38 : isNight ? 1.08 : 1.0,
  };
}

/**
 * 警笛都卜勒效應頻率倍率計算：
 * 警車朝聽者高速接近時音調升高，遠離時音調降低（夾限 0.78 ~ 1.28）
 */
export function computeSirenDopplerShift(
  sirenX: number,
  sirenZ: number,
  sirenVx: number,
  sirenVz: number,
  listenerX: number,
  listenerZ: number,
  listenerVx: number,
  listenerVz: number
): number {
  const rx = sirenX - listenerX;
  const rz = sirenZ - listenerZ;
  const dist = Math.hypot(rx, rz);
  if (dist < 0.2) return 1.0;
  const ux = rx / dist;
  const uz = rz / dist;
  // 相對徑向速度（正值表示靠近、負值表示遠離）
  const vApproach = (listenerVx - sirenVx) * ux + (listenerVz - sirenVz) * uz;
  // 遊戲比例音速縮放，讓時速 60~140 km/h 即可聽出清楚的警笛都卜勒感
  const cEff = 145;
  const ratio = cEff / Math.max(60, cEff - Math.max(-75, Math.min(75, vApproach)));
  return Math.max(0.78, Math.min(1.28, ratio));
}

export interface AmbientSoundLevels {
  oceanWaves: number;
  marketChatter: number;
  rainPatter: number;
}

/**
 * 依玩家座標、區域名稱、時段與雨勢計算環境空間音訊混音權重 (0~1)
 */
export function computeAmbientMix(
  playerX: number,
  playerZ: number,
  district: string,
  worldHour: number,
  rainAmount: number
): AmbientSoundLevels {
  const h = ((worldHour % 24) + 24) % 24;
  // 漁港西側海岸線與高跟鞋公園一帶海浪聲較強
  const coastDist = Math.max(0, playerX - -110);
  const oceanWaves = Math.max(0, Math.min(1, 1 - coastDist / 260));

  // 白天至晚間漁市 / 街區人聲
  const marketDist = Math.hypot(playerX - -68, playerZ - -7);
  const isDayMarket = h >= 6 && h <= 21.5;
  const zoneMarketBoost = district.includes('魚市') || district.includes('市區') ? 0.35 : 0;
  const rawMarket = isDayMarket
    ? Math.max(0, 1 - marketDist / 180) * 0.85 + zoneMarketBoost
    : 0.08;
  const marketChatter = Math.max(0, Math.min(1, rawMarket * (1 - rainAmount * 0.5)));

  const rainPatter = Math.max(0, Math.min(1, rainAmount));
  return { oceanWaves, marketChatter, rainPatter };
}

export interface VehiclePhysicsProfile {
  category: 'scooter' | 'car' | 'truck';
  massKg: number;
  accelMult: number;
  brakeMult: number;
  steerResponse: number;
  lateralGripMult: number;
  bodyRollScale: number;
  pitchDiveScale: number;
  wetSlipFactor: number;
}

/**
 * 區分輕型機車、小轎車、貨車三類以上物理手感參數
 */
export function getVehiclePhysicsProfile(kind: VehicleKind): VehiclePhysicsProfile {
  if (kind === 'scooter') {
    return {
      category: 'scooter',
      massKg: 118,
      accelMult: 1.16,
      brakeMult: 1.24,
      steerResponse: 1.38,
      lateralGripMult: 0.94,
      bodyRollScale: 1.85,
      pitchDiveScale: 1.25,
      wetSlipFactor: 1.32,
    };
  }
  if (kind === 'pickup') {
    return {
      category: 'truck',
      massKg: 2380,
      accelMult: 0.82,
      brakeMult: 0.78,
      steerResponse: 0.78,
      lateralGripMult: 0.88,
      bodyRollScale: 1.28,
      pitchDiveScale: 1.15,
      wetSlipFactor: 1.18,
    };
  }
  if (kind === 'suv') {
    return {
      category: 'car',
      massKg: 1860,
      accelMult: 0.93,
      brakeMult: 0.92,
      steerResponse: 0.9,
      lateralGripMult: 0.96,
      bodyRollScale: 1.15,
      pitchDiveScale: 1.05,
      wetSlipFactor: 1.08,
    };
  }
  if (kind === 'sports' || kind === 'police') {
    return {
      category: 'car',
      massKg: 1380,
      accelMult: 1.08,
      brakeMult: 1.12,
      steerResponse: 1.1,
      lateralGripMult: 1.06,
      bodyRollScale: 0.78,
      pitchDiveScale: 0.85,
      wetSlipFactor: 1.02,
    };
  }
  return {
    category: 'car',
    massKg: 1460,
    accelMult: 1.0,
    brakeMult: 1.0,
    steerResponse: 1.0,
    lateralGripMult: 1.0,
    bodyRollScale: 0.95,
    pitchDiveScale: 0.96,
    wetSlipFactor: 1.08,
  };
}

export interface WantedResponsePlan {
  wantedLevel: number;
  maxCruisers: number;
  deployRoadblocks: boolean;
  deployHelicopter: boolean;
  decayRatePerSec: number;
  pursuitAggression: number;
}

/**
 * 依 1-5 星通緝等級決定警力部署規模（警車、路障、直升機與甩開冷卻速率）
 */
export function computeWantedResponsePlan(wantedLevel: number): WantedResponsePlan {
  const lvl = Math.max(0, Math.min(5, Math.floor(wantedLevel)));
  if (lvl === 0) {
    return {
      wantedLevel: 0,
      maxCruisers: 0,
      deployRoadblocks: false,
      deployHelicopter: false,
      decayRatePerSec: 0,
      pursuitAggression: 0,
    };
  }
  return {
    wantedLevel: lvl,
    maxCruisers: lvl === 1 ? 1 : lvl === 2 ? 2 : lvl === 3 ? 3 : lvl === 4 ? 4 : 5,
    deployRoadblocks: lvl >= 3,
    deployHelicopter: lvl >= 4,
    decayRatePerSec: Math.max(0.65, 1.45 - lvl * 0.16),
    pursuitAggression: 0.72 + lvl * 0.14,
  };
}

export interface PolicePursuitStepInput {
  wantedLevel: number;
  currentThreat: number;
  inSight: boolean;
  closestUnitDist: number;
  activeUnits: number;
  wantedCooldown: number;
  dt: number;
}

export interface PolicePursuitStepResult {
  wantedLevel: number;
  wantedCooldown: number;
  threat: number;
  mode: PoliceSearchMode;
  cooldownRatio: number;
}

export const WANTED_COOLDOWN_MAX_SEC = 18;

/**
 * 警匪 AI 追捕／搜尋與即時警力威脅度 (0..100) 演算法：
 * - 目擊玩家 (inSight) 時警力鎖定並將威脅度推升，通緝星級不會消退。
 * - 玩家脫離建築遮蔽／警車與直升機視線後轉入「搜尋 / 脫離警戒」，威脅度平滑衰減且冷卻開始倒數。
 */
export function evaluatePoliceSearchAndThreat(
  input: PolicePursuitStepInput
): PolicePursuitStepResult {
  const lvl = Math.max(0, Math.min(5, Math.floor(input.wantedLevel)));
  const dt = Math.max(0, Math.min(0.25, input.dt));

  if (lvl === 0) {
    const cooledThreat = Math.max(0, input.currentThreat - 42 * dt);
    return {
      wantedLevel: 0,
      wantedCooldown: 0,
      threat: Math.round(cooledThreat * 10) / 10,
      mode: 'idle',
      cooldownRatio: 0,
    };
  }

  const plan = computeWantedResponsePlan(lvl);
  const proxFactor =
    input.closestUnitDist < 999
      ? Math.max(0, Math.min(1, 1 - input.closestUnitDist / 135))
      : 0;
  const unitBonus = Math.min(14, input.activeUnits * 3.5);

  let nextThreat = input.currentThreat;
  let nextCooldown = input.wantedCooldown;
  let nextWanted = lvl;

  if (input.inSight) {
    // 目擊中：重置或保持較高冷卻，威脅度快速升至與星級、距離成正比的區間
    const targetThreat = Math.min(100, 38 + lvl * 11 + proxFactor * 26 + unitBonus);
    const rate = targetThreat > nextThreat ? 55 : 18;
    nextThreat += Math.sign(targetThreat - nextThreat) * Math.min(Math.abs(targetThreat - nextThreat), rate * dt);
    nextCooldown = Math.max(nextCooldown, WANTED_COOLDOWN_MAX_SEC * (0.72 + lvl * 0.05));
  } else {
    // 脫離視線：進入搜尋冷卻期，威脅度隨距上次目擊與警車距離逐步冷卻
    const floorThreat = Math.max(8, lvl * 7 + proxFactor * 22);
    const coolSpeed = proxFactor < 0.25 ? 16 : 9;
    if (nextThreat > floorThreat) {
      nextThreat = Math.max(floorThreat, nextThreat - coolSpeed * dt);
    } else {
      nextThreat = Math.min(floorThreat, nextThreat + 8 * dt);
    }
    const evasionBoost = input.closestUnitDist > 95 ? 1.38 : 0.92;
    nextCooldown -= plan.decayRatePerSec * evasionBoost * dt;
    if (nextCooldown <= 0) {
      nextWanted = Math.max(0, lvl - 1);
      nextCooldown = nextWanted > 0 ? 14 : 0;
    }
  }

  nextThreat = Math.max(0, Math.min(100, nextThreat));
  const mode: PoliceSearchMode =
    nextWanted === 0
      ? 'idle'
      : input.inSight
        ? 'pursuing'
        : nextThreat >= 32
          ? 'searching'
          : 'evading';

  return {
    wantedLevel: nextWanted,
    wantedCooldown: Math.max(0, nextCooldown),
    threat: Math.round(nextThreat * 10) / 10,
    mode,
    cooldownRatio:
      nextWanted > 0
        ? Math.max(0, Math.min(1, nextCooldown / WANTED_COOLDOWN_MAX_SEC))
        : 0,
  };
}

/** 單次極嚴重撞擊立即引爆門檻 (m/s，約 202 km/h，避免正常擦撞過易爆炸) */
export const SEVERE_CRASH_EXPLOSION_SPEED_MS = 56;

export interface CrashDamageResult {
  damageDelta: number;
  nextDamage: number;
  explodedNow: boolean;
}

/**
 * 計算車輛撞擊累積損壞與是否因過重撞擊或耐久歸零而引爆
 */
export function computeCrashDamageAndExplosion(
  currentDamage: number,
  impactSpeedMs: number,
  massFactor = 1.0,
  speedThresholdMs = SEVERE_CRASH_EXPLOSION_SPEED_MS
): CrashDamageResult {
  const absSpd = Math.max(0, Math.abs(impactSpeedMs));
  if (absSpd < 8) {
    return {
      damageDelta: 0,
      nextDamage: Math.max(0, Math.min(1, currentDamage)),
      explodedNow: currentDamage >= 1,
    };
  }
  const severeHit = absSpd >= speedThresholdMs;
  const rawDelta = Math.min(0.22, (absSpd - 8.0) * 0.0145 * massFactor);
  const nextDamage = severeHit ? 1 : Math.min(1, Math.max(0, currentDamage) + rawDelta);
  return {
    damageDelta: rawDelta,
    nextDamage,
    explodedNow: severeHit || nextDamage >= 1,
  };
}

/**
 * 計算爆炸衝擊波隨距離衰減的傷害與推力係數 (0..1)
 */
export function computeExplosionBlastFactor(distanceMeters: number, blastRadiusMeters = 10.5): number {
  if (distanceMeters >= blastRadiusMeters || distanceMeters < 0) return 0;
  const falloff = 1 - distanceMeters / blastRadiusMeters;
  return Math.max(0, Math.min(1, falloff * falloff));
}

export type RepeatableJobId = 'delivery_loop' | 'taxi_fare' | 'freight_haul';

export interface RepeatableJobTemplate {
  id: RepeatableJobId;
  title: string;
  pickupLabel: string;
  pickupX: number;
  pickupZ: number;
  dropoffLabel: string;
  dropoffX: number;
  dropoffZ: number;
  pickupTimeSec: number;
  dropoffTimeSec: number;
  rewardCash: number;
  vehicleHint: string;
}

export const REPEATABLE_JOB_LOCATIONS: Array<{
  name: string;
  x: number;
  z: number;
}> = [
  { name: '布袋觀光魚市南門', x: -68, z: 16 },
  { name: '7-ELEVEN 布袋港門市', x: 148, z: 16 },
  { name: '高跟鞋教堂海景公園', x: -790, z: -240 },
  { name: '布袋嘉應廟廣場', x: 560, z: -195 },
  { name: '台17線洲南鹽場路口', x: 1056, z: -720 },
  { name: '布袋商港旅客中心', x: -1480, z: 320 },
  { name: '好美里 3D 彩繪村口', x: -1520, z: 4380 },
  { name: '台南北門井仔腳鹽田', x: -1720, z: 13040 },
];

export function generateRepeatableJob(
  id: RepeatableJobId,
  seedIdx: number
): RepeatableJobTemplate {
  const n = REPEATABLE_JOB_LOCATIONS.length;
  const pickA = REPEATABLE_JOB_LOCATIONS[Math.abs(seedIdx) % n];
  const pickB = REPEATABLE_JOB_LOCATIONS[(Math.abs(seedIdx) + 3) % n];
  const dist = Math.hypot(pickB.x - pickA.x, pickB.z - pickA.z);
  const baseReward = Math.round(dist * 0.65);

  if (id === 'delivery_loop') {
    return {
      id,
      title: '外送快遞 · 蚵仔煎急件',
      pickupLabel: pickA.name,
      pickupX: pickA.x,
      pickupZ: pickA.z,
      dropoffLabel: pickB.name,
      dropoffX: pickB.x,
      dropoffZ: pickB.z,
      pickupTimeSec: 65,
      dropoffTimeSec: Math.max(65, Math.round(dist * 0.14) + 38),
      rewardCash: Math.max(550, Math.min(2400, baseReward + 320)),
      vehicleHint: '建議駕駛輕型機車穿街送餐',
    };
  }
  if (id === 'taxi_fare') {
    return {
      id,
      title: '計程車載客 · 沿海接駁',
      pickupLabel: pickA.name,
      pickupX: pickA.x,
      pickupZ: pickA.z,
      dropoffLabel: pickB.name,
      dropoffX: pickB.x,
      dropoffZ: pickB.z,
      pickupTimeSec: 70,
      dropoffTimeSec: Math.max(70, Math.round(dist * 0.13) + 42),
      rewardCash: Math.max(680, Math.min(2800, baseReward + 420)),
      vehicleHint: '需駕駛四輪汽車載送乘客',
    };
  }
  return {
    id,
    title: '貨運運輸 · 漁港冷凍鮮貨',
    pickupLabel: '布袋商港貨櫃碼頭',
    pickupX: -1480,
    pickupZ: 320,
    dropoffLabel: pickB.name,
    dropoffX: pickB.x,
    dropoffZ: pickB.z,
    pickupTimeSec: 75,
    dropoffTimeSec: Math.max(80, Math.round(dist * 0.16) + 50),
    rewardCash: Math.max(920, Math.min(3400, baseReward + 680)),
    vehicleHint: '建議駕駛貨卡／休旅穩定運貨',
  };
}
