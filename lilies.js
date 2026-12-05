// Stargazer lilies drawn with plain canvas code. Click the picture for a new variation.
(() => {
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height, TAU = Math.PI * 2;

  // Seeded random numbers so every seed gives a repeatable picture.
  const mulberry32 = a => () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  let rng = mulberry32(7);
  const R = (a, b) => a + (b - a) * rng();

  const PINK = { stops: [[0, '#c9d531'], [0.16, '#d93b66'], [0.55, '#e3205f'], [1, '#f2679a']], spots: 110, spotRGB: '110,10,45', rib: '220,235,60' };
  const WILT = { stops: [[0, '#c9d34a'], [0.3, '#ecdca8'], [0.7, '#e8aea6'], [1, '#d8b99c']], spots: 18, spotRGB: '150,80,60', rib: '200,215,90' };

  // Faint horizontal thread lines behind the flowers.
  function threads(x0, y0, x1, y1, n) {
    ctx.save(); ctx.lineWidth = 0.6;
    for (let i = 0; i < n; i++) {
      const y = R(y0, y1);
      ctx.strokeStyle = `rgba(210,215,225,${R(0.05, 0.3)})`;
      ctx.beginPath(); ctx.moveTo(R(x0, x0 + 40), y); ctx.lineTo(R(x1 - 40, x1), y + R(-4, 4)); ctx.stroke();
    }
    ctx.restore();
  }

  // Petal shape: top edge, bottom edge and centre line, with a wave and a sideways bend.
  function outline(L, Wd, curl, n) {
    const top = [], bot = [], mid = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const w = Wd * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.75))), 0.9) * (1 - 0.25 * t);
      const wave = curl * Math.sin(t * Math.PI * 2.2) * Wd * 0.3;
      const bend = curl * 22 * t * t;
      top.push([t * L, -w + wave + bend]);
      bot.push([t * L, w + wave * 0.6 + bend]);
      mid.push(wave * 0.8 + bend);
    }
    return { top, bot, mid };
  }

  function petal(cx, cy, ang, L, Wd, curl, pal = PINK) {
    const n = 60, { top, bot, mid } = outline(L, Wd, curl, n);
    const pts = top.concat(bot.slice().reverse());
    const path = new Path2D();
    pts.forEach((p, i) => i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1]));
    path.closePath();

    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(ang);

    // Body colour with a white glow around the edge.
    const g = ctx.createLinearGradient(0, 0, L, 0);
    pal.stops.forEach(s => g.addColorStop(s[0], s[1]));
    ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 10;
    ctx.fillStyle = g; ctx.fill(path);
    ctx.shadowBlur = 0;

    ctx.save();
    ctx.clip(path);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // Yellow-green stripe down the middle, fading toward the tip.
    const m = ctx.createLinearGradient(0, 0, L * 0.8, 0);
    m.addColorStop(0, `rgba(${pal.rib},.95)`); m.addColorStop(1, `rgba(${pal.rib},0)`);
    ctx.strokeStyle = m; ctx.lineWidth = Wd * 0.3;
    ctx.beginPath();
    for (let i = 0; i <= n * 0.8; i++) i ? ctx.lineTo(top[i][0], mid[i]) : ctx.moveTo(top[i][0], mid[i]);
    ctx.stroke();

    // Dark crease.
    ctx.strokeStyle = 'rgba(120,10,50,.5)'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 8; i <= n * 0.9; i++) i > 8 ? ctx.lineTo(top[i][0], mid[i]) : ctx.moveTo(top[i][0], mid[i]);
    ctx.stroke();

    // Pale rim.
    ctx.strokeStyle = 'rgba(255,225,240,.9)'; ctx.lineWidth = 5; ctx.stroke(path);

    // Dark speckles.
    for (let i = 0; i < pal.spots; i++) {
      const t = R(0.12, 0.88), k = Math.round(t * n);
      ctx.fillStyle = `rgba(${pal.spotRGB},${R(0.35, 0.8)})`;
      ctx.beginPath(); ctx.arc(t * L, mid[k] + R(-0.85, 0.85) * Wd, R(0.8, 2.6), 0, TAU); ctx.fill();
    }
    ctx.restore();

    // Fuzzy white hairs pointing outward from the edge.
    ctx.lineCap = 'round'; ctx.lineWidth = 0.8;
    for (let i = 2; i < pts.length - 2; i++) {
      if (pts[i][0] < L * 0.12) continue;
      const tx = pts[i + 1][0] - pts[i - 1][0], ty = pts[i + 1][1] - pts[i - 1][1], d = Math.hypot(tx, ty) || 1;
      const nx = ty / d, ny = -tx / d;
      for (let k = 0; k < 3; k++) {
        const a = R(-0.7, 0.7), c = Math.cos(a), s = Math.sin(a), len = R(5, 18);
        const ox = pts[i][0] + R(-1, 1), oy = pts[i][1] + R(-1, 1);
        ctx.strokeStyle = `rgba(255,255,255,${R(0.25, 0.85)})`;
        ctx.beginPath(); ctx.moveTo(ox, oy);
        ctx.lineTo(ox + (nx * c - ny * s) * len, oy + (nx * s + ny * c) * len); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function anther(x, y, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.shadowColor = 'rgba(255,200,120,.6)'; ctx.shadowBlur = 6;
    ctx.fillStyle = '#e58a1f';
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 5.5, 0, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0;
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = rng() < 0.5 ? '#b9601a' : '#f4b645';
      ctx.beginPath(); ctx.arc(R(-12, 12), R(-3, 3), R(0.8, 1.8), 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  // Six stamens with orange tips and one longer green pistil, arching toward `lean`.
  function stamens(cx, cy, lean, size) {
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const pistil = i === 3;
      const a = lean + (i - 3) * 0.13 + R(-0.05, 0.05);
      const len = size * (pistil ? 1.0 : R(0.6, 0.85));
      const ex = cx + Math.cos(a) * len, ey = cy + Math.sin(a) * len;
      const bx = cx + Math.cos(a - 0.25) * len * 0.5, by = cy + Math.sin(a - 0.25) * len * 0.5;
      ctx.strokeStyle = pistil ? '#7fb83a' : '#c3d63a'; ctx.lineWidth = pistil ? 4 : 3.2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(bx, by, ex, ey); ctx.stroke();
      ctx.strokeStyle = 'rgba(240,255,150,.6)'; ctx.lineWidth = 1; ctx.stroke();
      if (pistil) { ctx.fillStyle = '#6aa84f'; ctx.beginPath(); ctx.arc(ex, ey, 7, 0, TAU); ctx.fill(); }
      else anther(ex, ey, a + R(-0.4, 0.4));
    }
    ctx.restore();
  }

  // Three outer petals, three wider inner petals, a glowing throat, then stamens.
  function lily(cx, cy, rot, size, lean) {
    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < 3; i++) {
        const a = rot + (i * 120 + layer * 60) * Math.PI / 180 + R(-0.12, 0.12);
        petal(cx, cy, a, size * R(0.88, 1.06), size * (layer ? 0.34 : 0.27) * R(0.9, 1.1), R(-0.9, 0.9));
      }
    }
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.3);
    g.addColorStop(0, 'rgba(215,235,70,.95)'); g.addColorStop(1, 'rgba(215,235,70,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, size * 0.3, 0, TAU); ctx.fill();
    stamens(cx, cy, lean, size);
  }

  function stem(x0, y0, qx, qy, x1, y1, w) {
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = '#1d6b2b'; ctx.lineWidth = w;
    ctx.shadowColor = 'rgba(200,255,200,.35)'; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(qx, qy, x1, y1); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(120,200,90,.55)'; ctx.lineWidth = w * 0.3; ctx.stroke();
    ctx.restore();
  }

  function bud() {
    ctx.save(); ctx.translate(490, 100); ctx.rotate(0.12);
    const g = ctx.createLinearGradient(-42, 0, 42, 0);
    g.addColorStop(0, '#3f8f2a'); g.addColorStop(0.5, '#cfe56a'); g.addColorStop(1, '#4a9a30');
    ctx.shadowColor = 'rgba(255,255,255,.8)'; ctx.shadowBlur = 10;
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 42, 100, 0, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(190,225,80,.8)'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * 4, -95); ctx.quadraticCurveTo(i * 30, 0, i * 6, 95); ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);

    threads(340, 90, 520, 200, 150);
    threads(300, 330, 570, 560, 260);
    threads(40, 630, 560, 720, 200);
    threads(380, 780, 540, 960, 140);

    stem(420, 1135, 470, 600, 487, 190, 9);   // to the bud
    stem(420, 1135, 380, 700, 250, 330, 8);   // to the top-left flower
    stem(420, 1135, 500, 920, 590, 560, 9);   // to the right flower
    stem(420, 1135, 360, 1000, 250, 890, 8);  // to the bottom-left flower
    stem(537, 763, 580, 740, 640, 758, 5);    // to the wilted bud
    ctx.fillStyle = '#2f6bd6'; ctx.fillRect(404, 1132, 34, 14);

    for (let i = 0; i < 3; i++) petal(640, 758, 1.55 + i * 0.4, R(150, 185), 42, R(0.3, 0.8), WILT);
    bud();

    lily(240, 880, 0.4, 195, 2.6);
    lily(215, 310, 0.1, 205, 3.4);
    lily(585, 495, 0.9, 205, -0.1);
  }

  cv.addEventListener('click', () => { rng = mulberry32((Math.random() * 1e9) | 0); draw(); });
  draw();
})();
