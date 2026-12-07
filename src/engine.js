import './styles.css';
import { chooseInitialQuality, nextAdaptiveTier, QUALITY_PRESETS } from './quality.js';

try {
// ============================================================================
// 1. WEBGL CONTEXT & DETERMINISTIC MATH UTILITIES
// ============================================================================
const cv = document.getElementById('gl');
const gl = cv.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }) || cv.getContext('experimental-webgl');
if (!gl) throw new Error('WebGL is unavailable. Try a browser or device with WebGL enabled.');
cv.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  const status = document.getElementById('runtime-status');
  if (status) { status.hidden = false; status.textContent = 'Graphics context lost. Waiting for the device to recover…'; }
});
cv.addEventListener('webglcontextrestored', () => window.location.reload());

const VS = `
attribute vec3 aPos, aCol, aVec;
attribute vec2 aSF;
uniform mat3 uR;
uniform float uT, uF, uAsp, uPs, uAlpha, uBias, uHair, uCamW, uCamY, uBloom, uDir;
varying vec4 vC;
varying float vDepth;

vec3 flow(vec3 p, float t) {
  return vec3(
    sin(p.y * 1.9 + t * 0.55) + 0.6 * sin(p.z * 3.1 + p.x * 1.3 + t * 0.37),
    sin(p.x * 2.2 + t * 0.47 + 1.7) + 0.6 * sin(p.z * 2.7 - t * 0.41 + p.y * 0.9),
    sin(p.x * 2.9 + p.y * 1.1 + t * 0.43) + 0.6 * sin(p.y * 2.5 - t * 0.52)
  );
}

void main() {
  float s = aSF.x;
  float tip = aSF.y;
  vec3 p = aPos;

  // Staggered botanical bloom unfurl: stems rise first, petals & filaments spiral open
  float radial = length(p.xz);
  float heightNorm = clamp((p.y + 2.65) / 4.2, 0.0, 1.0);
  float stagger = clamp(heightNorm * 0.34 + radial * 0.20 + s * 0.16, 0.0, 0.68);
  float b = clamp((uBloom - stagger) / max(0.001, 1.0 - stagger), 0.0, 1.0);
  // Smooth ease-out-back overshoot so petals unfurl organically
  float inv = 1.0 - b;
  float unfurl = 1.0 - inv * inv * inv * (1.0 - 0.38 * sin(b * 3.14159265));

  vec3 budAnchor = vec3(0.0, -2.55, -0.20);
  vec3 rel = p - budAnchor;
  float twist = (1.0 - unfurl) * 1.35 * uDir;
  float ct = cos(twist), st = sin(twist);
  rel.xz = mat2(ct, -st, st, ct) * rel.xz;
  rel.xz *= mix(0.06, 1.0, unfurl);
  rel.y *= mix(0.14, 1.0, smoothstep(0.0, 0.85, unfurl));
  p = budAnchor + rel;

  p += 0.042 * flow(p, uT);
  p += 0.011 * flow(p * 3.7 + 4.0, uT * 1.9);
  p += 0.0035 * vec3(
    sin(uT * 2.3 + s * 90.0),
    cos(uT * 2.9 + s * 70.0),
    sin(uT * 1.7 + s * 50.0)
  );

  vec3 hv = aVec * uHair * (0.7 + 0.5 * sin(uT * 1.4 + s * 40.0));
  hv += length(aVec) * 0.4 * vec3(
    sin(uT * 2.1 + s * 61.0),
    cos(uT * 1.7 + s * 47.0),
    sin(uT * 1.3 + s * 29.0)
  );
  p += tip * hv * unfurl;

  vec3 q = uR * p;
  float w = uCamW - q.z;
  gl_Position = vec4(q.x * uF / uAsp, (q.y + uCamY) * uF, (-q.z * 0.15 - uBias) * w, w);
  vDepth = clamp((q.z + 2.2) / 4.8, 0.0, 1.0);
  gl_PointSize = min(9.0, uPs * (0.35 + 0.65 * unfurl) * uCamW / w);
  float fade = smoothstep(0.0, 0.35, b);
  vC = vec4(aCol * (0.45 + 0.55 * fade), uAlpha * fade * (1.0 - 0.45 * tip));
}
`;

