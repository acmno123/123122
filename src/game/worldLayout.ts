import type { LandmarkDef, SchoolCampusDef, VehicleKind } from '../types/game';

/**
 * Pure real-scale geography, road network, 4-lane median, Hwy 61 bidirectional ramps,
 * road-edge building placement, and multiplayer room state helpers for Budai Coast.
 * 1 world unit = 1 meter.
 */

export const ANCHOR_WORLD_X = -68;
export const ANCHOR_WORLD_Z = -7;
export const ANCHOR_LAT = 23.3775;
export const ANCHOR_LNG = 120.1558;
export const METERS_PER_DEG_LAT = 110750;
export const METERS_PER_DEG_LNG = 102150;

export const WORLD_BOUNDS = {
  minX: -2650,
  maxX: 4300,
  minZ: -4500,
  maxZ: 13500,
};

export function worldToLatLng(wx: number, wz: number): { lat: number; lng: number } {
  return {
    lat: ANCHOR_LAT - (wz - ANCHOR_WORLD_Z) / METERS_PER_DEG_LAT,
    lng: ANCHOR_LNG + (wx - ANCHOR_WORLD_X) / METERS_PER_DEG_LNG,
  };
}

export function latLngToWorld(lat: number, lng: number): { x: number; z: number } {
  const rawX = ANCHOR_WORLD_X + (lng - ANCHOR_LNG) * METERS_PER_DEG_LNG;
  const rawZ = ANCHOR_WORLD_Z - (lat - ANCHOR_LAT) * METERS_PER_DEG_LAT;
  return {
    x: Math.round(Math.max(WORLD_BOUNDS.minX + 40, Math.min(WORLD_BOUNDS.maxX - 40, rawX))),
    z: Math.round(Math.max(WORLD_BOUNDS.minZ + 40, Math.min(WORLD_BOUNDS.maxZ - 40, rawZ))),
  };
}

export const ROAD_WIDTH_2LANE = 12;
export const ROAD_WIDTH_4LANE = 22;
export const MEDIAN_WIDTH = 2.2;
export const MEDIAN_TIRE_HEIGHT = 0.64;
export const HWY61_X = 1608;
export const HWY61_DECK_HALF_W = 15;
export const HWY61_RAMP_WIDTH = 6.6;
export const HWY61_RAMP_OFFSET = 18.3; // |xRamp - HWY61_X| -> inner edge flush at ±15.0m
export const HWY61_DECK_Y = 11.5;

export interface RoadSpan {
  axis: 'ns' | 'ew';
  coord: number; // x for NS, z for EW
  min: number; // zMin for NS, xMin for EW
  max: number; // zMax for NS, xMax for EW
  lanes: 2 | 4;
  width: number;
  hasMedian: boolean;
  name: string;
}

export const ROAD_AVENUES_X = [-1480, -790, -210, -68, 160, 340, 560, 820, 1056, 2180, 3780];
export const ROAD_STREETS_Z = [
  -4220, -4020, -3840, -1800, -720, -240, -105, 16, 156, 320, 480, 960, 2540, 3280, 4380, 4560,
  9920, 10200, 11920, 12160, 13040,
];

export const ROAD_SPANS: RoadSpan[] = [
  // N-S Roads
  { axis: 'ns', coord: -1480, min: 320, max: 520, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '布袋商港聯絡道' },
  { axis: 'ns', coord: -1480, min: 4320, max: 5260, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '好美里海岸道' },
  { axis: 'ns', coord: -1480, min: 9880, max: 13120, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '北門濱海路' },
  { axis: 'ns', coord: -790, min: -280, max: -90, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '高跟鞋海景路' },
  { axis: 'ns', coord: -210, min: -280, max: 490, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '布新跨港路' },
  { axis: 'ns', coord: -68, min: -260, max: -90, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '漁市北岸路' },
  { axis: 'ns', coord: -68, min: -16, max: 490, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '漁市港濱路' },
  { axis: 'ns', coord: 160, min: -260, max: -90, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '龍宮北路' },
  { axis: 'ns', coord: 160, min: -16, max: 4390, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '嘉29海岸公路' },
  { axis: 'ns', coord: 340, min: -245, max: -95, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '布袋新興北街' },
  { axis: 'ns', coord: 340, min: -16, max: 490, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '新興路' },
  { axis: 'ns', coord: 560, min: -740, max: -90, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '太平北路' },
  { axis: 'ns', coord: 560, min: -16, max: 490, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '太平南路' },
  { axis: 'ns', coord: 820, min: -740, max: -90, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '鹽場東路' },
  { axis: 'ns', coord: 820, min: -16, max: 980, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '永安路' },
  // 台17線 4-lane divided arterial (across Guogou, Downtown, Five-King Bridge & Beimen)
  { axis: 'ns', coord: 1056, min: -4300, max: -90, lanes: 4, width: ROAD_WIDTH_4LANE, hasMedian: true, name: '台17線濱海公路北段' },
  { axis: 'ns', coord: 1056, min: -16, max: 7400, lanes: 4, width: ROAD_WIDTH_4LANE, hasMedian: true, name: '台17線濱海公路南段' },
  { axis: 'ns', coord: 1056, min: 8300, max: 13100, lanes: 4, width: ROAD_WIDTH_4LANE, hasMedian: true, name: '台17線北門段' },
  // East country avenues (Daliao & Jingshan)
  { axis: 'ns', coord: 2180, min: -760, max: -90, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '貴林聯絡道' },
  { axis: 'ns', coord: 2180, min: -16, max: 520, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '大寮大道' },
  { axis: 'ns', coord: 3780, min: -760, max: -90, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '景山北路' },
  { axis: 'ns', coord: 3780, min: -16, max: 520, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '景山南路' },

  // E-W Roads
  { axis: 'ew', coord: -4220, min: 980, max: 1650, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '過溝北街' },
  { axis: 'ew', coord: -4020, min: 980, max: 1720, lanes: 4, width: ROAD_WIDTH_4LANE, hasMedian: true, name: '過溝交流道聯絡道' },
  { axis: 'ew', coord: -3840, min: 980, max: 1540, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '過溝南街' },
  { axis: 'ew', coord: -1800, min: 980, max: 1580, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '漁電共生聯絡道' },
  { axis: 'ew', coord: -720, min: 520, max: 3820, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '洲南鹽場 · 景山路' },
  { axis: 'ew', coord: -240, min: -840, max: 1080, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '高跟鞋海景大道' },
  { axis: 'ew', coord: -105, min: -840, max: 1080, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '龍宮北岸街' },
  // 中山路 / 縣道172線 (4-lane divided boulevard from Downtown across Hwy 61 east to Jingshan)
  { axis: 'ew', coord: 16, min: -220, max: 550, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '中山路魚市段' },
  { axis: 'ew', coord: 16, min: 550, max: 3840, lanes: 4, width: ROAD_WIDTH_4LANE, hasMedian: true, name: '中山路 / 縣道172線' },
  // 布袋商港大道 (4-lane divided avenue from Commercial Port into Downtown)
  { axis: 'ew', coord: 156, min: -220, max: 1068, lanes: 4, width: ROAD_WIDTH_4LANE, hasMedian: true, name: '布袋市區商港路' },
  { axis: 'ew', coord: 320, min: -1840, max: 1068, lanes: 4, width: ROAD_WIDTH_4LANE, hasMedian: true, name: '布袋商港大道' },
  { axis: 'ew', coord: 480, min: -1840, max: 2220, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '布袋南外環路' },
  { axis: 'ew', coord: 960, min: 140, max: 1080, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '永安新岑聯絡道' },
  { axis: 'ew', coord: 2540, min: -160, max: 1080, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '新岑漁村路' },
  { axis: 'ew', coord: 3280, min: 140, max: 1080, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '新塭大街' },
  { axis: 'ew', coord: 4380, min: -1680, max: 1720, lanes: 4, width: ROAD_WIDTH_4LANE, hasMedian: true, name: '好美里交流道聯外道' },
  { axis: 'ew', coord: 4560, min: -1620, max: 200, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '好美南街' },
  // Tainan Beimen E-W Roads
  { axis: 'ew', coord: 9920, min: -1540, max: 1720, lanes: 4, width: ROAD_WIDTH_4LANE, hasMedian: true, name: '台17南鯤鯓交流道線' },
  { axis: 'ew', coord: 10200, min: -1540, max: 1080, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '南鯤鯓廟前大道' },
  { axis: 'ew', coord: 11920, min: -1620, max: 1080, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '北門遊客中心路' },
  { axis: 'ew', coord: 12160, min: -1740, max: -1440, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '北門水晶教堂路' },
  { axis: 'ew', coord: 13040, min: -1780, max: 1080, lanes: 2, width: ROAD_WIDTH_2LANE, hasMedian: false, name: '井仔腳瓦盤鹽田大道' },
];

export const NARROW_ROAD_WIDTH = 4.8; // 約兩台機車＋一台轎車寬度的單線巷弄小路

export interface NarrowRoadDef {
  id: string;
  name: string;
  axis: 'ns' | 'ew';
  coord: number;
  min: number;
  max: number;
  width: number;
}

export const BUDAI_NARROW_ROADS: NarrowRoadDef[] = [
  { id: 'alley_jiaying', name: '嘉應廟南側小巷', axis: 'ew', coord: -158, min: 340, max: 560, width: NARROW_ROAD_WIDTH },
  { id: 'alley_harbor', name: '海港二巷', axis: 'ns', coord: 448, min: 156, max: 320, width: NARROW_ROAD_WIDTH },
  { id: 'alley_yongan', name: '永安庄內小路', axis: 'ew', coord: 240, min: 820, max: 1056, width: NARROW_ROAD_WIDTH },
  { id: 'alley_guogou', name: '過溝田邊小路', axis: 'ns', coord: 1460, min: -4020, max: -3840, width: NARROW_ROAD_WIDTH },
  { id: 'alley_haomei', name: '好美漁村小巷', axis: 'ns', coord: -1340, min: 4380, max: 4560, width: NARROW_ROAD_WIDTH },
];

export interface PedestrianStreetDef {
  id: string;
  name: string;
  axis: 'ns' | 'ew';
  coord: number;
  min: number;
  max: number;
  width: number;
}

/** 布袋鎮專屬行人徒步街道（紅磚石板鋪面、車阻柱擋車、街燈座椅與兩側商圈行道樹） */
export const BUDAI_PEDESTRIAN_STREETS: PedestrianStreetDef[] = [
  { id: 'ped_fishmarket', name: '布袋觀光魚市海鮮徒步街', axis: 'ew', coord: -11, min: -128, max: -78, width: 6.8 },
  { id: 'ped_zhongshan', name: '布袋中山文創行人徒步巷', axis: 'ns', coord: 250, min: 30, max: 142, width: 6.2 },
  { id: 'ped_taiping', name: '布袋海風美食行人徒步街', axis: 'ew', coord: 238, min: 356, max: 544, width: 6.2 },
  { id: 'ped_guogou', name: '過溝老街行人徒步區', axis: 'ew', coord: -3930, min: 1085, max: 1310, width: 5.8 },
];

export const BUDAI_PEDESTRIAN_WALK_ROUTES: Array<[number, number, number, number]> =
  BUDAI_PEDESTRIAN_STREETS.flatMap((ps) =>
    ps.axis === 'ew'
      ? ([
          [ps.min + 6, ps.coord - 1.3, ps.max - 6, ps.coord - 1.3],
          [ps.max - 6, ps.coord + 1.3, ps.min + 6, ps.coord + 1.3],
        ] as Array<[number, number, number, number]>)
      : ([
          [ps.coord - 1.3, ps.min + 6, ps.coord - 1.3, ps.max - 6],
          [ps.coord + 1.3, ps.max - 6, ps.coord + 1.3, ps.min + 6],
        ] as Array<[number, number, number, number]>)
  );

export interface Hwy61InterchangeDef {
  id: string;
  name: string;
  zCross: number; // ground cross-road z
}

export interface Hwy61RampDef {
  id: string;
  interchangeId: string;
  name: string;
  side: 'west' | 'east';
  direction: 'north' | 'south';
  x: number;
  width: number;
  zGround: number;
  zDeck: number;
  zMergeEnd: number;
}

export const HWY61_INTERCHANGES: Hwy61InterchangeDef[] = [
  { id: 'guogou', name: '過溝交流道', zCross: -4020 },
  { id: 'salt', name: '布袋一 / 鹽場交流道', zCross: -720 },
  { id: 'downtown', name: '布袋二 / 市區172交流道', zCross: 16 },
  { id: 'haomeili', name: '好美里交流道', zCross: 4380 },
  { id: 'beimen', name: '台南北門交流道', zCross: 9920 },
];

// Each interchange features 4 single-lane (6.6m) ramps:
// West-North, West-South, East-North, East-South
export const HWY61_RAMPS: Hwy61RampDef[] = HWY61_INTERCHANGES.flatMap((ic) => {
  const xW = HWY61_X - HWY61_RAMP_OFFSET;
  const xE = HWY61_X + HWY61_RAMP_OFFSET;
  return [
    {
      id: `${ic.id}_wn`,
      interchangeId: ic.id,
      name: `${ic.name} · 西側往北匝道`,
      side: 'west' as const,
      direction: 'north' as const,
      x: xW,
      width: HWY61_RAMP_WIDTH,
      zGround: ic.zCross - 14,
      zDeck: ic.zCross - 134,
      zMergeEnd: ic.zCross - 214,
    },
    {
      id: `${ic.id}_ws`,
      interchangeId: ic.id,
      name: `${ic.name} · 西側往南匝道`,
      side: 'west' as const,
      direction: 'south' as const,
      x: xW,
      width: HWY61_RAMP_WIDTH,
      zGround: ic.zCross + 14,
      zDeck: ic.zCross + 134,
      zMergeEnd: ic.zCross + 214,
    },
    {
      id: `${ic.id}_en`,
      interchangeId: ic.id,
      name: `${ic.name} · 東側往北匝道`,
      side: 'east' as const,
      direction: 'north' as const,
      x: xE,
      width: HWY61_RAMP_WIDTH,
      zGround: ic.zCross - 14,
      zDeck: ic.zCross - 134,
      zMergeEnd: ic.zCross - 214,
    },
    {
      id: `${ic.id}_es`,
      interchangeId: ic.id,
      name: `${ic.name} · 東側往南匝道`,
      side: 'east' as const,
      direction: 'south' as const,
      x: xE,
      width: HWY61_RAMP_WIDTH,
      zGround: ic.zCross + 14,
      zDeck: ic.zCross + 134,
      zMergeEnd: ic.zCross + 214,
    },
  ];
});

export interface Hwy61ConnectorDef {
  id: string;
  interchangeId: string;
  name: string;
  axis: 'ns' | 'ew';
  coord: number; // x if ns, z if ew
  min: number;
  max: number;
  width: number;
}

