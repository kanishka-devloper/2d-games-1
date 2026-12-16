((globalScope) => {
  "use strict";

  const LEVELS = Object.freeze([
    {
      id: 1,
      slug: "amber-threshold",
      name: "Amber Threshold",
      totalVoltage: 12.0,
      initialWiper: 0.3,
      gears: [
        { id: "g1", driveSource: "A", ratio: 1.0, externalMesh: true, inertia: 1.0, damping: 0.9 },
      ],
      rings: [
        { id: "r1", gearId: "g1", initialAngle: 0, targetAngle: 180, toleranceDeg: 5.0, holdSeconds: 0.6 },
      ],
      hazards: [],
    },
    {
      id: 2,
      slug: "twin-resonance",
      name: "Twin Resonance",
      totalVoltage: 12.0,
      initialWiper: 0.5,
      gears: [
        { id: "gA", driveSource: "A", ratio: 1.0, externalMesh: true, inertia: 1.0, damping: 0.9 },
        { id: "gB", driveSource: "B", ratio: 1.5, externalMesh: true, inertia: 1.1, damping: 0.9 },
      ],
      rings: [
        { id: "rA", gearId: "gA", initialAngle: 0, targetAngle: 120, toleranceDeg: 4.5, holdSeconds: 0.7 },
        { id: "rB", gearId: "gB", initialAngle: 0, targetAngle: 240, toleranceDeg: 4.5, holdSeconds: 0.7 },
      ],
      hazards: [],
    },
    {
      id: 3,
      slug: "counter-torque",
      name: "Counter-Torque",
      totalVoltage: 12.0,
      initialWiper: 0.65,
      gears: [
        { id: "gA", driveSource: "A", ratio: 1.0, externalMesh: true, inertia: 1.0, damping: 0.9 },
        { id: "gIdler", driveSource: "gA", ratio: 0.8, externalMesh: true, inertia: 1.2, damping: 0.9 },
        { id: "gB", driveSource: "B", ratio: 1.25, externalMesh: true, inertia: 1.0, damping: 0.9 },
      ],
      rings: [
        { id: "r1", gearId: "gIdler", initialAngle: 0, targetAngle: 90, toleranceDeg: 4.0, holdSeconds: 0.8 },
        { id: "r2", gearId: "gB", initialAngle: 0, targetAngle: 270, toleranceDeg: 4.0, holdSeconds: 0.8 },
      ],
      hazards: [],
    },
  ]);

  function cloneConfig(cfg) {
    return JSON.parse(JSON.stringify(cfg));
  }

  function getLevelConfig(index) {
    if (typeof index !== "number" || !Number.isInteger(index) || index < 0 || index >= LEVELS.length) {
      return null;
    }
    return cloneConfig(LEVELS[index]);
  }

  function validateLevelConfig(config, physicsApi = globalScope.AmberPhysics) {
    if (!config || typeof config !== "object") {
      return { valid: false, reason: "Level config must be an object." };
    }
    if (typeof config.id !== "number" || typeof config.name !== "string" || !config.name) {
      return { valid: false, reason: "Level must have numeric id and non-empty name." };
    }
    if (!physicsApi) {
      return { valid: false, reason: "physicsApi is required." };
    }
    const gearSys = physicsApi.createGearSystem(config.gears);
    if (!gearSys.valid) {
      return { valid: false, reason: `Invalid gears: ${gearSys.reason}` };
    }
    const ringSys = physicsApi.createRingSystem(config.rings, gearSys);
    if (!ringSys.valid) {
      return { valid: false, reason: `Invalid rings: ${ringSys.reason}` };
    }
    return { valid: true, reason: null };
  }

  const api = {
    LEVELS,
    getLevelConfig,
    validateLevelConfig,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.AmberLevels = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