const FS = `
precision mediump float;
uniform float uPointPass;
varying vec4 vC;
varying float vDepth;
void main() {
  vec3 color = vC.rgb;
  float alpha = vC.a;
  if (uPointPass > 0.5) {
    vec2 point = gl_PointCoord - vec2(0.5);
    float radius = length(point);
    if (radius > 0.5) discard;
    float core = 1.0 - smoothstep(0.04, 0.48, radius);
    color *= 0.88 + 0.24 * core;
  }
  float atmosphere = mix(0.76, 1.0, smoothstep(0.0, 1.0, vDepth));
  color *= atmosphere;
  color = pow(max(color, vec3(0.0)), vec3(0.94));
  gl_FragColor = vec4(color, alpha);
}
`;

function compileShader(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(s) || 'Unknown shader compilation error.';
    gl.deleteShader(s);
    throw new Error(message);
  }
  return s;
}

const vertexShader = compileShader(gl.VERTEX_SHADER, VS);
const fragmentShader = compileShader(gl.FRAGMENT_SHADER, FS);
const prog = gl.createProgram();
if (!prog) throw new Error('Unable to create the WebGL shader program.');
gl.attachShader(prog, vertexShader);
gl.attachShader(prog, fragmentShader);
gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
  const message = gl.getProgramInfoLog(prog) || 'Unknown shader program link error.';
  gl.deleteProgram(prog);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  throw new Error(message);
}
gl.deleteShader(vertexShader);
gl.deleteShader(fragmentShader);
gl.useProgram(prog);

const loc = {};
for (const n of ['aPos', 'aCol', 'aVec', 'aSF']) loc[n] = gl.getAttribLocation(prog, n);
const U = {};
for (const n of ['uR', 'uT', 'uF', 'uAsp', 'uPs', 'uAlpha', 'uBias', 'uHair', 'uCamW', 'uCamY', 'uBloom', 'uDir', 'uPointPass']) {
  U[n] = gl.getUniformLocation(prog, n);
}

const B = {
  pts:  { b: gl.createBuffer(), n: 0 },
  hair: { b: gl.createBuffer(), n: 0 },
  fil:  { b: gl.createBuffer(), n: 0 },
  conn: { b: gl.createBuffer(), n: 0 }
};

function uploadBuf(slot, arr) {
  gl.bindBuffer(gl.ARRAY_BUFFER, slot.b);
  const data = arr instanceof Float32Array ? arr : new Float32Array(arr);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  slot.n = data.length / 11;
}

function bindBuf(o) {
  gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
  const S = 44;
  gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, S, 0);
  gl.enableVertexAttribArray(loc.aCol); gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, S, 12);
  gl.enableVertexAttribArray(loc.aVec); gl.vertexAttribPointer(loc.aVec, 3, gl.FLOAT, false, S, 24);
  gl.enableVertexAttribArray(loc.aSF);  gl.vertexAttribPointer(loc.aSF,  2, gl.FLOAT, false, S, 36);
}

const FLOWER_META = {
  lily:      { label: 'Lily · Point-Lines',            camW: 6.2, camY: 0.24, spanY: 2.15, spanX: 1.95 },
  rose:      { label: 'Garden Rose · Point-Lines',     camW: 7.2, camY: 0.26, spanY: 2.65, spanX: 2.45 },
  spider:    { label: 'Red Spider Lily · Point-Lines', camW: 7.6, camY: 0.28, spanY: 2.85, spanX: 2.65 },
  sunflower: { label: 'Sunflower · Point-Lines',       camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.55 },
  lavender:  { label: 'Lavender · Point-Lines',        camW: 7.4, camY: 0.26, spanY: 2.75, spanX: 2.45 },
  hydrangea: { label: 'Hydrangea · Point-Lines',       camW: 7.2, camY: 0.26, spanY: 2.65, spanX: 2.45 },
  bouquet:   { label: 'Mixed Bouquet · Point-Lines',   camW: 7.8, camY: 0.28, spanY: 2.95, spanX: 2.75 }
};

// Presentation order: Lily is the final flower in the sequence.
const FLOWER_KEYS = ['rose', 'spider', 'sunflower', 'lavender', 'hydrangea', 'bouquet', 'lily'];
let geometryWorker = null;
let geometryWorkerBusy = false;
let geometryRequestId = 0;
let currentFlower = 'rose';
const badgeEl = document.getElementById('badge');
const qualityControl = document.getElementById('quality-setting');
let qualityMode = 'auto';
let qualityTier = chooseInitialQuality({
  hardwareConcurrency: navigator.hardwareConcurrency || 4,
  deviceMemory: navigator.deviceMemory || 4
});

