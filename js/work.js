/* 作品详情"频道"：在仪器屏幕里换台打开某个作品
   - 每个作品在 js/works/*.js 中注册：App.registerWork(id, { theme, title, html(), mount(root) })
   - 通用组件：原型播放器 [data-proto]、前后对比 [data-compare]、看大图 [data-zoom]、章节导航 [data-chapter] */
(function () {
  const App = window.App;
  const { $, $$ } = App;
  const wv = $("#workView"), body = $("#wvBody"), scroller = $("#wvScroll");
  const nav = $("#wvNav"), title = $("#wvTitle"), prog = $("#wvProgress");
  const mainScroll = $("#screenScroll"), chapterButton = $("#wvChapters");
  const PAGES = (App.WORK_PAGES = {});
  let current = null, revealObserver, cancelChapterRestore;
  let mobileReturn = null, chapters = [], activeChapter = null, mobileChapter = null;
  // 元素在作品频道滚动容器里的位置
  const topOf = (el) => el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
  App.scrollToWorkContent = (el, desktopOffset = 70, behavior = "smooth") => {
    if (App.isCompact()) App.mobileScrollTo(el, true);
    else scroller.scrollTo({ top: topOf(el) - desktopOffset, behavior });
  };

  App.registerWork = (id, page) => (PAGES[id] = page);
  App.isWorkOpen = () => !!current;

  /* ---------- 打开 / 关闭 ---------- */
  App.openWork = function (id, { proto, entry } = {}) {
    const page = PAGES[id];
    const w = App.WORKS[id];
    if (!page) { // 还没做的作品：留在目录，提示
      App.sound.key();
      App.lcd.say(`CH ${id} · ${w.name.toUpperCase()} · 详情页制作中`, 2600, true);
      if (current) close(true);
      App.go("works", id, { quiet: true });
      return;
    }
    App.sound.key();
    App.channelSwitch(() => {
      if (!current && App.isCompact()) {
        const rect = $("#works").getBoundingClientRect();
        const y = App.mobileHeaderHeight() + 24;
        mobileReturn = rect.top <= y && rect.bottom > y ? window.scrollY : null;
      }
      revealObserver?.disconnect();
      cancelChapterRestore?.();
      current = id;
      stopProtos();
      mainScroll.inert = true;
      document.body.classList.add("is-work-open");
      wv.dataset.theme = page.theme;
      wv.dataset.sub = "";
      title.innerHTML = `<b>CH ${id}</b> ${w.name}`;
      body.innerHTML = page.html() + footer(id);
      wv.hidden = false;
      if (App.isCompact()) window.scrollTo({ top: 0, behavior: "auto" });
      else scroller.scrollTop = 0;
      buildNav();
      mountCommon(body);
      page.mount && page.mount(body);
      if (proto) {
        const host = $$("[data-proto]", body).find((el) => el.dataset.proto === proto);
        if (host) {
          host.selectEntry(entry);
          App.scrollToWorkContent(host, 16, "instant");
        }
      }
      App.lcd.base(`CH ${id} · ${w.name.toUpperCase()} · READING`);
      App.lcd.say(`CH ${id} · ${w.name.toUpperCase()} · SIGNAL LOCKED`, 1800, true);
      App.setActiveWork && App.setActiveWork(id);
    });
  };
  function close(silent, onClosed) {
    if (!current) return;
    const id = current;
    const done = () => {
      setChaptersOpen(false);
      mainScroll.inert = false;
      chapIO?.disconnect();
      revealObserver?.disconnect();
      cancelChapterRestore?.();
      wv.hidden = true; body.innerHTML = ""; current = null;
      document.body.classList.remove("is-work-open");
      chapters = [];
      stopProtos();
      App.lcd.base("LS ./WORKS · 作品目录");
      onClosed?.(id);
    };
    if (silent) done(); else { App.sound.key(); App.channelSwitch(done); }
    return id;
  }
  App.closeWork = close;
  $("#wvBack").addEventListener("click", () => {
    if (App.isPhone() || App.isCompact()) {
      close(false, (id) => App.go("works", id, { silentSwitch: true, mobileY: mobileReturn }));
      return;
    }
    const id = close();
    setTimeout(() => App.go("works", id, { silentSwitch: true }), 120);
  });
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !current || $(".proto.is-max") || $("#lightbox.is-on")) return;
    if (chapterButton.getAttribute("aria-expanded") === "true") setChaptersOpen(false, true);
    else $("#wvBack").click();
  });
  $$("[data-wv-step]").forEach((b) => b.addEventListener("click", () => step(+b.dataset.wvStep)));
  function step(dir) {
    const ids = Object.keys(App.WORKS);
    let i = ids.indexOf(current);
    i = (i + dir + ids.length) % ids.length;
    App.openWork(ids[i]);
  }

  function footer(id) {
    const ids = Object.keys(App.WORKS);
    // 下一个"已上线详情页"的作品（还没做的先跳过）
    let k = ids.indexOf(id), next = id;
    for (let n = 0; n < ids.length; n++) { k = (k + 1) % ids.length; if (PAGES[ids[k]]) { next = ids[k]; break; } }
    const n = App.WORKS[next];
    return `
    <footer class="wv-end">
      <p class="wv-end__eof">&gt; EOF · ${App.WORKS[id].name} <span>✓ rendered</span></p>
      <button class="wv-next" data-open-work="${next}">
        <span class="wv-next__k">NEXT · CH ${next}</span>
        <span class="wv-next__icon">${App.icon(next, { grid: false })}</span>
        <span class="wv-next__name">${n.name}</span>
        <span class="wv-next__sub">${n.sub}</span>
      </button>
      <button class="btn-line" data-close-work>← 返回作品目录</button>
    </footer>`;
  }
  body.addEventListener("click", (e) => {
    const o = e.target.closest("[data-open-work]");
    if (o) return App.openWork(o.dataset.openWork);
    if (e.target.closest("[data-close-work]")) $("#wvBack").click();
  });

  /* ---------- 章节导航 + 进度 ---------- */
  function setChaptersOpen(open, restoreFocus = false) {
    chapterButton.setAttribute("aria-expanded", String(open));
    chapterButton.parentElement.classList.toggle("is-chapters", open);
    if (open) {
      const active = $("button.is-on", nav);
      if (active) nav.scrollTop = active.offsetTop - nav.clientHeight / 3;
    } else if (restoreFocus && App.isCompact()) chapterButton.focus({ preventScroll: true });
  }
  chapterButton.addEventListener("click", () => setChaptersOpen(chapterButton.getAttribute("aria-expanded") !== "true"));
  wv.addEventListener("pointerdown", (e) => {
    if (!chapterButton.parentElement.contains(e.target)) setChaptersOpen(false);
  });
  let chapIO = null;
  function markChapter(section) {
    activeChapter = section;
    const i = chapters.indexOf(section);
    $$("button", nav).forEach((b, k) => {
      b.classList.toggle("is-on", k === i);
      if (k === i) b.setAttribute("aria-current", "location");
      else b.removeAttribute("aria-current");
    });
    const on = $(`button[data-i="${i}"]`, nav);
    if (on && !App.isCompact()) on.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    if (section) App.lcd.base(`CH ${current} · ${String(i + 1).padStart(2, "0")} ${section.dataset.chapter}`);
    wv.dataset.sub = section?.closest("[data-sub]")?.dataset.sub || "";
  }
  function buildNav() {
    setChaptersOpen(false);
    chapters = $$("[data-chapter]", body);
    activeChapter = mobileChapter = null;
    nav.innerHTML = chapters.map((c, i) => `<button data-i="${i}"><b>${String(i + 1).padStart(2, "0")}</b>${c.dataset.chapter}</button>`).join("");
    $$("button", nav).forEach((b) => b.addEventListener("click", () => {
      App.sound.tick(1);
      setChaptersOpen(false, true);
      App.scrollToWorkContent(chapters[+b.dataset.i]);
      if (App.isCompact()) updateMobileWork();
    }));
    chapIO && chapIO.disconnect();
    chapIO = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting && !App.isCompact()) markChapter(en.target);
    }), { root: scroller, rootMargin: "-40% 0px -55% 0px" });
    chapters.forEach((c) => chapIO.observe(c));
    if (App.isCompact()) updateMobileWork();
  }
  function updateMobileWork() {
    if (!App.isCompact()) return;
    const edge = App.mobileHeaderHeight(true) + 32;
    const section = [...chapters].reverse().find((c) => c.getBoundingClientRect().top <= edge) || null;
    if (section !== mobileChapter) { mobileChapter = section; markChapter(section); }
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + "%";
  }
  addEventListener("portfolio-layoutchange", () => {
    cancelChapterRestore?.();
    if (!current) return;
    setChaptersOpen(false);
    if (activeChapter) {
      const chapter = activeChapter;
      const align = () => App.scrollToWorkContent(chapter, 0, "instant");
      align();
      // 旋转后图片与文字可能继续重排，用户开始操作时立即交还滚动控制。
      const resize = new ResizeObserver(align);
      resize.observe(body);
      resize.observe(scroller);
      const controller = new AbortController();
      const stop = () => controller.abort();
      const finish = setTimeout(stop, 900);
      cancelChapterRestore = stop;
      ["pointerdown", "touchstart", "wheel", "keydown"].forEach((event) => {
        addEventListener(event, stop, { passive: true, signal: controller.signal });
      });
      controller.signal.addEventListener("abort", () => {
        clearTimeout(finish);
        resize.disconnect();
        cancelChapterRestore = null;
      }, { once: true });
    }
    else if (App.isCompact()) window.scrollTo({ top: 0, behavior: "instant" });
    else scroller.scrollTo({ top: 0, behavior: "instant" });
    if (App.isCompact()) updateMobileWork();
  });
  let scrollFrame = 0;
  addEventListener("scroll", () => {
    if (!current || !App.isCompact() || scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      if (current) updateMobileWork();
    });
  }, { passive: true });
  scroller.addEventListener("scroll", () => {
    const max = scroller.scrollHeight - scroller.clientHeight;
    prog.style.width = (max > 0 ? (scroller.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  /* ---------- 通用组件挂载 ---------- */
  function mountCommon(root) {
    App.mobileImages?.prepare(root);
    const phone = App.isPhone();
    if (App.isCompact() && (!phone || App.reduced)) {
      $$("[data-reveal]", root).forEach((el) => el.classList.add("is-in"));
      $$("[data-count]", root).forEach((el) => { el.textContent = `${el.dataset.count}${el.dataset.suf || ""}`; });
    } else {
      // 手机页面旋转时，视口观察器继续跟踪原有内容。
      const io = new IntersectionObserver((ents) => {
        let k = 0;
        ents.forEach((e) => {
          if (!e.isIntersecting || !e.target.isConnected) return;
          e.target.style.setProperty("--rd", ((phone ? Math.min(k, 3) : k) * 0.08).toFixed(2) + "s");
          k++;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
          const t = e.target.querySelector("[data-scramble]");
          if (t) App.scramble(t, t.textContent, { duration: 800 });
          e.target.querySelectorAll("[data-count]").forEach(countUp);
        });
      }, { root: phone ? null : scroller, threshold: phone ? 0 : 0.12 });
      revealObserver = io;
      $$("[data-reveal]", root).forEach((el) => io.observe(el));
    }
    $$("[data-proto]", root).forEach(mountProto);
    $$("[data-compare]", root).forEach(mountCompare);
  }
  function countUp(b) {
    const to = +b.dataset.count, suf = b.dataset.suf || "", t0 = performance.now(), dur = 1000;
    (function f(now) {
      const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
      b.textContent = Math.round(to * e) + suf;
      if (t < 1) requestAnimationFrame(f);
    })(t0);
  }

  /* ---------- 看大图 ---------- */
  const lb = $("#lightbox"), lbImg = lb.querySelector("img"), lbCap = lb.querySelector("p");
  const lbZoom = $("#lightboxZoom"), lbClose = $("#lightboxClose");
  let lbFocus;
  function setImageZoom(on) {
    lb.classList.toggle("is-zoomed", on);
    lbZoom.setAttribute("aria-pressed", String(on));
    lbZoom.textContent = on ? "适合屏幕" : "放大";
    if (!on) lb.scrollLeft = 0;
  }
  function closeImage() {
    lb.classList.remove("is-on");
    lb.setAttribute("aria-hidden", "true");
    setImageZoom(false);
    if (lbFocus && lbFocus !== document.body) lbFocus.focus({ preventScroll: true });
  }
  lbClose.addEventListener("click", closeImage);
  lbZoom.addEventListener("click", () => setImageZoom(!lb.classList.contains("is-zoomed")));
  document.addEventListener("click", (e) => {
    const z = e.target.closest("[data-zoom]");
    if (!z) return;
    const img = z.tagName === "IMG" ? z : z.querySelector("img");
    const source = z.dataset.zoom || img.src;
    lbCap.textContent = z.dataset.cap || img.alt || "";
    lbImg.alt = lbCap.textContent;
    if (App.isCompact() || App.isPhone()) App.mobileImages.set(lbImg, source, { eager: true, original: true });
    else lbImg.src = source;
    lbFocus = document.activeElement;
    lb.setAttribute("aria-hidden", "false");
    setImageZoom(false);
    lb.classList.add("is-on"); lb.scrollTop = 0;
    if (App.isCompact()) lbClose.focus({ preventScroll: true });
    App.sound.ok();
    App.lcd.say("ZOOM · 点击任意处关闭", 1500);
  });
  lb.addEventListener("click", (e) => { if (!App.isCompact() || e.target === lb) closeImage(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && lb.classList.contains("is-on")) closeImage(); });

  /* ---------- 前后对比滑块 ---------- */
  function mountCompare(el) {
    const set = (x) => {
      const r = el.getBoundingClientRect();
      const p = Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100));
      el.style.setProperty("--p", p + "%");
    };
    let drag = false;
    el.addEventListener("pointerdown", (e) => { drag = true; try { el.setPointerCapture(e.pointerId); } catch (_) {} set(e.clientX); });
    el.addEventListener("pointermove", (e) => { if (drag || e.pointerType === "mouse") set(e.clientX); });
    el.addEventListener("pointerup", () => (drag = false));
    el.addEventListener("pointercancel", () => (drag = false));
    el.addEventListener("pointerleave", () => { if (!drag) el.style.setProperty("--p", "50%"); });
  }

  /* ---------- 原型播放器 ---------- */
  const PROTOS = (App.PROTOS = {});
  App.defineProto = (key, cfg) => (PROTOS[key] = cfg);
  const players = new Set();
  function stopProtos() {
    players.forEach((dispose) => dispose());
    players.clear();
    document.body.classList.remove("in-frame");
  }

  function mountProto(host) {
    const cfg = PROTOS[host.dataset.proto];
    if (!cfg) return;
    const phone = App.isPhone() || App.isCompact();
    let sel = 0, frame = null;
    const DW = cfg.width || 1280, DH = cfg.height || 800;
    host.classList.add("proto");
    host.innerHTML = `<dialog class="proto__player" aria-label="${cfg.title}">
      <div class="proto__chrome">
        <span class="proto__dots"><i></i><i></i><i></i></span>
        <span class="proto__url">prototypes/<b>${cfg.file}</b>.html<em></em></span>
        <span class="proto__tools">
          <button data-act="reset" title="重新开始">↻ 重来</button>
          <button data-act="max" title="全屏体验">⤢ 全屏</button>
          <a data-act="open" target="_blank" rel="noopener" title="新窗口打开">↗ 新窗口</a>
        </span>
      </div>
      ${cfg.entries.length > 1 ? `<div class="proto__tabs">${cfg.entries.map((en, i) => `<button data-i="${i}">${String(i + 1).padStart(2, "0")} ${en[1]}</button>`).join("")}</div>` : ""}
      <p class="proto__tip"></p>
      <div class="proto__stage">
        <div class="proto__cover">
          ${cfg.poster ? `<img src="${cfg.poster}" alt="" loading="lazy" />` : ""}
          <div class="proto__cover-copy">
            <span class="proto__live">● PROTOTYPE · 可交互</span>
            <strong>${cfg.title}</strong>
            <p>${cfg.intro}</p>
            <button class="btn-solid" data-act="start">${phone ? "打开原型" : "启动原型"} ▶</button>
          </div>
        </div>
      </div>
      <p class="proto__note">原型中的数据、AI 回复与发布结果均为示例，不连接真实业务。</p></dialog>`;
    const stage = $(".proto__stage", host), tip = $(".proto__tip", host);
    const player = $(".proto__player", host), maxButton = $('[data-act="max"]', host);
    if (phone) $(".proto__tools", host).hidden = true;
    const canvas = document.createElement("div");
    canvas.className = "proto__canvas";
    const url = () => `prototypes/${cfg.file}.html${cfg.entries[sel][0] ? "?entry=" + cfg.entries[sel][0] : ""}`;
    function openPhonePrototype() {
      const link = new URL(url(), location.href);
      link.searchParams.set("returnWork", current);
      link.searchParams.set("returnProto", host.dataset.proto);
      location.assign(link);
    }
    function update() {
      tip.innerHTML = `<b>${String(sel + 1).padStart(2, "0")} / ${String(cfg.entries.length).padStart(2, "0")}</b> ${cfg.entries[sel][2]}`;
      $(".proto__url em", host).textContent = cfg.entries[sel][0] ? "?entry=" + cfg.entries[sel][0] : "";
      $("[data-act=open]", host).href = url();
      $$(".proto__tabs button", host).forEach((b, i) => {
        b.classList.toggle("is-on", i === sel);
        b.setAttribute("aria-pressed", String(i === sel));
      });
    }
    function fit() {
      if (!frame) return;
      if (player.open) stage.style.height = "";
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      let s = Math.min(1, w / DW);
      if (player.open) s = Math.min(s, h / DH);
      frame.style.width = `${DW}px`;
      frame.style.height = `${DH}px`;
      frame.style.transform = `scale(${s})`;
      canvas.style.width = `${DW * s}px`;
      canvas.style.height = `${DH * s}px`;
      if (!player.open) stage.style.height = `${DH * s}px`;
    }
    function start() {
      frame && frame.remove();
      frame = document.createElement("iframe");
      frame.title = `${cfg.title} · ${cfg.entries[sel][1]}`;
      frame.setAttribute("sandbox", "allow-scripts allow-modals allow-forms");
      frame.src = url();
      frame.addEventListener("mouseenter", () => document.body.classList.add("in-frame"));
      frame.addEventListener("mouseleave", () => document.body.classList.remove("in-frame"));
      canvas.replaceChildren(frame);
      stage.replaceChildren(canvas);
      stage.scrollLeft = stage.scrollTop = 0;
      host.classList.add("is-live");
      fit();
      App.lcd.say(`PROTO · ${cfg.entries[sel][1]} · LOADING`, 1600);
      frame.addEventListener("load", () => App.lcd.say(`PROTO · ${cfg.entries[sel][1]} · READY`, 1600));
    }
    function expand() {
      host.style.minHeight = `${host.offsetHeight}px`;
      host.classList.add("is-max");
      player.showModal();
      maxButton.textContent = "⤡ 退出全屏";
      requestAnimationFrame(fit);
      App.lcd.say("PROTO · FULLSCREEN · ESC 退出", 1600);
    }
    host.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act], .proto__tabs button");
      if (!b) return;
      if (b.dataset.i !== undefined) {
        sel = +b.dataset.i;
        update(); App.sound.key();
        if (!phone) start();
        return;
      }
      const act = b.dataset.act;
      if (act === "start" || act === "reset") {
        App.sound.key();
        if (phone) openPhonePrototype();
        else start();
      }
      if (act === "max") {
        App.sound.key();
        if (player.open) { player.close(); return; }
        expand();
        if (!frame) start();
      }
    });
    player.addEventListener("close", () => {
      host.classList.remove("is-max");
      host.style.minHeight = "";
      maxButton.textContent = "⤢ 全屏";
      requestAnimationFrame(fit);
    });
    player.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && player.open) { e.preventDefault(); player.close(); }
    });
    const resize = new ResizeObserver(fit);
    resize.observe(stage);
    players.add(() => {
      resize.disconnect();
      if (player.open) player.close();
      frame?.remove();
      frame = null;
    });
    host.selectEntry = (entryKey) => {
      const i = cfg.entries.findIndex((en) => en[0] === entryKey);
      if (i >= 0) sel = i;
      update();
    };
    host.startAt = (entryKey) => { // 外部调用：直接跳到某个场景
      host.selectEntry(entryKey);
      if (!phone) start();
      App.scrollToWorkContent(host, 90);
    };
    update();
  }
})();
