import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  CHIAYI_HORN_ANGRY_LINES,
  CHIAYI_HORN_SURPRISED_LINES,
  PEDESTRIAN_INTERACTION_CLEANUP_DIST_M,
  SEVERE_CRASH_EXPLOSION_SPEED_MS,
  computeCrashDamageAndExplosion,
  evaluatePedestrianHornOrProximityReaction,
  evaluatePedestrianWaterfrontCycle,
  getHornReactionRangeMeters,
  pickChiayiHornReactionLine,
  shouldCleanupPedestrianInteraction,
} from './gtaSystems';
import {
  BUDAI_WATERFRONT_WALK_ROUTES,
  classifyDrivingSurface,
  isNearWaterfront,
} from './worldLayout';
import { HumanVisual, applyHumanPose } from './models';
import {
  WEATHER_PHYSICS,
  evaluateTireFrictionAndSlip,
  getSurfaceFrictionProfile,
} from './workshopAndWeather';

test('horn triggers close lateral dodge + dialogue and mid-range wave + dialogue', () => {
  const airRange = getHornReactionRangeMeters('air_horn', true);
  const stdRange = getHornReactionRangeMeters('standard', true);
  assert.ok(airRange > stdRange, 'heavy air horn should reach further than standard horn');

  const closeHorn = evaluatePedestrianHornOrProximityReaction({
    pedX: -88,
    pedZ: 14,
    pedIndex: 2,
    isStudent: false,
    playerX: -92,
    playerZ: 16,
    playerYaw: 0,
    playerSpeedMs: 5,
    inVehicle: true,
    playerArmed: false,
    hornTriggered: true,
    hornRangeMeters: stdRange,
    reactionCooldown: 0,
  });
  assert.equal(closeHorn.reaction, 'dodge');
  assert.ok(closeHorn.dodgeDistance > 1.5);
  assert.ok(closeHorn.dialogueText && closeHorn.dialogueText.length > 0);
  assert.ok(Math.abs(Math.hypot(closeHorn.dodgeDirX, closeHorn.dodgeDirZ) - 1) < 0.01);

  const farHorn = evaluatePedestrianHornOrProximityReaction({
    pedX: -72,
    pedZ: 16,
    pedIndex: 1,
    isStudent: true,
    playerX: -92,
    playerZ: 16,
    playerYaw: 0,
    playerSpeedMs: 0,
    inVehicle: true,
    playerArmed: false,
    hornTriggered: true,
    hornRangeMeters: stdRange,
    reactionCooldown: 0,
  });
  assert.equal(farHorn.reaction, 'wave');
  assert.ok(farHorn.dialogueText && farHorn.dialogueText.length > 0);
  assert.equal(farHorn.facePlayer, true);
});

test('proximity triggers vehicle sidestep dodge, armed flee, and unarmed dialogue', () => {
  const nearCar = evaluatePedestrianHornOrProximityReaction({
    pedX: -89,
    pedZ: 16,
    pedIndex: 0,
    isStudent: false,
    playerX: -92,
    playerZ: 16,
    playerYaw: 0,
    playerSpeedMs: 12,
    inVehicle: true,
    playerArmed: false,
    hornTriggered: false,
    hornRangeMeters: 26,
    reactionCooldown: 0,
  });
  assert.equal(nearCar.reaction, 'dodge');
  assert.ok(nearCar.dodgeDistance > 1.5);

  const armedFoot = evaluatePedestrianHornOrProximityReaction({
    pedX: -90,
    pedZ: 16,
    pedIndex: 3,
    isStudent: false,
    playerX: -92,
    playerZ: 16,
    playerYaw: 0,
    playerSpeedMs: 2,
    inVehicle: false,
    playerArmed: true,
    hornTriggered: false,
    hornRangeMeters: 26,
    reactionCooldown: 0,
  });
  assert.equal(armedFoot.reaction, 'flee');

  const unarmedStudent = evaluatePedestrianHornOrProximityReaction({
    pedX: -90,
    pedZ: 16,
    pedIndex: 0,
    isStudent: true,
    playerX: -92,
    playerZ: 16,
    playerYaw: 0,
    playerSpeedMs: 1,
    inVehicle: false,
    playerArmed: false,
    hornTriggered: false,
    hornRangeMeters: 26,
    reactionCooldown: 0,
  });
  assert.equal(unarmedStudent.reaction, 'chat');
  assert.equal(unarmedStudent.facePlayer, true);
  assert.ok(unarmedStudent.dialogueText && unarmedStudent.dialogueText.length > 0);
});