const bloom = {
  phase: 'loading',
  progress: 0.0,
  pendingKey: null,
  dir: 1.0
};

function updateQualityIndicator() {
  const indicator = document.getElementById('quality-indicator');
  if (indicator) indicator.textContent = (qualityMode === 'auto' ? 'AUTO · ' : 'MANUAL · ') + QUALITY_PRESETS[qualityTier].label;
  if (qualityControl && qualityControl.value !== qualityMode) qualityControl.value = qualityMode;
}

function showRendererStatus(message) {
  const status = document.getElementById('runtime-status');
  if (status) {
    status.hidden = false;
    status.textContent = message;
  }
}

function updateScenePresentation(key) {
  const meta = FLOWER_META[key];
  if (!meta) return;
  badgeEl.style.opacity = '0';
  badgeEl.style.transform = 'translateX(-50%) translateY(-4px)';
  window.setTimeout(() => {
    badgeEl.textContent = meta.label;
    badgeEl.style.opacity = '1';
    badgeEl.style.transform = 'translateX(-50%) translateY(0)';
  }, 120);

  document.querySelectorAll('.pill').forEach(btn => {
    const active = btn.dataset.flower === key;
    btn.classList.toggle('active', active);
    if (active) btn.scrollIntoView({
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest'
    });
  });
  window.dispatchEvent(new CustomEvent('botanical:flowerchange', { detail: { key } }));
  updateNextButton();
}

function ensureGeometryWorker() {
  if (geometryWorker) return geometryWorker;
  geometryWorker = new Worker(new URL('./geometry-worker.js', import.meta.url), { type: 'module', name: 'botanical-geometry' });
  geometryWorker.addEventListener('message', event => {
    const result = event.data || {};
    if (result.requestId !== geometryRequestId) return;
    geometryWorkerBusy = false;
    if (result.error) {
      showRendererStatus('This flower could not be generated: ' + result.error);
      bloom.phase = 'idle';
      bloom.progress = 1;
      return;
    }
    const status = document.getElementById('runtime-status');
    if (status) status.hidden = true;
    uploadBuf(B.pts, result.buffers.points);
    uploadBuf(B.hair, result.buffers.hair);
    uploadBuf(B.fil, result.buffers.filaments);
    uploadBuf(B.conn, result.buffers.connections);
    currentFlower = result.key;
    updateScenePresentation(result.key);
    bloom.phase = 'opening';
    bloom.progress = 0;
    console.info('[Botanical Studio] Scene ready', result.key, result.stats);
  });
  geometryWorker.addEventListener('error', event => {
    geometryWorkerBusy = false;
    geometryWorker?.terminate();
    geometryWorker = null;
    showRendererStatus('The background geometry worker failed. Reload the page to try again.');
    console.error('[Botanical Studio] Geometry worker error', event.message);
  });
  return geometryWorker;
}

function applyFlowerGeometry(key) {
  if (!FLOWER_META[key]) return;
  const requestId = ++geometryRequestId;
  if (geometryWorkerBusy && geometryWorker) {
    geometryWorker.terminate();
    geometryWorker = null;
    geometryWorkerBusy = false;
  }
  try {
    const worker = ensureGeometryWorker();
    geometryWorkerBusy = true;
    worker.postMessage({
      requestId,
      key,
      qualityRatio: QUALITY_PRESETS[qualityTier].geometryRatio
    });
  } catch (error) {
    geometryWorkerBusy = false;
    showRendererStatus('Background scene generation is unavailable: ' + (error?.message || 'Web Worker could not start.'));
    console.error('[Botanical Studio] Worker startup failed', error);
    bloom.phase = 'idle';
    bloom.progress = 1;
  }
}

function setQualityMode(mode) {
  if (!['auto', 'low', 'balanced', 'high'].includes(mode)) return;
  qualityMode = mode;
  const nextTier = mode === 'auto'
    ? chooseInitialQuality({ hardwareConcurrency: navigator.hardwareConcurrency || 4, deviceMemory: navigator.deviceMemory || 4 })
    : QUALITY_PRESETS.findIndex(preset => preset.id === mode);
  updateQualityIndicator();
  if (nextTier !== qualityTier) {
    qualityTier = nextTier;
    resize();
    bloom.pendingKey = bloom.pendingKey || currentFlower;
    bloom.phase = 'closing';
    bloom.progress = Math.max(bloom.progress, 0.35);
  }
}

