/* 作品目录：网格墙 / 3D 轮播 两种视图 + 筛选 + 倾斜高光 + 数字滚动 */
(function () {
  const App = window.App;
  const { $, $$ } = App;
  const stage = $("#worksStage"), ring = $("#worksRing");
  const ids = Object.keys(App.WORKS);

  /* ---------- 生成卡片 ---------- */
  ring.innerHTML = ids.map((id) => {
    const w = App.WORKS[id];
    return `
    <article class="wcard" data-work="${id}" data-type="${w.type}" tabindex="0" aria-label="${id} ${w.name}">
      <div class="wcard__top"><span class="wcard__num">${id}</span><span class="wcard__badge">${w.tag}</span></div>
      <div class="wcard__img">
        <img class="tone" src="${w.tone}" alt="" loading="lazy" />
        <img class="color" src="${w.img}" alt="${w.name} 封面" loading="lazy" />
        <span class="wcard__icon">${App.icon(id, { grid: false })}</span>
      </div>
      <h3 class="wcard__name">${w.name}</h3>
      <p class="wcard__sub">${w.sub}</p>
      <ul class="wcard__stats">${w.stats.map(([n, suf, label]) =>
        `<li><b data-count="${typeof n === "number" ? n : ""}" data-suf="${suf}">${typeof n === "number" ? (App.isCompact() ? n : "0") + suf : n}</b><span>${label}</span></li>`).join("")}</ul>
      <p class="wcard__desc">${w.desc}</p>
      <div class="wcard__tags">${w.tags.map((t) => `<span>${t}</span>`).join("")}</div>
      <span class="wcard__open">OPEN →</span>
    </article>`;
  }).join("");
  const cards = $$(".wcard", ring);
  App.mobileImages?.prepare(ring);

  /* ---------- 数字滚动 ---------- */
  function countUp(card) {
    $$("b[data-count]", card).forEach((b) => {
      const to = +b.dataset.count;
      if (!b.dataset.count) return;
      const suf = b.dataset.suf, t0 = performance.now(), dur = 900 + Math.min(600, to);
      (function f(now) {
        const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
        b.textContent = Math.round(to * e) + suf;
        if (t < 1) requestAnimationFrame(f);
      })(t0);
    });
  }
  let counted = false;
  new IntersectionObserver((ents) => {
    if (!App.isCompact() && ents[0].isIntersecting && !counted) { counted = true; cards.forEach((c, i) => setTimeout(() => countUp(c), i * 120)); }
  }, { root: $("#screenScroll"), threshold: 0.05 }).observe(ring);

  /* ---------- 打开作品（第三轮实现详情页，这里先换台 + 播报） ---------- */
  App.openWork = function (id) {
    const w = App.WORKS[id];
    App.sound.key();
    App.channelSwitch(() => {});
    App.lcd.say(`CH ${id} · ${w.name.toUpperCase()} · 详情页下一轮上线`, 2600, true);
    focus(id);
  };

  /* ---------- 网格：倾斜 + 高光 ---------- */
  cards.forEach((c) => {
    const img = $(".wcard__img", c);
    c.addEventListener("pointermove", (e) => {
      if (view !== "grid" || e.pointerType !== "mouse") return;
      const r = img.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--ry", ((x - 0.5) * 10).toFixed(2) + "deg");
      c.style.setProperty("--rx", ((0.5 - y) * 8).toFixed(2) + "deg");
      img.style.setProperty("--gx", x * 100 + "%");
      img.style.setProperty("--gy", y * 100 + "%");
    });
    c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    c.addEventListener("mouseenter", () => App.lcd.say(`PREVIEW · ${c.dataset.work} · ${App.WORKS[c.dataset.work].name}`, 1500));
    c.addEventListener("click", () => {
      if (App.isCompact()) { App.openWork(c.dataset.work); return; }
      if (ringDrag.moved) return;
      const id = c.dataset.work;
      if (view === "ring" && id !== frontId()) { rotateTo(ids.indexOf(id)); return; }
      App.openWork(id);
    });
    c.addEventListener("keydown", (e) => { if (e.key === "Enter") App.openWork(c.dataset.work); });
  });

  /* ---------- 筛选 ---------- */
  let filter = "all";
  $$("#filter button").forEach((b) => b.addEventListener("click", () => {
    filter = b.dataset.filter;
    $$("#filter button").forEach((x) => x.classList.toggle("is-on", x === b));
    cards.forEach((c) => c.classList.toggle("is-dim", filter !== "all" && c.dataset.type !== filter));
    App.sound.key();
    const n = cards.filter((c) => !c.classList.contains("is-dim")).length;
    App.lcd.say(`FILTER · ${b.textContent.replace(/\d+/g, "").trim()} · ${String(n).padStart(2, "0")} FOUND`, 1800);
    if (App.isCompact() && view === "ring") scrollMobileCard(visibleCards()[0]);
    else if (view === "ring" && $(".wcard.is-front.is-dim", ring)) { // 正面卡被筛掉 → 转到第一张可见的
      const first = cards.findIndex((c) => !c.classList.contains("is-dim"));
      rotateTo(first);
    }
  }));

  /* ---------- 视图切换 ---------- */
  let view = "grid";
  $$("#viewSwitch button").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.view === view) return;
    App.sound.key();
    $$("#viewSwitch button").forEach((x) => x.classList.toggle("is-on", x === b));
    App.channelSwitch(() => setView(b.dataset.view));
  }));
  function setView(v) {
    view = v; stage.dataset.view = v;
    if (v === "ring") { layoutRing(); App.lcd.say(App.isCompact() ? "VIEW · RING 轮播" : "VIEW · RING 3D 轮播", 1500); }
    else { clearRingTransforms(); App.lcd.say("VIEW · GRID 网格", 1500); }
  }
  function clearRingTransforms() {
    cards.forEach((c) => { c.style.transform = ""; c.style.zIndex = ""; c.style.opacity = ""; c.classList.remove("is-front"); });
  }
  const visibleCards = () => cards.filter((c) => !c.classList.contains("is-dim"));
  function scrollMobileCard(card, behavior = "auto") {
    if (!card || card.classList.contains("is-dim")) return;
    const left = ring.scrollLeft + card.getBoundingClientRect().left - ring.getBoundingClientRect().left - parseFloat(getComputedStyle(ring).paddingLeft);
    ring.scrollTo({ left, behavior });
  }
  function stepMobile(dir) {
    const available = visibleCards();
    if (!available.length) return;
    const edge = ring.getBoundingClientRect().left + parseFloat(getComputedStyle(ring).paddingLeft);
    const index = available.reduce((best, card, i) =>
      Math.abs(card.getBoundingClientRect().left - edge) < Math.abs(available[best].getBoundingClientRect().left - edge) ? i : best, 0);
    scrollMobileCard(available[(index + dir + available.length) % available.length], App.reduced ? "auto" : "smooth");
  }

  /* ---------- 3D 轮播 ---------- */
  const STEP = 360 / ids.length;
  let angle = 0, target = 0, raf = 0;
  const ringDrag = { on: false, moved: false, x0: 0, a0: 0, v: 0, lx: 0 };
  const frontIndex = () => ((Math.round(-target / STEP) % ids.length) + ids.length) % ids.length;
  const frontId = () => ids[frontIndex()];
  function layoutRing() {
    if (App.isCompact()) { clearRingTransforms(); return; }
    const W = ring.clientWidth, R = Math.min(W * 0.36, 480);
    let front = null, best = -2;
    cards.forEach((c, i) => {
      const a = ((i * STEP + angle) * Math.PI) / 180;
      const z = Math.cos(a), x = Math.sin(a) * R;
      const s = 0.62 + 0.38 * ((z + 1) / 2);
      c.style.transform = `translateX(calc(-50% + ${x.toFixed(1)}px)) translateY(${((1 - z) * 26).toFixed(1)}px) scale(${s.toFixed(3)}) perspective(900px) rotateY(${(-Math.sin(a) * 28).toFixed(1)}deg)`;
      c.style.zIndex = Math.round((z + 1) * 50);
      if (!c.classList.contains("is-dim")) c.style.opacity = (0.35 + 0.65 * ((z + 1) / 2)).toFixed(2);
      if (z > best) { best = z; front = c; }
    });
    cards.forEach((c) => c.classList.toggle("is-front", c === front));
  }
  function animate() {
    cancelAnimationFrame(raf);
    (function f() {
      if (App.isCompact()) { clearRingTransforms(); return; }
      angle += (target - angle) * 0.12;
      layoutRing();
      if (Math.abs(target - angle) > 0.05) raf = requestAnimationFrame(f);
      else { angle = target; layoutRing(); onSettle(); }
    })();
  }
  let lastFront = null;
  function onSettle() {
    const id = frontId();
    if (id !== lastFront) {
      lastFront = id;
      App.lcd.say(`RING · ${id} · ${App.WORKS[id].name}`, 1600);
      countUp(cards[ids.indexOf(id)]);
    }
  }
  function rotateTo(i) {
    // 走最短路径
    const cur = -target / STEP;
    let d = ((i - cur) % ids.length + ids.length) % ids.length;
    if (d > ids.length / 2) d -= ids.length;
    target = -(cur + d) * STEP;
    App.sound.knob();
    animate();
  }
  const step = (dir) => {
    let i = frontIndex();
    for (let k = 0; k < ids.length; k++) { i = (i + dir + ids.length) % ids.length; if (!cards[i].classList.contains("is-dim")) break; }
    rotateTo(i);
  };
  $$(".ring-btn").forEach((b) => b.addEventListener("click", () => {
    if (App.isCompact()) stepMobile(+b.dataset.ring);
    else step(+b.dataset.ring);
  }));

  ring.addEventListener("pointerdown", (e) => {
    if (view !== "ring" || App.isCompact()) return;
    ringDrag.on = true; ringDrag.moved = false; ringDrag.x0 = ringDrag.lx = e.clientX; ringDrag.a0 = target; ringDrag.v = 0;
  });
  addEventListener("pointermove", (e) => {
    if (!ringDrag.on) return;
    const dx = e.clientX - ringDrag.x0;
    if (Math.abs(dx) > 5) ringDrag.moved = true;
    ringDrag.v = e.clientX - ringDrag.lx; ringDrag.lx = e.clientX;
    target = ringDrag.a0 + dx * 0.28;
    angle = target; layoutRing();
  });
  addEventListener("pointerup", () => {
    if (!ringDrag.on) return;
    ringDrag.on = false;
    if (ringDrag.moved) {
      target = Math.round((target + ringDrag.v * 2) / STEP) * STEP; // 惯性 + 吸附
      App.sound.knob(); animate();
    }
    setTimeout(() => (ringDrag.moved = false), 0);
  });
  addEventListener("pointercancel", () => {
    if (!ringDrag.on) return;
    ringDrag.on = ringDrag.moved = false;
    target = Math.round(target / STEP) * STEP;
    animate();
  });
  ring.addEventListener("wheel", (e) => {
    if (view !== "ring" || App.isCompact()) return;
    e.preventDefault();
    clearTimeout(ring._wt);
    ring._wt = setTimeout(() => step(e.deltaY > 0 || e.deltaX > 0 ? 1 : -1), 40);
  }, { passive: false });
  addEventListener("resize", () => view === "ring" && layoutRing());

  /* ---------- 外部定位（控制台按键 / 首页图标） ---------- */
  function focus(id) {
    const c = cards[ids.indexOf(id)];
    if (!c) return;
    if (view === "ring") {
      if (App.isCompact()) scrollMobileCard(c);
      else rotateTo(ids.indexOf(id));
    }
    cards.forEach((x) => x.classList.remove("is-hl"));
    void c.offsetWidth; c.classList.add("is-hl");
    setTimeout(() => c.classList.remove("is-hl"), 2600);
  }
  App.works = { focus, setView };
})();