// Single-line (6.6m) ground connector roads tying Hwy 61 interchange ramp junctions to intersecting arterials
export const HWY61_CONNECTORS: Hwy61ConnectorDef[] = HWY61_INTERCHANGES.flatMap((ic) => {
  const xW = HWY61_X - HWY61_RAMP_OFFSET;
  const xE = HWY61_X + HWY61_RAMP_OFFSET;
  const list: Hwy61ConnectorDef[] = [
    {
      id: `${ic.id}_conn_w`,
      interchangeId: ic.id,
      name: `${ic.name}西側單線聯絡道`,
      axis: 'ns',
      coord: xW,
      min: ic.zCross - 22,
      max: ic.zCross + 22,
      width: HWY61_RAMP_WIDTH,
    },
    {
      id: `${ic.id}_conn_e`,
      interchangeId: ic.id,
      name: `${ic.name}東側單線聯絡道`,
      axis: 'ns',
      coord: xE,
      min: ic.zCross - 22,
      max: ic.zCross + 22,
      width: HWY61_RAMP_WIDTH,
    },
  ];
  // Extra single-line feeder road bridging interchange East junctions into nearby arterials
  if (ic.id === 'downtown') {
    list.push({
      id: 'downtown_conn_south_feeder',
      interchangeId: ic.id,
      name: '布袋二交流道南向單線聯絡道',
      axis: 'ns',
      coord: xE + 90,
      min: 16,
      max: 486,
      width: HWY61_RAMP_WIDTH,
    });
  } else if (ic.id === 'guogou') {
    list.push({
      id: 'guogou_conn_north_feeder',
      interchangeId: ic.id,
      name: '過溝交流道北街單線聯絡道',
      axis: 'ns',
      coord: xW - 55,
      min: -4226,
      max: -4014,
      width: HWY61_RAMP_WIDTH,
    });
  }
  return list;
});

export interface RoadIntersection {
  x: number;
  z: number;
  w: number;
  d: number;
  nsName: string;
  ewName: string;
  nsLanes: 2 | 4;
  ewLanes: 2 | 4;
  hasArrow: boolean;
  isInterchange?: boolean;
}

