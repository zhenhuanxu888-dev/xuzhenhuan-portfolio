/* 界面交互：液晶屏、光标、按键导航、旋钮、换台、复制、时钟、滚动追踪 */
(function () {
  const App = window.App;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  App.$ = $; App.$$ = $$;

  /* ---------------- 液晶屏 ---------------- */
  const lcdEl = $("#lcd"), lcdText = $("#lcdText"), lcdMeta = $("#lcdMeta");
  let base = "IDLE", sayTimer = null, typeToken = 0;
  function render(text) {
    const tk = ++typeToken;
    if (App.isCompact?.()) { lcdText.textContent = text; return; }
    let i = 0;
    const step = () => {
      if (tk !== typeToken) return;
      lcdText.textContent = text.slice(0, ++i) + (i < text.length ? "▌" : "");
      if (i < text.length) setTimeout(step, 18);
    };
    step();
  }
  App.lcd = {
    /* 设置常驻文字（当前所在板块） */
    base(text) { base = text; if (!sayTimer) render(text); },
    /* 临时播报，hold 毫秒后回到常驻文字 */
    say(text, hold = 2200, flash = false) {
      clearTimeout(sayTimer);
      render(text);
      if (flash) { lcdEl.classList.remove("is-flash"); void lcdEl.offsetWidth; lcdEl.classList.add("is-flash"); }
      sayTimer = setTimeout(() => { sayTimer = null; render(base); }, hold);
    },
  };
  // 仪器温度：轻微浮动，显得"活着"
  let temp = 36.8;
  setInterval(() => {
    temp = Math.min(37.6, Math.max(36.4, temp + (Math.random() - 0.5) * 0.2));
    lcdMeta.textContent = temp.toFixed(1) + "°C";
  }, 1600);

  /* ---------------- 时钟 ---------------- */
  const clock = $("#hudClock");
  setInterval(() => {
    const d = new Date();
    clock.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":");
  }, 1000);

  /* ---------------- 光标：小圆点 + 跟随圆环 + 动作提示 ---------------- */
  const cur = $("#cursor"), ring = cur.querySelector(".cursor__ring"), dotEl = cur.querySelector(".cursor__dot"), label = $("#cursorLabel");
  const compact = matchMedia("(max-width: 640px)");
  App.isCompact = () => compact.matches;
  App.isPhone = () => document.documentElement.classList.contains("is-phone");
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  App.pointer = { x: -999, y: -999 };
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" && (compact.matches || App.isPhone())) return;
    mx = e.clientX; my = e.clientY; App.pointer.x = mx; App.pointer.y = my;
  }, { passive: true });
  document.addEventListener("pointerleave", () => { App.pointer.x = App.pointer.y = -999; });
  addEventListener("pointerdown", () => cur.classList.add("is-down"));
  addEventListener("pointerup", () => cur.classList.remove("is-down"));
  // 悬停在不同元素上时，提示不同的动作
  const HINTS = [
    [".loader__dot", "PULL ↓"], [".knob", "DRAG ⟲"], [".key", "PRESS"], [".chan, a[data-work]", "OPEN"],
    ["[data-copy]", "COPY"], ["[data-hover=bird]", "PUSH"], [".toggle", "SWITCH"], ["a, button", ""],
  ];
  document.addEventListener("pointerover", (e) => {
    if (compact.matches || App.isPhone()) return;
    let hit = null, text = "";
    for (const [sel, t] of HINTS) { const el = e.target.closest(sel); if (el) { hit = el; text = t; break; } }
    const bird = !!(hit && hit.matches("[data-hover=bird]"));
    cur.classList.toggle("is-hover", !!hit && !bird);
    cur.classList.toggle("is-bird", bird);
    cur.classList.toggle("has-label", !!text);
    cur.classList.toggle("is-dark", !!e.target.closest(".loader, .console"));
    if (text) label.textContent = text;
    if (hit && !bird && !hit.contains(e.relatedTarget)) App.sound.hover();
  });
  (function loop() {
    requestAnimationFrame(loop);
    if (compact.matches || App.isPhone()) return;
    rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
    // 整体跟着鼠标走（圆点无延迟），圆环用 translate 叠加一个"拖尾"偏移
    cur.style.transform = `translate(${mx}px, ${my}px)`;
    ring.style.translate = `${(rx - mx).toFixed(1)}px ${(ry - my).toFixed(1)}px`;
  })();
  const screen = $("#screen");

  /* ---------------- 换台噪点 ---------------- */
  const noise = $("#noise"), nctx = noise.getContext("2d");
  noise.width = 200; noise.height = 112;
  let noiseRaf = 0, phoneSwitchTimer;
  function paintNoise(grayscale = false) {
    const img = nctx.createImageData(noise.width, noise.height);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = grayscale ? v : 255;
      img.data[i + 1] = grayscale ? v : v * 0.6 + 100;
      img.data[i + 2] = grayscale ? v : v * 0.8 + 120;
      img.data[i + 3] = 255;
    }
    nctx.putImageData(img, 0, 0);
  }
  function drawNoise() {
    paintNoise();
    noiseRaf = requestAnimationFrame(drawNoise);
  }
  App.channelSwitch = function (cb) {
    if (App.isPhone() || compact.matches) {
      if (!App.reduced && nctx) {
        clearTimeout(phoneSwitchTimer);
        screen.classList.remove("is-phone-switching");
        void noise.offsetWidth;
        paintNoise(true);
        screen.classList.add("is-phone-switching");
        phoneSwitchTimer = setTimeout(() => screen.classList.remove("is-phone-switching"), 360);
      }
      App.sound.channel();
      cb?.();
      return;
    }
    screen.classList.remove("is-switching"); void screen.offsetWidth;
    screen.classList.add("is-switching");
    App.sound.channel();
    cancelAnimationFrame(noiseRaf); drawNoise();
    setTimeout(() => cb && cb(), 90);
    setTimeout(() => { cancelAnimationFrame(noiseRaf); screen.classList.remove("is-switching"); }, 600);
  };

  /* ---------------- 导航 ---------------- */
  const scroller = $("#screenScroll");
  const keys = $$(".key");
  const mobileLinks = $$("[data-mobile-go]");
  const mobileHeader = $(".device__top");
  App.mobileHeaderHeight = (work = false) => mobileHeader.offsetHeight + (work ? $(".wv__bar").offsetHeight : 0);
  App.mobileScrollTo = (el, work = false) => window.scrollTo({
    top: window.scrollY + el.getBoundingClientRect().top - App.mobileHeaderHeight(work) - (work ? 8 : 0), behavior: "auto",
  });
  const ORDER = keys.map((k) => ({ go: k.dataset.go, work: k.dataset.work || null }));
  const WORK_NAMES = { "01": "ZMIND", "02": "PROMPT BRIEF", "03": "LANYUN · 蓝耘", "04": "KAIHUA · 开化寻踪", "05": "SHOWER ENJOYMENT" };
  let chIndex = 0;
  let activeSection = "home";

  function setMobileActive(go) {
    activeSection = go;
    mobileLinks.forEach((link) => {
      if (link.dataset.mobileGo === go) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function setActive(idx) {
    keys.forEach((k, i) => k.classList.toggle("is-active", i === idx));
    chIndex = idx;
    if (ORDER[idx]) setMobileActive(ORDER[idx].go);
    App.setKnob && App.setKnob("knobCh", idx);
  }
  App.go = function (go, work = null, { silentSwitch = false, quiet = false, mobileY = null } = {}) {
    const target = document.getElementById(go);
    if (!target) return;
    const idx = ORDER.findIndex((o) => o.go === go && o.work === work);
    const jump = () => {
      if (App.isWorkOpen && App.isWorkOpen()) App.closeWork(true); // 从作品频道回到主屏
      if (compact.matches) {
        if (mobileY === null) App.mobileScrollTo(target);
        else window.scrollTo({ top: mobileY, behavior: "auto" });
        if (work) App.works?.focus(work);
        return;
      }
      scroller.style.scrollBehavior = "auto";
      scroller.scrollTop = target.offsetTop;
      scroller.style.scrollBehavior = "";
    };
    if (silentSwitch) jump(); else App.channelSwitch(jump);
    if (idx >= 0) setActive(idx);
    else setMobileActive(go);
    if (work) {
      if (!quiet) App.lcd.say(`CH ${work} · ${WORK_NAMES[work]}`, 2200, true);
      if (!compact.matches) setTimeout(() => App.works && App.works.focus(work), 160);
    }
  };
  /* 按第 i 个频道：作品键 → 打开作品详情；其它键 → 跳到对应板块 */
  App.activate = function (i) {
    const o = ORDER[i];
    if (o.work) App.openWork(o.work);
    else App.go(o.go);
  };
  App.setActiveWork = (id) => setActive(ORDER.findIndex((o) => o.work === id));
  keys.forEach((k, i) => {
    k.addEventListener("click", () => { App.sound.key(); App.activate(i); });
  });
  mobileLinks.forEach((link) => link.addEventListener("click", () => {
    App.go(link.dataset.mobileGo);
  }));
  // 页面里所有带 data-work 的链接（首页图标等）→ 打开作品
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-work]");
    if (!a) return;
    e.preventDefault();
    App.openWork(a.dataset.work);
  });
  // 键盘：← → 换台
  addEventListener("keydown", (e) => {
    if (document.body.classList.contains("is-loading")) return;
    if (e.target.closest && e.target.closest("input, textarea")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const n = (chIndex + (e.key === "ArrowRight" ? 1 : -1) + ORDER.length) % ORDER.length;
      keys[n].classList.add("is-press"); setTimeout(() => keys[n].classList.remove("is-press"), 120);
      App.sound.key(); App.activate(n);
    }
  });

  /* 滚动追踪：更新液晶屏、按键灯、进度条 */
  const prog = $("#screenProgress");
  scroller.addEventListener("scroll", () => {
    const max = scroller.scrollHeight - scroller.clientHeight;
    prog.style.height = (max > 0 ? (scroller.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });
  const io = new IntersectionObserver((ents) => {
    if (compact.matches) return;
    ents.forEach((en) => {
      if (!en.isIntersecting || App.isWorkOpen?.()) return;
      const v = en.target;
      setMobileActive(v.id);
      App.lcd.base(v.dataset.lcd || "");
      const cur = ORDER[chIndex];
      if (cur && cur.go === v.id) return; // 已经在这个板块（比如 works 下的 03），不改灯
      if (v.id === "works") { // 滚到目录但没选具体作品：灯全灭，换台旋钮停在 01
        keys.forEach((k) => k.classList.remove("is-active"));
        chIndex = ORDER.findIndex((o) => o.go === "works");
        App.setKnob("knobCh", chIndex);
        return;
      }
      const idx = ORDER.findIndex((o) => o.go === v.id);
      if (idx >= 0) setActive(idx);
    });
  }, { root: scroller, rootMargin: "-48% 0px -48% 0px", threshold: 0 });
  $$(".view").forEach((v) => io.observe(v));
  const sections = $$(".view", scroller);
  let navFrame = 0;
  addEventListener("portfolio-layoutchange", () => {
    if (App.isWorkOpen?.() || !document.body.classList.contains("is-booted")) return;
    const target = document.getElementById(activeSection);
    if (App.isCompact()) App.mobileScrollTo(target);
    else scroller.scrollTo({ top: target.offsetTop, behavior: "instant" });
  });
  addEventListener("scroll", () => {
    if (!compact.matches || App.isWorkOpen?.() || navFrame) return;
    navFrame = requestAnimationFrame(() => {
      navFrame = 0;
      if (App.isWorkOpen?.()) return;
      const y = mobileHeader.offsetHeight + 28;
      const visible = sections.findLast((section) => section.getBoundingClientRect().top <= y);
      if (visible) setMobileActive(visible.id);
    });
  }, { passive: true });

  /* ---------------- 旋钮 ---------------- */
  App.knobs = {};
  function makeKnob(id, { steps, range, onStep, onRelease }) {
    const el = document.getElementById(id);
    const stepDeg = range / (steps - 1);
    const startDeg = -range / 2;
    let angle = startDeg, value = 0, drag = null;
    const apply = () => (el.style.transform = `rotate(${angle}deg)`);
    const setValue = (v, animate = true) => {
      value = Math.max(0, Math.min(steps - 1, v));
      angle = startDeg + value * stepDeg;
      el.style.transition = animate ? "transform .35s cubic-bezier(.34,1.56,.64,1)" : "none";
      apply();
    };
    App.knobs[id] = { setValue, get value() { return value; } };
    const angOf = (e) => {
      const r = el.getBoundingClientRect();
      return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
    };
    el.addEventListener("pointerdown", (e) => {
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      drag = { a0: angOf(e), ang0: angle, last: value, moved: false };
      el.style.transition = "none";
    });
    el.addEventListener("pointermove", (e) => {
      if (!drag) return;
      let d = angOf(e) - drag.a0;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      if (Math.abs(d) > 3) drag.moved = true;
      angle = Math.max(startDeg, Math.min(-startDeg, drag.ang0 + d));
      apply();
      const v = Math.round((angle - startDeg) / stepDeg);
      if (v !== drag.last) { drag.last = v; App.sound.knob(); onStep && onStep(v); }
    });
    const end = () => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      const v = Math.round((angle - startDeg) / stepDeg);
      if (!moved) { // 点击：前进一档（到头回到 0）
        setValue((value + 1) % steps); App.sound.knob(); onRelease && onRelease(value);
      } else { setValue(v); onRelease && onRelease(value); }
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("wheel", (e) => {
      e.preventDefault();
      setValue(value + (e.deltaY > 0 ? 1 : -1)); App.sound.knob();
      clearTimeout(el._wt); el._wt = setTimeout(() => onRelease && onRelease(value), 260);
    }, { passive: false });
    setValue(0, false);
  }
  App.setKnob = (id, v) => App.knobs[id] && App.knobs[id].setValue(v);

  makeKnob("knobCh", {
    steps: ORDER.length, range: 270,
    onStep: (v) => App.lcd.say(`CH ${String(v).padStart(2, "0")} → ${keys[v].title}`, 1200),
    onRelease: (v) => { if (v !== chIndex) App.activate(v); },
  });
  const mobileMode = $("#mobileMode");
  function applyMode(v) {
    const night = v === 1;
    document.documentElement.dataset.mode = night ? "night" : "pink";
    mobileMode.setAttribute("aria-pressed", String(night));
    App.lcd.say(night ? "MODE · NIGHT 夜间" : "MODE · PINK 粉色", 1600, true);
    App.bird && App.bird.recolor();
  }
  makeKnob("knobMode", { steps: 2, range: 90, onRelease: applyMode });
  mobileMode.addEventListener("click", () => {
    const value = document.documentElement.dataset.mode === "night" ? 0 : 1;
    App.setKnob("knobMode", value);
    applyMode(value);
  });

  /* ---------------- 音效开关 ---------------- */
  const snd = $("#sndToggle");
  const mobileSound = $("#mobileSound");
  if (compact.matches || App.isPhone()) {
    App.sound.on = false;
    mobileSound.setAttribute("aria-pressed", "false");
    snd.setAttribute("aria-pressed", "false");
  }
  mobileSound.addEventListener("click", () => snd.click());
  snd.addEventListener("click", () => {
    if (!compact.matches) App.sound.unlock();
    App.sound.on = !App.sound.on;
    snd.setAttribute("aria-pressed", App.sound.on);
    mobileSound.setAttribute("aria-pressed", App.sound.on);
    App.lcd.say(App.sound.on ? "SOUND · ON" : "SOUND · MUTED", 1400);
    if (App.sound.on) App.sound.ok();
  });

  /* ---------------- 一键复制 ---------------- */
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (err) {
      const t = document.createElement("textarea"); t.value = b.dataset.copy; document.body.append(t); t.select(); document.execCommand("copy"); t.remove();
    }
    App.sound.ok();
    App.lcd.say("COPIED ✓ " + b.dataset.copy, 2200, true);
  });

  /* ---------------- 彩蛋 ---------------- */
  const egg = $("#egg"), eggText = $("#eggText");
  App.egg = function () {
    const faces = ["(ฅ'ω'ฅ)", "=^ω^=", "(〃'▽'〃)", "<swallow/>", "(•ᴗ•)", "♡", "render();", "徐祯焕", "(=^･ｪ･^=)"];
    let s = ""; for (let i = 0; i < 900; i++) s += faces[(Math.random() * faces.length) | 0] + " ";
    eggText.textContent = "";
    egg.classList.add("is-on");
    App.sound.power();
    App.lcd.say("!! OVERHEAT 99.9°C !!", 3000, true);
    let i = 0;
    const fill = () => { if (!egg.classList.contains("is-on")) return; i += 60; eggText.textContent = s.slice(0, i); if (i < s.length) requestAnimationFrame(fill); };
    fill();
  };
  egg.addEventListener("click", () => { egg.classList.remove("is-on"); App.lcd.say("COOLING DOWN · 36.8°C", 1800); });
})();
