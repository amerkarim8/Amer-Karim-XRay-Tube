/* Amer Karim - X-Ray Tube
 * The shortest wavelength an X-ray tube can produce, the photon energy and
 * frequency that go with it, the speed of the electrons that make it, and the
 * voltage a given wavelength needs. No DOM; runs in the page and in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports) {
    module.exports = factory();
  } else {
    root.XRayTube = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var H = 6.62607015e-34;      // Planck constant, J s
  var C = 299792458;           // speed of light, m/s
  var E = 1.602176634e-19;     // elementary charge, C
  var ME = 9.1093837015e-31;   // electron mass, kg
  var HC_OVER_E = H * C / E;   // 1.2398e-6 V m, the useful constant

  function num(value, name) {
    var n = typeof value === 'string' ? Number(value) : value;
    if (typeof n !== 'number' || !isFinite(n)) {
      throw new TypeError(name + ' must be a number');
    }
    return n;
  }

  function round(value, places) {
    var f = Math.pow(10, places);
    return Math.round(value * f) / f;
  }

  function tube(voltageKv) {
    var kv = num(voltageKv, 'the tube voltage');
    if (kv <= 0) {
      throw new Error('The tube voltage must be above zero: without an accelerating voltage there are no X-rays');
    }
    if (kv > 1000) {
      throw new Error('That is over 1000 kV, which is beyond any teaching tube');
    }
    var volts = kv * 1000;
    var lambdaMin = HC_OVER_E / volts;                 // m
    var maxEnergyJ = E * volts;                        // J
    var maxFrequency = C / lambdaMin;                  // Hz
    var gamma = 1 + (maxEnergyJ / (ME * C * C));
    var betaRel = Math.sqrt(1 - 1 / (gamma * gamma));
    var vNonRel = Math.sqrt(2 * maxEnergyJ / ME);
    return {
      voltageKv: kv,
      voltageV: volts,
      lambdaMinM: lambdaMin,
      lambdaMinNm: lambdaMin * 1e9,
      maxEnergyJ: maxEnergyJ,
      maxEnergyEv: maxEnergyJ / E,
      maxEnergyKev: maxEnergyJ / E / 1000,
      maxFrequencyHz: maxFrequency,
      electronSpeedNonRel: vNonRel,
      electronSpeedRel: betaRel * C,
      speedFractionOfC: betaRel,
      lorentzFactor: gamma,
      // Above about a tenth of the speed of light the simple half m v squared
      // answer drifts, and by a third of it the two disagree by several percent.
      relativistic: betaRel > 0.1,
      nonRelOverestimate: vNonRel / (betaRel * C) - 1
    };
  }

  function voltageForWavelength(nm) {
    var wavelength = num(nm, 'the wavelength');
    if (wavelength <= 0) {
      throw new Error('The wavelength must be above zero');
    }
    var metres = wavelength * 1e-9;
    var volts = HC_OVER_E / metres;
    return {
      wavelengthNm: wavelength,
      voltageV: volts,
      voltageKv: volts / 1000,
      photonEnergyEv: (H * C / metres) / E,
      photonEnergyJ: H * C / metres,
      frequencyHz: C / metres
    };
  }

  function spectrum(voltageKv, points) {
    var t = tube(voltageKv);
    var n = points === undefined ? 40 : Math.max(2, Math.floor(num(points, 'the point count')));
    var rows = [];
    var top = t.lambdaMinNm * 6;
    for (var i = 0; i < n; i++) {
      var lambda = t.lambdaMinNm + (top - t.lambdaMinNm) * (i / (n - 1));
      var energyJ = H * C / (lambda * 1e-9);
      rows.push({
        lambdaNm: lambda,
        energyEv: energyJ / E,
        energyKev: energyJ / E / 1000
      });
    }
    return { cutoffNm: t.lambdaMinNm, maxEnergyKev: t.maxEnergyKev, rows: rows };
  }

  function commonTubes() {
    return [20, 30, 40, 60, 80, 100].map(function (kv) {
      var t = tube(kv);
      return {
        voltageKv: kv,
        lambdaMinNm: round(t.lambdaMinNm, 6),
        maxEnergyKev: round(t.maxEnergyKev, 3),
        maxFrequencyHz: t.maxFrequencyHz
      };
    });
  }

  return {
    constants: { h: H, c: C, e: E, electronMass: ME, hcOverE: HC_OVER_E },
    tube: tube,
    voltageForWavelength: voltageForWavelength,
    spectrum: spectrum,
    commonTubes: commonTubes
  };
});
