export const QUALITY_PRESETS = Object.freeze([
  Object.freeze({ id: 'low', label: 'LOW', geometryRatio: 0.56, pixelRatio: 1.0 }),
  Object.freeze({ id: 'balanced', label: 'BALANCED', geometryRatio: 0.78, pixelRatio: 1.35 }),
  Object.freeze({ id: 'high', label: 'HIGH', geometryRatio: 1.0, pixelRatio: 1.65 })
]);

export function chooseInitialQuality({ hardwareConcurrency = 4, deviceMemory = 4 } = {}) {
  if (deviceMemory <= 3) return 0;
  if (hardwareConcurrency <= 4 || deviceMemory <= 6) return 1;
  return 2;
}

export function nextAdaptiveTier(currentTier, averageFrameMs) {
  if (!Number.isFinite(averageFrameMs) || currentTier < 0 || currentTier > 2) return currentTier;
  if (averageFrameMs > 25 && currentTier > 0) return currentTier - 1;
  if (averageFrameMs < 17 && currentTier < 2) return currentTier + 1;
  return currentTier;
}

const FLOATS_PER_VERTEX = 11;

export function reduceVertexData(input, keepRatio, verticesPerPrimitive = 1) {
  const source = input instanceof Float32Array ? input : new Float32Array(input);
  const ratio = Math.max(0, Math.min(1, Number(keepRatio)));
  if (ratio >= 0.999 || source.length === 0) return source;
  if (![1, 2].includes(verticesPerPrimitive)) throw new RangeError('verticesPerPrimitive must be 1 or 2.');

  const primitiveWidth = FLOATS_PER_VERTEX * verticesPerPrimitive;
  const primitiveCount = Math.floor(source.length / primitiveWidth);
  const keep = new Uint8Array(primitiveCount);
  let selectedCount = 0;

  for (let primitive = 0; primitive < primitiveCount; primitive += 1) {
    const hash = Math.imul(primitive + 1, 0x9e3779b1) >>> 0;
    if (hash / 0xffffffff <= ratio) {
      keep[primitive] = 1;
      selectedCount += 1;
    }
  }

  const selected = new Float32Array(selectedCount * primitiveWidth);
  let outputOffset = 0;
  for (let primitive = 0; primitive < primitiveCount; primitive += 1) {
    if (!keep[primitive]) continue;
    const start = primitive * primitiveWidth;
    selected.set(source.subarray(start, start + primitiveWidth), outputOffset);
    outputOffset += primitiveWidth;
  }
  return selected;
}