function transitionToFlower(key, dir = 1.0) {
  if (!FLOWER_META[key]) return;
  if (key === currentFlower && bloom.phase === 'idle') return;
  bloom.dir = dir;
  bloom.pendingKey = key;
  updateNextButton();
  // If already mid-close, keep closing; otherwise fold current flower inward first
  if (bloom.phase !== 'closing') {
    bloom.phase = 'closing';
  }
}

function updateNextButton() {
  const btn = document.getElementById('nextFlower');
  if (!btn) return;
  const idx = FLOWER_KEYS.indexOf(bloom.pendingKey || currentFlower);
  const nextKey = FLOWER_KEYS[(Math.max(0, idx) + 1) % FLOWER_KEYS.length];
  btn.disabled = false;
  btn.setAttribute('aria-label', 'Next flower: ' + FLOWER_META[nextKey].label);
  btn.title = 'Next: ' + FLOWER_META[nextKey].label;
}
function stepFlower(delta) {
  const idx = FLOWER_KEYS.indexOf(bloom.pendingKey || currentFlower);
  const nextIdx = (idx + delta + FLOWER_KEYS.length) % FLOWER_KEYS.length;
  if (nextIdx === idx) return;
  transitionToFlower(FLOWER_KEYS[nextIdx], delta >= 0 ? 1.0 : -1.0);
}

document.getElementById('ui').addEventListener('click', e => {
  if (e.target.closest('#nextFlower')) {
    stepFlower(1);
    return;
  }
  const btn = e.target.closest('.pill');
  if (btn && btn.dataset.flower) {
    const curIdx = FLOWER_KEYS.indexOf(bloom.pendingKey || currentFlower);
    const nextIdx = FLOWER_KEYS.indexOf(btn.dataset.flower);
    transitionToFlower(btn.dataset.flower, nextIdx >= curIdx ? 1.0 : -1.0);
  }
});

// Generate the first specimen in the background so the interface remains responsive.
updateQualityIndicator();
applyFlowerGeometry('rose');
updateNextButton();
bloom.phase = 'loading';
bloom.progress = 0.0;

// Viewport & Responsive Sizing
let W, H, DPR;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, QUALITY_PRESETS[qualityTier].pixelRatio);
  W = Math.max(1, innerWidth);
  H = Math.max(1, innerHeight);
  cv.width = Math.round(W * DPR);
  cv.height = Math.round(H * DPR);
  gl.viewport(0, 0, cv.width, cv.height);
}
addEventListener('resize', resize);
resize();

// Pointer controls: one pointer rotates; two pointers pinch-zoom.
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
const zoom = { cur: 1.0, target: 1.0 };
const activePointers = new Map();
let isDragging = false, lastX = 0, lastY = 0, pinchDist = 0;
const distanceBetween = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

cv.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  cv.setPointerCapture?.(event.pointerId);
  activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY, type: event.pointerType });
  if (activePointers.size === 1) {
    isDragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
  } else if (activePointers.size === 2) {
    isDragging = false;
    const points = [...activePointers.values()];
    pinchDist = distanceBetween(points[0], points[1]);
  }
});

cv.addEventListener('pointermove', event => {
  if (!activePointers.has(event.pointerId)) {
    if (event.pointerType === 'mouse') {
      mouse.tx = (event.clientX / Math.max(W, 1)) * 2 - 1;
      mouse.ty = (event.clientY / Math.max(H, 1)) * 2 - 1;
    }
    return;
  }
  const previous = activePointers.get(event.pointerId);
  activePointers.set(event.pointerId, { ...previous, x: event.clientX, y: event.clientY });
  if (activePointers.size === 2) {
    const points = [...activePointers.values()];
    const nextDistance = distanceBetween(points[0], points[1]);
    if (pinchDist > 0 && nextDistance > 0) zoom.target = clamp(zoom.target * (nextDistance / pinchDist), 0.55, 2.10);
    pinchDist = nextDistance;
  } else if (isDragging) {
    const dx = (event.clientX - lastX) / Math.max(W, 1);
    const dy = (event.clientY - lastY) / Math.max(H, 1);
    lastX = event.clientX;
    lastY = event.clientY;
    mouse.tx = clamp(mouse.tx + dx * 2.4, -1.4, 1.4);
    mouse.ty = clamp(mouse.ty + dy * 2.4, -1.4, 1.4);
  }
});