export function getRoadIntersections(): RoadIntersection[] {
  const nsRoads = ROAD_SPANS.filter((r) => r.axis === 'ns');
  const ewRoads = ROAD_SPANS.filter((r) => r.axis === 'ew');
  const seen = new Set<string>();
  const out: RoadIntersection[] = [];

  for (const ns of nsRoads) {
    for (const ew of ewRoads) {
      if (ew.coord >= ns.min - 2 && ew.coord <= ns.max + 2 && ns.coord >= ew.min - 2 && ns.coord <= ew.max + 2) {
        const key = `${ns.coord},${ew.coord}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          x: ns.coord,
          z: ew.coord,
          w: ns.width,
          d: ew.width,
          nsName: ns.name,
          ewName: ew.name,
          nsLanes: ns.lanes,
          ewLanes: ew.lanes,
          hasArrow: ns.lanes === 4 || ew.lanes === 4,
        });
      }
    }
  }
  return out;
}

export function getInterchangeSignalJunctions(): RoadIntersection[] {
  const ewRoads = ROAD_SPANS.filter((r) => r.axis === 'ew');
  const out: RoadIntersection[] = [];
  for (const ic of HWY61_INTERCHANGES) {
    const cross = ewRoads.find(
      (r) => Math.abs(r.coord - ic.zCross) < 2 && HWY61_X >= r.min - 2 && HWY61_X <= r.max + 2
    );
    if (!cross) continue;
    for (const side of ['west', 'east'] as const) {
      const x = side === 'west' ? HWY61_X - HWY61_RAMP_OFFSET : HWY61_X + HWY61_RAMP_OFFSET;
      out.push({
        x,
        z: ic.zCross,
        w: HWY61_RAMP_WIDTH,
        d: cross.width,
        nsName: `${ic.name}${side === 'west' ? '西側' : '東側'}匝道`,
        ewName: cross.name,
        nsLanes: 2,
        ewLanes: cross.lanes,
        hasArrow: cross.lanes === 4,
        isInterchange: true,
      });
    }
  }
  return out;
}

export function getAllSignalIntersections(): RoadIntersection[] {
  return [...getRoadIntersections(), ...getInterchangeSignalJunctions()];
}

let _cachedAllSignalIntersections: RoadIntersection[] | null = null;
function getCachedSignalIntersections(): RoadIntersection[] {
  if (!_cachedAllSignalIntersections) {
    _cachedAllSignalIntersections = getAllSignalIntersections();
  }
  return _cachedAllSignalIntersections;
}

/**
 * 判斷路口是否為「主要幹道大路口」：
 * - 任一方向為 4 線道（台17線、中山路/172縣道、商港大道等）
 * - 台61線交流道匝道口
 * - 布袋市區漁市／中心核心十字路口
 * 大路口深夜維持正常紅黃綠三色循環，僅偏僻／小型支線路口進入休眠閃燈模式。
 */
export function isMajorSignalIntersection(
  inter: Pick<RoadIntersection, 'x' | 'z' | 'nsLanes' | 'ewLanes' | 'isInterchange'>
): boolean {
  if (inter.isInterchange) return true;
  if (inter.nsLanes === 4 || inter.ewLanes === 4) return true;
  // 布袋鎮中心核心街區（龍宮／漁市／中山／新興一帶）維持正常運作
  if (inter.x >= -220 && inter.x <= 560 && inter.z >= -110 && inter.z <= 170) return true;
  return false;
}

/**
 * 判斷小路口的幹道方向（休眠時幹道閃紅燈、支線閃黃燈）。
 */
export function getIntersectionTrunkAxis(
  inter: Pick<RoadIntersection, 'x' | 'z' | 'nsLanes' | 'ewLanes'>
): 'ns' | 'ew' {
  if (inter.nsLanes > inter.ewLanes) return 'ns';
  if (inter.ewLanes > inter.nsLanes) return 'ew';
  // 嘉29海岸公路 (x=160)、南鯤鯓/北門濱海路 (x=-1480) 等南北向聯絡要道優先為幹道
  if (Math.abs(inter.x - 160) < 4 || Math.abs(inter.x - -1480) < 4) {
    return 'ns';
  }
  return 'ew';
}

export const TRAFFIC_SIGNAL_GREEN_SEC = 20;
export const TRAFFIC_SIGNAL_YELLOW_SEC = 4;
export const TRAFFIC_SIGNAL_ARROW_SEC = 5;
export const TRAFFIC_SIGNAL_RED_SEC = 24;
export const TRAFFIC_SIGNAL_4LIGHT_GREEN_SEC = 20;
export const TRAFFIC_SIGNAL_4LIGHT_YELLOW_SEC = 3;
export const TRAFFIC_SIGNAL_4LIGHT_ARROW_SEC = 5;
export const TRAFFIC_SIGNAL_4LIGHT_RED_SEC = 20;
export const TRAFFIC_SIGNAL_CYCLE_SEC =
  TRAFFIC_SIGNAL_GREEN_SEC +
  TRAFFIC_SIGNAL_YELLOW_SEC +
  TRAFFIC_SIGNAL_RED_SEC; // 48s cycle for both 3-light (20G+4Y+24R) and 4-light (20G+3Y+5LA+20R)

export type SignalPhaseKind =
  | 'green'
  | 'yellow'
  | 'red_arrow'
  | 'red'
  | 'flashing_yellow'
  | 'flashing_red';
export type SignalTimingMode = 'standard_3' | 'arrow_4_primary' | 'arrow_4_cross';

/** 深夜時段（20:00 至 05:30，與夜色 preset 對齊）偏僻小路口轉為休眠閃燈模式 */
export function isNightTrafficCautionHour(worldHour: number): boolean {
  const h = ((worldHour % 24) + 24) % 24;
  return h >= 20 || h < 5.5;
}

export function getIntersectionAxisSignalMode(
  inter: Pick<RoadIntersection, 'nsLanes' | 'ewLanes'>,
  axis: 'ns' | 'ew'
): SignalTimingMode {
  if (inter.nsLanes === 4) {
    return axis === 'ns' ? 'arrow_4_primary' : 'arrow_4_cross';
  }
  if (inter.ewLanes === 4) {
    return axis === 'ew' ? 'arrow_4_primary' : 'arrow_4_cross';
  }
  return 'standard_3';
}

export interface SignalEvaluation {
  phaseKind: SignalPhaseKind;
  phaseSec: number;
  greenOn: boolean;
  yellowOn: boolean;
  redOn: boolean;
  leftArrowOn: boolean;
  /** Red countdown seconds: 24..1 (or 28..1 / 25..1), null during green/yellow */
  countdownSec: number | null;
  /** Atlas tile index for countdown LED (0=OFF, 1..28=Red seconds) */
  tileIdx: number;
  /** Whether straight-ahead traffic may proceed */
  allowStraight: boolean;
  /** Whether left-turning traffic may proceed */
  allowLeftTurn: boolean;
}

/**
 * Deterministic 48-second traffic signal evaluation:
 * - Night sleep mode (small/remote intersections only):
 *   Alternating 2.0s cycle -> [0.0..0.9s] Trunk flashes RED -> [1.0..1.9s] Branch flashes YELLOW -> repeat
 * - 'standard_3': 20s Green -> 4s Yellow -> 24s Red (cross road offset by 24s)
 * - 'arrow_4_primary': 20s Green -> 3s Yellow -> 5s Red+LeftArrow -> 20s Red
 * - 'arrow_4_cross': 28s Red (during primary 20G+3Y+5LA) -> 17s Green -> 3s Yellow
 */
export function evaluateTrafficSignal(
  interIndex: number,
  axis: 'ns' | 'ew',
  modeOrHasArrow: boolean | SignalTimingMode,
  timeSec: number,
  nightCaution = false
): SignalEvaluation {
  const interList = getCachedSignalIntersections();
  const inter = interList[interIndex];
  const shouldSleep = nightCaution && Boolean(inter) && !isMajorSignalIntersection(inter);

  if (shouldSleep && inter) {
    const safeT = Math.max(0, timeSec);
    const trunkAxis = getIntersectionTrunkAxis(inter);
    const isTrunk = axis === trunkAxis;
    // 2.0 秒交互循環：先幹道亮紅燈（0.0~0.9s），熄滅後換支線亮黃燈（1.0~1.9s），以此類推
    const cycle = ((safeT % 2.0) + 2.0) % 2.0;
    const trunkRedOn = cycle < 0.9;
    const branchYellowOn = cycle >= 1.0 && cycle < 1.9;
    return {
      phaseKind: isTrunk ? 'flashing_red' : 'flashing_yellow',
      phaseSec: cycle,
      greenOn: false,
      yellowOn: isTrunk ? false : branchYellowOn,
      redOn: isTrunk ? trunkRedOn : false,
      leftArrowOn: false,
      countdownSec: null,
      tileIdx: 0,
      allowStraight: true,
      allowLeftTurn: true,
    };
  }
  const mode: SignalTimingMode =
    typeof modeOrHasArrow === 'string'
      ? modeOrHasArrow
      : modeOrHasArrow
        ? 'arrow_4_primary'
        : 'standard_3';
  const interOffset = (interIndex % 4) * 12;

  if (mode === 'arrow_4_primary') {
    const phaseSec =
      (((timeSec + interOffset) % TRAFFIC_SIGNAL_CYCLE_SEC) + TRAFFIC_SIGNAL_CYCLE_SEC) %
      TRAFFIC_SIGNAL_CYCLE_SEC;
    if (phaseSec < TRAFFIC_SIGNAL_4LIGHT_GREEN_SEC) {
      return {
        phaseKind: 'green',
        phaseSec,
        greenOn: true,
        yellowOn: false,
        redOn: false,
        leftArrowOn: false,
        countdownSec: null,
        tileIdx: 0,
        allowStraight: true,
        allowLeftTurn: true,
      };
    }
    const yellowEnd = TRAFFIC_SIGNAL_4LIGHT_GREEN_SEC + TRAFFIC_SIGNAL_4LIGHT_YELLOW_SEC; // 23
    if (phaseSec < yellowEnd) {
      return {
        phaseKind: 'yellow',
        phaseSec,
        greenOn: false,
        yellowOn: true,
        redOn: false,
        leftArrowOn: false,
        countdownSec: null,
        tileIdx: 0,
        allowStraight: false,
        allowLeftTurn: false,
      };
    }
    const arrowEnd = yellowEnd + TRAFFIC_SIGNAL_4LIGHT_ARROW_SEC; // 28
    const redRemaining = Math.max(1, Math.min(28, Math.ceil(TRAFFIC_SIGNAL_CYCLE_SEC - phaseSec)));
    if (phaseSec < arrowEnd) {
      return {
        phaseKind: 'red_arrow',
        phaseSec,
        greenOn: false,
        yellowOn: false,
        redOn: true,
        leftArrowOn: true,
        countdownSec: redRemaining,
        tileIdx: redRemaining,
        allowStraight: false,
        allowLeftTurn: true,
      };
    }
    return {
      phaseKind: 'red',
      phaseSec,
      greenOn: false,
      yellowOn: false,
      redOn: true,
      leftArrowOn: false,
      countdownSec: redRemaining,
      tileIdx: redRemaining,
      allowStraight: false,
      allowLeftTurn: false,
    };
  }

  if (mode === 'arrow_4_cross') {
    const phaseSec =
      (((timeSec + interOffset) % TRAFFIC_SIGNAL_CYCLE_SEC) + TRAFFIC_SIGNAL_CYCLE_SEC) %
      TRAFFIC_SIGNAL_CYCLE_SEC;
    const crossGreenStart =
      TRAFFIC_SIGNAL_4LIGHT_GREEN_SEC +
      TRAFFIC_SIGNAL_4LIGHT_YELLOW_SEC +
      TRAFFIC_SIGNAL_4LIGHT_ARROW_SEC; // 28
    const crossYellowStart = TRAFFIC_SIGNAL_CYCLE_SEC - TRAFFIC_SIGNAL_4LIGHT_YELLOW_SEC; // 45
    if (phaseSec < crossGreenStart) {
      const redRemaining = Math.max(1, Math.min(28, Math.ceil(crossGreenStart - phaseSec)));
      return {
        phaseKind: 'red',
        phaseSec,
        greenOn: false,
        yellowOn: false,
        redOn: true,
        leftArrowOn: false,
        countdownSec: redRemaining,
        tileIdx: redRemaining,
        allowStraight: false,
        allowLeftTurn: false,
      };
    }
    if (phaseSec < crossYellowStart) {
      return {
        phaseKind: 'green',
        phaseSec,
        greenOn: true,
        yellowOn: false,
        redOn: false,
        leftArrowOn: false,
        countdownSec: null,
        tileIdx: 0,
        allowStraight: true,
        allowLeftTurn: true,
      };
    }
    return {
      phaseKind: 'yellow',
      phaseSec,
      greenOn: false,
      yellowOn: true,
      redOn: false,
      leftArrowOn: false,
      countdownSec: null,
      tileIdx: 0,
      allowStraight: false,
      allowLeftTurn: false,
    };
  }

  const axisOffset = axis === 'ew' ? 24 : 0;
  const phaseSec =
    (((timeSec + interOffset + axisOffset) % TRAFFIC_SIGNAL_CYCLE_SEC) + TRAFFIC_SIGNAL_CYCLE_SEC) %
    TRAFFIC_SIGNAL_CYCLE_SEC;

  if (phaseSec < TRAFFIC_SIGNAL_GREEN_SEC) {
    return {
      phaseKind: 'green',
      phaseSec,
      greenOn: true,
      yellowOn: false,
      redOn: false,
      leftArrowOn: false,
      countdownSec: null,
      tileIdx: 0,
      allowStraight: true,
      allowLeftTurn: true,
    };
  }
  if (phaseSec < TRAFFIC_SIGNAL_GREEN_SEC + TRAFFIC_SIGNAL_YELLOW_SEC) {
    return {
      phaseKind: 'yellow',
      phaseSec,
      greenOn: false,
      yellowOn: true,
      redOn: false,
      leftArrowOn: false,
      countdownSec: null,
      tileIdx: 0,
      allowStraight: false,
      allowLeftTurn: false,
    };
  }
  const redRemaining = Math.max(1, Math.min(24, Math.ceil(TRAFFIC_SIGNAL_CYCLE_SEC - phaseSec)));
  return {
    phaseKind: 'red',
    phaseSec,
    greenOn: false,
    yellowOn: false,
    redOn: true,
    leftArrowOn: false,
    countdownSec: redRemaining,
    tileIdx: redRemaining,
    allowStraight: false,
    allowLeftTurn: false,
  };
}

export interface PedestrianSignalEvaluation {
  redOn: boolean;
  greenOn: boolean;
  blinking: boolean;
}

/**
 * Pedestrian signal strictly tracks traffic light phase:
 * - Sleep mode (flashing_red / flashing_yellow) -> Pedestrian Red flashes ON/OFF
 * - Red traffic light -> Pedestrian Red ON
 * - Green traffic light -> Pedestrian Green ON
 * - Yellow traffic light -> Pedestrian Green blinks on/off until Red starts
 */
export function evaluatePedestrianSignal(
  signal: Pick<SignalEvaluation, 'greenOn' | 'yellowOn' | 'redOn'> & {
    phaseKind?: SignalPhaseKind;
  },
  timeSec: number
): PedestrianSignalEvaluation {
  if (signal.phaseKind === 'flashing_yellow' || signal.phaseKind === 'flashing_red') {
    const safeT = Math.max(0, timeSec);
    const blinkOn = (((safeT % 1.0) + 1.0) % 1.0) < 0.6;
    return { redOn: blinkOn, greenOn: false, blinking: true };
  }
  if (signal.redOn) {
    return { redOn: true, greenOn: false, blinking: false };
  }
  if (signal.greenOn) {
    return { redOn: false, greenOn: true, blinking: false };
  }
  if (signal.yellowOn) {
    const blinkOn = Math.floor(Math.max(0, timeSec) * 4) % 2 === 0;
    return { redOn: false, greenOn: blinkOn, blinking: true };
  }
  return { redOn: true, greenOn: false, blinking: false };
}

export interface CrosswalkPedestrianPlacement {
  interIdx: number;
  corner: 'nw' | 'ne' | 'sw' | 'se';
  crosswalk: 'north' | 'south' | 'east' | 'west';
  x: number;
  z: number;
  /** Y-rotation in Three.js (+Z local front): 0=+Z (South), PI=-Z (North), +PI/2=+X (East), -PI/2=-X (West) */
  rotY: number;
  axis: 'ns' | 'ew';
  mode: SignalTimingMode;
}

/**
 * Compute corner pedestrian signal placements facing directly across each zebra crosswalk (斑馬線).
 * - North & South crosswalks run E-W across the N-S road -> synced to 'ew' traffic signal phase.
 * - East & West crosswalks run N-S across the E-W road -> synced to 'ns' traffic signal phase.
 */
export function getIntersectionPedestrianSignals(
  inter: Pick<RoadIntersection, 'x' | 'z' | 'w' | 'd' | 'nsLanes' | 'ewLanes'>,
  interIdx: number
): CrosswalkPedestrianPlacement[] {
  const offX = inter.w / 2 + 1.5;
  const offZ = inter.d / 2 + 1.5;
  const nsMode = getIntersectionAxisSignalMode(inter, 'ns');
  const ewMode = getIntersectionAxisSignalMode(inter, 'ew');

  const nwX = inter.x - offX;
  const neX = inter.x + offX;
  const nZ = inter.z - offZ;
  const sZ = inter.z + offZ;

  return [
    // NW corner: faces East (+X) across North crosswalk, faces South (+Z) across West crosswalk
    { interIdx, corner: 'nw', crosswalk: 'north', x: nwX, z: nZ, rotY: Math.PI / 2, axis: 'ew', mode: ewMode },
    { interIdx, corner: 'nw', crosswalk: 'west', x: nwX, z: nZ, rotY: 0, axis: 'ns', mode: nsMode },
    // NE corner: faces West (-X) across North crosswalk, faces South (+Z) across East crosswalk
    { interIdx, corner: 'ne', crosswalk: 'north', x: neX, z: nZ, rotY: -Math.PI / 2, axis: 'ew', mode: ewMode },
    { interIdx, corner: 'ne', crosswalk: 'east', x: neX, z: nZ, rotY: 0, axis: 'ns', mode: nsMode },
    // SW corner: faces East (+X) across South crosswalk, faces North (-Z) across West crosswalk
    { interIdx, corner: 'sw', crosswalk: 'south', x: nwX, z: sZ, rotY: Math.PI / 2, axis: 'ew', mode: ewMode },
    { interIdx, corner: 'sw', crosswalk: 'west', x: nwX, z: sZ, rotY: Math.PI, axis: 'ns', mode: nsMode },
    // SE corner: faces West (-X) across South crosswalk, faces North (-Z) across East crosswalk
    { interIdx, corner: 'se', crosswalk: 'south', x: neX, z: sZ, rotY: -Math.PI / 2, axis: 'ew', mode: ewMode },
    { interIdx, corner: 'se', crosswalk: 'east', x: neX, z: sZ, rotY: Math.PI, axis: 'ns', mode: nsMode },
  ];
}

export interface MedianSegment {
  axis: 'ns' | 'ew';
  coord: number;
  start: number;
  end: number;
  width: number;
}

/**
 * Computes raised central median strips for all 4-lane roads, cleanly broken around intersections
 * and over bridges / water openings.
 */
export function getFourLaneMedianSegments(): MedianSegment[] {
  const intersections = getRoadIntersections();
  const segments: MedianSegment[] = [];

  for (const span of ROAD_SPANS) {
    if (span.lanes !== 4 || !span.hasMedian) continue;
    const cuts: Array<[number, number]> = [];
    for (const inter of intersections) {
      if (span.axis === 'ns' && Math.abs(inter.x - span.coord) < 0.5) {
        const halfClear = inter.d / 2 + 5.5;
        cuts.push([inter.z - halfClear, inter.z + halfClear]);
      } else if (span.axis === 'ew' && Math.abs(inter.z - span.coord) < 0.5) {
        const halfClear = inter.w / 2 + 5.5;
        cuts.push([inter.x - halfClear, inter.x + halfClear]);
      }
    }
    // Keep Hwy 61 cross-under ground road open at Hwy 61 centerline
    if (span.axis === 'ew' && span.min < HWY61_X && span.max > HWY61_X) {
      cuts.push([HWY61_X - 24, HWY61_X + 24]);
    }
    // Keep Longgong Creek bridge deck open
    if (span.axis === 'ns') {
      cuts.push([-86, -16]);
      cuts.push([7385, 8315]); // Wu-Wang Estuary Bridge
    }

    cuts.sort((a, b) => a[0] - b[0]);
    let cursor = span.min + 6;
    for (const [cLo, cHi] of [...cuts, [span.max - 6, span.max - 6]]) {
      const segEnd = Math.min(cLo, span.max - 6);
      if (segEnd - cursor >= 14) {
        segments.push({
          axis: span.axis,
          coord: span.coord,
          start: cursor,
          end: segEnd,
          width: MEDIAN_WIDTH,
        });
      }
      cursor = Math.max(cursor, cHi);
    }
  }
  return segments;
}

export function isOnFourLaneMedian(x: number, z: number, margin = 0): boolean {
  const halfW = MEDIAN_WIDTH / 2 + margin;
  for (const seg of getFourLaneMedianSegments()) {
    if (seg.axis === 'ns') {
      if (Math.abs(x - seg.coord) <= halfW && z >= seg.start && z <= seg.end) return true;
    } else {
      if (Math.abs(z - seg.coord) <= halfW && x >= seg.start && x <= seg.end) return true;
    }
  }
  return false;
}

export interface NoScooterMarkingPlacement {
  x: number;
  z: number;
  /** Y-rotation matching right-hand traffic direction so vertical '禁行機車' reads upright top-to-bottom */
  rotY: number;
  axis: 'ns' | 'ew';
  roadName: string;
}

/**
 * Compute inner-lane vertical yellow '禁行機車' pavement markings placed right after
 * divided 4-lane intersections (路口後面) facing departing right-hand-drive traffic.
 */
export function getFourLaneNoScooterMarkings(): NoScooterMarkingPlacement[] {
  const intersections = getAllSignalIntersections();
  const fourLaneSpans = ROAD_SPANS.filter((s) => s.lanes === 4 && s.hasMedian);
  const out: NoScooterMarkingPlacement[] = [];
  const innerLaneOffset = 3.6;
  const seen = new Set<string>();

  const isValidSpot = (axis: 'ns' | 'ew', x: number, z: number, spanCoord: number, spanMin: number, spanMax: number): boolean => {
    if (isWaterPure(x, z)) return false;
    const along = axis === 'ns' ? z : x;
    if (along < spanMin + 5.5 || along > spanMax - 5.5) return false;
    for (const other of intersections) {
      if (axis === 'ns') {
        if (Math.abs(spanCoord - other.x) <= other.w / 2 + 1 && Math.abs(z - other.z) <= other.d / 2 + 2.5) {
          return false;
        }
      } else {
        if (Math.abs(spanCoord - other.z) <= other.d / 2 + 1 && Math.abs(x - other.x) <= other.w / 2 + 2.5) {
          return false;
        }
      }
    }
    return true;
  };

  const pushUnique = (item: NoScooterMarkingPlacement) => {
    const key = `${Math.round(item.x * 10)},${Math.round(item.z * 10)}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };

  for (const inter of intersections) {
    if (inter.nsLanes === 4) {
      const nsSpan = fourLaneSpans.find(
        (s) => s.axis === 'ns' && Math.abs(s.coord - inter.x) < 1 && inter.z >= s.min - 2 && inter.z <= s.max + 2
      );
      if (nsSpan) {
        // Northbound (-Z) departing into North block on East inner lane (+3.6m), rotY = 0
        const nx = inter.x + innerLaneOffset;
        const nz = inter.z - (inter.d / 2 + 6.5);
        if (isValidSpot('ns', nx, nz, nsSpan.coord, nsSpan.min, nsSpan.max)) {
          pushUnique({ x: nx, z: nz, rotY: 0, axis: 'ns', roadName: nsSpan.name });
        }
        // Southbound (+Z) departing into South block on West inner lane (-3.6m), rotY = PI
        const sx = inter.x - innerLaneOffset;
        const sz = inter.z + (inter.d / 2 + 6.5);
        if (isValidSpot('ns', sx, sz, nsSpan.coord, nsSpan.min, nsSpan.max)) {
          pushUnique({ x: sx, z: sz, rotY: Math.PI, axis: 'ns', roadName: nsSpan.name });
        }
      }
    }

    if (inter.ewLanes === 4) {
      const ewSpan = fourLaneSpans.find(
        (s) => s.axis === 'ew' && Math.abs(s.coord - inter.z) < 1 && inter.x >= s.min - 2 && inter.x <= s.max + 2
      );
      if (ewSpan) {
        // Eastbound (+X) departing into East block on South inner lane (+3.6m), rotY = -PI/2
        const ex = inter.x + (inter.w / 2 + 6.5);
        const ez = inter.z + innerLaneOffset;
        if (isValidSpot('ew', ex, ez, ewSpan.coord, ewSpan.min, ewSpan.max)) {
          pushUnique({ x: ex, z: ez, rotY: -Math.PI / 2, axis: 'ew', roadName: ewSpan.name });
        }
        // Westbound (-X) departing into West block on North inner lane (-3.6m), rotY = +PI/2
        const wx = inter.x - (inter.w / 2 + 6.5);
        const wz = inter.z - innerLaneOffset;
        if (isValidSpot('ew', wx, wz, ewSpan.coord, ewSpan.min, ewSpan.max)) {
          pushUnique({ x: wx, z: wz, rotY: Math.PI / 2, axis: 'ew', roadName: ewSpan.name });
        }
      }
    }
  }

  return out;
}

export function computeHwy61DeckOrRampHeight(x: number, z: number, currentY = 0): number | null {
  if (x >= HWY61_X - HWY61_DECK_HALF_W && x <= HWY61_X + HWY61_DECK_HALF_W && z >= -4420 && z <= 13200) {
    if (currentY >= 4.2) return HWY61_DECK_Y;
  }
  const rampHalf = HWY61_RAMP_WIDTH / 2 + 0.6;
  for (const r of HWY61_RAMPS) {
    if (Math.abs(x - r.x) > rampHalf) continue;
    const zDeckLo = Math.min(r.zDeck, r.zMergeEnd);
    const zDeckHi = Math.max(r.zDeck, r.zMergeEnd);
    if (z >= zDeckLo && z <= zDeckHi && currentY >= 4.2) {
      return HWY61_DECK_Y;
    }
    const zSlopeLo = Math.min(r.zGround, r.zDeck);
    const zSlopeHi = Math.max(r.zGround, r.zDeck);
    if (z >= zSlopeLo && z <= zSlopeHi) {
      const t = Math.max(0, Math.min(1, (z - r.zGround) / (r.zDeck - r.zGround)));
      const rampY = t * HWY61_DECK_Y;
      if ((t <= 0.36 && currentY <= 4.0) || Math.abs(currentY - rampY) <= 4.2) {
        return rampY;
      }
    }
  }
  return null;
}

export const BUDAI_SCHOOL_CAMPUSES: SchoolCampusDef[] = [
  {
    id: 'budai_es',
    name: '嘉義縣布袋鎮布袋國民小學',
    shortName: '布袋國小',
    subtitle: 'BUDAI ELEMENTARY SCHOOL',
    kind: 'elementary',
    x: 650,
    z: 78,
    w: 62,
    d: 52,
    hasTrack: true,
    wallColor: 0xfef3c7,
    roofColor: 0xb91c1c,
    accentColor: '#eab308',
  },
  {
    id: 'budai_jhs',
    name: '嘉義縣立布袋國民中學',
    shortName: '布袋國中',
    subtitle: 'BUDAI JUNIOR HIGH SCHOOL',
    kind: 'junior_high',
    x: 670,
    z: 245,
    w: 66,
    d: 54,
    hasTrack: true,
    wallColor: 0xe2e8f0,
    roofColor: 0x1d4ed8,
    accentColor: '#60a5fa',
  },
  {
    id: 'buxin_es',
    name: '嘉義縣布袋鎮布新國民小學',
    shortName: '布新國小',
    subtitle: 'BUXIN ELEMENTARY SCHOOL',
    kind: 'elementary',
    x: 16,
    z: 220,
    w: 56,
    d: 48,
    hasTrack: false,
    wallColor: 0xdbeafe,
    roofColor: 0x0284c7,
    accentColor: '#38bdf8',
  },
  {
    id: 'guogou_es',
    name: '嘉義縣布袋鎮過溝國民小學',
    shortName: '過溝國小',
    subtitle: 'GUOGOU ELEMENTARY SCHOOL',
    kind: 'elementary',
    x: 1320,
    z: -4130,
    w: 58,
    d: 50,
    hasTrack: true,
    wallColor: 0xfde68a,
    roofColor: 0xc2410c,
    accentColor: '#fb923c',
  },
  {
    id: 'guogou_jhs',
    name: '嘉義縣立過溝國民中學',
    shortName: '過溝國中',
    subtitle: 'GUOGOU JUNIOR HIGH SCHOOL',
    kind: 'junior_high',
    x: 1180,
    z: -3910,
    w: 64,
    d: 52,
    hasTrack: true,
    wallColor: 0xf1f5f9,
    roofColor: 0xb91c1c,
    accentColor: '#f87171',
  },
  {
    id: 'xinwen_es',
    name: '嘉義縣布袋鎮新塭國民小學',
    shortName: '新塭國小',
    subtitle: 'XINWEN ELEMENTARY SCHOOL',
    kind: 'elementary',
    x: 310,
    z: 3340,
    w: 58,
    d: 50,
    hasTrack: true,
    wallColor: 0xd1fae5,
    roofColor: 0x0f766e,
    accentColor: '#2dd4bf',
  },
  {
    id: 'yongan_es',
    name: '嘉義縣布袋鎮永安國民小學',
    shortName: '永安國小',
    subtitle: 'YONGAN ELEMENTARY SCHOOL',
    kind: 'elementary',
    x: 745,
    z: 900,
    w: 56,
    d: 48,
    hasTrack: false,
    wallColor: 0xfef9c3,
    roofColor: 0xca8a04,
    accentColor: '#facc15',
  },
  {
    id: 'guilin_es',
    name: '嘉義縣布袋鎮貴林國民小學',
    shortName: '貴林國小',
    subtitle: 'GUILIN ELEMENTARY SCHOOL',
    kind: 'elementary',
    x: 2245,
    z: -525,
    w: 58,
    d: 50,
    hasTrack: true,
    wallColor: 0xecfccb,
    roofColor: 0x4d7c0f,
    accentColor: '#a3e635',
  },
  {
    id: 'jingshan_es',
    name: '嘉義縣布袋鎮景山國民小學',
    shortName: '景山國小',
    subtitle: 'JINGSHAN ELEMENTARY SCHOOL',
    kind: 'elementary',
    x: 3710,
    z: -660,
    w: 58,
    d: 50,
    hasTrack: false,
    wallColor: 0xe0f2fe,
    roofColor: 0x0369a1,
    accentColor: '#38bdf8',
  },
  {
    id: 'xincen_es',
    name: '嘉義縣布袋鎮新岑國民小學',
    shortName: '新岑國小',
    subtitle: 'XINCEN ELEMENTARY SCHOOL',
    kind: 'elementary',
    x: 40,
    z: 2480,
    w: 56,
    d: 48,
    hasTrack: false,
    wallColor: 0xfdf4ff,
    roofColor: 0x7e22ce,
    accentColor: '#c084fc',
  },
  {
    id: 'haomei_es',
    name: '嘉義縣布袋鎮好美國民小學',
    shortName: '好美國小',
    subtitle: 'HAOMEI ELEMENTARY SCHOOL',
    kind: 'elementary',
    x: -1520,
    z: 4445,
    w: 56,
    d: 48,
    hasTrack: false,
    wallColor: 0xfce7f3,
    roofColor: 0xdb2777,
    accentColor: '#f472b6',
  },
];

export const BUDAI_LANDMARKS: LandmarkDef[] = [
  { id: 'fish_market', name: '布袋觀光魚市 (可進入)', subtitle: 'Budai Fish Market Hall', x: -68, z: -7, color: '#06b6d4' },
  { id: 'buxin_bridge', name: '布新跨港大橋', subtitle: 'Buxin Harbor Bridge', x: -210, z: -50, color: '#ef4444' },
  { id: 'yacht_marina', name: '布袋第三漁港 · 遊艇碼頭', subtitle: 'Budai Yacht Marina Piers', x: -360, z: -135, color: '#38bdf8' },
  { id: 'high_heel', name: '高跟鞋教堂 · 海景公園', subtitle: 'High-Heel Church (可進入)', x: -790, z: -165, color: '#38bdf8' },
  { id: 'commercial_port', name: '布袋商港 · 澎湖客輪碼頭', subtitle: 'Commercial Port & Terminal', x: -1490, z: 420, color: '#0ea5e9' },
  { id: 'lighthouse', name: '布袋外港防波堤燈塔', subtitle: 'Outer Breakwater Lighthouse', x: -2420, z: 495, color: '#f43f5e' },
  { id: 'temple', name: '布袋嘉應廟 (可進入)', subtitle: 'Jiaying Mazu Temple', x: 525, z: -195, color: '#f97316' },
  { id: 'police', name: '布袋鎮公所 · 派出所 (可進入)', subtitle: 'Budai Police Station', x: 525, z: -14, color: '#3b82f6' },
  { id: 'school', name: '布袋國小 · 布袋國中 (可進入)', subtitle: 'Budai Schools & Tracks', x: 650, z: 78, color: '#eab308' },
  { id: 'spray', name: '海港塗裝修車廠 (可開入)', subtitle: "Pay 'n' Spray Garage", x: 525, z: 120, color: '#22c55e' },
  { id: 'gun_shop', name: '布袋戰術軍械行 · 槍店 (可購買武器)', subtitle: 'Budai Tactical Armory & Gun Shop', x: 306, z: 118, color: '#f97316' },
  { id: 'cpc_gas', name: '中油布袋加油站 (滿氮氣)', subtitle: 'CPC Gas & Nitro Station', x: 1018, z: 54, color: '#ef4444' },
  { id: 'shop_711', name: '7-11 布袋港店 (可進入)', subtitle: 'Convenience Store', x: 126, z: 42, color: '#10b981' },
  { id: 'oyster_shop', name: '布袋蚵仔包老店 (可進入吃飯補血)', subtitle: 'Oyster Eatery Shophouse', x: 126, z: -10, color: '#f59e0b' },
  { id: 'seafood_grill', name: '布袋港熱炒餐廳 (可進入吃飯補血)', subtitle: 'Harbor Seafood Restaurant', x: -34, z: 36, color: '#f97316' },
  { id: 'harbor_dining', name: '海港活海鮮酒樓 (可進入吃飯補血)', subtitle: 'Harbor Live Seafood Dining', x: -34, z: 122, color: '#f59e0b' },
  { id: 'highheel_bistro', name: '高跟鞋海景景觀餐廳 (可進入吃飯補血)', subtitle: 'High-Heel Ocean Bistro', x: -698, z: -210, color: '#fb7185' },
  { id: 'guogou_restaurant', name: '過溝虱目魚海鮮餐廳 (可進入吃飯補血)', subtitle: 'Guogou Milkfish Diner', x: 1120, z: -4042, color: '#f59e0b' },
  { id: 'daliao_restaurant', name: '大寮庄古早味餐館 (可進入吃飯補血)', subtitle: 'Daliao Country Kitchen', x: 2135, z: -36, color: '#84cc16' },
  { id: 'beimen_restaurant', name: '南鯤鯓古早味海產餐廳 (可進入吃飯補血)', subtitle: 'Beimen Oyster Restaurant', x: -1445, z: 10185, color: '#fb923c' },
  { id: 'zhounan_salt', name: '洲南鹽場 · 文化館 (可進入曬鹽)', subtitle: 'Zhounan Salt Field', x: 700, z: -610, color: '#f8fafc' },
  { id: 'guogou_temple', name: '過溝建德宮 · 過溝國中小', subtitle: 'Guogou Jiande Temple', x: 1260, z: -4055, color: '#fb923c' },
  { id: 'xinwen_village', name: '新塭水產聚落 · 新塭國小', subtitle: 'Xinwen Aquaculture Hub', x: 310, z: 3340, color: '#facc15' },
  { id: 'guogou_wind', name: '北布袋海岸 · 風力發電群', subtitle: 'Northern Dike Wind Farm', x: 900, z: -4320, color: '#a3e635' },
  { id: 'daliao_village', name: '大寮振寮 · 貴林/景山校區', subtitle: 'Daliao Countryside & Schools', x: 2215, z: -18, color: '#84cc16' },
  { id: 'coastal_dike_road', name: '嘉29海堤景觀公路 (新岑國小)', subtitle: 'Coastal Seawall Scenic Road', x: 160, z: 2480, color: '#22d3ee' },
  { id: 'longjiang_port', name: '龍江漁村 · 沿岸堤防', subtitle: 'Longjiang Coastal Village', x: 124, z: 1480, color: '#2dd4bf' },
  { id: 'haomeili', name: '好美里 3D 彩繪村 (好美國小)', subtitle: 'Haomeili Painted Village', x: -1620, z: 4415, color: '#ec4899' },
  { id: 'wetland', name: '好美寮自然保護區 · 蚵架棧道', subtitle: 'Haomeiliao Lagoon & Racks', x: -1480, z: 5120, color: '#14b8a6' },
  { id: 'hwy61', name: '台61線西濱快速公路 (5處雙側交流道)', subtitle: 'Expwy 61 Real-Scale Corridor', x: 1608, z: 16, color: '#34d399' },
  { id: 'beimen_nankunshen', name: '台南北門南鯤鯓代天府 (可進入)', subtitle: 'Nankunshen Daitian Temple', x: -1375, z: 10105, color: '#ea580c' },
  { id: 'beimen_visitor', name: '台南北門遊客中心 (可進入)', subtitle: 'Beimen Visitor Center', x: -1520, z: 11885, color: '#0ea5e9' },
  { id: 'beimen_crystal_church', name: '台南北門水晶教堂', subtitle: 'Beimen Crystal Church', x: -1680, z: 12120, color: '#38bdf8' },
  { id: 'beimen_jingzijiao_salt', name: '北門井仔腳瓦盤鹽田 (可曬鹽賺錢)', subtitle: 'Jingzijiao Tile-Paved Salt Field', x: -1720, z: 13000, color: '#f8fafc' },
];

// [cx, cz, w, d, hasSolar]
export const BUDAI_FISHPONDS: Array<[number, number, number, number, boolean]> = [
  // North Guogou -> Salt Field aquaculture basin (sparse northern countryside)
  [180, -3960, 340, 420, false],
  [180, -3400, 340, 480, true],
  [180, -2600, 340, 520, true],
  [180, -1960, 340, 420, false],
  [180, -1350, 340, 480, true],
  [180, -780, 340, 420, false],
  [650, -3960, 320, 380, false],
  [650, -3400, 320, 480, true],
  [650, -2600, 320, 520, true],
  [650, -1960, 320, 420, true],
  [650, -1350, 300, 460, true],
  [1340, -3200, 340, 520, true],
  [1340, -2400, 340, 460, false],
  [1340, -1350, 340, 520, true],
  [1340, -920, 300, 260, false],
  [1390, -410, 260, 360, true],
  // North-East plains fishponds along Hwy 61 east corridor
  [1920, -3420, 380, 520, true],
  [1920, -2640, 380, 520, false],
  [1920, -1940, 380, 440, true],
  // Mid-East Daliao / Zhenliao solar fishponds (east of 台61)
  [1920, -480, 300, 320, true],
  [1920, 344, 300, 210, true],
  [2650, -420, 420, 340, true],
  [2650, 344, 340, 210, false],
  // South-East plains fishponds east of 台61
  [1920, 1650, 380, 520, true],
  [1920, 2400, 380, 520, false],
  [1920, 3200, 380, 520, true],
  [1920, 4000, 380, 520, true],
  [1920, 5000, 380, 560, false],
  [1920, 5900, 380, 560, true],
  [1920, 6800, 380, 520, false],
  // South Coastal Longjiang -> Xincen -> Xinwen -> Haomeili -> Bazhang Estuary fishponds
  [460, 1280, 320, 380, true],
  [460, 1920, 260, 220, true],
  [760, 1510, 320, 500, true],
  [760, 2240, 320, 460, false],
  [760, 3020, 320, 480, true],
  [400, 3820, 360, 440, true],
  [760, 3820, 320, 480, true],
  [1340, 950, 340, 440, true],
  [1340, 1800, 340, 540, true],
  [1340, 2700, 340, 540, true],
  [1340, 3600, 340, 520, false],
  [-580, 5000, 520, 440, true],
  [240, 5100, 440, 520, true],
  [720, 5100, 400, 520, false],
  [1340, 5100, 340, 520, true],
  [240, 5850, 440, 540, true],
  [720, 5850, 400, 540, true],
  [1340, 5850, 340, 540, false],
  [240, 6650, 440, 560, false],
  [720, 6650, 400, 560, true],
  [1340, 6650, 340, 560, true],
  // Tainan Beimen coastal aquaculture basins
  [20, 9000, 280, 600, true],
  [20, 9580, 280, 360, false],
  [480, 9200, 420, 420, true],
  [1340, 9000, 340, 580, true],
  [480, 10800, 420, 480, true],
  [-480, 10800, 420, 480, true],
  [1340, 10800, 340, 580, false],
  [-480, 11500, 420, 360, false],
  [1340, 11700, 340, 580, true],
  [-620, 12550, 480, 380, true],
  [220, 12550, 540, 480, true],
  [1340, 12600, 340, 540, false],
  [1920, 9000, 380, 580, true],
  [1920, 9900, 380, 580, false],
  [1920, 10800, 380, 580, true],
  [1920, 11700, 380, 580, true],
  [1920, 12600, 380, 560, false],
  // Fishponds inside grassy meadow areas (草原魚塭)
  [1830, -4140, 140, 180, true],   // grass_guogou_east
  [875, -1020, 200, 150, false],   // grass_salt_north
  [3325, -180, 150, 190, true],    // grass_jingshan_south
  [-965, 4220, 190, 170, true],    // grass_haomeili_east
  [465, 11710, 175, 290, true],    // grass_beimen_east
];

// [cx, cz, w, d]
export const BUDAI_PADDY_FIELDS: Array<[number, number, number, number]> = [
  // North-East rural farmlands (sparse plains east of 台61)
  [2520, -4080, 460, 240],
  [3160, -4080, 520, 300],
  [3800, -4080, 520, 300],
  [2520, -3420, 520, 520],
  [3160, -3420, 520, 520],
  [3800, -3420, 520, 520],
  [2520, -2640, 520, 520],
  [3160, -2640, 520, 520],
  [3800, -2640, 520, 520],
  [2520, -1940, 520, 460],
  [3160, -1940, 520, 460],
  [3800, -1940, 520, 460],
  [2520, -1240, 520, 480],
  [3160, -1240, 520, 480],
  [3800, -1240, 520, 480],
  // Mid-East Daliao & Jingshan farmlands
  [3000, -420, 480, 380],
  [3060, 344, 380, 210],
  [3450, 344, 320, 210],
  [2080, 920, 460, 380],
  [2650, 950, 520, 440],
  [3300, 950, 520, 440],
  [3920, 950, 480, 440],
  // South-East rural farmlands down to Bazhang Estuary
  [2650, 1650, 520, 520],
  [3300, 1650, 520, 520],
  [3920, 1650, 480, 520],
  [2650, 2400, 520, 520],
  [3300, 2400, 520, 520],
  [3920, 2400, 480, 520],
  [2650, 3200, 520, 520],
  [3300, 3200, 520, 520],
  [3920, 3200, 480, 520],
  [2650, 4000, 520, 520],
  [3300, 4000, 520, 520],
  [3920, 4000, 480, 520],
  [2650, 5000, 520, 560],
  [3300, 5000, 520, 560],
  [3920, 5000, 480, 560],
  [2650, 5900, 520, 560],
  [3300, 5900, 520, 560],
  [3920, 5900, 480, 560],
  [2650, 6800, 520, 520],
  [3300, 6800, 520, 520],
  [3920, 6800, 480, 520],
  // Tainan Beimen eastern rural farmlands
  [2650, 9000, 520, 580],
  [3300, 9000, 520, 580],
  [3920, 9000, 480, 580],
  [2650, 9900, 520, 580],
  [3300, 9900, 520, 580],
  [3920, 9900, 480, 580],
  [2650, 10800, 520, 580],
  [3300, 10800, 520, 580],
  [3920, 10800, 480, 580],
  [2650, 11700, 520, 580],
  [3300, 11700, 520, 580],
  [3920, 11700, 480, 580],
  [2650, 12600, 520, 560],
  [3300, 12600, 520, 560],
  [3920, 12600, 480, 560],
  // Farmlands inside grassy meadow areas (草原農田)
  [2005, -4140, 145, 180],  // grass_guogou_east
  [1920, -195, 190, 130],   // grass_daliao_nw (dry north side)
  [3510, -180, 155, 190],   // grass_jingshan_south
  [430, 2180, 175, 170],    // grass_xincen_meadow
  [-750, 4220, 180, 170],   // grass_haomeili_east
  [690, 11710, 180, 290],   // grass_beimen_east
  [-920, 10290, 220, 130],  // grass_beimen_west (dry south side)
];

export interface SmallStreamDef {
  id: string;
  name: string;
  axis: 'ew' | 'ns';
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const BUDAI_SMALL_STREAMS: SmallStreamDef[] = [
  { id: 'daliao_creek', name: '大寮灌溉小河', axis: 'ew', minX: 1650, maxX: 3960, minZ: 196, maxZ: 214 },
  { id: 'guogou_stream', name: '過溝東排水小溪', axis: 'ew', minX: 1650, maxX: 2560, minZ: -3932, maxZ: -3914 },
  { id: 'xincen_creek', name: '新岑田野小河', axis: 'ew', minX: 190, maxX: 1020, minZ: 1780, maxZ: 1798 },
  { id: 'beimen_creek', name: '北門鹽鄉小河', axis: 'ns', minX: -1292, maxX: -1274, minZ: 10340, maxZ: 12960 },
];

export interface GrasslandDef {
  id: string;
  name: string;
  cx: number;
  cz: number;
  w: number;
  d: number;
}

export const BUDAI_GRASSLANDS: GrasslandDef[] = [
  { id: 'grass_guogou_east', name: '過溝東側草地', cx: 1920, cz: -4140, w: 380, d: 260 },
  { id: 'grass_guogou_north', name: '過溝北畔綠草地', cx: 1290, cz: -4320, w: 320, d: 110 },
  { id: 'grass_salt_north', name: '洲南鹽場北草地', cx: 880, cz: -1020, w: 280, d: 220 },
  { id: 'grass_salt_east', name: '鹽田東側大草原', cx: 1320, cz: -1450, w: 320, d: 440 },
  { id: 'grass_daliao_nw', name: '大寮青草坡', cx: 1920, cz: -160, w: 260, d: 240 },
  { id: 'grass_daliao_north', name: '大寮北野草原', cx: 2920, cz: -410, w: 540, d: 340 },
  { id: 'grass_daliao_south', name: '貴林南側牧草地', cx: 2920, cz: 320, w: 540, d: 240 },
  { id: 'grass_jingshan_south', name: '景山牧草田園', cx: 3420, cz: -180, w: 380, d: 280 },
  { id: 'grass_budai_south_park', name: '布袋南郊綠草地', cx: 520, cz: 720, w: 380, d: 240 },
  { id: 'grass_xincen_meadow', name: '新岑綠野草地', cx: 430, cz: 2180, w: 240, d: 240 },
  { id: 'grass_xincen_east', name: '新岑東野草坡', cx: 740, cz: 2100, w: 300, d: 420 },
  { id: 'grass_xinwen_south', name: '新塭南畔青草地', cx: 640, cz: 3760, w: 460, d: 420 },
  { id: 'grass_haomeili_east', name: '好美寮濕地草坡', cx: -860, cz: 4220, w: 460, d: 240 },
  { id: 'grass_bazhang_north', name: '八掌溪北草原坡', cx: 560, cz: 6350, w: 620, d: 680 },
  { id: 'grass_beimen_north', name: '北門鹽海北草地', cx: -520, cz: 9100, w: 720, d: 540 },
  { id: 'grass_beimen_east', name: '北門濱海牧草地', cx: 580, cz: 11750, w: 460, d: 480 },
  { id: 'grass_beimen_west', name: '北門田園綠地', cx: -920, cz: 10240, w: 320, d: 260 },
  { id: 'grass_jingzijiao_east', name: '井仔腳南綠草坪', cx: -420, cz: 12550, w: 620, d: 460 },
];

export type RoadEdgeHouseKind = 'shophouse' | 'gable' | 'shed' | 'townhouse' | 'sanheyuan' | 'apartment';
export type RoadEdgeDoorSide = 'north' | 'south' | 'east' | 'west';

export interface RoadEdgeBuildingSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  kind: RoadEdgeHouseKind;
  doorSide: RoadEdgeDoorSide;
  roadName: string;
}

export interface OccupiedFootprint {
  x: number;
  z: number;
  w: number;
  d: number;
}

export interface BuildingZoneCluster {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  kindBias?: RoadEdgeHouseKind;
}

const SETTLEMENT_CLUSTERS: BuildingZoneCluster[] = [
  // 1. Budai Downtown & Harbor Market
  { minX: -120, maxX: 1120, minZ: -290, maxZ: 510, kindBias: 'shophouse' },
  // 2. Guogou Village
  { minX: 920, maxX: 1520, minZ: -4270, maxZ: -3790, kindBias: 'shophouse' },
  // 3. Longjiang / Xincen / Xinwen Hamlets
  { minX: -20, maxX: 440, minZ: 900, maxZ: 3400, kindBias: 'gable' },
  // 4. Haomeili Village
  { minX: -1680, maxX: -1200, minZ: 4260, maxZ: 4620, kindBias: 'gable' },
  // 5. Daliao / Guilin / Jingshan Village Strips
  { minX: 2050, maxX: 2340, minZ: -640, maxZ: 240, kindBias: 'gable' },
  { minX: 3620, maxX: 3920, minZ: -740, maxZ: 120, kindBias: 'shed' },
  // 6. Tainan Beimen Coastal Settlements (Townhouses + Sanheyuan)
  { minX: -1660, maxX: -1060, minZ: 9820, maxZ: 13120, kindBias: 'townhouse' },
  { minX: 840, maxX: 1180, minZ: 9820, maxZ: 10520, kindBias: 'townhouse' },
];

export function isWaterPure(x: number, z: number): boolean {
  // Bridges & Viaduct stay dry
  if (Math.abs(x - -210) <= 7.2 && z >= -82 && z <= 226) return false;
  for (const bx of [-68, 160, 340, 560, 820, 1056, 2180, 3780]) {
    if (Math.abs(x - bx) <= 12 && z >= -82 && z <= -18) return false;
  }
  if (Math.abs(x - 1056) <= 12 && z >= 7390 && z <= 8310) return false; // Wu-Wang Estuary Bridge
  if (x >= HWY61_X - HWY61_DECK_HALF_W && x <= HWY61_X + HWY61_DECK_HALF_W && z >= -4420 && z <= 13200) return false;

  // Port Apron & Breakwaters
  if (x >= -1900 && x <= -140 && z >= 220 && z <= 580) return false;
  if (x >= -2480 && x <= -1840 && z >= 220 && z <= 250) return false;
  if (x >= -2480 && x <= -1840 && z >= 490 && z <= 520) return false;
  // High-Heel Park Peninsula
  if (x >= -940 && x <= -140 && z >= -340 && z <= -80) return false;

  // Western Coastline
  if (x < -940 && z < 220) return true;
  if (x < -140 && z < -340) return true;
  if (x < -140 && z > -20 && z < 220) return true;
  if (x < -140 && z > 580 && z < 4200) return true;
  if (x < -1760 && z >= 4200 && z <= 5350) return true;
  if (x < -140 && z > 5350 && z < 9800) return true;
  if (x < -1840 && z >= 9800) return true;

  // Northern dike, Bazhang/Jishui Estuary, and Southern Beimen Sea
  if (z < -4380 || z > 13350) return true;
  if (z > 7400 && z < 8300) return true;

  // Longgong Creek Channel
  if (z >= -80 && z <= -20 && x < 2450) return true;

  // Haomeiliao Lagoon
  if (z >= 4640 && z <= 5360 && x >= -1760 && x <= -1180) return true;

  // Small Rural Streams (keep road bridges dry)
  for (const st of BUDAI_SMALL_STREAMS) {
    if (x >= st.minX && x <= st.maxX && z >= st.minZ && z <= st.maxZ) {
      let onBridge = false;
      for (const span of ROAD_SPANS) {
        const half = span.width / 2 + 1.5;
        if (span.axis === 'ns' && st.axis === 'ew' && Math.abs(x - span.coord) <= half && z >= span.min && z <= span.max) {
          onBridge = true;
          break;
        }
        if (span.axis === 'ew' && st.axis === 'ns' && Math.abs(z - span.coord) <= half && x >= span.min && x <= span.max) {
          onBridge = true;
          break;
        }
      }
      if (!onBridge) return true;
    }
  }

  return false;
}

export interface WaterfrontCheckResult {
  near: boolean;
  seaYaw: number;
}

const WATERFRONT_PROBE_ANGLES = [
  0,
  Math.PI * 0.25,
  Math.PI * 0.5,
  Math.PI * 0.75,
  Math.PI,
  Math.PI * 1.25,
  Math.PI * 1.5,
  Math.PI * 1.75,
];

/**
 * 判斷指定地面座標是否緊鄰布袋漁港水域／海堤／潟湖邊緣，並計算面向水域的朝向角 (yaw)
 */
export function isNearWaterfront(
  x: number,
  z: number,
  radiusMeters = 20
): WaterfrontCheckResult {
  if (isWaterPure(x, z)) {
    return { near: false, seaYaw: 0 };
  }
  const r = Math.max(4, radiusMeters);
  const probes = r > 11 ? [Math.round(r * 0.55), r] : [r];
  let sumX = 0;
  let sumZ = 0;
  let hits = 0;
  for (const dist of probes) {
    const weight = dist <= r * 0.65 ? 1.5 : 1.0;
    for (const ang of WATERFRONT_PROBE_ANGLES) {
      const sx = x + Math.sin(ang) * dist;
      const sz = z + Math.cos(ang) * dist;
      if (isWaterPure(sx, sz)) {
        sumX += Math.sin(ang) * weight;
        sumZ += Math.cos(ang) * weight;
        hits++;
      }
    }
  }
  if (hits === 0) {
    return { near: false, seaYaw: 0 };
  }
  return {
    near: true,
    seaYaw: Math.atan2(sumX, sumZ),
  };
}

/** 緊鄰布袋魚市碼頭、遊艇港岸、高跟鞋海堤與好美寮潟湖的沿岸行人散步路線 */
export const BUDAI_WATERFRONT_WALK_ROUTES: Array<[number, number, number, number]> = [
  // 布袋觀光魚市南岸碼頭堤邊
  [-130, -17.5, -38, -17.5],
  // 第三漁港遊艇碼頭北岸堤道
  [-420, -84, -225, -84],
  // 高跟鞋教堂海景公園西側海堤
  [-930, -305, -930, -110],
  // 布袋商港南側防波堤碼頭邊
  [-1840, 572, -1460, 572],
  // 好美寮潟湖木棧道北岸
  [-1610, 4634, -1260, 4634],
];

export type DrivingSurfaceKind = 'asphalt' | 'sand' | 'water';

/**
 * Classifies ground surface at (x, z, y) for real-time vehicle tire friction simulation:
 * - 'asphalt': Paved roadways (ROAD_SPANS, alleys, Hwy 61 deck/ramps/connectors), bridges, port piers, fish market plaza
 * - 'sand': Coastal sandbars, beaches, salt pans, parks/countryside/unpaved ground outside paved roads
 * - 'water': Open ocean/canal/lagoon water outside bridges
 */
export function classifyDrivingSurface(x: number, z: number, y = 0): DrivingSurfaceKind {
  // Hwy 61 elevated deck or ramps
  if (y >= 4.0 && x >= HWY61_X - HWY61_DECK_HALF_W - 22 && x <= HWY61_X + HWY61_DECK_HALF_W + 22) {
    return 'asphalt';
  }
  if (computeHwy61DeckOrRampHeight(x, z, y) !== null) {
    return 'asphalt';
  }

  // Water bodies (bridges remain 'asphalt' if they match road/bridge corridors below)
  // Bridges: Buxin Harbor Bridge, Longgong Creek canal bridges, Wu-Wang Estuary Bridge
  if (Math.abs(x - -210) <= 7.6 && z >= -84 && z <= 228) return 'asphalt';
  for (const bx of [-68, 160, 340, 560, 820, 1056, 2180, 3780]) {
    const halfW = bx === 1056 ? 12.4 : 7.2;
    if (Math.abs(x - bx) <= halfW && z >= -84 && z <= -16) return 'asphalt';
  }
  if (Math.abs(x - 1056) <= 12.4 && z >= 7388 && z <= 8312) return 'asphalt';

  // Outer Sandbar (外傘頂洲) sits offshore west of the main coastline, so classify it as sand before open water
  if (x >= -2400 && x <= -2100 && z >= -2720 && z <= -1480) return 'sand';

  if (isWaterPure(x, z)) {
    return 'water';
  }

  // Paved arterial & street spans
  for (const span of ROAD_SPANS) {
    const half = span.width / 2 + 0.75;
    if (span.axis === 'ns') {
      if (Math.abs(x - span.coord) <= half && z >= span.min - 2 && z <= span.max + 2) {
        return 'asphalt';
      }
    } else {
      if (Math.abs(z - span.coord) <= half && x >= span.min - 2 && x <= span.max + 2) {
        return 'asphalt';
      }
    }
  }

  // Narrow village/harbor paved lanes
  for (const nr of BUDAI_NARROW_ROADS) {
    const half = nr.width / 2 + 0.5;
    if (nr.axis === 'ns') {
      if (Math.abs(x - nr.coord) <= half && z >= nr.min - 1 && z <= nr.max + 1) {
        return 'asphalt';
      }
    } else {
      if (Math.abs(z - nr.coord) <= half && x >= nr.min - 1 && x <= nr.max + 1) {
        return 'asphalt';
      }
    }
  }

  // Budai pedestrian brick promenades (paved walkway)
  for (const ps of BUDAI_PEDESTRIAN_STREETS) {
    const half = ps.width / 2 + 0.4;
    if (ps.axis === 'ns') {
      if (Math.abs(x - ps.coord) <= half && z >= ps.min - 1 && z <= ps.max + 1) {
        return 'asphalt';
      }
    } else {
      if (Math.abs(z - ps.coord) <= half && x >= ps.min - 1 && x <= ps.max + 1) {
        return 'asphalt';
      }
    }
  }

  // Hwy 61 single-lane ground connectors
  for (const conn of HWY61_CONNECTORS) {
    const half = conn.width / 2 + 0.6;
    if (conn.axis === 'ns') {
      if (Math.abs(x - conn.coord) <= half && z >= conn.min - 2 && z <= conn.max + 2) {
        return 'asphalt';
      }
    } else {
      if (Math.abs(z - conn.coord) <= half && x >= conn.min - 2 && x <= conn.max + 2) {
        return 'asphalt';
      }
    }
  }

  // Commercial port concrete/asphalt pier apron & fish market paved forecourt
  if (x >= -1900 && x <= -140 && z >= 220 && z <= 580) return 'asphalt';
  if (x >= -130 && x <= 40 && z >= -18 && z <= 48) return 'asphalt';

  // Off-road: coastal sandbars, beaches, High-Heel Park grounds, salt flats, unpaved countryside
  return 'sand';
}

/**
 * Deterministically aligns roadside shophouses and village houses tight against road edges (~0.95m curb setback),
 * facing the street cleanly without overlapping roads, pedestrian streets, intersections, water, campuses, or landmarks.
 */
export const ROAD_EDGE_SCOOTER_SETBACK = 0.95;

export function resolveRoadEdgeBuildingPlacements(
  existingFootprints: OccupiedFootprint[] = [],
  maxHouses = 380
): RoadEdgeBuildingSpec[] {
  const occupied: OccupiedFootprint[] = existingFootprints.map((f) => ({ ...f }));
  const placed: RoadEdgeBuildingSpec[] = [];
  const SIDEWALK_SETBACK = ROAD_EDGE_SCOOTER_SETBACK;

  const isInsideSettlement = (cx: number, cz: number): RoadEdgeHouseKind | null => {
    for (const c of SETTLEMENT_CLUSTERS) {
      if (cx >= c.minX && cx <= c.maxX && cz >= c.minZ && cz <= c.maxZ) {
        return c.kindBias ?? 'gable';
      }
    }
    return null;
  };

  const canPlace = (hx: number, hz: number, hw: number, hd: number): boolean => {
    const x0 = hx - hw / 2 - 0.5;
    const x1 = hx + hw / 2 + 0.5;
    const z0 = hz - hd / 2 - 0.5;
    const z1 = hz + hd / 2 + 0.5;

    if (isWaterPure(hx, hz) || isWaterPure(x0, z0) || isWaterPure(x1, z1) || isWaterPure(x0, z1) || isWaterPure(x1, z0)) {
      return false;
    }
    if (z1 > -88 && z0 < -12 && x0 < 2480) return false;
    if (Math.hypot(hx - -96, hz - 12) < 25) return false;
    if (x1 > HWY61_X - 28 && x0 < HWY61_X + 28) return false;
    for (const conn of HWY61_CONNECTORS) {
      const ch = conn.width / 2 + 1.0;
      if (conn.axis === 'ns') {
        if (x1 > conn.coord - ch && x0 < conn.coord + ch && z1 > conn.min - 2 && z0 < conn.max + 2) return false;
      } else {
        if (z1 > conn.coord - ch && z0 < conn.coord + ch && x1 > conn.min - 2 && x0 < conn.max + 2) return false;
      }
    }

    for (const span of ROAD_SPANS) {
      const roadHalf = span.width / 2 + 0.4;
      if (span.axis === 'ns') {
        if (x1 > span.coord - roadHalf && x0 < span.coord + roadHalf && z1 > span.min - 4 && z0 < span.max + 4) {
          return false;
        }
      } else {
        if (z1 > span.coord - roadHalf && z0 < span.coord + roadHalf && x1 > span.min - 4 && x0 < span.max + 4) {
          return false;
        }
      }
    }
    for (const nr of BUDAI_NARROW_ROADS) {
      const nh = nr.width / 2 + 0.5;
      if (nr.axis === 'ns') {
        if (x1 > nr.coord - nh && x0 < nr.coord + nh && z1 > nr.min - 2 && z0 < nr.max + 2) return false;
      } else {
        if (z1 > nr.coord - nh && z0 < nr.coord + nh && x1 > nr.min - 2 && x0 < nr.max + 2) return false;
      }
    }
    for (const ps of BUDAI_PEDESTRIAN_STREETS) {
      const ph = ps.width / 2 + 0.6;
      if (ps.axis === 'ns') {
        if (x1 > ps.coord - ph && x0 < ps.coord + ph && z1 > ps.min - 2 && z0 < ps.max + 2) return false;
      } else {
        if (z1 > ps.coord - ph && z0 < ps.coord + ph && x1 > ps.min - 2 && x0 < ps.max + 2) return false;
      }
    }
    for (const st of BUDAI_SMALL_STREAMS) {
      if (x1 > st.minX - 4 && x0 < st.maxX + 4 && z1 > st.minZ - 4 && z0 < st.maxZ + 4) return false;
    }

    for (const sc of BUDAI_SCHOOL_CAMPUSES) {
      if (x1 > sc.x - sc.w / 2 - 6 && x0 < sc.x + sc.w / 2 + 6 && z1 > sc.z - sc.d / 2 - 6 && z0 < sc.z + sc.d / 2 + 6) {
        return false;
      }
    }
    for (const lm of BUDAI_LANDMARKS) {
      if (Math.hypot(hx - lm.x, hz - lm.z) < 20) return false;
    }
    for (const [px, pz, pw, pd] of BUDAI_FISHPONDS) {
      if (x1 > px - pw / 2 - 4 && x0 < px + pw / 2 + 4 && z1 > pz - pd / 2 - 4 && z0 < pz + pd / 2 + 4) {
        return false;
      }
    }
    for (const [px, pz, pw, pd] of BUDAI_PADDY_FIELDS) {
      if (x1 > px - pw / 2 - 4 && x0 < px + pw / 2 + 4 && z1 > pz - pd / 2 - 4 && z0 < pz + pd / 2 + 4) {
        return false;
      }
    }
    for (const fp of occupied) {
      if (x1 > fp.x - fp.w / 2 - 0.7 && x0 < fp.x + fp.w / 2 + 0.7 && z1 > fp.z - fp.d / 2 - 0.7 && z0 < fp.z + fp.d / 2 + 0.7) {
        return false;
      }
    }
    return true;
  };

  let idx = 0;
  for (const span of ROAD_SPANS) {
    if (placed.length >= maxHouses) break;
    const isBudaiCoreRoad = span.coord >= -220 && span.coord <= 1060 && span.min <= 520 && span.max >= -300;
    const step = isBudaiCoreRoad ? 13.5 : 15.5;

    for (let pos = span.min + 11; pos <= span.max - 11; pos += step) {
      if (placed.length >= maxHouses) break;
      for (const sideSign of [-1, 1] as const) {
        if (placed.length >= maxHouses) break;
        const approxX = span.axis === 'ns' ? span.coord + sideSign * 14 : pos;
        const approxZ = span.axis === 'ns' ? pos : span.coord + sideSign * 14;
        const bias = isInsideSettlement(approxX, approxZ);
        if (!bias) continue;

        const isBeimen = approxZ > 8300;
        const isDenseUrban = bias === 'shophouse' && !isBeimen;

        let kind: RoadEdgeHouseKind;
        if (isBeimen) {
          kind = idx % 3 === 0 ? 'sanheyuan' : idx % 5 === 4 ? 'gable' : 'townhouse';
        } else if (isDenseUrban) {
          kind = idx % 9 === 0 ? 'shed' : idx % 4 === 1 ? 'apartment' : idx % 5 === 2 ? 'townhouse' : 'shophouse';
        } else {
          kind = idx % 7 === 0 ? 'shed' : idx % 4 === 0 ? 'shophouse' : 'gable';
        }

        const lotFront = kind === 'sanheyuan' ? 16.5 : kind === 'apartment' ? 15.0 : 13.5;
        const lotDepth = kind === 'sanheyuan' ? 13.2 : kind === 'apartment' ? 12.2 : 11.2;
        const offset = span.width / 2 + SIDEWALK_SETBACK + lotDepth / 2;

        const hx = span.axis === 'ns' ? span.coord + sideSign * offset : pos;
        const hz = span.axis === 'ns' ? pos : span.coord + sideSign * offset;
        const hw = span.axis === 'ns' ? lotDepth : lotFront;
        const hd = span.axis === 'ns' ? lotFront : lotDepth;

        if (!canPlace(hx, hz, hw, hd)) continue;

        const doorSide: RoadEdgeDoorSide =
          span.axis === 'ns'
            ? sideSign < 0
              ? 'east'
              : 'west'
            : sideSign < 0
              ? 'south'
              : 'north';

        const h =
          kind === 'apartment'
            ? 15.2 + (idx % 3) * 1.8
            : kind === 'townhouse'
              ? 10.6 + (idx % 2) * 2.0
              : kind === 'sanheyuan'
                ? 5.8
                : kind === 'shophouse'
                  ? idx % 2 === 0
                    ? 10.2
                    : 8.6
                  : kind === 'shed'
                    ? 6.0
                    : idx % 2 === 0
                      ? 7.4
                      : 6.2;

        placed.push({ x: hx, z: hz, w: hw, d: hd, h, kind, doorSide, roadName: span.name });
        occupied.push({ x: hx, z: hz, w: hw, d: hd });
        idx++;
      }
    }
  }

  return placed;
}

export interface DenseNeighborhoodBuildingSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  kind: RoadEdgeHouseKind;
  rotY: number;
  styleIdx: number;
  tierRank: 0 | 1 | 2;
}

const EXPANDED_NEIGHBORHOOD_ZONES: BuildingZoneCluster[] = [
  ...SETTLEMENT_CLUSTERS,
  // Dense Budai Urban Core North + West + East surrounding blocks
  { minX: -120, maxX: 1260, minZ: -380, maxZ: 660, kindBias: 'shophouse' },
  // Zhounan Salt Field & Taiping North perimeter village
  { minX: 460, maxX: 1220, minZ: -920, maxZ: -300, kindBias: 'gable' },
  // Guogou full town grid
  { minX: 840, maxX: 1580, minZ: -4340, maxZ: -3700, kindBias: 'shophouse' },
  // Longjiang -> Yongan -> Xincen -> Xinwen coastal town chain
  { minX: -40, maxX: 1200, minZ: 520, maxZ: 3480, kindBias: 'gable' },
  // Haomeili full neighborhood
  { minX: -1720, maxX: -1120, minZ: 4220, maxZ: 4630, kindBias: 'gable' },
  // Daliao / Guilin / Jingshan surrounding farmhouses & shophouses
  { minX: 1680, maxX: 3960, minZ: -860, maxZ: 580, kindBias: 'gable' },
  // Beimen full town, townhouses & sanheyuan compounds
  { minX: -1800, maxX: -980, minZ: 9820, maxZ: 13220, kindBias: 'townhouse' },
  { minX: 760, maxX: 1280, minZ: 9780, maxZ: 10800, kindBias: 'townhouse' },
];

/**
 * Generates dense 1st, 2nd, and 3rd-row neighborhood houses around roads and town blocks
 * using spatial grid hashing so ~1500+ surrounding buildings (apartments, townhouses, sanheyuan,
 * shophouses) resolve cleanly with zero overlap against roads, water, Hwy 61, schools, or streams.
 */
export function resolveDenseNeighborhoodBuildings(
  existingFootprints: OccupiedFootprint[] = [],
  maxHouses = 1650
): DenseNeighborhoodBuildingSpec[] {
  const CELL = 32;
  const grid = new Map<string, OccupiedFootprint[]>();

  const insertGrid = (fp: OccupiedFootprint) => {
    const gx0 = Math.floor((fp.x - fp.w / 2 - 2) / CELL);
    const gx1 = Math.floor((fp.x + fp.w / 2 + 2) / CELL);
    const gz0 = Math.floor((fp.z - fp.d / 2 - 2) / CELL);
    const gz1 = Math.floor((fp.z + fp.d / 2 + 2) / CELL);
    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gz = gz0; gz <= gz1; gz++) {
        const key = `${gx},${gz}`;
        let list = grid.get(key);
        if (!list) {
          list = [];
          grid.set(key, list);
        }
        list.push(fp);
      }
    }
  };

  for (const f of existingFootprints) insertGrid(f);

  const hasOverlapInGrid = (hx: number, hz: number, hw: number, hd: number): boolean => {
    const x0 = hx - hw / 2 - 0.75;
    const x1 = hx + hw / 2 + 0.75;
    const z0 = hz - hd / 2 - 0.75;
    const z1 = hz + hd / 2 + 0.75;
    const gx0 = Math.floor(x0 / CELL);
    const gx1 = Math.floor(x1 / CELL);
    const gz0 = Math.floor(z0 / CELL);
    const gz1 = Math.floor(z1 / CELL);
    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gz = gz0; gz <= gz1; gz++) {
        const list = grid.get(`${gx},${gz}`);
        if (!list) continue;
        for (const fp of list) {
          if (x1 > fp.x - fp.w / 2 && x0 < fp.x + fp.w / 2 && z1 > fp.z - fp.d / 2 && z0 < fp.z + fp.d / 2) {
            return true;
          }
        }
      }
    }
    return false;
  };

  const canPlace = (hx: number, hz: number, hw: number, hd: number): boolean => {
    const x0 = hx - hw / 2 - 0.85;
    const x1 = hx + hw / 2 + 0.85;
    const z0 = hz - hd / 2 - 0.85;
    const z1 = hz + hd / 2 + 0.85;

    if (
      isWaterPure(hx, hz) ||
      isWaterPure(x0, z0) ||
      isWaterPure(x1, z1) ||
      isWaterPure(x0, z1) ||
      isWaterPure(x1, z0)
    ) {
      return false;
    }
    // Keep Longgong Creek & starter spawn zone completely open
    if (z1 > -88 && z0 < -12 && x0 < 2480) return false;
    if (Math.hypot(hx - -96, hz - 12) < 25) return false;
    // Keep Hwy 61 corridor & interchange ramps clear
    if (x1 > HWY61_X - 30 && x0 < HWY61_X + 30) return false;
    for (const conn of HWY61_CONNECTORS) {
      const ch = conn.width / 2 + 1.4;
      if (conn.axis === 'ns') {
        if (x1 > conn.coord - ch && x0 < conn.coord + ch && z1 > conn.min - 2 && z0 < conn.max + 2) return false;
      } else {
        if (z1 > conn.coord - ch && z0 < conn.coord + ch && x1 > conn.min - 2 && x0 < conn.max + 2) return false;
      }
    }
    // Keep salt fields open
    if (hx >= 555 && hx <= 845 && hz >= -705 && hz <= -505) return false;
    if (hx >= -1820 && hx <= -1620 && hz >= 12915 && hz <= 13085) return false;
    // Keep streams clear
    for (const st of BUDAI_SMALL_STREAMS) {
      if (x1 > st.minX - 4 && x0 < st.maxX + 4 && z1 > st.minZ - 4 && z0 < st.maxZ + 4) return false;
    }

    for (const span of ROAD_SPANS) {
      const roadHalf = span.width / 2 + 0.75;
      if (span.axis === 'ns') {
        if (x1 > span.coord - roadHalf && x0 < span.coord + roadHalf && z1 > span.min - 4 && z0 < span.max + 4) {
          return false;
        }
      } else {
        if (z1 > span.coord - roadHalf && z0 < span.coord + roadHalf && x1 > span.min - 4 && x0 < span.max + 4) {
          return false;
        }
      }
    }
    for (const nr of BUDAI_NARROW_ROADS) {
      const nh = nr.width / 2 + 0.85;
      if (nr.axis === 'ns') {
        if (x1 > nr.coord - nh && x0 < nr.coord + nh && z1 > nr.min - 2 && z0 < nr.max + 2) return false;
      } else {
        if (z1 > nr.coord - nh && z0 < nr.coord + nh && x1 > nr.min - 2 && x0 < nr.max + 2) return false;
      }
    }
    for (const ps of BUDAI_PEDESTRIAN_STREETS) {
      const ph = ps.width / 2 + 0.8;
      if (ps.axis === 'ns') {
        if (x1 > ps.coord - ph && x0 < ps.coord + ph && z1 > ps.min - 2 && z0 < ps.max + 2) return false;
      } else {
        if (z1 > ps.coord - ph && z0 < ps.coord + ph && x1 > ps.min - 2 && x0 < ps.max + 2) return false;
      }
    }

    for (const sc of BUDAI_SCHOOL_CAMPUSES) {
      if (x1 > sc.x - sc.w / 2 - 6 && x0 < sc.x + sc.w / 2 + 6 && z1 > sc.z - sc.d / 2 - 6 && z0 < sc.z + sc.d / 2 + 6) {
        return false;
      }
    }
    for (const lm of BUDAI_LANDMARKS) {
      if (Math.hypot(hx - lm.x, hz - lm.z) < 21) return false;
    }
    for (const [px, pz, pw, pd] of BUDAI_FISHPONDS) {
      if (x1 > px - pw / 2 - 4 && x0 < px + pw / 2 + 4 && z1 > pz - pd / 2 - 4 && z0 < pz + pd / 2 + 4) {
        return false;
      }
    }
    for (const [px, pz, pw, pd] of BUDAI_PADDY_FIELDS) {
      if (x1 > px - pw / 2 - 4 && x0 < px + pw / 2 + 4 && z1 > pz - pd / 2 - 4 && z0 < pz + pd / 2 + 4) {
        return false;
      }
    }
    if (hasOverlapInGrid(hx, hz, hw, hd)) return false;
    return true;
  };

  const placed: DenseNeighborhoodBuildingSpec[] = [];
  let idx = 0;

  const pickKind = (hz: number, bias: RoadEdgeHouseKind): RoadEdgeHouseKind => {
    if (hz > 8300) {
      // Beimen district: predominantly 透天厝 (townhouse) & traditional 三合院 (sanheyuan)
      if (idx % 5 === 1 || idx % 5 === 3) return 'sanheyuan';
      if (idx % 7 === 0) return 'gable';
      return 'townhouse';
    }
    if (bias === 'apartment') return 'apartment';
    if (bias === 'shophouse') {
      if (idx % 4 === 1) return 'apartment';
      if (idx % 9 === 0) return 'shed';
      if (idx % 5 === 2) return 'townhouse';
      return idx % 6 === 3 ? 'gable' : 'shophouse';
    }
    if (idx % 8 === 0) return 'shed';
    if (idx % 6 === 2) return 'sanheyuan';
    if (idx % 4 === 1) return 'townhouse';
    return idx % 3 === 0 ? 'shophouse' : 'gable';
  };

  const tryAdd = (hx: number, hz: number, hwBase: number, hdBase: number, bias: RoadEdgeHouseKind, rotY: number) => {
    if (placed.length >= maxHouses) return;
    const kind = pickKind(hz, bias);
    const hw = kind === 'sanheyuan' ? 16.8 : kind === 'apartment' ? Math.max(hwBase, 13.6) : hwBase;
    const hd = kind === 'sanheyuan' ? 13.8 : kind === 'apartment' ? Math.max(hdBase, 12.2) : hdBase;

    if (!canPlace(hx, hz, hw, hd)) return;

    const storyRoll = idx % 5;
    const h =
      kind === 'apartment'
        ? 15.0 + (idx % 3) * 1.9
        : kind === 'townhouse'
          ? 10.6 + (idx % 3) * 1.4
          : kind === 'sanheyuan'
            ? 5.8
            : kind === 'shophouse'
              ? storyRoll === 0
                ? 13.2
                : storyRoll <= 2
                  ? 10.4
                  : 8.4
              : kind === 'shed'
                ? 5.6 + (idx % 2) * 1.4
                : 6.4 + (idx % 3) * 1.4;

    placed.push({
      x: hx,
      z: hz,
      w: hw,
      d: hd,
      h,
      kind,
      rotY,
      styleIdx: idx % 8,
      tierRank: idx < 560 ? 0 : idx < 1100 ? 1 : 2,
    });
    insertGrid({ x: hx, z: hz, w: hw, d: hd });
    idx++;
  };

  // Pass 1: Dense multi-row roadside ribbons (Row 1..4 behind roads, tighter in Budai core)
  for (const span of ROAD_SPANS) {
    if (placed.length >= maxHouses) break;
    const isBudaiCoreRoad = span.coord >= -220 && span.coord <= 1060 && span.min <= 520 && span.max >= -300;
    const step = isBudaiCoreRoad ? 12.4 : 14.0;
    for (const row of [0, 1, 2, 3]) {
      const lotFront = 11.0 + (row % 2) * 1.4;
      const lotDepth = 9.6 + (row % 2) * 1.1;
      const offset = span.width / 2 + ROAD_EDGE_SCOOTER_SETBACK + lotDepth / 2 + row * (isBudaiCoreRoad ? 12.8 : 14.8);

      for (let pos = span.min + 10; pos <= span.max - 10; pos += step) {
        if (placed.length >= maxHouses) break;
        for (const sideSign of [-1, 1] as const) {
          if (placed.length >= maxHouses) break;
          const hx = span.axis === 'ns' ? span.coord + sideSign * offset : pos;
          const hz = span.axis === 'ns' ? pos : span.coord + sideSign * offset;
          const hw = span.axis === 'ns' ? lotDepth : lotFront;
          const hd = span.axis === 'ns' ? lotFront : lotDepth;

          let bias: RoadEdgeHouseKind | null = null;
          for (const zc of EXPANDED_NEIGHBORHOOD_ZONES) {
            if (hx >= zc.minX && hx <= zc.maxX && hz >= zc.minZ && hz <= zc.maxZ) {
              bias = zc.kindBias ?? 'gable';
              break;
            }
          }
          if (!bias && row === 0 && (pos / step) % 2 < 1) {
            bias = hz > 8300 ? 'townhouse' : 'gable';
          }
          if (!bias) continue;

          const rotY =
            span.axis === 'ns'
              ? sideSign < 0
                ? Math.PI / 2
                : -Math.PI / 2
              : sideSign < 0
                ? 0
                : Math.PI;
          tryAdd(hx, hz, hw, hd, bias, rotY);
        }
      }
    }
  }

  // Pass 2: Dense inner-block neighborhood grid fill inside Budai downtown, Guogou, Haomeili & Beimen blocks
  const blockFillZones: Array<{ minX: number; maxX: number; minZ: number; maxZ: number; stepX: number; stepZ: number; bias: RoadEdgeHouseKind }> = [
    { minX: -50, maxX: 1030, minZ: 34, maxZ: 465, stepX: 13.6, stepZ: 13.6, bias: 'shophouse' },
    { minX: 16, maxX: 1020, minZ: -225, maxZ: -115, stepX: 14.0, stepZ: 14.0, bias: 'apartment' },
    { minX: 380, maxX: 1030, minZ: 34, maxZ: 460, stepX: 15.0, stepZ: 15.0, bias: 'apartment' },
    { minX: 920, maxX: 1540, minZ: -4240, maxZ: -3800, stepX: 16.5, stepZ: 16.5, bias: 'shophouse' },
    { minX: 540, maxX: 1030, minZ: -700, maxZ: -310, stepX: 17.5, stepZ: 17.5, bias: 'gable' },
    { minX: 80, maxX: 440, minZ: 1020, maxZ: 3240, stepX: 21, stepZ: 21, bias: 'gable' },
    { minX: -1650, maxX: -1220, minZ: 4280, maxZ: 4540, stepX: 17, stepZ: 17, bias: 'gable' },
    { minX: 2040, maxX: 2340, minZ: -640, maxZ: 160, stepX: 20, stepZ: 20, bias: 'gable' },
    { minX: -1680, maxX: -1080, minZ: 9920, maxZ: 13100, stepX: 21, stepZ: 21, bias: 'townhouse' },
    { minX: 820, maxX: 1220, minZ: 9880, maxZ: 10680, stepX: 21, stepZ: 21, bias: 'townhouse' },
  ];
  for (const bz of blockFillZones) {
    if (placed.length >= maxHouses) break;
    for (let x = bz.minX; x <= bz.maxX; x += bz.stepX) {
      if (placed.length >= maxHouses) break;
      for (let z = bz.minZ; z <= bz.maxZ; z += bz.stepZ) {
        if (placed.length >= maxHouses) break;
        const w = 10.2 + (idx % 3) * 1.0;
        const d = 9.6 + ((idx + 1) % 3) * 1.0;
        const rotY = ((idx % 4) * Math.PI) / 2;
        tryAdd(x, z, w, d, bz.bias, rotY);
      }
    }
  }

  return placed;
}

