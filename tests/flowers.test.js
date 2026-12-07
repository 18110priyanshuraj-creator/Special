import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOWERS, FLOWER_ORDER } from '../src/data/flowers.js';
import { chooseInitialQuality, nextAdaptiveTier, QUALITY_PRESETS, reduceVertexData } from '../src/quality.js';

test('catalog contains seven unique scene identifiers', () => {
  assert.equal(FLOWER_ORDER.length, 7);
  assert.equal(new Set(FLOWER_ORDER).size, FLOWER_ORDER.length);
  assert.deepEqual([...FLOWER_ORDER].sort(), Object.keys(FLOWERS).sort());
});

test('every flower has complete botanical display metadata', () => {
  for (const [key, flower] of Object.entries(FLOWERS)) {
    assert.ok(key.length > 0);
    assert.ok(flower.commonName.trim().length > 0);
    assert.ok(flower.scientificName.trim().length > 0);
    assert.ok(flower.family.trim().length > 0);
    assert.ok(flower.description.trim().length > 0);
  }
});

test('initial quality selection protects low-memory devices', () => {
  assert.equal(chooseInitialQuality({ hardwareConcurrency: 8, deviceMemory: 2 }), 0);
  assert.equal(chooseInitialQuality({ hardwareConcurrency: 4, deviceMemory: 8 }), 1);
  assert.equal(chooseInitialQuality({ hardwareConcurrency: 12, deviceMemory: 8 }), 2);
});

test('adaptive quality uses hysteresis thresholds and stays in range', () => {
  assert.equal(nextAdaptiveTier(2, 30), 1);
  assert.equal(nextAdaptiveTier(1, 30), 0);
  assert.equal(nextAdaptiveTier(0, 30), 0);
  assert.equal(nextAdaptiveTier(0, 14), 1);
  assert.equal(nextAdaptiveTier(2, 14), 2);
  assert.equal(nextAdaptiveTier(1, 20), 1);
});

test('geometry thinning preserves vertex layout and line pairs', () => {
  const points = Float32Array.from({ length: 100 * 11 }, (_, index) => index);
  const thinnedPoints = reduceVertexData(points, 0.5, 1);
  assert.equal(thinnedPoints.length % 11, 0);
  assert.ok(thinnedPoints.length > 0 && thinnedPoints.length < points.length);

  const lines = Float32Array.from({ length: 80 * 11 }, (_, index) => index);
  const thinnedLines = reduceVertexData(lines, 0.5, 2);
  assert.equal(thinnedLines.length % 22, 0);
  assert.ok(thinnedLines.length > 0 && thinnedLines.length < lines.length);
});

test('geometry thinning is deterministic and preserves full quality exactly', () => {
  const source = Float32Array.from({ length: 160 * 11 }, (_, index) => index / 3);
  assert.deepEqual(reduceVertexData(source, 0.7), reduceVertexData(source, 0.7));
  assert.strictEqual(reduceVertexData(source, 1), source);
  assert.equal(QUALITY_PRESETS.length, 3);
});
