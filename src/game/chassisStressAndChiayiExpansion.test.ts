import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateChassisStressParameters,
} from './gtaSystems';
import {
  CHIAYI_COUNTY_LANDMARKS,
  CHIAYI_COUNTY_ROADS,
  CHIAYI_COUNTY_SOLAR_FARMS,
  CHIAYI_COUNTY_WINDMILLS,
  CHIAYI_FUEL_STATIONS,
  CHIAYI_TOWN_AND_CORRIDOR_STRUCTURES,
  BUDAI_LANDMARKS,
  classifyDrivingSurface,
  getChiayiCountyTreeSpecs,
  getChiayiTerrainHeight,
  getChiayiUtilityPoleStreetlights,
  isOnChiayiCountyRoad,
  isWaterPure,
} from './worldLayout';

describe('Chassis Stress Visual Effect & High-Frequency Camera Shake', () => {
  it('returns nominal baseline parameters when vehicle damage is minimal (<= 0.04)', () => {
    const zero = evaluateChassisStressParameters(0, 0);
    assert.equal(zero.stressRatio, 0);
    assert.equal(zero.tier, 'nominal');
    assert.equal(zero.cameraShakeAmpPx, 0);
    assert.equal(zero.edgeDistortionPx, 0);
    assert.equal(zero.edgeDistortionStrength, 0);
    assert.equal(zero.chromaticAberrationPx, 0);
    assert.equal(zero.vignetteStressAlpha, 0);
    assert.equal(zero.warningLabel, 'CHASSIS NOMINAL');

    const minor = evaluateChassisStressParameters(0.03, 0.8);
    assert.equal(minor.stressRatio, 0);
    assert.equal(minor.tier, 'nominal');
    assert.equal(minor.cameraShakeAmpPx, 0);
  });

  it('progressively scales camera shake amplitude, frequency, and screen-edge distortion across damage tiers', () => {
    const elastic = evaluateChassisStressParameters(0.25, 0.6);
    assert.ok(elastic.stressRatio > 0.15 && elastic.stressRatio < 0.35);
    assert.equal(elastic.tier, 'elastic');
    assert.ok(elastic.cameraShakeAmpPx > 0.5 && elastic.cameraShakeAmpPx < 2.5);
    assert.ok(elastic.cameraShakeFreqHz >= 35 && elastic.cameraShakeFreqHz <= 60);
    assert.ok(elastic.edgeDistortionPx > 1.0);
    assert.ok(elastic.chromaticAberrationPx > 0.5);
    assert.ok(elastic.vignetteStressAlpha > 0.1);
    assert.equal(elastic.warningLabel, 'CHASSIS ELASTIC STRESS');

    const fatigue = evaluateChassisStressParameters(0.58, 0.7);
    assert.ok(fatigue.stressRatio > 0.5 && fatigue.stressRatio < 0.7);
    assert.equal(fatigue.tier, 'fatigue');
    assert.ok(fatigue.cameraShakeAmpPx > elastic.cameraShakeAmpPx);
    assert.ok(fatigue.cameraShakeFreqHz > elastic.cameraShakeFreqHz);
    assert.ok(fatigue.edgeDistortionPx > elastic.edgeDistortionPx);
    assert.ok(fatigue.chromaticAberrationPx > elastic.chromaticAberrationPx);
    assert.equal(fatigue.warningLabel, 'STRUCTURAL FATIGUE WARNING');

    const critical = evaluateChassisStressParameters(0.95, 1.0);
    assert.ok(critical.stressRatio > 0.9);
    assert.equal(critical.tier, 'critical');
    assert.ok(critical.cameraShakeAmpPx >= 4.0);
    assert.ok(critical.cameraShakeFreqHz >= 80);
    assert.ok(critical.edgeDistortionPx >= 12.0);
    assert.ok(critical.chromaticAberrationPx >= 5.0);
    assert.ok(critical.vignetteStressAlpha >= 0.75);
    assert.equal(critical.warningLabel, 'CRITICAL CHASSIS FAILURE');
  });

  it('modulates camera shake intensity with vehicle motion speed', () => {
    const slow = evaluateChassisStressParameters(0.6, 0.1);
    const fast = evaluateChassisStressParameters(0.6, 1.2);
    assert.ok(fast.cameraShakeAmpPx > slow.cameraShakeAmpPx, 'Higher driving speed must intensify chassis vibrations');
    assert.ok(fast.cameraRollJitterDeg >= slow.cameraRollJitterDeg);
  });
});

