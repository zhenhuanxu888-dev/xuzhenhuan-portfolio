/* 加载与开机：发光点 → 终端自检（真实预加载素材）→ 拉线开机 → CRT 亮屏 */
(function () {
  const App = window.App;
  const loader = document.getElementById("loader");
  const dot = document.getElementById("loaderDot");
  const term = document.getElementById("loaderTerm");
  const line = document.getElementById("cordLine");
  const sleep = App.sleep;

  // 首屏和目录需要的图片：手写字 + 5 张粉色调缩略图 + 网点肖像（彩色图按需加载）
  const ASSETS = ["assets/lettering.png", "assets/portrait-ht.png", ...[1, 2, 3, 4, 5].map((i) => `assets/works/t${i}.webp`)];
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
    const out = [];
    const render = () => {
      term.innerHTML = out.join("\n");
      if (phone) term.scrollTop = term.scrollHeight;
    };
    const write = (html) => { out.push(html); render(); };
    const rewrite = (html) => { out[out.length - 1] = html; render(); };
    await sleep(500);
    write('<span class="hl">RI-2026</span> render instrument · boot sequence');
    await sleep(260);
    write("&gt; mount ./portfolio ............ ");
    await sleep(240); rewrite("&gt; mount ./portfolio ............ <span class='ok'>ok</span>");
    write("&gt; load swallow.bmp ............. ");
    await App.bird.ready; await sleep(160);
    rewrite("&gt; load swallow.bmp ............. <span class='ok'>ok</span>");
    const total = phone ? 1 : ASSETS.length;
    write(`&gt; load works[05] ............... 0/${total}`);
    let n = 0, counting = true;
    const report = () => {
      n++;
      if (counting) rewrite(`&gt; load works[05] ............... ${n}/${total}`);
    };
    if (phone) {
      const lettering = document.querySelector(".home__letter img");
      if (lettering.naturalWidth) report();
      else if (lettering.decode) await Promise.race([lettering.decode().then(report, () => {}), sleep(300)]);
    } else {
      await Promise.all(ASSETS.map((asset) => preload(asset).then(report)));
    }
    counting = false;
    rewrite(`&gt; load works[05] ............... ${n === total ? "<span class='ok'>ok</span>" : "loading"}`);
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

  function onReady() {
    ready = true;
    loader.classList.add("is-ready");
    setPull(0, true);
    // 10 秒没操作就自动"拉"一下
    setTimeout(() => { if (!powered && !drag && (!App.isPhone() || !document.hidden)) autoPull(); }, 10000);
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
    App.sound.unlock(); App.sound.power();
    setPull(-40, true); // 线弹回
    await sleep(120);
    loader.classList.add("is-on");
    await sleep(620);
    document.body.classList.remove("is-loading");
    App.boot({ animate: App.isPhone() ? !App.reduced : !App.isCompact() });
    await sleep(300);
    loader.classList.add("is-gone");
  }

  // 拖拽光点
  dot.addEventListener("pointerdown", (e) => {
    if (!ready || powered || drag) return;
    App.sound.unlock();
    try { dot.setPointerCapture(e.pointerId); } catch (err) {}
    drag = { id: e.pointerId, y0: e.clientY, moved: false };
    dot.classList.add("is-drag");
  });
  dot.addEventListener("pointermove", (e) => {
    if (drag?.id !== e.pointerId) return;
    const d = Math.max(0, e.clientY - drag.y0);
    if (d > 4) drag.moved = true;
    const v = d < 120 ? d : 120 + (d - 120) * 0.35; // 越拉越紧
    setPull(v, false);
    if ((v / 12 | 0) !== ((pull - 1) / 12 | 0)) App.sound.tick(0.6);
  });
  const release = (e) => {
    if (drag?.id !== e.pointerId) return;
    const moved = drag.moved; drag = null;
    dot.classList.remove("is-drag");
    if (e.type === "pointercancel" && e.pointerType === "touch") { setPull(0, true); return; }
    if (!moved) return autoPull();   // 只是点击：帮你拉
    if (pull > 100) powerOn();
    else setPull(0, true);           // 没拉够：弹回去
  };
  dot.addEventListener("pointerup", release);
  dot.addEventListener("pointercancel", release);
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
    await bootLog();
    onReady();
  };
})();