export type TaiwanStreetCarBrand = 'toyota_altis' | 'toyota_camry' | 'nissan_sentra' | 'nissan_teana' | 'nissan_tiida';

export interface TaiwanStreetCarVariant {
  id: TaiwanStreetCarBrand;
  year: number;
  name: string;
  vehicleKind: VehicleKind;
  bodyStyle: 'sedan' | 'hatchback';
  defaultColors: number[];
  customEdition?: 'altis_60th_hybrid' | 'taiwan_taxi' | 'delivery_scooter' | 'harbor_freight';
}

export const PROTAGONIST_ALTIS_VARIANT: TaiwanStreetCarVariant = {
  id: 'toyota_altis',
  year: 2024,
  name: 'Toyota Corolla Altis 60th 特仕版',
  vehicleKind: 'sports',
  bodyStyle: 'sedan',
  defaultColors: [0x1f2226],
  customEdition: 'altis_60th_hybrid',
};

export const TAIWAN_STREET_CAR_VARIANTS: TaiwanStreetCarVariant[] = [
  { id: 'toyota_altis', year: 2006, name: '2006 Toyota Altis 1.8', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0xe2e8f0, 0x94a3b8, 0xf8fafc, 0x1e293b] },
  { id: 'toyota_altis', year: 2014, name: '2014 Toyota Altis 尊爵', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0xf8fafc, 0xcbd5e1, 0x334155, 0xf59e0b] },
  { id: 'toyota_altis', year: 2021, name: '2021 Toyota Altis Hybrid', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0xf1f5f9, 0x0f172a, 0x991b1b, 0x64748b] },
  { id: 'toyota_camry', year: 2008, name: '2008 Toyota Camry 2.4', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0x111827, 0xe2e8f0, 0xd6d3d1] },
  { id: 'toyota_camry', year: 2015, name: '2015 Toyota Camry 2.5', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0xf8fafc, 0x0f172a, 0x475569] },
  { id: 'toyota_camry', year: 2020, name: '2020 Toyota Camry 旗艦版', vehicleKind: 'sports', bodyStyle: 'sedan', defaultColors: [0x090d16, 0xf1f5f9, 0x7f1d1d] },
  { id: 'nissan_sentra', year: 2007, name: '2007 Nissan Sentra M1', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0xcbd5e1, 0x334155, 0xfef3c7] },
  { id: 'nissan_sentra', year: 2015, name: '2015 Nissan Super Sentra', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0xf8fafc, 0x94a3b8, 0x78350f] },
  { id: 'nissan_sentra', year: 2021, name: '2021 Nissan All-New Sentra', vehicleKind: 'sports', bodyStyle: 'sedan', defaultColors: [0xf1f5f9, 0xea580c, 0x1e293b] },
  { id: 'nissan_teana', year: 2006, name: '2006 Nissan Teana 2.3', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0x1e293b, 0xd6d3d1, 0x451a03] },
  { id: 'nissan_teana', year: 2011, name: '2011 Nissan Teana 2.5 XV', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0x0f172a, 0xe2e8f0, 0x581c87] },
  { id: 'nissan_tiida', year: 2009, name: '2009 Nissan Tiida 5D', vehicleKind: 'sedan', bodyStyle: 'hatchback', defaultColors: [0x94a3b8, 0x0284c7, 0xf8fafc, 0xbe123c] },
  { id: 'nissan_tiida', year: 2016, name: '2016 Nissan Big Tiida 5D', vehicleKind: 'sedan', bodyStyle: 'hatchback', defaultColors: [0xe2e8f0, 0xdc2626, 0x38bdf8, 0x1e293b] },
];