test('pedestrian interaction cleanup triggers when beyond distance threshold, hidden, or expired', () => {
  const tooFar = shouldCleanupPedestrianInteraction(
    PEDESTRIAN_INTERACTION_CLEANUP_DIST_M + 1,
    2.5,
    1.5,
    true
  );
  assert.equal(tooFar.disposeAll, true);
  assert.equal(tooFar.removeSpeech, true);
  assert.equal(tooFar.resetDodge, true);

  const hidden = shouldCleanupPedestrianInteraction(10, 2.0, 1.0, false);
  assert.equal(hidden.disposeAll, true);
  assert.equal(hidden.removeSpeech, true);

  const active = shouldCleanupPedestrianInteraction(12, 2.0, 1.0, true);
  assert.equal(active.disposeAll, false);
  assert.equal(active.removeSpeech, false);
  assert.equal(active.resetDodge, false);

  const speechExpired = shouldCleanupPedestrianInteraction(12, 0, 0.8, true);
  assert.equal(speechExpired.disposeAll, false);
  assert.equal(speechExpired.removeSpeech, true);
  assert.equal(speechExpired.resetDodge, false);
});

test('surface classification distinguishes paved roads, sandbars/off-road sand, and water', () => {
  // Starter paved road near Budai Fish Market
  assert.equal(classifyDrivingSurface(-96, 12, 0), 'asphalt');
  // Hwy 61 elevated deck
  assert.equal(classifyDrivingSurface(1608, 12, 8.2), 'asphalt');
  // Outer sandbar & off-road park/salt flat
  assert.equal(classifyDrivingSurface(-2250, -2100, 0), 'sand');
  assert.equal(classifyDrivingSurface(-740, -200, 0), 'sand');
  // Open harbor ocean
  assert.equal(classifyDrivingSurface(-1400, -100, 0), 'water');
});

test('tire friction adapts between asphalt and sand and detects tire slip', () => {
  const clearPhys = WEATHER_PHYSICS.clear;
  const suvSand = getSurfaceFrictionProfile('sand', 'suv');
  const sportsSand = getSurfaceFrictionProfile('sand', 'sports');
  assert.ok(
    suvSand.baseGripMult > sportsSand.baseGripMult,
    'SUV should keep higher sand traction than sports car'
  );

  // Transition asphalt -> sand rapidly lowers grip and creates wheelspin/corner slip
  let grip = 1.0;
  let sandState = evaluateTireFrictionAndSlip({
    weatherPhys: clearPhys,
    surface: 'sand',
    vehicleKind: 'sports',
    handlingLevel: 0,
    currentGrip: grip,
    speedMs: 14,
    maxSpeedMs: 54,
    steerInput: 0.85,
    driftAngleRad: 0.28,
    throttle: true,
    brake: false,
    handbrake: false,
    dt: 0.08,
  });
  assert.ok(sandState.effectiveGrip < 1.0, 'grip must begin dropping immediately on sand');
  assert.equal(sandState.isSlipping, true);
  assert.ok(sandState.slipIntensity >= 0.35, 'high speed cornering + drift on sand should produce noticeable slip');

  for (let i = 0; i < 15; i += 1) {
    sandState = evaluateTireFrictionAndSlip({
      weatherPhys: clearPhys,
      surface: 'sand',
      vehicleKind: 'sports',
      handlingLevel: 0,
      currentGrip: sandState.effectiveGrip,
      speedMs: 14,
      maxSpeedMs: 54,
      steerInput: 0.5,
      driftAngleRad: 0.2,
      throttle: true,
      brake: false,
      handbrake: false,
      dt: 0.08,
    });
  }
  assert.ok(sandState.effectiveGrip < 0.62, 'sustained sand driving should settle near sand grip target');

  // Returning to dry asphalt recovers grip smoothly back toward 1.0
  let asphaltState = sandState;
  for (let i = 0; i < 20; i += 1) {
    asphaltState = evaluateTireFrictionAndSlip({
      weatherPhys: clearPhys,
      surface: 'asphalt',
      vehicleKind: 'sports',
      handlingLevel: 0,
      currentGrip: asphaltState.effectiveGrip,
      speedMs: 22,
      maxSpeedMs: 54,
      steerInput: 0,
      driftAngleRad: 0,
      throttle: false,
      brake: false,
      handbrake: false,
      dt: 0.08,
    });
  }
  assert.ok(asphaltState.effectiveGrip > 0.96, 'returning to clear asphalt should restore grip');
  assert.equal(asphaltState.isSlipping, false);
});

