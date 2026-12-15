import test from 'node:test';
import assert from 'node:assert/strict';
import { Spring } from './spring';
import { computePricingEstimate, formatCountValue } from './pricing';

test('Spring converges toward target value with substeps', () => {
  const sp = new Spring(0, 120, 22);
  sp.t = 100;
  for (let i = 0; i < 180; i++) {
    sp.step(1 / 60);
  }
  assert.ok(Math.abs(sp.x - 100) < 0.05, `Expected spring near 100, got ${sp.x}`);
});

test('Spring clamps large dt spikes to 64ms without diverging', () => {
  const sp = new Spring(0, 90, 22);
  sp.t = 10;
  const v = sp.step(5);
  assert.ok(Number.isFinite(v) && Math.abs(v) < 20, `Expected finite bounded step, got ${v}`);
});

test('Default Orchard estimate (naming, identity, packaging) matches reference £53,500 / 8 wks / 3 people', () => {
  const est = computePricingEstimate(['naming', 'identity', 'packaging'], 1, false);
  assert.equal(est.price, 53500);
  assert.equal(est.weeks, 8);
  assert.equal(est.team, 3);
  assert.equal(est.scaleNote, 'Growing company, one market, up to 50 people.');
  assert.equal(Math.round(est.hours[0]), 42);
  assert.equal(Math.round(est.hours[2]), 412);
});

test('Rush mode increases price by 25% and reduces weeks by ~30% with minimum 4 weeks', () => {
  const normal = computePricingEstimate(['naming', 'identity', 'packaging'], 1, false);
  const rush = computePricingEstimate(['naming', 'identity', 'packaging'], 1, true);
  assert.equal(rush.price, Math.round((normal.price * 1.25) / 500) * 500);
  assert.ok(rush.weeks < normal.weeks && rush.weeks >= 4);
});

test('Estate scale increases price, weeks, team, and hours', () => {
  const orchard = computePricingEstimate(['naming', 'identity', 'packaging'], 1, false);
  const estate = computePricingEstimate(['naming', 'identity', 'packaging'], 2, false);
  assert.ok(estate.price > orchard.price);
  assert.ok(estate.weeks > orchard.weeks);
  assert.ok(estate.team >= orchard.team);
  assert.equal(estate.scaleNote, 'Established house, several markets and ranges.');
});

test('Empty selection returns zero estimate across all outputs', () => {
  const empty = computePricingEstimate([], 1, false);
  assert.equal(empty.price, 0);
  assert.equal(empty.weeks, 0);
  assert.equal(empty.team, 0);
  assert.deepEqual(empty.hours, [0, 0, 0, 0]);
  assert.deepEqual(empty.barRatios, [0, 0, 0, 0]);
});

test('formatCountValue handles prefix, suffix, decimals, and zero-padding', () => {
  assert.equal(formatCountValue(140, { suffix: '+' }), '140+');
  assert.equal(formatCountValue(3.4, { decimals: 1, suffix: '×' }), '3.4×');
  assert.equal(formatCountValue(212, { prefix: '+', suffix: '%' }), '+212%');
  assert.equal(formatCountValue(2, { pad: 2 }), '02');
  assert.equal(formatCountValue(11, { pad: 2 }), '11');
});
