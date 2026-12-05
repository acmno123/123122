import type { WeatherLevels } from './skyCycle';

export interface GlobalRoadLightingFrame {
  /** Whether streetlamps are electrically energized */
  streetLampActive: boolean;
  /** Emissive multiplier for streetlamp bulbs (0.0 at clear midday .. ~3.25 at night/storm) */
  streetLampEmissive: number;
  /** Intensity multiplier for pooled streetlamp PointLights (0 .. 11.8) */
  streetLampPointIntensity: number;
  /** Opacity of volumetric atmospheric cones beneath streetlamps (0 .. 0.28) */
  streetLampConeOpacity: number;
  /** Opacity of ground light wash decals (0 .. 0.68) */
  streetLampGroundPoolOpacity: number;
  /** Whether bridge LED light-strips (arches, parapets, pylons) are energized */
  bridgeStripActive: boolean;
  /** Emissive intensity for synchronized bridge light-strips (0 .. 2.85) */
  bridgeStripEmissive: number;
  /** Active bridge light-strip color hex (warm amber at dusk/clear night, cyan-amber safety in storm/fog) */
  bridgeStripColorHex: number;
  /** Bridge beacon pulse factor (0 .. 1) synchronized with time & storm flash */
  bridgeBeaconPulse: number;
  /** Tunnel threshold/portal adaptive illumination intensity (higher during sunny day for eye adaptation) */
  tunnelEntranceEmissive: number;
  /** Tunnel continuous interior vault LED illumination intensity */
  tunnelInteriorEmissive: number;
  /** Dynamic ceiling PointLight intensity when inside or approaching a road tunnel */
  tunnelPointLightIntensity: number;
  /** Tunnel interior luminaire color hex */
  tunnelLightColorHex: number;
  /** Whether automatic vehicle headlights (player + AI traffic) should illuminate */
  headlightAutoOn: boolean;
  /** Normalized strength (0 .. 1.65) for vehicle headlights, fog beams, and wet-asphalt reflection */
  headlightStrength: number;
  /** Effective asphalt wet-reflection boost factor (1.0 .. 1.45) */
  wetReflectivityBoost: number;
}