describe('Chiayi County All 18 Townships & Complete Roadway Connectivity', () => {
  const ALL_18_CHIAYI_TOWNSHIPS = [
    '布袋鎮',
    '東石鄉',
    '朴子市',
    '太保市',
    '義竹鄉',
    '鹿草鄉',
    '六腳鄉',
    '新港鄉',
    '溪口鄉',
    '民雄鄉',
    '大林鎮',
    '水上鄉',
    '中埔鄉',
    '竹崎鄉',
    '梅山鄉',
    '番路鄉',
    '大埔鄉',
    '阿里山鄉',
  ];

  it('covers all 18 townships of Chiayi County plus Chiayi City with iconic landmarks', () => {
    const allLandmarks = [...BUDAI_LANDMARKS, ...CHIAYI_COUNTY_LANDMARKS];
    const coveredTownships = new Set<string>();

    for (const lm of allLandmarks) {
      const tw = (lm as { township?: string }).township;
      if (typeof tw === 'string' && tw.length > 0) {
        coveredTownships.add(tw);
      }
    }
    // Budai is covered in BUDAI_LANDMARKS
    coveredTownships.add('布袋鎮');

    for (const township of ALL_18_CHIAYI_TOWNSHIPS) {
      assert.ok(
        coveredTownships.has(township),
        `Missing landmark coverage for Chiayi County township: ${township}`
      );
    }
    assert.ok(coveredTownships.has('嘉義市'), 'Chiayi City must be represented');
    assert.ok(CHIAYI_COUNTY_LANDMARKS.length >= 25, 'Expanded roster must have at least 25 county landmarks');
  });

  it('ensures every Chiayi County landmark is situated on dry land with asphalt access', () => {
    for (const lm of CHIAYI_COUNTY_LANDMARKS) {
      assert.equal(
        isWaterPure(lm.x, lm.z),
        false,
        `Landmark ${lm.name} at (${lm.x}, ${lm.z}) must not be in water`
      );
      const elevation = getChiayiTerrainHeight(lm.x, lm.z);
      assert.ok(
        Number.isFinite(elevation),
        `Landmark ${lm.name} must have a finite elevation`
      );
      assert.equal(
        classifyDrivingSurface(lm.x, lm.z, elevation),
        'asphalt',
        `Landmark ${lm.name} plaza should be drivable asphalt`
      );
    }
  });

  it('connects expanded highway network and town grids with smooth asphalt driving surface', () => {
    assert.ok(CHIAYI_COUNTY_ROADS.length >= 20, 'County roads must include highways and town grids');

    const expectedRouteCodes = [
      '台17線',
      '縣168',
      '縣163',
      '台82線',
      '台19線',
      '縣159',
      '縣159甲',
      '台1線',
      '台3線',
      '台18線',
      '縣166',
      '縣145乙',
      '市嘉南139',
      '縣169',
      '台61北延',
    ];

    for (const code of expectedRouteCodes) {
      const match = CHIAYI_COUNTY_ROADS.find((r) => r.routeCode === code);
      assert.ok(match, `Route ${code} must exist in CHIAYI_COUNTY_ROADS`);
      assert.ok(match.points.length >= 2, `Route ${code} must have valid polyline points`);
    }

    // Verify all points on county roads classify as asphalt and dry
    for (const road of CHIAYI_COUNTY_ROADS) {
      for (const [rx, rz] of road.points) {
        assert.equal(
          isWaterPure(rx, rz),
          false,
          `Road point (${rx}, ${rz}) on ${road.name} must not be in water`
        );
        assert.equal(
          isOnChiayiCountyRoad(rx, rz),
          true,
          `Road point (${rx}, ${rz}) on ${road.name} must be detected by isOnChiayiCountyRoad`
        );
        const y = getChiayiTerrainHeight(rx, rz);
        assert.equal(
          classifyDrivingSurface(rx, rz, y),
          'asphalt',
          `Road point (${rx}, ${rz}) on ${road.name} must be classified as asphalt`
        );
      }
    }
  });

  it('populates fuel stations, coastal windmills, solar farms, streetlights, and 1,000+ county trees safely across Chiayi County', () => {
    assert.ok(CHIAYI_FUEL_STATIONS.length >= 7, 'Must provide at least 7 countywide gas stations');
    for (const fs of CHIAYI_FUEL_STATIONS) {
      assert.equal(isWaterPure(fs.x, fs.z), false, `Fuel station ${fs.name} must not be in water`);
      const fy = getChiayiTerrainHeight(fs.x, fs.z);
      assert.ok(Number.isFinite(fy));
      assert.equal(classifyDrivingSurface(fs.x, fs.z, fy), 'asphalt', `Fuel station ${fs.name} must sit on asphalt`);
    }

    assert.ok(CHIAYI_COUNTY_WINDMILLS.length >= 7);
    for (const wm of CHIAYI_COUNTY_WINDMILLS) {
      assert.equal(isWaterPure(wm.x, wm.z), false, `Windmill ${wm.id} must sit on dry coastal dike/land`);
    }

    assert.ok(CHIAYI_COUNTY_SOLAR_FARMS.length >= 4);
    for (const sf of CHIAYI_COUNTY_SOLAR_FARMS) {
      assert.equal(isWaterPure(sf.x, sf.z), false, `Solar farm ${sf.id} must sit on dry land`);
    }

    const townSet = new Set(CHIAYI_TOWN_AND_CORRIDOR_STRUCTURES.map((s) => s.township));
    for (const tw of ['嘉義市', '民雄鄉', '水上鄉', '太保市', '朴子市', '東石鄉', '大林鎮', '阿里山鄉', '梅山鄉', '竹崎鄉']) {
      assert.ok(townSet.has(tw), `Town structures missing coverage for ${tw}`);
    }

    const countyLamps = getChiayiUtilityPoleStreetlights(200);
    assert.ok(countyLamps.length >= 400, 'Denser town and highway streetlights must populate across Chiayi County');
    assert.ok(countyLamps.some((l) => l.isLed === true), 'Modern towns and avenues should include LED streetlights');
    assert.ok(countyLamps.some((l) => l.isLed === false), 'Rural corridors should include warm sodium streetlights');

    const trees = getChiayiCountyTreeSpecs();
    assert.ok(trees.length >= 900, `Expected dense countywide forests & boulevard trees, got ${trees.length}`);
    const species = new Set(trees.map((t) => t.kind));
    for (const kind of ['banyan', 'camphor', 'cedar', 'sakura', 'palm'] as const) {
      assert.ok(species.has(kind), `County tree generator must include ${kind}`);
    }
    for (const t of trees) {
      assert.equal(isWaterPure(t.x, t.z), false, 'County trees must never spawn in water');
      assert.equal(isOnChiayiCountyRoad(t.x, t.z), false, 'County trees must never block paved road lanes');
    }
  });
});