export const TAIWAN_STREET_TAXI_VARIANTS: TaiwanStreetCarVariant[] = [
  { id: 'toyota_altis', year: 2021, name: '布袋市區計程車 (Altis 小黃)', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0xfacc15], customEdition: 'taiwan_taxi' },
  { id: 'toyota_camry', year: 2018, name: '嘉南跨區計程車 (Camry 小黃)', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0xeab308], customEdition: 'taiwan_taxi' },
  { id: 'nissan_sentra', year: 2020, name: '高跟鞋接駁計程車 (Sentra 小黃)', vehicleKind: 'sedan', bodyStyle: 'sedan', defaultColors: [0xfacc15], customEdition: 'taiwan_taxi' },
];

export interface TrafficVehicleArchetype {
  archetypeId: string;
  kind: VehicleKind;
  name: string;
  colors: number[];
  cruiseSpeedMs: number;
  weight: number;
  allowHighway61: boolean;
  variant?: TaiwanStreetCarVariant;
  customEdition?: TaiwanStreetCarVariant['customEdition'];
}

export const TRAFFIC_VEHICLE_ARCHETYPES: TrafficVehicleArchetype[] = [
  {
    archetypeId: 'taiwan_taxi',
    kind: 'sedan',
    name: '台式小黃計程車',
    colors: [0xfacc15, 0xeab308],
    cruiseSpeedMs: 14.8,
    weight: 14,
    allowHighway61: true,
    customEdition: 'taiwan_taxi',
  },
  {
    archetypeId: 'commuter_scooter',
    kind: 'scooter',
    name: '台式白牌 125 通勤機車',
    colors: [0xdc2626, 0xf8fafc, 0x0f172a, 0x0284c7, 0x10b981],
    cruiseSpeedMs: 12.2,
    weight: 12,
    allowHighway61: false,
  },
  {
    archetypeId: 'delivery_scooter',
    kind: 'scooter',
    name: '布袋鮮蚵外送機車',
    colors: [0xf97316, 0x10b981, 0xec4899],
    cruiseSpeedMs: 12.8,
    weight: 8,
    allowHighway61: false,
    customEdition: 'delivery_scooter',
  },
  {
    archetypeId: 'urban_suv',
    kind: 'suv',
    name: '都會休旅 Crossover SUV',
    colors: [0xf1f5f9, 0x334155, 0x1e3a8a, 0x15803d, 0x991b1b],
    cruiseSpeedMs: 14.4,
    weight: 14,
    allowHighway61: true,
  },
  {
    archetypeId: 'oyster_pickup',
    kind: 'pickup',
    name: '鮮蚵海港漁業貨卡',
    colors: [0x0369a1, 0xf8fafc, 0x475569, 0x0f766e],
    cruiseSpeedMs: 12.4,
    weight: 7,
    allowHighway61: true,
  },
  {
    archetypeId: 'harbor_freight_pickup',
    kind: 'pickup',
    name: '布袋商港冷凍宅配貨卡',
    colors: [0xf8fafc, 0x1d4ed8, 0xd97706],
    cruiseSpeedMs: 12.0,
    weight: 6,
    allowHighway61: true,
    customEdition: 'harbor_freight',
  },
  {
    archetypeId: 'coastal_sports',
    kind: 'sports',
    name: '西濱海岸 GT 雙門轎跑',
    colors: [0xea580c, 0x0ea5e9, 0xdc2626, 0x111827, 0xfacc15],
    cruiseSpeedMs: 17.6,
    weight: 7,
    allowHighway61: true,
  },
];

