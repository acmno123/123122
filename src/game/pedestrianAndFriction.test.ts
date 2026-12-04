import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  CHIAYI_HORN_ANGRY_LINES,
  CHIAYI_HORN_SURPRISED_LINES,
  IdleAnimationManager,
  PEDESTRIAN_INTERACTION_CLEANUP_DIST_M,
  SEVERE_CRASH_EXPLOSION_SPEED_MS,
  computeCrashDamageAndExplosion,
  evaluatePedestrianHornOrProximityReaction,
  evaluatePedestrianIdleBehavior,
  evaluatePedestrianWaterfrontCycle,
  evaluateShiftOrBrakeDamageAudio,
  evaluateVehicleGearAndRpm,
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

test('pedestrian idle behavior tree triggers look_around, check_phone, stretch and respects waterfront pickup exclusion', () => {
  const look = evaluatePedestrianIdleBehavior({
    isIdle: true,
    inGeneralInteraction: false,
    waterfrontActivity: 'none',
    hasWaterfrontProp: false,
    isRaining: false,
    isStudent: false,
    pedIndex: 1,
    roll: 0.15,
  });
  assert.equal(look.activity, 'idle_look_around');
  assert.equal(look.needsPhoneProp, false);
  assert.ok(look.durationSec >= 3.0);

  const phone = evaluatePedestrianIdleBehavior({
    isIdle: true,
    inGeneralInteraction: false,
    waterfrontActivity: 'none',
    hasWaterfrontProp: false,
    isRaining: false,
    isStudent: false,
    pedIndex: 2,
    roll: 0.55,
  });
  assert.equal(phone.activity, 'idle_check_phone');
  assert.equal(phone.needsPhoneProp, true);

  const stretch = evaluatePedestrianIdleBehavior({
    isIdle: true,
    inGeneralInteraction: false,
    waterfrontActivity: 'none',
    hasWaterfrontProp: false,
    isRaining: false,
    isStudent: false,
    pedIndex: 3,
    roll: 0.9,
  });
  assert.equal(stretch.activity, 'idle_stretch');
  assert.equal(stretch.needsPhoneProp, false);

  // Waterfront pickup_trash / trash prop or interaction blocks idle actions cleanly
  const blockedByTrash = evaluatePedestrianIdleBehavior({
    isIdle: true,
    inGeneralInteraction: false,
    waterfrontActivity: 'pickup_trash',
    hasWaterfrontProp: true,
    isRaining: false,
    isStudent: false,
    pedIndex: 1,
    roll: 0.5,
  });
  assert.equal(blockedByTrash.activity, 'none');

  // Phone prop cleanup activates when idle timer expires without holding waterfront bag
  const cleanupPhone = shouldCleanupPedestrianInteraction(8, 0, 0, true, 48, 0, false, 0, false);
  assert.equal(cleanupPhone.cleanIdle, true);
  assert.equal(cleanupPhone.removePhoneProp, true);

  // Verify idle skeletal poses animate cleanly and transition into waterfront pickup_trash
  const mkGroup = () => new THREE.Group();
  const rig: HumanVisual = {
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
  applyHumanPose(rig, 'idle_check_phone', 1.0, 0, 0);
  assert.ok(rig.head.rotation.x > 0.25, 'check_phone should tilt head downward');
  assert.ok(rig.rightArm.rotation.x < -0.5, 'check_phone should raise forearm toward chest');

  applyHumanPose(rig, 'idle_stretch', 1.4, 0, 0);
  assert.ok(rig.leftArm.rotation.x < -1.5 && rig.rightArm.rotation.x < -1.5, 'stretch raises both arms');

  applyHumanPose(rig, 'idle_look_around', 0.9, 0, 0);
  assert.ok(Math.abs(rig.head.rotation.y) > 0.1, 'look_around scans head horizontally');

  applyHumanPose(rig, 'idle_gaze_sky', 1.1, 0, 0);
  assert.ok(rig.head.rotation.x < -0.35, 'gaze_sky should pitch head upward toward the sky');

  // Blend smoothly from idle stretch into waterfront pickup_trash
  applyHumanPose(rig, 'pickup_trash', Math.PI / 1.5, 0, 0.032);
  assert.ok(rig.torso.rotation.x > 0, 'transition into pickup_trash hinges torso smoothly');
});

test('IdleAnimationManager selects phone/stretch/gaze_sky when stopped and yields strictly to item pickup', () => {
  const manager = new IdleAnimationManager();

  const phone = manager.chooseIdleActivity({
    isIdle: true,
    inGeneralInteraction: false,
    waterfrontActivity: 'none',
    hasWaterfrontProp: false,
    hasPendingItemPickup: false,
    isRaining: false,
    isStudent: false,
    pedIndex: 1,
    roll: 0.1,
  });
  assert.equal(phone.activity, 'idle_check_phone');
  assert.equal(phone.needsPhoneProp, true);

  const stretch = manager.chooseIdleActivity({
    isIdle: true,
    inGeneralInteraction: false,
    waterfrontActivity: 'none',
    hasWaterfrontProp: false,
    hasPendingItemPickup: false,
    isRaining: false,
    isStudent: false,
    pedIndex: 2,
    roll: 0.5,
  });
  assert.equal(stretch.activity, 'idle_stretch');
  assert.equal(stretch.needsPhoneProp, false);

  const sky = manager.chooseIdleActivity({
    isIdle: true,
    inGeneralInteraction: false,
    waterfrontActivity: 'none',
    hasWaterfrontProp: false,
    hasPendingItemPickup: false,
    isRaining: false,
    isStudent: false,
    pedIndex: 3,
    roll: 0.85,
  });
  assert.equal(sky.activity, 'idle_gaze_sky');
  assert.equal(sky.needsPhoneProp, false);

  // Item pickup (active or pending) strictly blocks idle animation
  const blockedPending = manager.chooseIdleActivity({
    isIdle: true,
    inGeneralInteraction: false,
    waterfrontActivity: 'none',
    hasWaterfrontProp: false,
    hasPendingItemPickup: true,
    isRaining: false,
    isStudent: false,
    pedIndex: 1,
    roll: 0.1,
  });
  assert.equal(blockedPending.activity, 'none');

  const blockedActivePickup = manager.chooseIdleActivity({
    isIdle: true,
    inGeneralInteraction: false,
    waterfrontActivity: 'pickup_trash',
    hasWaterfrontProp: true,
    hasPendingItemPickup: false,
    isRaining: false,
    isStudent: false,
    pedIndex: 1,
    roll: 0.5,
  });
  assert.equal(blockedActivePickup.activity, 'none');

  // Preempt cleanly cancels ongoing idle phone state when item pickup begins
  const pedState = {
    idleActivity: 'idle_check_phone' as const,
    idleTimer: 3.2,
    idlePauseTimer: 2.5,
    hasPhoneProp: true,
  };
  const preempted = manager.preempt(pedState);
  assert.equal(preempted, true);
  assert.equal(pedState.idleActivity, 'none');
  assert.equal(pedState.idleTimer, 0);
  assert.equal(pedState.hasPhoneProp, false);
});

test('vehicle RPM syncs gear shifts, triggers exhaust backfire, and triggers damage crunch/stall on shift or hard brake', () => {
  const upshiftBackfire = evaluateVehicleGearAndRpm({
    speedMs: 24,
    maxSpeedMs: 42,
    gears: 6,
    prevGear: 2,
    prevThrottle: true,
    throttle: true,
    brake: false,
    handbrake: false,
    nitroActive: true,
    stalled: false,
    isBoat: false,
  });
  assert.ok(upshiftBackfire.gear >= 3);
  assert.equal(upshiftBackfire.upshifted, true);
  assert.equal(upshiftBackfire.isHighSpeedShift, true);
  assert.equal(upshiftBackfire.backfireTriggered, true);
  assert.ok(upshiftBackfire.backfireIntensity >= 0.4);

  const liftOffBackfire = evaluateVehicleGearAndRpm({
    speedMs: 31,
    maxSpeedMs: 48,
    gears: 6,
    prevGear: 4,
    prevThrottle: true,
    throttle: false,
    brake: false,
    handbrake: false,
    nitroActive: false,
    stalled: false,
    isBoat: false,
  });
  assert.ok(liftOffBackfire.rpm >= 0.56);
  assert.equal(liftOffBackfire.backfireTriggered, true);

  // Undamaged car does not trigger metallic crunch or engine stall
  const healthyCar = evaluateShiftOrBrakeDamageAudio({
    isHighSpeedShift: true,
    isHardBrake: true,
    damage: 0.08,
    speedRatio: 0.72,
    kind: 'sports',
    randomRollCrunch: 0.01,
    randomRollStall: 0.01,
  });
  assert.equal(healthyCar.triggerMetallicCrunch, false);
  assert.equal(healthyCar.triggerEngineStall, false);

  // Heavily damaged car triggers metallic crunch and engine stall when rolls succeed
  const damagedCar = evaluateShiftOrBrakeDamageAudio({
    isHighSpeedShift: true,
    isHardBrake: true,
    damage: 0.78,
    speedRatio: 0.68,
    kind: 'sedan',
    randomRollCrunch: 0.05,
    randomRollStall: 0.05,
  });
  assert.equal(damagedCar.triggerMetallicCrunch, true);
  assert.ok(damagedCar.crunchStrength > 0.6);
  assert.equal(damagedCar.triggerEngineStall, true);
  assert.ok(damagedCar.stallDurationSec >= 1.5);
});


