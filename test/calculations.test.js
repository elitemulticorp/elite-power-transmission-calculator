"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const calc = require("../src/calculations.js");

function close(actual, expected, tolerance = 0.01) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `expected ${actual} to be within ${tolerance} of ${expected}`
  );
}

test("coupling torque applies the service factor", () => {
  const result = calc.couplingTorque({ powerKw: 75, speedRpm: 1480, serviceFactor: 1.5 });
  close(result.nominalTorqueNm, 483.95, 0.05);
  close(result.designTorqueNm, 725.93, 0.05);
  close(result.minimumCouplingRatingNm, result.designTorqueNm);
});

test("belt drive returns speed, exact length and wrap", () => {
  const result = calc.beltDrive({
    driverDiameterMm: 140,
    drivenDiameterMm: 355,
    driverSpeedRpm: 1750,
    centreDistanceMm: 600,
    slipPercent: 0,
  });
  close(result.drivenSpeedRpm, 690.14, 0.05);
  close(result.beltLengthMm, 1996.65, 0.25);
  assert.equal(result.wrapWarning, false);
});

test("chain drive rounds up to an even number of links", () => {
  const result = calc.chainDrive({
    pitchMm: 25.4,
    driverTeeth: 19,
    drivenTeeth: 57,
    driverSpeedRpm: 960,
    centreDistanceMm: 1016,
  });
  close(result.drivenSpeedRpm, 320);
  close(result.driverPitchDiameterMm, 154.32, 0.05);
  assert.equal(result.recommendedLinks % 2, 0);
  assert.ok(result.recommendedLinks >= result.calculatedLinks);
});

test("bearing L10 uses the correct exponent for ball and roller bearings", () => {
  const ball = calc.bearingLife({ dynamicRatingC: 62, equivalentLoadP: 8, speedRpm: 1480, type: "ball" });
  const roller = calc.bearingLife({ dynamicRatingC: 62, equivalentLoadP: 8, speedRpm: 1480, type: "roller" });
  close(ball.l10MillionRevolutions, 465.7, 0.5);
  assert.ok(roller.l10MillionRevolutions > ball.l10MillionRevolutions);
  close(ball.l10Hours, (ball.l10MillionRevolutions * 1e6) / (60 * 1480), 0.01);
});

test("conveyor speed and throughput are consistent", () => {
  const result = calc.conveyorSpeed({ pulleyDiameterMm: 500, pulleySpeedRpm: 60, linearLoadKgPerM: 40 });
  close(result.beltSpeedMps, 1.5708, 0.0005);
  close(result.throughputTonnesPerHour, 226.19, 0.05);
});

test("invalid inputs are rejected", () => {
  assert.throws(() => calc.couplingTorque({ powerKw: 0, speedRpm: 1480 }), RangeError);
  assert.throws(
    () => calc.chainDrive({ pitchMm: 25.4, driverTeeth: 19.5, drivenTeeth: 57, driverSpeedRpm: 960, centreDistanceMm: 1000 }),
    RangeError
  );
  assert.throws(
    () => calc.bearingLife({ dynamicRatingC: 10, equivalentLoadP: 2, speedRpm: 1000, type: "plain" }),
    RangeError
  );
});