export interface MultiplayerSessionState {
  mode: 'singleplayer' | 'multiplayer';
  connected: boolean;
  room: string;
}

export function createInitialMultiplayerState(): MultiplayerSessionState {
  return {
    mode: 'singleplayer',
    connected: false,
    room: '',
  };
}

export function sanitizeRoomCode(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20).toLowerCase();
  return cleaned || `budai-${Math.random().toString(36).slice(2, 6)}`;
}

export function transitionToRoomConnected(roomInput: string): MultiplayerSessionState {
  return {
    mode: 'multiplayer',
    connected: true,
    room: sanitizeRoomCode(roomInput),
  };
}

export function transitionBackToSingleplayer(): MultiplayerSessionState {
  return {
    mode: 'singleplayer',
    connected: false,
    room: '',
  };
}

/** 稀疏鄉村路段電線桿附掛路燈燈臂長度（約等於一台台式機車車長 ~1.85m） */
export const UTILITY_POLE_LAMP_ARM_LENGTH_M = 1.85;

/**
 * 判斷指定世界座標是否屬於聚落密度極低、房屋稀少的空曠鄉村路段
 * （用於決定路燈改支撐於電線桿上，而非單獨增設成排獨立燈桿）
 */
export function isSparseRuralStreetZone(x: number, z: number): boolean {
  for (const c of SETTLEMENT_CLUSTERS) {
    if (x >= c.minX - 35 && x <= c.maxX + 35 && z >= c.minZ - 35 && z <= c.maxZ + 35) {
      return false;
    }
  }
  return true;
}

