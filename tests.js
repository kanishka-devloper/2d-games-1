(() => {
  "use strict";

  const {
    createPotentiometer,
    setWiperPosition,
    getPotentiometerSnapshot,
    validatePotentiometerInvariants,
  } = typeof AmberPhysics !== "undefined" ? AmberPhysics : require("./physics.js");

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      passed++;
    } else {
      failed++;
      print(`FAIL: ${message}`);
    }
  }

  function approx(a, b, eps = 1e-9) {
    return Math.abs(a - b) <= eps;
  }

  // Test standard positions: 0, 0.25, 0.5, 0.75, 1
  const positions = [0, 0.25, 0.5, 0.75, 1];
  const pot = createPotentiometer({ totalVoltage: 12.0, resistanceTotal: 1000.0 });

  for (const t of positions) {
    setWiperPosition(pot, t);
    const snap = getPotentiometerSnapshot(pot);
    const inv = validatePotentiometerInvariants(pot);

    assert(inv.valid, `Invariants valid at t=${t}: ${inv.reason || "ok"}`);
    assert(approx(snap.wiperPosition, t), `wiperPosition === ${t}`);
    assert(approx(snap.voltageA, 12.0 * (1 - t)), `voltageA at t=${t}`);
    assert(approx(snap.voltageB, 12.0 * t), `voltageB at t=${t}`);
    assert(approx(snap.voltageA + snap.voltageB, 12.0), `voltage conservation at t=${t}`);
    assert(approx(snap.resistanceA, 1000.0 * t), `resistanceA at t=${t}`);
    assert(approx(snap.resistanceB, 1000.0 * (1 - t)), `resistanceB at t=${t}`);
    assert(approx(snap.resistanceA + snap.resistanceB, 1000.0), `resistance sum at t=${t}`);
  }

  // Test out-of-range clamping
  setWiperPosition(pot, -0.5);
  assert(pot.wiperPosition === 0 && validatePotentiometerInvariants(pot).valid, "Clamps t < 0 to 0");

  setWiperPosition(pot, 1.8);
  assert(pot.wiperPosition === 1 && validatePotentiometerInvariants(pot).valid, "Clamps t > 1 to 1");

  // Test invalid numeric inputs (NaN, Infinity, -Infinity)
  setWiperPosition(pot, 0.4);
  setWiperPosition(pot, NaN);
  assert(approx(pot.wiperPosition, 0.4) && validatePotentiometerInvariants(pot).valid, "Ignores NaN");

  setWiperPosition(pot, Infinity);
  assert(approx(pot.wiperPosition, 0.4) && validatePotentiometerInvariants(pot).valid, "Ignores Infinity");

  setWiperPosition(pot, -Infinity);
  assert(approx(pot.wiperPosition, 0.4) && validatePotentiometerInvariants(pot).valid, "Ignores -Infinity");

  print(`Potentiometer Tests: ${passed} passed, ${failed} failed`);
  if (failed > 0) {
    throw new Error(`${failed} test(s) failed`);
  }
})();