export function createGlobalRoadLightingFrame(): GlobalRoadLightingFrame {
  return {
    streetLampActive: false,
    streetLampEmissive: 0,
    streetLampPointIntensity: 0,
    streetLampConeOpacity: 0,
    streetLampGroundPoolOpacity: 0,
    bridgeStripActive: false,
    bridgeStripEmissive: 0,
    bridgeStripColorHex: 0xfbbf24,
    bridgeBeaconPulse: 0,
    tunnelEntranceEmissive: 1.8,
    tunnelInteriorEmissive: 1.65,
    tunnelPointLightIntensity: 6.5,
    tunnelLightColorHex: 0xffe4b8,
    headlightAutoOn: false,
    headlightStrength: 0,
    wetReflectivityBoost: 1,
  };
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function smoothstep01(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Computes continuous dusk/night/dawn darkness curve in [0, 1] from 24-hour world clock:
 * - 00:00..05:00 = 1.0 (full night)
 * - 05:00..06:48 (6.8) = 1.0 -> 0.0 (dawn transition)
 * - 06:48..17:24 (17.4) = 0.0 (full daylight)
 * - 17:24..20:30 (20.5) = 0.0 -> 1.0 (sunset / dusk ramp)
 * - 20:30..24:00 = 1.0 (full night)
 */
export function computeNightDarknessFactor(worldHourRaw: number): number {
  const h = ((worldHourRaw % 24) + 24) % 24;
  if (h < 5.0 || h >= 20.5) return 1;
  if (h < 6.8) return 1 - smoothstep01(5.0, 6.8, h);
  if (h < 17.4) return 0;
  return smoothstep01(17.4, 20.5, h);
}

/**
 * Global Real-time Road Lighting synchronization across:
 * 1) Street lamps (urban LED, coastal sodium, county utility poles, expressway median arms)
 * 2) Bridge light-strips (Buxin Harbor Arch, Longgong Creek bridges, Wu-Wang Estuary Bridge, Puzi River spans)
 * 3) Tunnel illumination (daytime portal eye-adaptation boost vs night glare-reduction & storm high-visibility mode)
 * 4) Automatic vehicle & AI headlight activation
 */
export function evaluateGlobalRoadLighting(
  out: GlobalRoadLightingFrame,
  worldHourRaw: number,
  weather: WeatherLevels,
  flash: number,
  timeSec: number,
  tunnelProximity = 0
): GlobalRoadLightingFrame {
  const nightDarkness = computeNightDarknessFactor(worldHourRaw);
  const rainFactor = clamp01(Math.max(weather.rain, weather.storm));
  const stormFactor = clamp01(weather.storm);
  const hazeFactor = clamp01(weather.haze);
  const cloudFactor = clamp01(weather.cloud);
  const wetness = clamp01(weather.wetness);
  const flashClamp = clamp01(flash);
  const prox = clamp01(tunnelProximity);

  // Weather darkness drives street lamps & headlights in rain, thick haze/fog, and heavy storm overcast
  const weatherLampDrive = Math.max(
    rainFactor > 0.14 ? smoothstep01(0.14, 0.9, rainFactor) * 0.78 : 0,
    hazeFactor > 0.35 ? smoothstep01(0.35, 1.0, hazeFactor) * 0.56 : 0,
    cloudFactor > 0.68 ? smoothstep01(0.68, 1.0, cloudFactor) * 0.32 : 0
  );

  // Combined road lighting demand (smooth ramp, no binary pop)
  const combinedLampDemand = Math.min(1.06, Math.max(nightDarkness, weatherLampDrive));

  // Street lamps
  out.streetLampActive = combinedLampDemand > 0.04;
  out.streetLampEmissive = out.streetLampActive ? combinedLampDemand * 3.1 : 0;

  // Volumetric atmospheric cone strengthens in rain, haze/fog, and night humidity
  const atmoScatter = 0.76 + rainFactor * 0.42 + hazeFactor * 0.38 + stormFactor * 0.18;
  out.streetLampConeOpacity = out.streetLampActive
    ? Math.min(0.28, combinedLampDemand * 0.2 * atmoScatter)
    : 0;

  // Wet asphalt reflects streetlamp pools more intensely
  out.wetReflectivityBoost = 1 + wetness * 0.45;
  out.streetLampGroundPoolOpacity = out.streetLampActive
    ? Math.min(0.68, combinedLampDemand * 0.52 * (1 + wetness * 0.26))
    : 0;

  out.streetLampPointIntensity = out.streetLampActive
    ? Math.min(11.8, out.streetLampEmissive * 3.55 * (1 + wetness * 0.12))
    : 0;

  // Bridge light-strips activate slightly earlier at golden-hour twilight & remain crisp during foul weather
  const h = ((worldHourRaw % 24) + 24) % 24;
  const twilightBoost = h >= 16.9 && h <= 18.6 ? smoothstep01(16.9, 18.0, h) * 0.48 : 0;
  const bridgeDemand = Math.min(
    1.1,
    Math.max(nightDarkness, twilightBoost, weatherLampDrive * 1.05)
  );
  out.bridgeStripActive = bridgeDemand > 0.03;
  // Subtle lightning/beacon pulse during storms or steady twilight architectural sheen
  const wave = 0.5 + 0.5 * Math.sin(timeSec * (stormFactor > 0.3 ? 3.2 : 1.1));
  out.bridgeBeaconPulse = bridgeDemand > 0.03 ? 0.55 + 0.45 * wave + flashClamp * 0.35 : 0;
  out.bridgeStripEmissive = out.bridgeStripActive
    ? bridgeDemand * (1.75 + 0.35 * wave) + flashClamp * 0.4
    : 0;
  // Color shift: foul weather / coastal storm uses crisp sky-cyan/amber safety hue; clear twilight/night uses warm gold
  out.bridgeStripColorHex =
    stormFactor > 0.4 || rainFactor > 0.55
      ? 0x38bdf8
      : hazeFactor > 0.5
        ? 0xf59e0b
        : 0xfbbf24;

  // Tunnel illumination (24/7):
  // - Bright sunlit daytime (nightDarkness ≈ 0, low weather darkening) -> high portal entrance luminance
  //   for realistic daylight-to-tunnel eye adaptation.
  // - Nighttime -> soothing lower portal luminance so driver's night vision isn't blinded exiting the tunnel.
  const outsideAmbientBrightness = Math.max(0.15, (1 - nightDarkness) * (1 - 0.55 * rainFactor - 0.35 * hazeFactor));
  out.tunnelEntranceEmissive = 1.45 + outsideAmbientBrightness * 1.85 + stormFactor * 0.35;
  out.tunnelInteriorEmissive = 1.45 + nightDarkness * 0.45 + (rainFactor + hazeFactor) * 0.32;
  out.tunnelLightColorHex = nightDarkness > 0.6 ? 0xffd28a : 0xffe9c2;
  out.tunnelPointLightIntensity = prox > 0.02
    ? (6.2 + outsideAmbientBrightness * 4.5 + nightDarkness * 2.2) * (0.45 + 0.55 * prox)
    : 0;

  // Automatic headlights turn on at night/dusk/dawn, rain/storm, dense fog, or inside a tunnel
  const vehicleDemand = Math.max(combinedLampDemand, prox * 0.92);
  out.headlightAutoOn = vehicleDemand > 0.14 || rainFactor > 0.2 || hazeFactor > 0.45 || prox > 0.2;
  out.headlightStrength = out.headlightAutoOn
    ? Math.min(1.7, Math.max(vehicleDemand * 1.55, rainFactor * 1.35, hazeFactor * 1.1, prox * 1.3))
    : 0;

  return out;
}
