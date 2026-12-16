((globalScope) => {
  "use strict";

  const DEFAULT_TOTAL_VOLTAGE = 12.0;
  const DEFAULT_TOTAL_RESISTANCE = 1000.0;
  const DEFAULT_WIPER_POSITION = 0.5;

  function clampWiperPosition(t, fallback = DEFAULT_WIPER_POSITION) {
    if (typeof t !== "number" || !Number.isFinite(t)) {
      return fallback;
    }
    if (t < 0) return 0;
    if (t > 1) return 1;
    return t;
  }

  function recalculatePotentiometer(pot) {
    const t = pot.wiperPosition;
    pot.resistanceA = pot.resistanceTotal * t;
    pot.resistanceB = pot.resistanceTotal * (1 - t);
    pot.voltageA = pot.totalVoltage * (1 - t);
    pot.voltageB = pot.totalVoltage * t;
    return pot;
  }

  function createPotentiometer(options = {}) {
    const totalVoltage =
      typeof options.totalVoltage === "number" && Number.isFinite(options.totalVoltage) && options.totalVoltage >= 0
        ? options.totalVoltage
        : DEFAULT_TOTAL_VOLTAGE;

    const resistanceTotal =
      typeof options.resistanceTotal === "number" &&
      Number.isFinite(options.resistanceTotal) &&
      options.resistanceTotal > 0
        ? options.resistanceTotal
        : DEFAULT_TOTAL_RESISTANCE;

    const wiperPosition = clampWiperPosition(options.wiperPosition, DEFAULT_WIPER_POSITION);

    const pot = {
      totalVoltage,
      wiperPosition,
      resistanceTotal,
      resistanceA: 0,
      resistanceB: 0,
      voltageA: 0,
      voltageB: 0,
    };

    return recalculatePotentiometer(pot);
  }

  function setWiperPosition(pot, t) {
    pot.wiperPosition = clampWiperPosition(t, pot.wiperPosition);
    return recalculatePotentiometer(pot);
  }

  function getPotentiometerSnapshot(pot) {
    return Object.freeze({
      totalVoltage: pot.totalVoltage,
      wiperPosition: pot.wiperPosition,
      resistanceTotal: pot.resistanceTotal,
      resistanceA: pot.resistanceA,
      resistanceB: pot.resistanceB,
      voltageA: pot.voltageA,
      voltageB: pot.voltageB,
    });
  }

  function validatePotentiometerInvariants(pot, epsilon = 1e-9) {
    const fields = [
      pot.totalVoltage,
      pot.wiperPosition,
      pot.resistanceTotal,
      pot.resistanceA,
      pot.resistanceB,
      pot.voltageA,
      pot.voltageB,
    ];
    if (!fields.every((v) => typeof v === "number" && Number.isFinite(v))) {
      return { valid: false, reason: "Non-finite value detected." };
    }
    if (pot.wiperPosition < 0 || pot.wiperPosition > 1) {
      return { valid: false, reason: "wiperPosition out of [0, 1]." };
    }
    if (pot.voltageA < -epsilon || pot.voltageA > pot.totalVoltage + epsilon) {
      return { valid: false, reason: "voltageA out of bounds." };
    }
    if (pot.voltageB < -epsilon || pot.voltageB > pot.totalVoltage + epsilon) {
      return { valid: false, reason: "voltageB out of bounds." };
    }
    if (Math.abs(pot.voltageA + pot.voltageB - pot.totalVoltage) > epsilon) {
      return { valid: false, reason: "Voltage sum does not equal totalVoltage." };
    }
    if (Math.abs(pot.resistanceA + pot.resistanceB - pot.resistanceTotal) > epsilon) {
      return { valid: false, reason: "Resistance sum does not equal resistanceTotal." };
    }
    return { valid: true, reason: null };
  }

  function createMotor(options = {}) {
    const maxVoltage =
      typeof options.maxVoltage === "number" && Number.isFinite(options.maxVoltage) && options.maxVoltage > 0
        ? options.maxVoltage
        : DEFAULT_TOTAL_VOLTAGE;
    const maxTorque =
      typeof options.maxTorque === "number" && Number.isFinite(options.maxTorque) && options.maxTorque > 0
        ? options.maxTorque
        : 18.0;
    const inertia =
      typeof options.inertia === "number" && Number.isFinite(options.inertia) && options.inertia > 0
        ? options.inertia
        : 1.2;
    const damping =
      typeof options.damping === "number" && Number.isFinite(options.damping) && options.damping >= 0
        ? options.damping
        : 1.8;

    return {
      maxVoltage,
      maxTorque,
      inertia,
      damping,
      voltage: 0,
      drive: 0,
      torque: 0,
      angularVelocity: 0,
      rpm: 0,
      angle: 0,
    };
  }

  function updateMotor(motor, voltage, dt) {
    if (typeof dt !== "number" || !Number.isFinite(dt) || dt <= 0) {
      return motor;
    }
    const safeDt = Math.min(dt, 0.1);
    const safeVoltage =
      typeof voltage === "number" && Number.isFinite(voltage)
        ? Math.max(0, Math.min(motor.maxVoltage, voltage))
        : 0;

    const drive = safeVoltage / motor.maxVoltage;
    const driveTorque = motor.maxTorque * drive;
    const maxOmega = motor.maxAngularVelocity || 25.0;

    const MAX_SUBSTEP = 1 / 120;
    let remaining = safeDt;
    while (remaining > 0) {
      const step = Math.min(remaining, MAX_SUBSTEP);
      const netTorque = driveTorque - motor.damping * motor.angularVelocity;
      const alpha = netTorque / motor.inertia;
      motor.angularVelocity = Math.max(0, Math.min(maxOmega, motor.angularVelocity + alpha * step));
      motor.angle = (motor.angle + motor.angularVelocity * step) % (Math.PI * 2);
      remaining -= step;
    }

    motor.voltage = safeVoltage;
    motor.drive = drive;
    motor.torque = driveTorque;
    motor.rpm = (motor.angularVelocity * 60) / (Math.PI * 2);

    return motor;
  }

  function getMotorSnapshot(motor) {
    return Object.freeze({
      voltage: motor.voltage,
      drive: motor.drive,
      torque: motor.torque,
      angularVelocity: motor.angularVelocity,
      rpm: motor.rpm,
      angle: motor.angle,
    });
  }

  const api = {
    DEFAULT_TOTAL_VOLTAGE,
    DEFAULT_TOTAL_RESISTANCE,
    DEFAULT_WIPER_POSITION,
    clampWiperPosition,
    createPotentiometer,
    setWiperPosition,
    recalculatePotentiometer,
    getPotentiometerSnapshot,
    validatePotentiometerInvariants,
    createMotor,
    updateMotor,
    getMotorSnapshot,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.AmberPhysics = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
