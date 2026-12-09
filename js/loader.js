/* 加载与开机：发光点 → 终端自检（真实预加载素材）→ 拉线开机 → CRT 亮屏 */
(function () {
  const App = window.App;
  const loader = document.getElementById("loader");
  const dot = document.getElementById("loaderDot");
  const mobilePower = document.getElementById("mobilePower");
  const term = document.getElementById("loaderTerm");
  const line = document.getElementById("cordLine");
  const sleep = App.sleep;

  // 首屏和目录需要的图片：手写字 + 5 张粉色调缩略图 + 网点肖像（彩色图按需加载）
  const ASSETS = App.isPhone() ? ["assets/mobile/lettering.png"] :
    ["assets/lettering.png", "assets/portrait-ht.png", ...[1, 2, 3, 4, 5].map((i) => `assets/works/t${i}.webp`)];
  const preload = (src) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = src; });

  let ready = false, powered = false, pull = 0, drag = null;

  // 拉绳：从屏幕顶端连到光点
  function drawCord() {
    const r = dot.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    line.setAttribute("x1", x); line.setAttribute("y1", 0);
    line.setAttribute("x2", x); line.setAttribute("y2", ready ? y - 10 : 0);
  }
  function setPull(v, animate) {
    pull = v;
    dot.style.transition = animate ? "transform .6s cubic-bezier(.34,1.56,.64,1)" : "none";
    dot.style.transform = `translateY(${v}px)`;
    if (animate) { const t0 = performance.now(); (function f() { drawCord(); if (performance.now() - t0 < 650) requestAnimationFrame(f); })(); }
    else drawCord();
  }

  async function bootLog() {
    const phone = App.isPhone();
    const mediaLabel = phone ? "load lettering ..............." : "load works[05] ...............";
    const out = [];
    const write = (html) => { out.push(html); term.innerHTML = out.join("\n"); };
    const rewrite = (html) => { out[out.length - 1] = html; term.innerHTML = out.join("\n"); };
    await sleep(500);
    write('<span class="hl">RI-2026</span> render instrument · boot sequence');
    await sleep(260);
    write("&gt; mount ./portfolio ............ ");
    await sleep(240); rewrite("&gt; mount ./portfolio ............ <span class='ok'>ok</span>");
    write("&gt; load swallow.bmp ............. ");
    await App.bird.ready; await sleep(160);
    rewrite("&gt; load swallow.bmp ............. <span class='ok'>ok</span>");
    write(`&gt; ${mediaLabel} 0/${ASSETS.length}`);
    let n = 0, counting = true;
    const assetsReady = Promise.all(ASSETS.map((a) => preload(a).then(() => {
      n++;
      if (counting) rewrite(`&gt; ${mediaLabel} ${n}/${ASSETS.length}`);
    })));
    if (phone) await Promise.race([assetsReady, sleep(300)]);
    else await assetsReady;
    counting = false;
    rewrite(`&gt; ${mediaLabel} ${n === ASSETS.length ? "<span class='ok'>ok</span>" : "loading"}`);
    await sleep(200);
    write('&gt; render( <span class="hl">"徐祯焕的作品集"</span>, style = <span class="hl">"ascii · halftone"</span> )');
    write("");
    for (let i = 0; i <= 10; i++) {
      rewrite(`<span class="bar">[${"#".repeat(i)}${".".repeat(10 - i)}]</span> ${i * 10}% rendered`);
      App.sound.tick(0.4);
      await sleep(70 + Math.random() * 60);
    }
    write("&gt; standby · 等待开机");
  }

  function onReady(autostart = false) {
    ready = true;
    loader.classList.add("is-ready");
    mobilePower.disabled = false;
    setPull(0, true);
    // 10 秒没操作就自动"拉"一下
    if (!autostart) setTimeout(() => { if (!powered && !drag) autoPull(); }, 10000);
  }

  function schedulePortraitBoot() {
    if (powered) return;
    if (document.hidden) {
      document.addEventListener("visibilitychange", schedulePortraitBoot, { once: true });
      return;
    }
    setTimeout(() => {
      if (document.hidden || drag) schedulePortraitBoot();
      else powerOn();
    }, 480);
  }

  async function autoPull() {
    if (powered) return;
    setPull(140, true);
    await sleep(380);
    powerOn();
  }

  async function powerOn() {
    if (powered) return;
    powered = true;
    mobilePower.disabled = true;
    const compact = App.isCompact();
    const reducedOnPhone = (compact || App.isPhone()) && App.reduced;
    const softIntro = reducedOnPhone && compact && loader.classList.contains("is-portrait-start");
    if (!compact) App.sound.unlock();
    App.sound.power();
    if (!compact && !reducedOnPhone) {
      setPull(-40, true); // 线弹回
      await sleep(120);
    }
    loader.classList.add("is-on");
    if (!reducedOnPhone || softIntro) await sleep(softIntro ? 400 : 620);
    document.body.classList.remove("is-loading");
    App.boot({ animate: !reducedOnPhone && (!compact || App.isPhone()) });
    if (!reducedOnPhone || softIntro) await sleep(300);
    loader.classList.add("is-gone");
  }

  // 拖拽光点
  dot.addEventListener("pointerdown", (e) => {
    if (!ready || powered) return;
    App.sound.unlock();
    try { dot.setPointerCapture(e.pointerId); } catch (err) {}
    drag = { y0: e.clientY, moved: false };
    dot.classList.add("is-drag");
  });
  dot.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const d = Math.max(0, e.clientY - drag.y0);
    if (d > 4) drag.moved = true;
    const v = d < 120 ? d : 120 + (d - 120) * 0.35; // 越拉越紧
    setPull(v, false);
    if ((v / 12 | 0) !== ((pull - 1) / 12 | 0)) App.sound.tick(0.6);
  });
  const release = () => {
    if (!drag) return;
    const moved = drag.moved; drag = null;
    dot.classList.remove("is-drag");
    if (!moved) return autoPull();   // 只是点击：帮你拉
    if (pull > 100) powerOn();
    else setPull(0, true);           // 没拉够：弹回去
  };
  dot.addEventListener("pointerup", release);
  dot.addEventListener("pointercancel", release);
  mobilePower.addEventListener("click", powerOn);
  addEventListener("keydown", (e) => {
    if (ready && !powered && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); autoPull(); }
  });
  addEventListener("resize", drawCord);

  App.startLoader = async function () {
    // 开发调试：网址带 ?skip 直接进入
    if (/[?&]skip/.test(location.search)) {
      loader.classList.add("is-gone");
      document.body.classList.remove("is-loading");
      if (App.isPhone() || App.isCompact()) { App.boot({ animate: false }); return; }
      await App.bird.ready; App.boot(); return;
    }
    drawCord();
    if (App.isCompact()) {
      term.textContent = "RI-2026 · 作品集";
      const autostart = App.isPhone();
      if (autostart) loader.classList.add("is-portrait-start");
      onReady(autostart);
      if (autostart) schedulePortraitBoot();
      return;
    }
    await bootLog();
    onReady();
  };
})();