export interface SparseRuralHomesteadSpec {
  id: string;
  name: string;
  x: number;
  z: number;
  totalW: number;
  totalD: number;
  houseX: number;
  houseZ: number;
  houseW: number;
  houseD: number;
  houseH: number;
  yardX: number;
  yardZ: number;
  yardW: number;
  yardD: number;
  gateX: number;
  gateZ: number;
  gateWidth: number;
  doorSide: RoadEdgeDoorSide;
  rotY: number;
  styleIdx: number;
  roadName: string;
}

/**
 * 在原本空曠、房屋稀少的台灣鄉下路段配置少量（約 14–18 戶）獨立農村平房／鄉村宅院，
 * 每戶皆含屋前水泥磚砌前院（院子）與臨路雙開大鐵門（鐵門路口），
 * 並嚴格避開既有聚落、道路、橋梁、水道、魚塭、農田、草原與學校。
 */
export function resolveSparseRuralHomesteads(
  existingFootprints: OccupiedFootprint[] = [],
  maxHomesteads = 20
): SparseRuralHomesteadSpec[] {
  const occupied: OccupiedFootprint[] = existingFootprints.map((f) => ({ ...f }));
  const placed: SparseRuralHomesteadSpec[] = [];

  interface RuralCandidate {
    roadAxis: 'ns' | 'ew';
    roadCoord: number;
    roadWidth: number;
    roadName: string;
    pos: number;
    sideSign: -1 | 1;
    name: string;
  }

  const candidates: RuralCandidate[] = [
    // 東側大寮 / 景山曠野農路 — 2~3 層台灣鄉間透天厝 + 前院 + 鐵柵欄門口
    { roadAxis: 'ew', roadCoord: -720, roadWidth: 12, roadName: '洲南鹽場 · 景山路', pos: 1860, sideSign: 1, name: '布袋東郊雙層透天厝' },
    { roadAxis: 'ew', roadCoord: -720, roadWidth: 12, roadName: '洲南鹽場 · 景山路', pos: 2560, sideSign: -1, name: '振寮鐵柵欄庭院透天' },
    { roadAxis: 'ew', roadCoord: -720, roadWidth: 12, roadName: '洲南鹽場 · 景山路', pos: 3180, sideSign: 1, name: '景山北坡鄉村透天宅' },
    { roadAxis: 'ew', roadCoord: 16, roadWidth: 22, roadName: '中山路 / 縣道172線', pos: 2580, sideSign: 1, name: '大寮東段雙層透天厝' },
    { roadAxis: 'ew', roadCoord: 16, roadWidth: 22, roadName: '中山路 / 縣道172線', pos: 3020, sideSign: -1, name: '縣道172旁獨棟透天庭院' },
    { roadAxis: 'ew', roadCoord: 16, roadWidth: 22, roadName: '中山路 / 縣道172線', pos: 3420, sideSign: 1, name: '景山路口三層透天民宅' },
    { roadAxis: 'ew', roadCoord: 480, roadWidth: 12, roadName: '布袋南外環路', pos: 1320, sideSign: 1, name: '南外環田邊鐵門透天' },
    { roadAxis: 'ew', roadCoord: 480, roadWidth: 12, roadName: '布袋南外環路', pos: 1860, sideSign: -1, name: '大寮南畔紅磚透天宅' },
    // 過溝—鹽田開闊台17線北段
    { roadAxis: 'ns', roadCoord: 1056, roadWidth: 22, roadName: '台17線濱海公路北段', pos: -3350, sideSign: 1, name: '過溝南郊水產透天院落' },
    { roadAxis: 'ns', roadCoord: 1056, roadWidth: 22, roadName: '台17線濱海公路北段', pos: -2620, sideSign: 1, name: '海風鹽田守望透天厝' },
    { roadAxis: 'ew', roadCoord: -1800, roadWidth: 12, roadName: '漁電共生聯絡道', pos: 1280, sideSign: -1, name: '漁電平原獨棟透天宅' },
    { roadAxis: 'ns', roadCoord: 1056, roadWidth: 22, roadName: '台17線濱海公路北段', pos: -1280, sideSign: 1, name: '洲南鹽路旁台式透天厝' },
    // 龍江—新岑—新塭—好美里開闊公路
    { roadAxis: 'ns', roadCoord: 1056, roadWidth: 22, roadName: '台17線濱海公路南段', pos: 1420, sideSign: 1, name: '永安魚塭路邊透天住宅' },
    { roadAxis: 'ew', roadCoord: 2540, roadWidth: 12, roadName: '新岑漁村路', pos: 640, sideSign: -1, name: '新岑平原院落鐵門透天' },
    { roadAxis: 'ns', roadCoord: 1056, roadWidth: 22, roadName: '台17線濱海公路南段', pos: 3720, sideSign: 1, name: '新塭東側養殖人家透天' },
    { roadAxis: 'ew', roadCoord: 4380, roadWidth: 22, roadName: '好美里交流道聯外道', pos: 520, sideSign: -1, name: '好美東郊鄉下透天厝' },
    { roadAxis: 'ns', roadCoord: 1056, roadWidth: 22, roadName: '台17線濱海公路南段', pos: 5650, sideSign: 1, name: '八掌溪北岸庭院透天宅' },
    // 台南北門空曠鄉間路段
    { roadAxis: 'ns', roadCoord: 1056, roadWidth: 22, roadName: '台17線北門段', pos: 8920, sideSign: 1, name: '北門北郊鐵柵門透天厝' },
    { roadAxis: 'ns', roadCoord: 1056, roadWidth: 22, roadName: '台17線北門段', pos: 11260, sideSign: 1, name: '鹽鄉台17旁二樓半透天' },
    { roadAxis: 'ew', roadCoord: 13040, roadWidth: 12, roadName: '井仔腳瓦盤鹽田大道', pos: -420, sideSign: -1, name: '井仔腳東側海風透天厝' },
  ];

  const isClear = (cx: number, cz: number, tw: number, td: number): boolean => {
    const x0 = cx - tw / 2 - 1.2;
    const x1 = cx + tw / 2 + 1.2;
    const z0 = cz - td / 2 - 1.2;
    const z1 = cz + td / 2 + 1.2;

    if (!isSparseRuralStreetZone(cx, cz)) return false;
    if (isWaterPure(cx, cz) || isWaterPure(x0, z0) || isWaterPure(x1, z1) || isWaterPure(x0, z1) || isWaterPure(x1, z0)) {
      return false;
    }
    if (z1 > -88 && z0 < -12 && x0 < 2480) return false;
    if (x1 > HWY61_X - 30 && x0 < HWY61_X + 30) return false;

    for (const conn of HWY61_CONNECTORS) {
      const ch = conn.width / 2 + 2;
      if (conn.axis === 'ns') {
        if (x1 > conn.coord - ch && x0 < conn.coord + ch && z1 > conn.min - 3 && z0 < conn.max + 3) return false;
      } else {
        if (z1 > conn.coord - ch && z0 < conn.coord + ch && x1 > conn.min - 3 && x0 < conn.max + 3) return false;
      }
    }
    for (const span of ROAD_SPANS) {
      const roadHalf = span.width / 2 + 0.9;
      if (span.axis === 'ns') {
        if (x1 > span.coord - roadHalf && x0 < span.coord + roadHalf && z1 > span.min - 4 && z0 < span.max + 4) return false;
      } else {
        if (z1 > span.coord - roadHalf && z0 < span.coord + roadHalf && x1 > span.min - 4 && x0 < span.max + 4) return false;
      }
    }
    for (const nr of BUDAI_NARROW_ROADS) {
      const nh = nr.width / 2 + 1.2;
      if (nr.axis === 'ns') {
        if (x1 > nr.coord - nh && x0 < nr.coord + nh && z1 > nr.min - 2 && z0 < nr.max + 2) return false;
      } else {
        if (z1 > nr.coord - nh && z0 < nr.coord + nh && x1 > nr.min - 2 && x0 < nr.max + 2) return false;
      }
    }
    for (const st of BUDAI_SMALL_STREAMS) {
      if (x1 > st.minX - 5 && x0 < st.maxX + 5 && z1 > st.minZ - 5 && z0 < st.maxZ + 5) return false;
    }
    for (const sc of BUDAI_SCHOOL_CAMPUSES) {
      if (x1 > sc.x - sc.w / 2 - 12 && x0 < sc.x + sc.w / 2 + 12 && z1 > sc.z - sc.d / 2 - 12 && z0 < sc.z + sc.d / 2 + 12) return false;
    }
    for (const lm of BUDAI_LANDMARKS) {
      if (Math.hypot(cx - lm.x, cz - lm.z) < 34) return false;
    }
    for (const [px, pz, pw, pd] of BUDAI_FISHPONDS) {
      if (x1 > px - pw / 2 - 5 && x0 < px + pw / 2 + 5 && z1 > pz - pd / 2 - 5 && z0 < pz + pd / 2 + 5) return false;
    }
    for (const [px, pz, pw, pd] of BUDAI_PADDY_FIELDS) {
      if (x1 > px - pw / 2 - 4 && x0 < px + pw / 2 + 4 && z1 > pz - pd / 2 - 4 && z0 < pz + pd / 2 + 4) return false;
    }
    for (const gr of BUDAI_GRASSLANDS) {
      if (x1 > gr.cx - gr.w / 2 - 2 && x0 < gr.cx + gr.w / 2 + 2 && z1 > gr.cz - gr.d / 2 - 2 && z0 < gr.cz + gr.d / 2 + 2) return false;
    }
    for (const fp of occupied) {
      if (x1 > fp.x - fp.w / 2 - 2 && x0 < fp.x + fp.w / 2 + 2 && z1 > fp.z - fp.d / 2 - 2 && z0 < fp.z + fp.d / 2 + 2) return false;
    }
    for (const prev of placed) {
      if (Math.hypot(cx - prev.x, cz - prev.z) < 160) return false;
    }
    return true;
  };

  candidates.forEach((cand, idx) => {
    if (placed.length >= maxHomesteads) return;

    const frontMargin = 1.15; // 鐵柵欄圍牆與門柱緊貼路緣約 1.15m
    const yardFront = 16.0 + (idx % 3) * 1.4; // width parallel to road
    const yardDepth = 8.6 + (idx % 2) * 1.0; // courtyard depth from gate to house front
    const houseFront = 11.8 + (idx % 2) * 1.4;
    const houseDepth = 8.6 + (idx % 2) * 0.8;
    const totalDepth = yardDepth + houseDepth;
    const totalFront = yardFront;

    const centerDistFromRoadCenter = cand.roadWidth / 2 + frontMargin + totalDepth / 2;
    const gateDistFromRoadCenter = cand.roadWidth / 2 + frontMargin;
    const yardCenterDist = gateDistFromRoadCenter + yardDepth / 2;
    const houseCenterDist = gateDistFromRoadCenter + yardDepth + houseDepth / 2;

    const cx = cand.roadAxis === 'ns' ? cand.roadCoord + cand.sideSign * centerDistFromRoadCenter : cand.pos;
    const cz = cand.roadAxis === 'ns' ? cand.pos : cand.roadCoord + cand.sideSign * centerDistFromRoadCenter;
    const totalW = cand.roadAxis === 'ns' ? totalDepth : totalFront;
    const totalD = cand.roadAxis === 'ns' ? totalFront : totalDepth;

    if (!isClear(cx, cz, totalW, totalD)) return;

    const yardX = cand.roadAxis === 'ns' ? cand.roadCoord + cand.sideSign * yardCenterDist : cand.pos;
    const yardZ = cand.roadAxis === 'ns' ? cand.pos : cand.roadCoord + cand.sideSign * yardCenterDist;
    const yardW = cand.roadAxis === 'ns' ? yardDepth : yardFront;
    const yardD = cand.roadAxis === 'ns' ? yardFront : yardDepth;

    const houseX = cand.roadAxis === 'ns' ? cand.roadCoord + cand.sideSign * houseCenterDist : cand.pos;
    const houseZ = cand.roadAxis === 'ns' ? cand.pos : cand.roadCoord + cand.sideSign * houseCenterDist;
    const houseW = cand.roadAxis === 'ns' ? houseDepth : houseFront;
    const houseD = cand.roadAxis === 'ns' ? houseFront : houseDepth;

    const gateX = cand.roadAxis === 'ns' ? cand.roadCoord + cand.sideSign * gateDistFromRoadCenter : cand.pos;
    const gateZ = cand.roadAxis === 'ns' ? cand.pos : cand.roadCoord + cand.sideSign * gateDistFromRoadCenter;

    const doorSide: RoadEdgeDoorSide =
      cand.roadAxis === 'ns'
        ? cand.sideSign < 0
          ? 'east'
          : 'west'
        : cand.sideSign < 0
          ? 'south'
          : 'north';

    // Local +Z faces outward to the road when rotY=0 (front yard/gate at +Z side)
    const rotY =
      cand.roadAxis === 'ns'
        ? cand.sideSign < 0
          ? Math.PI / 2
          : -Math.PI / 2
        : cand.sideSign < 0
          ? 0
          : Math.PI;

    const spec: SparseRuralHomesteadSpec = {
      id: `rural_homestead_${placed.length}`,
      name: cand.name,
      x: cx,
      z: cz,
      totalW,
      totalD,
      houseX,
      houseZ,
      houseW,
      houseD,
      houseH: 8.6 + (idx % 3) * 1.65,
      yardX,
      yardZ,
      yardW,
      yardD,
      gateX,
      gateZ,
      gateWidth: 4.8,
      doorSide,
      rotY,
      styleIdx: idx % 6,
      roadName: cand.roadName,
    };

    placed.push(spec);
    occupied.push({ x: cx, z: cz, w: totalW, d: totalD });
  });

  return placed;
}
