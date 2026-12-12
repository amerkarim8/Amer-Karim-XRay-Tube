import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import xray from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

test('the useful constant hc over e is 1.2398e-6 volt metres', () => {
  assert.ok(Math.abs(xray.constants.hcOverE - 1.239841984e-6) < 1e-12);
});

test('a 30 kV tube cuts off at 0.04133 nm', () => {
  const t = xray.tube(30);
  assert.ok(Math.abs(t.lambdaMinNm - 0.041328) < 1e-5);
  assert.ok(Math.abs(t.lambdaMinM - 4.1328e-11) < 1e-15);
});

test('the most energetic photon carries the whole 30 keV of the electron', () => {
  const t = xray.tube(30);
  assert.ok(Math.abs(t.maxEnergyKev - 30) < 1e-9);
  assert.ok(Math.abs(t.maxEnergyEv - 30000) < 1e-6);
  assert.ok(Math.abs(t.maxEnergyJ - 4.8065e-15) < 1e-18);
});

test('that photon frequency follows from the cutoff wavelength', () => {
  const t = xray.tube(30);
  assert.ok(Math.abs(t.maxFrequencyHz - 7.2539e18) < 1e16);
  assert.ok(Math.abs(t.maxFrequencyHz * t.lambdaMinM - 299792458) < 1e-3);
});

test('the voltage a given wavelength needs is the reverse of the cutoff', () => {
  const back = xray.voltageForWavelength(xray.tube(30).lambdaMinNm);
  assert.ok(Math.abs(back.voltageV - 30000) < 1);
  assert.ok(Math.abs(back.photonEnergyEv - 30000) < 1);
});

test('the electron at 30 kV is a third of the speed of light, and the simple formula runs high', () => {
  const t = xray.tube(30);
  assert.ok(Math.abs(t.speedFractionOfC - 0.3284) < 1e-3);
  assert.ok(Math.abs(t.electronSpeedRel - 9.8445e7) < 1e5);
  assert.ok(t.relativistic);
  assert.ok(t.nonRelOverestimate > 0.03 && t.nonRelOverestimate < 0.06);
  assert.ok(t.lorentzFactor > 1.05 && t.lorentzFactor < 1.07);
});

test('a 2 kV tube stays in the slow electron range', () => {
  // My first expectation here was wrong: 5 kV is already 14 percent of the
  // speed of light, so the flag is right to call it relativistic. 2 kV is 8.8.
  const slow = xray.tube(5);
  assert.ok(slow.speedFractionOfC > 0.13 && slow.speedFractionOfC < 0.15);
  const t = xray.tube(2);
  assert.equal(t.relativistic, false);
  assert.ok(t.speedFractionOfC < 0.1);
  assert.ok(Math.abs(t.lambdaMinNm - 0.61992) < 1e-4);
});

test('the tube refuses no voltage, a negative voltage, a word and an absurd voltage', () => {
  assert.throws(() => xray.tube(0), /أكبر من صفر/);
  assert.throws(() => xray.tube(-5), /أكبر من صفر/);
  assert.throws(() => xray.tube('abc'), /لازم يكون رقم/);
  assert.throws(() => xray.tube(2000), /أكبر من أي أنبوبة تعليمية/);
  assert.throws(() => xray.voltageForWavelength(0), /أكبر من صفر/);
});

test('the spectrum starts at the cutoff with the top energy and falls away from it', () => {
  const s = xray.spectrum(30, 40);
  assert.equal(s.rows.length, 40);
  assert.ok(Math.abs(s.rows[0].lambdaNm - s.cutoffNm) < 1e-12);
  assert.ok(Math.abs(s.rows[0].energyKev - 30) < 1e-9);
  for (let i = 1; i < s.rows.length; i++) {
    assert.ok(s.rows[i].lambdaNm > s.rows[i - 1].lambdaNm);
    assert.ok(s.rows[i].energyKev < s.rows[i - 1].energyKev);
  }
  assert.ok(s.rows[s.rows.length - 1].energyKev < 6);
});

test('the common tubes table falls in wavelength as the voltage rises', () => {
  const rows = xray.commonTubes();
  assert.equal(rows.length, 6);
  assert.equal(rows[0].voltageKv, 20);
  assert.equal(rows[rows.length - 1].voltageKv, 100);
  for (let i = 1; i < rows.length; i++) {
    assert.ok(rows[i].lambdaMinNm < rows[i - 1].lambdaMinNm);
    assert.ok(Math.abs(rows[i].maxEnergyKev - rows[i].voltageKv) < 1e-9);
  }
});

test('the library defines its global in a bare context with no module object', () => {
  const source = readFileSync(path.join(root, 'lib.js'), 'utf8');
  const sandbox = { globalThis: {} };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  assert.equal(typeof sandbox.globalThis.XRayTube.tube, 'function');
  assert.ok(Math.abs(sandbox.globalThis.XRayTube.tube(30).lambdaMinNm - 0.041328) < 1e-5);
});

test('the page loads the same library the tests run and holds no second copy of the maths', () => {
  const page = readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d{8}"><\/script>/);
  assert.match(page, /XRayTube\.tube/);
  assert.match(page, /XRayTube\.spectrum/);
  assert.match(page, /XRayTube\.voltageForWavelength/);
  assert.doesNotMatch(page, /6\.62607015e-34/);
});
