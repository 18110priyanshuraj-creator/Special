import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOWERS, FLOWER_ORDER } from '../src/data/flowers.js';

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

test('scientific names and family labels are strings', () => {
  for (const flower of Object.values(FLOWERS)) {
    assert.equal(typeof flower.scientificName, 'string');
    assert.equal(typeof flower.family, 'string');
  }
});
