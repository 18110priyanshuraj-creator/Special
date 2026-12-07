import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOWERS, FLOWER_ORDER } from '../src/data/flowers.js';
import { chooseInitialQuality, nextAdaptiveTier, QUALITY_PRESETS, reduceVertexData } from '../src/quality.js';
import { generateFlowerGeometry } from '../src/geometry-generator.js';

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

test('geometry thinning preserves vertex layout, line pairs and deterministic output', () => {
  const points = Float32Array.from({ length: 100 * 11 }, (_, index) => index);
  const thinnedPoints = reduceVertexData(points, 0.5, 1);
  assert.equal(thinnedPoints.length % 11, 0);
  assert.ok(thinnedPoints.length > 0 && thinnedPoints.length < points.length);

  const lines = Float32Array.from({ length: 80 * 11 }, (_, index) => index);
  const thinnedLines = reduceVertexData(lines, 0.5, 2);
  assert.equal(thinnedLines.length % 22, 0);
  assert.ok(thinnedLines.length > 0 && thinnedLines.length < lines.length);
  assert.deepEqual(reduceVertexData(points, 0.7), reduceVertexData(points, 0.7));
  assert.strictEqual(reduceVertexData(points, 1), points);
  assert.equal(QUALITY_PRESETS.length, 3);
});

test('all seven procedural flower builders generate WebGL-ready geometry', () => {
  for (const key of FLOWER_ORDER) {
    const result = generateFlowerGeometry(key, 0.24);
    assert.ok(result.stats.generatedVertices > 0, key + ' generated vertices');
    assert.ok(result.stats.renderedVertices > 0, key + ' rendered vertices');
    assert.ok(result.stats.renderedVertices <= result.stats.generatedVertices, key + ' quality reduction');
    assert.equal(result.buffers.points.length % 11, 0, key + ' point attributes');
    assert.equal(result.buffers.hair.length % 22, 0, key + ' hair line pairs');
    assert.equal(result.buffers.filaments.length % 22, 0, key + ' filament line pairs');
    assert.equal(result.buffers.connections.length % 22, 0, key + ' connection line pairs');
  }
});

test('unknown flower identifiers fail with a clear error', () => {
  assert.throws(() => generateFlowerGeometry('unknown-flower'), /Unknown flower scene/);
});
