/* 关于 / 联系 两个板块的交互 + 全站"滚动出现" */
(function () {
  const App = window.App;
  const { $, $$ } = App;
  const scroller = $("#screenScroll");
  const phone = App.isPhone();

  /* ---------- 滚动出现：同一批进入视口的元素依次错开 ---------- */
  const revealIO = new IntersectionObserver((ents) => {
    if (App.isCompact() && (!phone || App.reduced)) return;
    let k = 0;
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.style.setProperty("--rd", ((phone ? Math.min(k, 3) : k) * 0.09).toFixed(2) + "s");
      k++;
      el.classList.add("is-in");
      revealIO.unobserve(el);
      // 板块标题：乱码解码
      const t = el.querySelector(".sec-title [data-scramble]");
      if (t) setTimeout(() => App.scramble(t, t.textContent, { duration: 900 }), 150);
    });
  }, { root: phone ? null : scroller, threshold: phone ? 0 : 0.12 });
  $$("[data-reveal]").forEach((el) => revealIO.observe(el));

  /* ---------- 肖像：圆形"显影镜头" ---------- */
  const pt = $("#portrait"), hint = $("#lensHint");
  const touch = matchMedia("(pointer: coarse)").matches;
  const HINT = touch ? "· 点击显影" : "· 移动鼠标显影，点击全部显影";
  if (hint) hint.textContent = HINT;
  if (pt) {
    const photo = $(".portrait__photo", pt);
    const loadPhoto = () => {
      if (!photo.dataset.src) return;
      App.mobileImages.set(photo, photo.dataset.src, { eager: true });
      delete photo.dataset.src;
    };
    const setPos = (e) => {
      const r = pt.getBoundingClientRect();
      pt.style.setProperty("--lx", ((e.clientX - r.left) / r.width) * 100 + "%");
      pt.style.setProperty("--ly", ((e.clientY - r.top) / r.height) * 100 + "%");
      pt.style.setProperty("--lr", Math.round(r.width * 0.24) + "px");
    };
    pt.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      loadPhoto();
      setPos(e); pt.classList.add("is-lens");
      App.lcd.say("LENS · 显影中", 1400);
    });
    pt.addEventListener("pointermove", (e) => e.pointerType === "mouse" && setPos(e));
    pt.addEventListener("pointerleave", () => pt.classList.remove("is-lens"));
    pt.addEventListener("click", (e) => {
      loadPhoto();
      setPos(e);
      const full = pt.classList.toggle("is-full");
      App.sound.ok();
      App.lcd.say(full ? "PHOTO · DEVELOPED 100%" : "PHOTO · HALFTONE", 1600, true);
      hint.textContent = full ? "· 再点一次恢复网点" : HINT;
    });
  }

  /* ---------- 经历 / 荣誉里关联到作品的条目 ---------- */
  $$("[data-work-link]").forEach((li) => {
    li.addEventListener("click", () => { App.sound.key(); App.go("works", li.dataset.workLink); });
  });

  /* ---------- 工具标签：液晶屏播报 ---------- */
  $$("#tools span").forEach((s) => s.addEventListener("mouseenter", () => {
    App.sound.hover();
    App.lcd.say(`TOOL · ${s.textContent}${s.classList.contains("ai") ? " · AI" : ""}`, 1200);
  }));

  /* ---------- 联系：thanks 多语言轮换 ---------- */
  const word = $("#thanksWord");
  const WORDS = ["thanks", "谢谢", "merci", "gracias", "danke", "thanks"];
  let wi = 0, wTimer = null;
  new IntersectionObserver((e) => {
    clearInterval(wTimer);
    if ((phone && App.reduced) || (App.isCompact() && !phone) || !e[0].isIntersecting) return;
    wTimer = setInterval(() => { wi = (wi + 1) % WORDS.length; App.scramble(word, WORDS[wi], { duration: 700 }); }, 3200);
  }, { root: phone ? null : scroller, threshold: 0.4 }).observe(word);

  /* ---------- 联系卡片：复制反馈 ---------- */
  $$(".ccard[data-copy]").forEach((c) => c.addEventListener("click", () => {
    const i = c.querySelector("i");
    c.classList.add("is-copied"); i.textContent = "已复制 ✓";
    setTimeout(() => { c.classList.remove("is-copied"); i.textContent = "点击复制"; }, 1800);
  }));

  /* ---------- 留言：生成邮件草稿 ---------- */
  const form = $("#msgForm"), count = $("#msgCount");
  const ta = form.querySelector("textarea"), from = form.querySelector("input");
  ta.addEventListener("input", () => {
    count.textContent = `${ta.value.length} / 400`;
    App.sound.tick(0.5);
  });
  from.addEventListener("input", () => App.sound.tick(0.5));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!ta.value.trim()) {
      form.classList.remove("is-shake"); void form.offsetWidth; form.classList.add("is-shake");
      App.lcd.say("ERROR · MESSAGE IS EMPTY", 1800, true);
      ta.focus();
      return;
    }
    const subject = `来自作品集网站的留言${from.value.trim() ? " — " + from.value.trim() : ""}`;
    const body = `${ta.value.trim()}\n\n— ${from.value.trim() || "匿名访客"}`;
    App.sound.ok();
    App.lcd.say("MESSAGE READY · 正在打开邮件", 2400, true);
    location.href = `mailto:1309298250@qq.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
