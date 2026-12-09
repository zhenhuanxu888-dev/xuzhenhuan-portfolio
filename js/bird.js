/* 字符燕子 —— 与作品集封面同一套算法（移植自 封面目录/ascii.py）
   源图：nocturne-glitch-swallow.png（灰度）
   - 亮度拉伸 → 对比度 → 字符密度：" .·:-~=+*<>{}%#@" 由浅到深
   - 三档粉色：浅粉 → 主粉 → 深粉
   - 尾巴一侧逐渐散成网点（dissolve）
   交互：开机时字符落下汇聚；鼠标靠近被推开；点击产生冲击波；2 秒内连点 5 次触发彩蛋 */
(function () {
  const App = window.App;
  const wrap = document.getElementById("birdWrap");
  const cv = document.getElementById("birdCanvas");
  const ctx = cv.getContext("2d");
  const marker = document.getElementById("birdMarker");

  const RAMP = " .·:-~=+*<>{}%#@";
  const CFG = { contrast: 1.5, gamma: 1.0, cutoff: 0.08, dissolve: [0.05, 0.3], cols: 112 };
  const EYE = [0.772, 0.372]; // 燕子眼睛在原图中的相对位置
  const phone = App.isPhone();

  let W = 0, H = 0, dpr = 1, cell = 6, parts = [], fit = null, lumGrid = null;
  let state = "idle", t0 = 0, visible = true, colors = null, atlas = null;
  let lastBurst = null, settledFrames = 0, lastIdleDraw = 0, lastPhoneFrame = 0;

  const img = new Image();
  img.src = window.BIRD_DATA;
  const ready = new Promise((res) => (img.complete && img.naturalWidth ? res() : (img.onload = res)));

  /* 读取灰度并做 3%–97% 分位拉伸（只算一次） */
  function readLum() {
    const w = img.naturalWidth, h = img.naturalHeight;
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, w, h).data;
    const L = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) L[i] = d[i * 4] / 255;
    const sorted = Float32Array.from(L).sort();
    const lo = sorted[(sorted.length * 0.03) | 0], hi = sorted[(sorted.length * 0.97) | 0];
    for (let i = 0; i < L.length; i++) L[i] = Math.min(1, Math.max(0, (L[i] - lo) / Math.max(hi - lo, 1e-3)));
    lumGrid = { L, w, h };
  }

  /* 盒式缩放：每个字符格取源图对应区域的平均亮度 */
  function boxSample(cols, rows) {
    const { L, w, h } = lumGrid, out = new Float32Array(cols * rows);
    for (let r = 0; r < rows; r++) {
      const y0 = Math.floor((r * h) / rows), y1 = Math.max(y0 + 1, Math.floor(((r + 1) * h) / rows));
      for (let c = 0; c < cols; c++) {
        const x0 = Math.floor((c * w) / cols), x1 = Math.max(x0 + 1, Math.floor(((c + 1) * w) / cols));
        let s = 0;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) s += L[y * w + x];
        out[r * cols + c] = s / ((y1 - y0) * (x1 - x0));
      }
    }
    return out;
  }

  /* 颜色：与 ascii.py 一致的三档粉，量化成 12 级方便缓存 */
  const LEVELS = 12;
  function makeColors() {
    const night = document.documentElement.dataset.mode === "night";
    const DEEP = night ? [255, 92, 160] : [214, 24, 104];
    const MID = night ? [255, 140, 190] : [255, 61, 139];
    const LIGHT = night ? [120, 50, 85] : [255, 170, 205];
    colors = [];
    for (let k = 0; k < LEVELS; k++) {
      const v = (k + 0.5) / LEVELS;
      let col;
      if (v < 0.62) { const t = Math.min(1, v * 1.6); col = LIGHT.map((a, i) => a + (MID[i] - a) * t); }
      else { const t = Math.min(1, (v - 0.62) / 0.38); col = MID.map((a, i) => a + (DEEP[i] - a) * t); }
      colors.push(`rgb(${col.map((x) => x | 0).join(",")})`);
    }
    buildAtlas();
  }

  /* 字形图集：每个 (字符, 颜色) 预先画好，逐帧只做贴图，几千个字符也很流畅 */
  function buildAtlas() {
    const fs = cell * 1.18, gw = Math.ceil(fs * 0.7) + 2, gh = Math.ceil(fs * 1.25) + 2;
    const a = document.createElement("canvas");
    a.width = gw * RAMP.length * dpr; a.height = gh * LEVELS * dpr;
    const g = a.getContext("2d");
    g.scale(dpr, dpr);
    g.font = `${fs}px "Cascadia Mono", "JetBrains Mono", Consolas, monospace`;
    g.textBaseline = "top";
    for (let k = 0; k < LEVELS; k++) {
      g.fillStyle = colors[k];
      for (let i = 1; i < RAMP.length; i++) g.fillText(RAMP[i], i * gw + 1, k * gh + 1);
      // 网点：放在第 0 列
      g.beginPath();
      const v = (k + 0.5) / LEVELS, rr = Math.max(0.8, cell * 0.42 * Math.pow(v, 0.6));
      g.arc(1 + cell / 2, k * gh + 1 + cell / 2, rr, 0, Math.PI * 2); g.fill();
    }
    atlas = { canvas: a, gw, gh };
  }

  function build() {
    const r = wrap.getBoundingClientRect();
    if (!r.width || !lumGrid) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ar = lumGrid.h / lumGrid.w;
    const iw = Math.min(W, H / ar), ih = iw * ar;
    fit = { x: W - iw, y: (H - ih) / 2, w: iw, h: ih }; // 靠右对齐
    cell = Math.max(6, iw / CFG.cols);
    const cols = Math.round(iw / cell), rows = Math.round(ih / cell);
    const grid = boxSample(cols, rows);
    makeColors();
    const wasLive = state === "live";
    parts = [];
    let seed = 7; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const [x0, x1] = CFG.dissolve;
    for (let rr = 0; rr < rows; rr++) {
      for (let c = 0; c < cols; c++) {
        const L = grid[rr * cols + c];
        const v = Math.pow(Math.min(1, Math.max(0, (L - 0.5) * CFG.contrast + 0.5)), CFG.gamma);
        if (v < CFG.cutoff) continue;
        const t = c / cols;
        let dot = false;
        const k = Math.min(1, Math.max(0, (x1 - t) / (x1 - x0)));
        if (k > 0) {
          if (rand() < Math.pow(k, 1.3)) continue;
          dot = rand() < Math.min(1, k * 2);
        }
        const tx = fit.x + c * cell, ty = fit.y + rr * cell;
        const ci = Math.min(RAMP.length - 1, Math.max(1, Math.round(v * (RAMP.length - 1))));
        parts.push({
          tx, ty, x: tx, y: ty, vx: 0, vy: 0,
          sx: tx + (Math.random() - 0.5) * 80, sy: -30 - Math.random() * H,
          delay: (1 - c / cols) * 700 + Math.random() * 600, // 从头部往尾巴方向依次落下
          ci, base: ci, dot, lv: Math.min(LEVELS - 1, (v * LEVELS) | 0),
        });
      }
    }
    if (wasLive) settledFrames = 0;
    placeMarker();
  }

  function placeMarker() {
    if (!fit) return;
    marker.style.left = fit.x + fit.w * EYE[0] + "px";
    marker.style.top = fit.y + fit.h * EYE[1] + "px";
  }

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function draw() {
    if (!atlas) return;
    ctx.clearRect(0, 0, W, H);
    const { canvas, gw, gh } = atlas;
    const sw = gw * dpr, sh = gh * dpr;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (p.hide) continue;
      const col = p.dot ? 0 : p.ci;
      ctx.drawImage(canvas, col * sw, p.lv * sh, sw, sh, p.x - 1, p.y - 1, gw, gh);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || state === "idle" || !parts.length || !atlas) return;
    if (App.isCompact() && !phone) return;
    if (phone) {
      if (App.reduced || now - lastPhoneFrame < 30) return;
      lastPhoneFrame = now;
    }
    const t = now - t0;
    const r = cv.getBoundingClientRect();
    const mx = App.pointer.x - r.left, my = App.pointer.y - r.top;
    const inside = mx > -40 && my > -40 && mx < W + 40 && my < H + 40;

    if (state === "intro") {
      let allIn = true;
      for (const p of parts) {
        const pr = Math.min(1, Math.max(0, (t - p.delay) / 1200));
        if (pr < 1) allIn = false;
        p.hide = pr <= 0;
        const e = easeOut(pr);
        p.x = p.sx + (p.tx - p.sx) * e; p.y = p.sy + (p.ty - p.sy) * e;
        p.ci = pr < 0.85 ? 1 + ((Math.random() * (RAMP.length - 1)) | 0) : p.base;
      }
      draw();
      if (allIn) { state = "live"; parts.forEach((p) => { p.ci = p.base; p.hide = false; }); }
      return;
    }

    // live：鼠标在附近、有冲击波或粒子仍在运动时逐帧计算；其余时间低频"呼吸"，省电
    const active = inside || lastBurst || settledFrames < 90;
    if (!active) {
      if (now - lastIdleDraw > 120) {
        lastIdleDraw = now;
        for (let n = 0; n < 14; n++) {
          const p = parts[(Math.random() * parts.length) | 0];
          p.ci = p.ci === p.base ? Math.max(1, Math.min(RAMP.length - 1, p.base + (Math.random() < 0.5 ? -1 : 1))) : p.base;
        }
        draw();
      }
      return;
    }
    const R = Math.max(70, W * 0.12), R2 = R * R;
    let moving = false;
    for (const p of parts) {
      let ax = (p.tx - p.x) * 0.08, ay = (p.ty - p.y) * 0.08;
      if (inside) {
        const dx = p.x - mx, dy = p.y - my, dd = dx * dx + dy * dy;
        if (dd < R2) {
          const f = (1 - dd / R2) * 6, inv = 1 / (Math.sqrt(dd) || 1);
          ax += dx * inv * f; ay += dy * inv * f;
          if (Math.random() < 0.05) p.ci = 1 + ((Math.random() * (RAMP.length - 1)) | 0);
        } else if (p.ci !== p.base && Math.random() < 0.1) p.ci = p.base;
      }
      if (lastBurst) {
        const bx = p.x - lastBurst.x, by = p.y - lastBurst.y, bd = Math.sqrt(bx * bx + by * by) || 1;
        const f = 30 / (1 + bd * 0.05);
        p.vx += (bx / bd) * f; p.vy += (by / bd) * f;
      }
      p.vx = (p.vx + ax) * 0.8; p.vy = (p.vy + ay) * 0.8;
      p.x += p.vx; p.y += p.vy;
      if (!moving && (Math.abs(p.vx) > 0.05 || Math.abs(p.vy) > 0.05)) moving = true;
    }
    lastBurst = null;
    settledFrames = moving || inside ? 0 : settledFrames + 1;
    if (!moving && !inside) parts.forEach((p) => (p.ci = p.base));
    draw();
  }
  requestAnimationFrame(frame);

  new IntersectionObserver((e) => (visible = e[0].isIntersecting), { root: phone ? null : document.getElementById("screenScroll") }).observe(wrap);
  function still() {
    parts.forEach((p) => { p.x = p.tx; p.y = p.ty; p.hide = false; });
    draw();
  }
  const resizeBird = () => { clearTimeout(build._t); build._t = setTimeout(() => {
    if (App.isCompact() && wrap.clientWidth === W && wrap.clientHeight === H) return;
    build();
    if (state === "live") { if (App.isCompact()) still(); else draw(); }
  }, 150); };
  addEventListener("resize", resizeBird);
  if (App.isPhone()) new ResizeObserver(resizeBird).observe(wrap);

  let clicks = [];
  wrap.addEventListener("pointerdown", (e) => {
    if (state === "idle") return;
    const r = cv.getBoundingClientRect();
    lastBurst = { x: e.clientX - r.left, y: e.clientY - r.top };
    settledFrames = 0;
    App.sound.key();
    const now = performance.now();
    clicks = clicks.filter((c) => now - c < 2000); clicks.push(now);
    if (clicks.length >= 5) { clicks = []; App.egg(); }
    else if (clicks.length >= 3) App.lcd.say(`TEMP RISING ${"▮".repeat(clicks.length)}${"▯".repeat(5 - clicks.length)}`, 1200, true);
  });
  wrap.setAttribute("data-hover", "bird");

  App.bird = {
    ready,
    assemble(animate = !App.isCompact()) {
      if (!lumGrid) readLum();
      build();
      state = animate && !App.reduced ? "intro" : "live";
      if (state === "live") still();
      t0 = performance.now(); settledFrames = 0;
    },
    recolor() { if (!lumGrid) return; makeColors(); if (state !== "idle") draw(); },
  };
})();