test('waterfront detection, cyclic gaze_sea / pickup_trash actions, and distance cleanup', () => {
  // Waterfront route endpoints along Fish Market quay / Marina / Lagoon must be dry and near water
  for (const [x1, z1, x2, z2] of BUDAI_WATERFRONT_WALK_ROUTES) {
    const mid = isNearWaterfront((x1 + x2) * 0.5, (z1 + z2) * 0.5, 22);
    assert.equal(mid.near, true, `Expected waterfront route (${x1},${z1})->(${x2},${z2}) to border water`);
  }

  // Inland town block should not be detected as waterfront
  const inland = isNearWaterfront(520, 120, 20);
  assert.equal(inland.near, false);

  // Cycling waterfront actions produces both gaze_sea and pickup_trash with props
  const seenActivities = new Set<string>();
  for (let c = 0; c < 10; c++) {
    const wf = evaluatePedestrianWaterfrontCycle(true, 1, c, false, false);
    seenActivities.add(wf.activity);
    if (wf.activity === 'pickup_trash') {
      assert.equal(wf.needsTrashProp, true);
    } else if (wf.activity === 'gaze_sea') {
      assert.equal(wf.needsTrashProp, false);
    }
    assert.equal(wf.faceWater, true);
    assert.ok(wf.durationSec >= 2.5);
  }
  assert.ok(seenActivities.has('gaze_sea'));
  assert.ok(seenActivities.has('pickup_trash'));

  // Active interaction blocks waterfront cycling
  const blocked = evaluatePedestrianWaterfrontCycle(true, 1, 1, true, false);
  assert.equal(blocked.activity, 'none');

  // Distance cleanup clears waterfront activity and props too
  const farCleanup = shouldCleanupPedestrianInteraction(
    PEDESTRIAN_INTERACTION_CLEANUP_DIST_M + 2,
    0,
    0,
    true,
    PEDESTRIAN_INTERACTION_CLEANUP_DIST_M,
    3.5,
    true
  );
  assert.equal(farCleanup.disposeAll, true);
  assert.equal(farCleanup.cleanWaterfront, true);
  assert.equal(farCleanup.removeWaterfrontProp, true);
});

test('Chiayi horn reaction speech selects surprised and angry local lines', () => {
  const surprised = pickChiayiHornReactionLine(2, 'standard', 4, 'surprised');
  assert.equal(surprised.emotion, 'surprised');
  assert.ok(CHIAYI_HORN_SURPRISED_LINES.includes(surprised.line));
  assert.ok(surprised.pitch > 1.0);

  const angry = pickChiayiHornReactionLine(5, 'air_horn', 14, 'angry');
  assert.equal(angry.emotion, 'angry');
  assert.ok(CHIAYI_HORN_ANGRY_LINES.includes(angry.line));
  assert.ok(angry.pitch < 1.05);
});

test('vehicles resist easy explosions on moderate crashes and reserve instant blowup for extreme speed', () => {
  assert.ok(SEVERE_CRASH_EXPLOSION_SPEED_MS >= 50);
  const moderateCrash = computeCrashDamageAndExplosion(0, 26, 0.36);
  assert.equal(moderateCrash.explodedNow, false);
  assert.ok(moderateCrash.nextDamage < 0.25);

  const repeatedModerate = computeCrashDamageAndExplosion(moderateCrash.nextDamage, 26, 0.36);
  assert.equal(repeatedModerate.explodedNow, false);
  assert.ok(repeatedModerate.nextDamage < 0.45);
});

test('applyHumanPose supports gaze_sea, pickup_trash, and smooth dt-based damping', () => {
  const mkGroup = () => new THREE.Group();
  const mockHuman: HumanVisual = {
    root: mkGroup(),
    contactShadow: null,
    shadowCasters: [],
    pelvis: mkGroup(),
    torso: mkGroup(),
    head: mkGroup(),
    leftLeg: mkGroup(),
    rightLeg: mkGroup(),
    leftKnee: mkGroup(),
    rightKnee: mkGroup(),
    leftArm: mkGroup(),
    rightArm: mkGroup(),
    leftElbow: mkGroup(),
    rightElbow: mkGroup(),
  };

  applyHumanPose(mockHuman, 'idle', 0, 0, 0);
  const idlePelvisY = mockHuman.pelvis.position.y;
  // Blend over one small step into pickup_trash bend
  applyHumanPose(mockHuman, 'pickup_trash', Math.PI / 1.55, 0, 0.032);
  assert.ok(mockHuman.pelvis.position.y < idlePelvisY, 'damped crouch should smoothly lower pelvis');
  assert.ok(mockHuman.torso.rotation.x > 0.1, 'torso should hinge forward toward litter pickup');

  applyHumanPose(mockHuman, 'gaze_sea', 1.2, 0, 0);
  assert.ok(mockHuman.rightArm.rotation.x < -0.5, 'gaze_sea should raise hand or gaze pose naturally');
});

