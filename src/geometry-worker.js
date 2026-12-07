import { generateFlowerGeometry } from './geometry-generator.js';

self.addEventListener('message', event => {
  const { requestId, key, qualityRatio = 1 } = event.data || {};
  try {
    const { buffers, stats } = generateFlowerGeometry(key, qualityRatio);
    const transfer = Object.values(buffers).map(buffer => buffer.buffer);
    self.postMessage({ requestId, key, buffers, stats }, transfer);
  } catch (error) {
    self.postMessage({ requestId, key, error: error?.message || 'Scene generation failed.' });
  }
});
