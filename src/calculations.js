/**
 * Elite Power Transmission Calculator — calculation core.
 *
 * Pure functions with no DOM or network dependency, so the same code can be
 * used in the browser, in Node.js tests, or embedded in another tool.
 *
 * All results are preliminary engineering estimates. Final product selection
 * must be checked against the manufacturer's catalogue, ratings and duty data.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.EliteCalculations = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function positive(name, value) {
    const number = Number(value);
    if (!Number.isFinite(number) || number <= 0) {
      throw new RangeError(`${name} must be a number greater than zero.`);
    }
    return number;
  }

  function integerAtLeast(name, value, minimum) {
    const number = Number(value);
    if (!Number.isInteger(number) || number < minimum) {
      throw new RangeError(`${name} must be a whole number of at least ${minimum}.`);
    }
    return number;
  }

  /**
   * Coupling / shaft torque from motor power and speed.
   * T(N·m) = 9550 × P(kW) / n(rpm), the standard rounded form of
   * T = P / ω. Design torque applies the chosen service factor.
   */
  function couplingTorque({ powerKw, speedRpm, serviceFactor = 1.5 }) {
    const power = positive("Power", powerKw);
    const speed = positive("Speed", speedRpm);
    const factor = positive("Service factor", serviceFactor);
    const nominalTorqueNm = (9550 * power) / speed;
    const designTorqueNm = nominalTorqueNm * factor;
    return {
      powerKw: power,
      powerHp: power / 0.745699872,
      speedRpm: speed,
      serviceFactor: factor,
      nominalTorqueNm,
      designTorqueNm,
      designTorqueKgm: designTorqueNm / 9.80665,
      designTorqueLbFt: designTorqueNm * 0.737562149,
      minimumCouplingRatingNm: designTorqueNm,
    };
  }

  /**
   * Open two-pulley belt drive. Diameters should be pitch/datum diameters.
   * Belt length uses the exact open-belt geometry, not only the common
   * approximation. Slip is optional and expressed as a percentage.
   */
  function beltDrive({
    driverDiameterMm,
    drivenDiameterMm,
    driverSpeedRpm,
    centreDistanceMm,
    slipPercent = 0,
  }) {
    const d1 = positive("Driver pulley diameter", driverDiameterMm);
    const d2 = positive("Driven pulley diameter", drivenDiameterMm);
    const n1 = positive("Driver speed", driverSpeedRpm);
    const centre = positive("Centre distance", centreDistanceMm);
    const slip = Number(slipPercent);
    if (!Number.isFinite(slip) || slip < 0 || slip >= 100) {
      throw new RangeError("Slip must be from 0% to less than 100%.");
    }
    if (centre <= Math.abs(d2 - d1) / 2) {
      throw new RangeError("Centre distance is too small for these pulley diameters.");
    }

    const ratio = d2 / d1;
    const drivenSpeedRpm = n1 * (d1 / d2) * (1 - slip / 100);
    const beltSpeedMps = (Math.PI * (d1 / 1000) * n1) / 60;
    const gamma = Math.asin((d2 - d1) / (2 * centre));
    const beltLengthMm =
      2 * centre * Math.cos(gamma) +
      (Math.PI / 2) * (d1 + d2) +
      gamma * (d2 - d1);
    const smallPulleyWrapDeg = 180 - 2 * Math.abs(gamma) * (180 / Math.PI);

    return {
      ratio,
      drivenSpeedRpm,
      beltSpeedMps,
      beltLengthMm,
      beltLengthInches: beltLengthMm / 25.4,
      smallPulleyWrapDeg,
      wrapWarning: smallPulleyWrapDeg < 120,
    };
  }

  /**
   * Roller-chain drive. Chain length is returned both as the calculated
   * number of pitches and rounded up to an even number of links, which avoids
   * an offset link in a standard two-sprocket drive.
   */
  function chainDrive({
    pitchMm,
    driverTeeth,
    drivenTeeth,
    driverSpeedRpm,
    centreDistanceMm,
  }) {
    const pitch = positive("Chain pitch", pitchMm);
    const z1 = integerAtLeast("Driver teeth", driverTeeth, 6);
    const z2 = integerAtLeast("Driven teeth", drivenTeeth, 6);
    const n1 = positive("Driver speed", driverSpeedRpm);
    const centre = positive("Centre distance", centreDistanceMm);
    const centrePitches = centre / pitch;

    const driverPitchDiameterMm = pitch / Math.sin(Math.PI / z1);
    const drivenPitchDiameterMm = pitch / Math.sin(Math.PI / z2);
    if (centre <= Math.abs(drivenPitchDiameterMm - driverPitchDiameterMm) / 2) {
      throw new RangeError("Centre distance is too small for these sprockets.");
    }

    const calculatedLinks =
      2 * centrePitches +
      (z1 + z2) / 2 +
      Math.pow((z2 - z1) / (2 * Math.PI), 2) / centrePitches;
    const recommendedLinks = Math.ceil(calculatedLinks / 2) * 2;

    return {
      ratio: z2 / z1,
      drivenSpeedRpm: n1 * (z1 / z2),
      driverPitchDiameterMm,
      drivenPitchDiameterMm,
      chainSpeedMps: (pitch / 1000) * z1 * n1 / 60,
      centreDistancePitches: centrePitches,
      calculatedLinks,
      recommendedLinks,
      recommendedLengthMm: recommendedLinks * pitch,
      centreDistanceWarning: centrePitches < 30 || centrePitches > 50,
    };
  }

  /**
   * ISO 281 basic rating life. C and P must use the same unit.
   * Ball bearings: p = 3. Roller bearings: p = 10/3.
   * This is basic L10 life only; lubrication, contamination, temperature,
   * mounting and reliability modification factors are not included.
   */
  function bearingLife({ dynamicRatingC, equivalentLoadP, speedRpm, type = "ball" }) {
    const c = positive("Dynamic load rating C", dynamicRatingC);
    const pLoad = positive("Equivalent dynamic load P", equivalentLoadP);
    const speed = positive("Bearing speed", speedRpm);
    if (type !== "ball" && type !== "roller") {
      throw new RangeError("Bearing type must be ball or roller.");
    }
    const exponent = type === "ball" ? 3 : 10 / 3;
    const l10MillionRevolutions = Math.pow(c / pLoad, exponent);
    const l10Hours = (l10MillionRevolutions * 1e6) / (60 * speed);
    return {
      type,
      exponent,
      loadRatio: c / pLoad,
      l10MillionRevolutions,
      l10Hours,
      l10YearsAt24x7: l10Hours / (24 * 365),
      highLoadWarning: pLoad > c / 2,
    };
  }

  /**
   * Conveyor / elevator head-pulley surface speed and a simple material
   * throughput estimate from user-supplied linear loading. Linear loading is
   * deliberately explicit because bulk density, fill and incline vary widely.
   */
  function conveyorSpeed({ pulleyDiameterMm, pulleySpeedRpm, linearLoadKgPerM = 0 }) {
    const diameter = positive("Pulley diameter", pulleyDiameterMm);
    const speed = positive("Pulley speed", pulleySpeedRpm);
    const load = Number(linearLoadKgPerM);
    if (!Number.isFinite(load) || load < 0) {
      throw new RangeError("Material load must be zero or greater.");
    }
    const beltSpeedMps = (Math.PI * (diameter / 1000) * speed) / 60;
    return {
      beltSpeedMps,
      beltSpeedMPerMin: beltSpeedMps * 60,
      throughputTonnesPerHour: beltSpeedMps * load * 3.6,
    };
  }

  return { couplingTorque, beltDrive, chainDrive, bearingLife, conveyorSpeed };
});
