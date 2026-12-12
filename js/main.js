/* 启动：开机后的首页入场 + 各种小交互 */
(function () {
  const App = window.App;
  const { $, $$ } = App;

  // 名字的半调投影需要 data-text
  const name = $(".home__name");
  name.dataset.text = "徐祯焕";

  App.boot = async function ({ animate = !App.isCompact() } = {}) {
    document.body.classList.toggle("is-crt-boot", animate);
    document.body.classList.add("is-booted");
    App.lcd.base("HOME · 首页");
    App.lcd.say("POWER ON · RENDERING SWALLOW", 2400);
    App.go("home", null, { silentSwitch: true });
    const params = new URLSearchParams(location.search);
    const work = params.get("work");
    if (Object.hasOwn(App.WORK_PAGES, work) && params.has("proto")) {
      App.openWork(work, { proto: params.get("proto"), entry: params.get("entry") });
    }
    if (!animate) {
      App.bird.ready.then(() => App.bird.assemble(false));
      return;
    }
    App.bird.ready.then(() => setTimeout(() => App.bird.assemble(true), 250));
    App.scramble(name, "徐祯焕", { duration: 1400, keepNodes: true });
    if (App.isCompact()) return;
    const lines = $$(".home__term p");
    await App.sleep(500);
    for (const p of lines) await App.type(p, p.dataset.type, 26);
    lines[lines.length - 1].classList.add("typing"); // 最后一行保留闪烁光标
  };

  // 作品条悬停：在图标上方升起预览卡，液晶屏同步播报
  const peek = $("#peek"), peekImg = peek.querySelector("img");
  $$(".chan").forEach((c) => {
    c.addEventListener("mouseenter", () => {
      if (App.isCompact()) return;
      const w = App.WORKS[c.dataset.work];
      peekImg.src = w.img;
      peek.querySelector(".peek__tag").textContent = `${c.dataset.work} · ${w.tag}`;
      peek.querySelector(".peek__name").textContent = w.name;
      peek.querySelector(".peek__sub").textContent = w.sub;
      const r = c.getBoundingClientRect();
      const x = Math.min(innerWidth - 256, Math.max(16, r.left + r.width / 2 - 120));
      peek.style.left = x + "px";
      peek.style.top = r.top - 14 + "px";
      peek.style.translate = "0 -100%";
      peek.classList.add("is-on");
      App.lcd.say(`PREVIEW · ${c.dataset.work} · ${w.name}`, 1600);
    });
    c.addEventListener("mouseleave", hidePeek);
    // 点击后会切到作品详情，鼠标不一定触发 mouseleave，主动收起预览卡
    c.addEventListener("click", hidePeek);
  });
  function hidePeek() { peek.classList.remove("is-on"); }
  App.hidePeek = hidePeek;
  $("#screenScroll").addEventListener("scroll", hidePeek, { passive: true });

  App.startLoader();
})();