const finishPointer = event => {
  activePointers.delete(event.pointerId);
  pinchDist = 0;
  if (activePointers.size === 1) {
    const remaining = [...activePointers.values()][0];
    isDragging = true;
    lastX = remaining.x;
    lastY = remaining.y;
  } else {
    isDragging = false;
  }
};
cv.addEventListener('pointerup', finishPointer);
cv.addEventListener('pointercancel', finishPointer);
cv.addEventListener('lostpointercapture', finishPointer);

cv.addEventListener('wheel', event => {
  event.preventDefault();
  zoom.target = clamp(zoom.target * Math.exp(-event.deltaY * 0.0012), 0.55, 2.10);
}, { passive: false });

// Keyboard Navigation: Arrow Keys, Number Keys & Space Pause
let paused = false, t = 0, last = performance.now();
addEventListener('keydown', e => {
  if (e.target instanceof HTMLElement && e.target.closest('button, input, select, textarea, [contenteditable="true"]')) return;
  if (e.key === ' ') {
    paused = !paused;
    e.preventDefault();
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault();
    stepFlower(1);
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault();
    stepFlower(-1);
  } else if (e.key >= '1' && e.key <= '7') {
    const idx = Number(e.key) - 1;
    const curIdx = FLOWER_KEYS.indexOf(currentFlower);
    transitionToFlower(FLOWER_KEYS[idx], idx >= curIdx ? 1.0 : -1.0);
  }
});

let qualityFrameTime = 0;
let qualityFrameSamples = 0;
let lastQualityAdjustment = performance.now();
let screenshotRequested = false;

function requestScreenshot() {
  if (screenshotRequested) return;
  screenshotRequested = true;
}

function saveCurrentFrame() {
  if (!screenshotRequested) return;
  screenshotRequested = false;
  if (typeof cv.toBlob !== 'function') {
    showRendererStatus('PNG export is not supported by this browser.');
    return;
  }
  const specimen = currentFlower;
  try {
    cv.toBlob(blob => {
      if (!blob) {
        showRendererStatus('The current frame could not be exported. Try again after the flower finishes opening.');
        return;
      }
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = 'botanical-' + specimen + '-' + new Date().toISOString().replace(/[:.]/g, '-') + '.png';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      const status = document.getElementById('runtime-status');
      if (status) {
        status.hidden = false;
        status.textContent = 'PNG exported for ' + FLOWER_META[specimen].label + '.';
        window.setTimeout(() => { if (status.textContent.startsWith('PNG exported')) status.hidden = true; }, 2600);
      }
    }, 'image/png');
  } catch (error) {
    showRendererStatus('PNG export failed: ' + (error?.message || 'Unknown capture error.'));
  }
}

