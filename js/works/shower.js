/* 05 Shower enjoyment · 基于 AI 的校园公共浴室服务体验设计
   主题：暗青水汽
   专属交互：擦开雾气看封面、画像切换、情绪曲线 + 痛点→方案映射、目标循环、可操作的手机原型（高保真截图与点击热区） */
(function () {
  const App = window.App;
  const A = "assets/shower/";

  const PERSONAS = [
    { name: "高压型使用者", tag: "高强度 · 持续性 · 被动接受", freq: [1, 1, 1, .5, 0], freqT: "每周 4–5 次", habit: "多在学习、工作后",
      desc: "高强度、持续性学业压力下的被动使用者，对不确定性与干扰高度敏感，渴望通过洗浴获得情绪释放与状态缓冲。",
      pain: ["排队时间不透明引发焦虑", "洗浴时被干扰", "洗完后无缓冲回到高压状态"], show: ["明确的排队提示", "稳定的洗浴环境"], hide: ["减少时间的浪费", "减少不确定因素"], end: "自然过渡到放松状态" },
    { name: "效率型使用者", tag: "间歇性 · 碎片化", freq: [1, 1, .5, 0, 0], freqT: "每周 3–4 次", habit: "多在社团活动、运动、学习后",
      desc: "碎片化、快节奏校园生活的主动规划者，更在意流程效率与节奏连贯性，希望洗浴能快速完成且不打乱生活节奏。",
      pain: ["高峰期设施紧张", "水温水压不稳定", "储物区杂乱"], show: ["流程可预期", "设施使用流畅"], hide: ["快速完成洗浴"], end: "回归校园状态" },
  ];
  const MAP = [
    ["洗浴前", "小程序体验糟糕", "功能单一且不明确，交互过程不流畅", "极简交互 · 一步式充值", "保留核心功能、隐藏冗余选项；预存余额自动扣费，无需中途扫码"],
    ["洗浴前", "高峰期拥挤无序", "人流集中，排队时间不透明引发焦虑", "AI 实时澡位 · 高峰预测", "展示当前澡堂空余率与拥挤热力图；基于历史数据 + 实时人流，预测未来 1–2 小时高峰"],
    ["洗浴中", "体验中断频繁", "水温、水压不稳定，开阀系统不灵敏", "多种开阀方式 · 水温 / 水压智能调控", "多种开阀方式保证洗浴流畅开始；自动稳定水温 / 水压，根据用户习惯预设舒适参数"],
    ["洗浴后", "状态切换生硬", "洗浴后直接回到校园环境，放松戛然而止", "公益捐款 · 状态回归引导", "洗浴结束后自动公益捐款带来情绪价值；基于用户日程推送轻量提醒"],
  ];
  /* 交互原型：prototypes/shower.html 是用代码重建的真实手机 App，这里只负责嵌入与缩放 */
  const TRIES = [
    ["", "查澡位 · 看高峰预测", "首页点「澡位空余」，选一个空位；左右滑动看储物柜和高峰预测"],
    ["wash", "开阀 → 洗浴 → 结算", "点「蓝牙开阀」，洗浴中可调水温、快进时间，结束后看账单"],
    ["session", "超时提醒 · 公益捐款", "直接进入快到 20 分钟的洗浴，体验超时提醒和结束后的捐款"],
    ["mine", "订单 · 客服 · 反馈", "查看订单、给服务打分，或在客服中心问个问题"],
  ];
  function mountPrototype(root) {
    const host = root.querySelector(".sh-demo2"), screen = host.querySelector(".sh-demo2__screen");
    const frame = host.querySelector("iframe"), open = host.querySelector(".sh-demo2__open");
    const W = 390, H = 844;
    const fit = () => {
      const avail = host.clientWidth - 8;
      const view = document.getElementById("wvScroll");
      const maxH = App.isCompact() ? H : Math.max(480, (view?.clientHeight || innerHeight) - 130);
      const s = Math.min(1, avail / W, maxH / H);
      frame.style.transform = `scale(${s})`;
      screen.style.width = `${W * s}px`;
      screen.style.height = `${H * s}px`;
    };
    const setEntry = (entry, focus) => {
      const url = `prototypes/shower.html${entry ? "?entry=" + entry : ""}`;
      frame.src = url; open.href = url;
      host.querySelectorAll("[data-entry]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.entry === entry)));
      if (focus) App.lcd.say(`PROTO · ${TRIES.find((t) => t[0] === entry)[1]}`, 1600);
    };
    host.addEventListener("click", (e) => {
      const b = e.target.closest("[data-entry]");
      if (!b) return;
      App.sound.key(); setEntry(b.dataset.entry, true);
    });
    frame.addEventListener("mouseenter", () => document.body.classList.add("in-frame"));
    frame.addEventListener("mouseleave", () => document.body.classList.remove("in-frame"));
    const ro = new ResizeObserver(fit); ro.observe(host);
    addEventListener("resize", fit);
    fit(); setEntry("", false);
    return () => { ro.disconnect(); removeEventListener("resize", fit); document.body.classList.remove("in-frame"); };
  }

  const head = (n, en, t, lead = "") => `<div class="w-sec__head" data-reveal><span class="w-sec__num">${n}</span><span class="w-sec__en">${en}</span><h2 class="w-sec__title">${t}</h2>${lead ? `<p class="w-sec__lead">${lead}</p>` : ""}</div>`;
  const fig = (src, cap) => `<figure class="w-fig" data-reveal data-zoom="${A + src}" data-cap="${cap}"><div class="w-fig__frame"><img src="${A + src}" alt="${cap}" loading="lazy" /></div><figcaption>${cap}</figcaption></figure>`;

  App.registerWork("05", {
    theme: "shower",
    html: () => `
    <header class="sh-hero" data-reveal>
      <div>
        <p class="w-kicker">CH 05 · 服务设计 / 移动端 UI · 课程项目</p>
        <h1 class="sh-hero__title" style="margin-top:16px">Sh<i></i>wer<br/>enjoyment</h1>
        <p class="sh-hero__sub">基于人工智能的校园公共浴室服务体验设计</p>
        <p class="sh-hero__en">Design of Campus Public Bathhouse Service Experience Based on AI</p>
        <p class="sh-hero__lead">本项目针对校园公共浴室常见的排队、信息不透明、体验断层等问题，尝试以 <b>AI 预测与服务设计</b>的思路，对洗浴全流程进行体验优化，让洗浴成为日常减压的微空间。</p>
        <div class="w-stats">
          <div class="w-stat"><b data-count="3">0</b><span>阶段体验流</span></div>
          <div class="w-stat"><b data-count="2">0</b><span>类用户画像</span></div>
          <div class="w-stat"><b data-count="1">0</b><span>套服务蓝图</span></div>
        </div>
      </div>
      <div class="sh-hero__fig" id="shFog"><img src="${A}s05.webp" alt="Shower enjoyment 封面" /><canvas class="sh-mist" id="shMist"></canvas><span class="sh-mist__hint" id="shHint">— 用鼠标擦开水汽 —</span><button class="sh-mist__show mobile-only" id="shShow" type="button">擦开水汽</button></div>
    </header>

    <section class="w-sec" data-chapter="设计缘起">
      ${head("01", "WHY · BACKGROUND", "为什么要重思考「洗澡」", "校园澡堂是一个高频、刚性、流程高度标准化的服务场景，首要目标是完成有效清洁。但我们观察到一个关键矛盾：学生普遍将洗澡视为「从高压学习 / 工作过渡到放松状态」的行为节点，而公共澡堂的设计逻辑围绕效率、容量、管理便利，忽略了它作为「状态边界」的心理价值。")}
      <div class="sh-why" data-reveal>
        <article class="w-card"><h4>场景：天然的减压场景</h4><p>校园公共浴室是学生高频使用的基础生活空间，且多在高压状态后使用；洗浴「无任务、纯自我」的属性，使其成为日常减压的场景之一。</p></article>
        <article class="w-card"><h4>科学依据：低成本的减压方式</h4><p>随机对照研究（Journal of Physiological Anthropology, 2018）证实，40℃ 左右温水沐浴 10–15 分钟，可显著降低压力激素水平、缓解精神疲劳与焦虑情绪。</p></article>
        <article class="w-card"><h4>心理体验的核心：状态平稳过渡</h4><p>文献研究（Medical Science Monitor, 2010）表明，温水洗浴的减压价值更在于其对「心理状态切换」的辅助作用。</p></article>
      </div>
      <p class="sh-boundary" data-reveal>洗澡是一个天然的<em>「行为边界」</em>：它把「学习和工作前后」清晰分开，是一个<em>可被设计的状态过渡节点</em>。</p>
    </section>

    <section class="w-sec" data-chapter="用户研究">
      ${head("02", "WHO · RESEARCH", "差异不在洗浴方式，而在对不确定与干扰的容忍度", "按学业压力特点提炼出两类代表性用户。点击左侧切换。")}
      <div class="sh-personas" data-reveal>
        <div class="sh-ptabs">${PERSONAS.map((p, i) => `<button data-i="${i}" class="${i ? "" : "is-on"}"><strong>${p.name}</strong><span>${p.tag}</span></button>`).join("")}</div>
        <div class="sh-pcard" id="shPcard"></div>
      </div>
      <h3 class="w-sub" data-reveal>问题定义 <small>// 从「效率优化」到「体验重构」</small></h3>
      <div class="sh-table" data-reveal>
        <div><span></span><span>传统澡堂设计逻辑</span><span>用户真实心理需求</span><span>核心错位</span></div>
        <div><b>洗浴前</b><span data-column="传统澡堂设计逻辑">追求人流效率，不透明排队、无预期管理</span><span data-column="用户真实心理需求">提前知道等待时间、避开高峰，减少焦虑</span><span data-column="核心错位">信息不透明 → 不确定性焦虑</span></div>
        <div><b>洗浴中</b><span data-column="传统澡堂设计逻辑">强调管理便利，嘈杂环境、频繁干扰</span><span data-column="用户真实心理需求">沉浸式放松、无打扰、稳定环境</span><span data-column="核心错位">节奏被打断 → 放松过程断裂</span></div>
        <div><b>洗浴后</b><span data-column="传统澡堂设计逻辑">无过渡设计，直接回到校园环境</span><span data-column="用户真实心理需求">平缓唤醒、缓冲情绪，避免状态冲击</span><span data-column="核心错位">无心理缓冲 → 放松戛然而止</span></div>
      </div>
      <p class="sh-core" data-reveal>我们要解决的不是「洗得更快」，而是「洗得更放松、过渡更顺滑」—— 让澡堂成为日常减压微空间。</p>
    </section>

    <section class="w-sec" data-chapter="设计目标">
      ${head("03", "HOW · GOALS", "高压 → 放松 → 回归：连续的心理体验流", "结合用户碎片化、快节奏的校园生活，将洗浴定义为短周期、轻量型的连续体验流程。")}
      <div class="sh-loop" id="shLoop" data-reveal>
        <div><i>♥</i>高压状态</div><div><i>⟿</i>简单决策</div><div><i>☂</i>身体放松</div><div><i>♡</i>心理缓冲</div><div><i>⌂</i>回归校园状态</div>
      </div>
      <div class="sh-goals" data-reveal>
        <div><b>预测</b><span>AI 预判高峰，减少信息盲区，降低决策焦虑</span></div>
        <div><b>减压</b><span>优化全流程体验，缓解压力，打造疗愈场景</span></div>
        <div><b>回缓</b><span>轻柔状态引导，实现从放松到学习的平稳过渡</span></div>
      </div>
      <h3 class="w-sub" data-reveal>痛点与解决方案映射 <small>// 选择卡片展开方案详情</small></h3>
      <figure class="sh-emo" aria-label="洗浴体验情绪曲线" data-reveal>
        <div class="sh-emo__plot" aria-hidden="true">
          <svg viewBox="0 0 600 160" preserveAspectRatio="none">
            <defs><linearGradient id="shArea" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0" stop-color="#5cc8b8" stop-opacity=".36"/><stop offset="1" stop-color="#5cc8b8" stop-opacity="0"/></linearGradient></defs>
            <path class="area" d="M0 62 C60 73 125 138 200 114 S268 21 332 22 S395 105 460 119 S551 113 600 83 V160 H0 Z"/>
            <path class="curve" d="M0 62 C60 73 125 138 200 114 S268 21 332 22 S395 105 460 119 S551 113 600 83"/>
          </svg>
        </div>
        <figcaption class="sh-emo__stages">
          <div><b>洗浴前</b><span>心理尚未从现实中抽离</span></div>
          <div><b>洗浴中</b><span>体验被干扰、打断</span></div>
          <div><b>洗浴后</b><span>回到校园</span></div>
        </figcaption>
      </figure>
      <div class="sh-map" data-reveal>${MAP.map((m) => `<button type="button" aria-expanded="false"><span class="t">${m[0]} · ${m[1]}</span><span class="p">${m[2]}</span><span class="s">${m[3]}<small>${m[4]}</small></span></button>`).join("")}</div>
      ${fig("s09.webp", "痛点与解决方案映射表 · 功能架构")}
    </section>

    <section class="w-sec" data-chapter="交互原型">
      ${head("04", "PROTOTYPE", "从查澡位到洗浴结算")}
      <p class="w-sec__lead" data-reveal style="margin:-8px 0 22px">这是用代码重建的高保真原型，可以像真 App 一样操作：拖动水温表盘、开阀计时、结束后结算与捐款。数据为演示数据。</p>
      <div class="sh-demo2" data-reveal>
        <div class="sh-demo2__phone"><div class="sh-demo2__screen"><iframe title="Shower enjoyment 交互原型" loading="lazy" sandbox="allow-scripts allow-forms" width="390" height="844"></iframe></div></div>
        <div class="sh-demo2__try" role="group" aria-label="快速体验入口">
          <span class="sh-demo2__k">TRY · 试试这些</span>
          ${TRIES.map(([entry, name, tip], i) => `<button type="button" data-entry="${entry}" title="${tip}"><b>0${i + 1}</b>${name}<small>${tip}</small></button>`).join("")}
          <a class="sh-demo2__open" target="_blank" rel="noopener">↗ 新窗口打开</a>
        </div>
      </div>
    </section>

    <section class="w-sec" data-chapter="界面与蓝图">
      ${head("05", "UI & BLUEPRINT", "高保真界面与服务蓝图", "首页以轻量化信息架构承载核心功能，在降低认知负担的同时，完成状态预判到行程规划的心理过程；服务蓝图检查每一个用户动作，是否都有明确的系统响应与后台承接。")}
      ${fig("s11.webp", "高保真界面：首页、澡位详情、储物柜与高峰预测、钱包与学校绑定")}
      <div class="w-two">${fig("s10.webp", "设计规范与低保真")}${fig("s12.webp", "洗浴控制与个人中心")}</div>
      ${fig("s13.webp", "服务蓝图：洗浴前 · 洗浴中 · 洗浴后")}
    </section>

    <section class="w-sec" data-chapter="项目小结">
      ${head("06", "SUMMARY", "从「效率工具」转向「状态过渡的微空间」")}
      <div class="w-cards" data-reveal>
        <article class="w-card"><span class="w-card__k">核心价值</span><h4>以服务设计视角理解校园澡堂</h4><p>用 AI 预测与智能调控降低信息焦虑，让洗浴决策更从容、体验更沉浸；探索用数字服务完成校园公共空间体验升级的轻量化路径。</p></article>
        <article class="w-card"><span class="w-card__k">设计反思</span><h4>方案仍偏理想化</h4><p>对不同用户群体的情绪需求、真实使用场景的挖掘仍可加深；AI 预测的准确性、设备联动的稳定性，都需要在真实校园环境中进一步验证。</p></article>
        <article class="w-card"><span class="w-card__k">下一步</span><h4>更多感官的过渡</h4><p>状态回归的引导方式仍较单一，未来可结合更多感官设计（如声音、光线），让过渡更自然。</p></article>
      </div>
      <p class="sh-boundary" data-reveal style="text-align:center">我深知，一次设计无法解决所有问题。<br/><em>只愿这份微小的探索，能为校园公共生活的温度，带来一点新的可能。</em></p>
      ${fig("s14.webp", "项目小结")}
    </section>`,

    mount(root) {
      const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
      const timers = [];

      /* ---------- 擦开水汽 ---------- */
      const fog = $("#shFog"), cv = $("#shMist"), hint = $("#shHint"), ctx = cv.getContext("2d");
      let cleared = 0, fogDone = false;
      const paintFog = () => {
        const r = fog.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
        cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0);
        const g = ctx.createLinearGradient(0, 0, r.width, r.height);
        g.addColorStop(0, "rgba(214, 238, 234, .94)"); g.addColorStop(1, "rgba(170, 214, 207, .9)");
        ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
        for (let i = 0; i < 160; i++) { // 水珠
          ctx.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.35})`;
          ctx.beginPath(); ctx.arc(Math.random() * r.width, Math.random() * r.height, 1 + Math.random() * 3.5, 0, 7); ctx.fill();
        }
      };
      if (!App.isCompact()) paintFog();
      let last = null;
      const reveal = $("#shShow");
      const clearFog = () => {
        if (fogDone) return;
        fogDone = true;
        hint.classList.add("is-off");
        reveal.hidden = true;
        cv.style.transition = "opacity 1.2s";
        cv.style.opacity = 0;
        App.lcd.say("MIST CLEARED · 水汽散去", 1600);
      };
      reveal.addEventListener("click", clearFog);
      const wipe = (e) => {
        if (fogDone || App.isCompact()) return;
        const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineCap = "round"; ctx.lineWidth = Math.max(46, r.width * 0.09);
        ctx.beginPath(); ctx.moveTo(last ? last[0] : x, last ? last[1] : y); ctx.lineTo(x, y); ctx.stroke();
        last = [x, y];
        hint.classList.add("is-off");
        if (++cleared % 25 === 0) App.sound.tick(0.4);
        if (cleared > 140) clearFog();
      };
      cv.addEventListener("pointermove", wipe);
      cv.addEventListener("pointerleave", () => (last = null));
      cv.addEventListener("pointercancel", () => (last = null));
      cv.addEventListener("pointerdown", (e) => { try { cv.setPointerCapture(e.pointerId); } catch (_) {} wipe(e); });

      /* ---------- 画像 ---------- */
      const pc = $("#shPcard");
      const renderP = (i) => {
        const p = PERSONAS[i];
        pc.innerHTML = `<p class="desc">${p.desc}</p>
          <div class="sh-freq">${p.freq.map((f) => `<i class="${f === 1 ? "on" : f ? "half" : ""}"></i>`).join("")}<span style="margin-left:8px">使用频率 · ${p.freqT} · 行为习惯：${p.habit}</span></div>
          <div class="sh-pgrid"><div><h5>核心痛点</h5><ul>${p.pain.map((x) => `<li>${x}</li>`).join("")}</ul></div><div><h5>显性需求</h5><ul>${p.show.map((x) => `<li>${x}</li>`).join("")}</ul></div><div><h5>隐性需求</h5><ul>${p.hide.map((x) => `<li>${x}</li>`).join("")}</ul><p style="margin-top:10px;color:var(--w-accent);font-size:13px">→ ${p.end}</p></div></div>`;
      };
      renderP(0);
      $$(".sh-ptabs button").forEach((b) => b.addEventListener("click", () => {
        $$(".sh-ptabs button").forEach((x) => x.classList.toggle("is-on", x === b));
        pc.classList.add("is-swap"); App.sound.key();
        setTimeout(() => { renderP(+b.dataset.i); pc.classList.remove("is-swap"); }, 220);
      }));

      /* ---------- 目标循环：自动轮播 ---------- */
      const loop = $$("#shLoop div"); let li = 0;
      timers.push(setInterval(() => { loop.forEach((d, i) => d.classList.toggle("is-on", i === li)); li = (li + 1) % loop.length; }, 1300));
      $$(".sh-map button").forEach((b) => b.addEventListener("click", () => {
        b.setAttribute("aria-expanded", String(b.getAttribute("aria-expanded") !== "true"));
        App.sound.tick(1);
      }));

      const disposePrototype = mountPrototype(root);
      const onResize = () => { if (!fogDone && !App.isCompact()) paintFog(); };
      addEventListener("resize", onResize);

      const wv = document.getElementById("workView");
      const mo = new MutationObserver(() => {
        if (fog.isConnected && !wv.hidden && wv.dataset.theme === "shower") return;
        timers.forEach(clearInterval);
        disposePrototype();
        removeEventListener("resize", onResize);
        mo.disconnect();
      });
      mo.observe(wv, { attributes: true, attributeFilter: ["hidden", "data-theme"] });
      mo.observe(root, { childList: true });
    },
  });
})();