function frameLoop(now) {
  if (document.hidden) {
    last = now;
    requestAnimationFrame(frameLoop);
    return;
  }
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  qualityFrameTime += dt * 1000;
  qualityFrameSamples += 1;
  if (qualityFrameTime >= 2400) {
    const averageFrameMs = qualityFrameTime / Math.max(1, qualityFrameSamples);
    qualityFrameTime = 0;
    qualityFrameSamples = 0;
    if (qualityMode === 'auto' && bloom.phase === 'idle' && !geometryWorkerBusy && now - lastQualityAdjustment > 9000) {
      const nextTier = nextAdaptiveTier(qualityTier, averageFrameMs);
      if (nextTier !== qualityTier) {
        qualityTier = nextTier;
        lastQualityAdjustment = now;
        updateQualityIndicator();
        resize();
        bloom.pendingKey = currentFlower;
        bloom.phase = 'closing';
        bloom.progress = Math.max(bloom.progress, 0.35);
      }
    }
  }
  if (!paused) {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    t += reducedMotion ? 0 : dt;

    // Keep bloom transitions in the same pause state as the animation clock.
    if (bloom.phase === 'closing') {
      bloom.progress = Math.max(0.0, bloom.progress - dt / 0.42);
      if (bloom.progress <= 0.0) {
        if (bloom.pendingKey) {
          const nextKey = bloom.pendingKey;
          bloom.pendingKey = null;
          bloom.phase = 'loading';
          applyFlowerGeometry(nextKey);
        } else {
          bloom.phase = 'opening';
        }
      }
    } else if (bloom.phase === 'opening') {
      bloom.progress = Math.min(1.0, bloom.progress + dt / 1.15);
      if (bloom.progress >= 1.0) bloom.phase = 'idle';
    }
  }

  mouse.x += (mouse.tx - mouse.x) * 0.06;
  mouse.y += (mouse.ty - mouse.y) * 0.06;
  zoom.cur += (zoom.target - zoom.cur) * 0.08;

  const ay = Math.sin(t * 0.23) * 0.10 + mouse.x * 0.32;
  const ax = Math.sin(t * 0.17 + 1.0) * 0.04 + mouse.y * 0.18;
  const cy = Math.cos(ay), sy = Math.sin(ay);
  const cx = Math.cos(ax), sx = Math.sin(ax);

  const R = [
    cy, sx * sy, -cx * sy,
    0,  cx,      sx,
    sy, -sx * cy, cx * cy
  ];

  const meta = FLOWER_META[currentFlower];
  const asp = cv.width / cv.height;
  const baseF = Math.min(meta.camW / meta.spanY, (meta.camW * asp) / meta.spanX);

  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  gl.uniformMatrix3fv(U.uR, false, R);
  gl.uniform1f(U.uT, t);
  gl.uniform1f(U.uAsp, asp);
  gl.uniform1f(U.uCamW, meta.camW);
  gl.uniform1f(U.uCamY, meta.camY);
  gl.uniform1f(U.uF, baseF * zoom.cur);
  gl.uniform1f(U.uPs, Math.max(1.45, (Math.min(cv.height, cv.width * 1.2) / 900) * 2.25 * Math.sqrt(zoom.cur)));
  gl.uniform1f(U.uHair, 1.0 + 0.45 * Math.sin(t * 0.55));
  gl.uniform1f(U.uBloom, bloom.progress);
  gl.uniform1f(U.uDir, bloom.dir);

  // 1. Opaque point-cloud pass
  gl.disable(gl.BLEND);
  gl.depthMask(true);
  gl.uniform1f(U.uAlpha, 1.0);
  gl.uniform1f(U.uBias, 0.0);
  gl.uniform1f(U.uPointPass, 1.0);
  bindBuf(B.pts);
  gl.drawArrays(gl.POINTS, 0, B.pts.n);

  // 2. Blended gossamer background lines, continuous stamen filaments & cilia
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  gl.uniform1f(U.uPointPass, 0.0);

  if (B.conn.n > 0) {
    gl.uniform1f(U.uAlpha, 0.2);
    bindBuf(B.conn);
    gl.drawArrays(gl.LINES, 0, B.conn.n);
  }
 
  if (B.fil.n > 0) {
    gl.uniform1f(U.uAlpha, 0.88);
    gl.uniform1f(U.uBias, 0.002);
    bindBuf(B.fil);
    gl.drawArrays(gl.LINES, 0, B.fil.n);
  }

  if (B.hair.n > 0) {
    gl.uniform1f(U.uAlpha, 0.72);
    gl.uniform1f(U.uBias, 0.004);
    bindBuf(B.hair);
    gl.drawArrays(gl.LINES, 0, B.hair.n);
  }

  // Capture synchronously after drawing, before the browser discards the WebGL drawing buffer.
  saveCurrentFrame();
  requestAnimationFrame(frameLoop);
}
requestAnimationFrame(frameLoop);
// Public controls used by the presentation layer.
window.BotanicalStudio = Object.freeze({
  next: () => stepFlower(1),
  previous: () => stepFlower(-1),
  select: key => transitionToFlower(key, FLOWER_KEYS.indexOf(key) >= FLOWER_KEYS.indexOf(currentFlower) ? 1 : -1),
  togglePause: () => { paused = !paused; return paused; },
  resetCamera: () => { mouse.tx = 0; mouse.ty = 0; zoom.target = 1; },
  setQuality: mode => setQualityMode(mode),
  capture: () => requestScreenshot(),
  getQuality: () => ({ mode: qualityMode, tier: QUALITY_PRESETS[qualityTier].id }),
  getCurrentFlower: () => currentFlower
});
document.addEventListener('visibilitychange', () => { last = performance.now(); });

} catch (error) {
  console.error('[Botanical Studio]', error);
  const status = document.getElementById('runtime-status');
  if (status) {
    status.hidden = false;
    status.textContent = 'The botanical renderer could not start. ' + (error?.message || 'Check WebGL support and reload the page.');
  }
}
