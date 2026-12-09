/* 04 开化寻踪 · AR 卡牌叙事国家公园沉浸式服务体验（UXPA 2025 银奖）
   主题：宣纸、水墨、印章红；打开时墨晕展开
   专属交互：旅程情绪曲线、传说卷轴、五行相生相克图、五行地图打卡掉卡、角色卡 3D 翻面 */
(function () {
  const App = window.App;
  const A = "assets/kaihua/";

  /* 景点 ↔ 五行（摘自作品集「线上游戏地图设计」页） */
  const SPOTS = [
    { id: "水", name: "钱江源", x: 57.8, y: 24.7, type: "源灵 / 水系角色卡", fx: "高恢复、高控制", eco: "对应源头生态" },
    { id: "木", name: "古田山", x: 47.0, y: 42.3, type: "生灵 / 植物卡", fx: "高生存、高增益", eco: "对应森林生态" },
    { id: "火", name: "霞山村", x: 73.7, y: 39.2, type: "民俗 / 草龙卡", fx: "高群攻、高爆发", eco: "对应民俗活动" },
    { id: "金", name: "根宫佛国", x: 67.5, y: 61.5, type: "技能 / 根雕卡", fx: "高爆发、高破防", eco: "对应非遗技艺" },
    { id: "土", name: "苏庄镇", x: 18.4, y: 52.4, type: "防御 / 大地卡", fx: "高防御、高续航", eco: "对应乡村建筑" },
  ];
  const ORDER = ["土", "金", "水", "木", "火"]; // 五角星从顶部顺时针：土 金 水 木 火（与作品集图一致）
  const SHENG = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
  const KE = { 木: "土", 土: "水", 水: "火", 火: "金", 金: "木" };

  /* 旅程（作品集「用户旅程图」） */
  const JOURNEY = [
    ["前期了解", "好玩吗？", "信息分散、体验介绍模糊、不知景区特色与亮点", "建立清晰、有吸引力的景区体验入口", 72],
    ["入园准备", "怎么开始？该走哪条线？", "流程繁琐、路线选择盲目、缺乏个性化引导", "简化入园流程，提供清晰、可选择的游览指引", 52],
    ["实地游览", "风景不错，但看不懂", "景观观赏性强但文化感知弱、讲解枯燥", "增强文化可感知性，提升游览过程的趣味性与参与感", 60],
    ["深度体验", "没意思、好累", "活动形式传统、文化内容碎片化、缺乏沉浸感", "打造连贯、沉浸式的文化体验，强化内容完整性", 38],
    ["纪念留存", "没特色、留不下记忆", "纪念品同质化、缺乏专属感、纪念形式单一", "创造个性化、可收藏、有地域特色的旅行纪念", 30],
    ["分享传播", "没东西可发", "无优质分享素材、缺乏传播动力、推荐意愿低", "提供可分享、有亮点的内容，激发主动传播意愿", 18],
  ];
  const JOURNEY_POINTS = JOURNEY.map((j, i) => [50 + i * 100, 170 - j[4] * 1.7]);

  const CARDS = [
    ["card1", "白颈长尾雉", "火 · 民俗", "群攻型角色，擅长连携爆发"],
    ["card2", "中华大鳖", "水 · 源灵", "BOSS「鳌鱼」原型，高恢复与控制"],
    ["card3", "中华鬣羚", "土 · 大地", "防御型角色，高续航"],
    ["card4", "中华大鲵", "水 · 源灵", "治疗型角色，可为队友恢复生命"],
  ];

  const head = (n, en, t, lead = "") => `<div class="w-sec__head" data-reveal><span class="w-sec__num">${n}</span><span class="w-sec__en">${en}</span><h2 class="w-sec__title">${t}</h2>${lead ? `<p class="w-sec__lead">${lead}</p>` : ""}</div>`;
  const fig = (src, cap) => `<figure class="w-fig" data-reveal data-zoom="${A + src}" data-cap="${cap}"><div class="w-fig__frame"><img src="${A + src}" alt="${cap}" loading="lazy" /></div><figcaption>${cap}</figcaption></figure>`;

  /* 五角星坐标 */
  const P = ORDER.map((_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return [50 + 40 * Math.cos(a), 50 + 40 * Math.sin(a)]; });
  const pos = (el) => P[ORDER.indexOf(el)];

  App.registerWork("04", {
    theme: "kaihua",
    html: () => `
    <header class="kh-hero" data-reveal>
      <div class="kh-title"><h1>开化寻踪</h1><span class="kh-seal">钱江源篇</span><p class="kh-vert">国家公园 <span>×</span> 卡游小镇</p></div>
      <div class="kh-hero__right">
        <p class="w-kicker" style="font-family:var(--song)">CH 04 · 服务设计 · UXPA 2025 银奖</p>
        <p style="margin-top:14px">「开化寻踪」以开化国家公园真实文旅场景为基底，聚焦传统景区「观光被动、文化难感知、体验同质化、记忆点缺失」的核心痛点，以<b style="color:var(--w-accent)">卡牌为文化载体、文旅为真实场景、游戏化为体验引擎</b>，结合 AR 技术与五行叙事，打造「可探索、可互动、可收藏、可传播」的沉浸式数字文旅服务。</p>
        <div class="kh-badges"><span class="solid">UXPA 国际用户体验创新大赛 银奖</span><span>服务设计</span><span>游戏化</span><span>AR</span></div>
        <div class="w-stats" style="margin-top:20px">
          <div class="w-stat"><b data-count="5">0</b><span>个景点打卡</span></div>
          <div class="w-stat"><b data-count="5">0</b><span>行卡牌属性</span></div>
          <div class="w-stat"><b data-count="3">0</b><span>类核心用户</span></div>
        </div>
      </div>
    </header>
    <figure class="w-fig kh-hero__fig" data-reveal data-zoom="${A}k16.webp" data-cap="开化寻踪 · 钱江源篇"><div class="w-fig__frame"><img src="${A}k16.webp" alt="开化寻踪封面" /></div></figure>

    <section class="w-sec" data-chapter="项目背景">
      ${head("壹", "PROJECT BACKGROUND", "三方资源，一个体验", "基于开化国家公园、卡游小镇、阿里云三方核心资源的前期调研与梳理，明确项目文化基底与技术支撑，为构建「卡牌 + 文旅」的沉浸式服务体验提供依据。")}
      <div class="kh-res" data-reveal>
        <article><div class="ball">国家公园</div><p>稀缺的自然生态资源（99.7% Ⅰ类水质 · 80.9% 森林覆盖率）与多元的文化资源</p></article>
        <article><div class="ball">卡游小镇</div><p>成熟 IP 内容、卡牌生产体系与稳定用户社群</p></article>
        <article><div class="ball">阿里云</div><p>地图、存储、交互与智能服务等技术能力</p></article>
      </div>
      <p class="w-note" data-reveal>整合开化国家公园与卡游小镇双核心资源，依托阿里云技术实现资源联动与体验落地，指向<b>文化传播 · 数字文旅 · 乡村振兴</b>。</p>
      ${fig("k17.webp", "核心资源优势与核心文化资源梳理")}
    </section>

    <section class="w-sec" data-chapter="用户调研">
      ${head("贰", "USER RESEARCH", "三类人群，同一种期待", "亲子家庭约占 42%，18–35 岁青年客群约占 31%，文化 / 生态研学人群约占 18%。三大人群需求差异显著，但共同指向「有深度、有故事、可收藏、可分享」的沉浸式文旅体验。")}
      <div class="kh-personas" data-reveal>
        <article class="w-card"><span class="w-card__k">亲子家庭</span><q>寓教于乐，在玩中学习</q><p>孩子主导操作（AR 扫描、卡牌收集），家长辅助策略思考与文化讲解；需要简化操作难度、强化亲子协作环节。</p></article>
        <article class="w-card"><span class="w-card__k">Z 世代 / 90 后</span><q>炫酷特效 + 潮流游戏</q><p>追求高效与个性化，擅长钻研最优策略，乐于分享对战成果；需要竞技模式、AI 风格化卡牌定制与高难度 BOSS 关卡。</p></article>
        <article class="w-card"><span class="w-card__k">文化爱好者</span><q>活态传承，身入传说</q><p>习惯查阅背景资料、关注文化符号的细节与寓意；需要强化卡牌的文化叙事性，融入非遗与传说细节。</p></article>
      </div>
      <h3 class="w-sub" data-reveal>用户旅程 <small>// 选择节点查看痛点和机会</small></h3>
      <div class="kh-journey" data-reveal>
        <div class="kh-journey__plot">
          <svg viewBox="0 0 600 190" preserveAspectRatio="none" id="khSvg" aria-hidden="true"></svg>
          ${JOURNEY_POINTS.map(([x, y], i) => `<button type="button" class="kh-pt" style="left:${x / 6}%;top:${y / 1.9}%" data-i="${i}" aria-label="${JOURNEY[i][0]}：${JOURNEY[i][1]}" aria-pressed="false"><span aria-hidden="true">${JOURNEY[i][1]}</span></button>`).join("")}
        </div>
        <div class="kh-stages" aria-label="旅程阶段">${JOURNEY.map((j, i) => `<button type="button" data-i="${i}" aria-pressed="false">${j[0]}</button>`).join("")}</div>
        <div class="kh-jinfo" id="khJinfo" aria-live="polite"></div>
      </div>
    </section>

    <section class="w-sec" data-chapter="方案设计">
      ${head("叁", "DESIGN POSITIONING", "卡牌 × 文旅 × 游戏化 × 增强现实", "以卡牌为核心媒介、文旅为真实场景、游戏化为体验引擎，依托开化国家公园自然与文化基底，结合五行叙事与 AR 技术。")}
      <div class="w-flow" data-reveal>
        <div><b>01</b><strong>启动小程序</strong><span>领取初始卡组</span></div><i>→</i>
        <div><b>02</b><strong>查看景区地图</strong><span>五维属性</span></div><i>→</i>
        <div><b>03</b><strong>规划路线</strong><span>组克制卡组</span></div><i>→</i>
        <div class="is-scope"><b>04</b><strong>线下导航至景点</strong><span>AR 扫描触发互动</span></div><i>→</i>
        <div><b>05</b><strong>打卡 / 剧情对战</strong><span>获得卡牌、解锁剧情</span></div><i>→</i>
        <div><b>06</b><strong>生成个性化卡牌</strong><span>邀请好友 / 回流</span></div>
      </div>
      ${fig("k20.webp", "设计定位 · 体验流程图 · 服务系统图")}
    </section>

    <section class="w-sec" data-chapter="世界观与五行">
      ${head("肆", "WORLDVIEW & CARD MECHANICS", "鳌鱼负源：一段可以玩的传说")}
      <p class="kh-legend" data-reveal>“源头有青石，状如鳌脊，乡人传曰‘鳌鱼负源’，水自鱼口喷薄而出。”当地口传补充：鳌鱼本为东海大鳌，因私降雨解旱被天帝斩首，头落开化，齿化 24 道泉，遂成龙井峡。<br/><b style="color:var(--w-accent)">玩家身份：</b>寻源者，需讨伐鳌鱼、揭开治水真相　<b style="color:var(--w-accent)">剧情结构：</b>探索小怪 → 收集碎片 → 挑战 BOSS → 解锁文化真相</p>
      <div class="kh-scroll" data-reveal style="margin-top:18px">
        <figure><img src="${A}leg1.webp" alt="鳌鱼私降雨解旱" loading="lazy" /><figcaption>壹 · 鳌鱼私降雨解旱</figcaption></figure>
        <figure><img src="${A}leg2.webp" alt="被斩落开化" loading="lazy" /><figcaption>贰 · 被斩落开化</figcaption></figure>
        <figure><img src="${A}leg3.webp" alt="齿化为泉、脊化为石" loading="lazy" /><figcaption>叁 · 齿化为泉、脊化为石</figcaption></figure>
      </div>
      <h3 class="w-sub" data-reveal>五行相生相克 <small>// 点击任意一行，看它生谁、克谁</small></h3>
      <div class="kh-wx" data-reveal>
        <div class="kh-penta" id="khPenta"></div>
        <div class="kh-wxinfo" id="khWx"></div>
      </div>
      <div class="kh-rules" data-reveal>
        <div><b>初始生命</b>100</div><div><b>开局抽卡</b>3 张（1 主技能 + 2 辅助）</div><div><b>每轮行动</b>出牌 / 防御 / 休整</div><div><b>成长资源</b>升级 / 抽卡、经验、卡牌碎片</div><div><b>特色机制</b>组队借牌（借用队友功能卡）</div>
      </div>
    </section>

    <section class="w-sec" data-chapter="五行地图">
      ${head("伍", "ONLINE MAP × OFFLINE AR", "景点绑定五行，到点掉落卡牌", "线上地图指引 → 线下实景触发 → 线上虚拟路牌。点击地图上的五个景点，模拟一次「打卡掉卡」，集齐五行。")}
      <div class="kh-mapwrap" data-reveal>
        <div class="kh-map" id="khMap"><img src="${A}map.webp" alt="开化水墨游戏地图" />${SPOTS.map((s) => `<button class="kh-spot" data-id="${s.id}" style="left:${s.x}%;top:${s.y}%" title="${s.name}" aria-label="${s.name}"></button>`).join("")}</div>
        <div>
          <div class="kh-drop" id="khDrop"><p class="kh-drop__hint">点击地图上的<b>红色光点</b><br/>模拟到达景点、AR 打卡</p></div>
          <div class="kh-collect" id="khCollect">${["金", "木", "水", "火", "土"].map((e) => `<span data-e="${e}">${e}</span>`).join("")}</div>
        </div>
      </div>
      ${fig("k22.webp", "线上游戏地图设计 · 线下 AR 打卡与虚拟路牌")}
    </section>

    <section class="w-sec" data-chapter="卡牌与界面">
      ${head("陆", "CARDS & INTERFACE", "水墨卡牌与横屏界面", "角色卡与技能卡均以水墨国风绘制：击败对应怪物掉落专属功能卡，击败 BOSS 掉落稀有卡。")}
      <div class="kh-cards" data-reveal>
        ${CARDS.map(([file, name, type, effect]) => `<button type="button" class="kh-flip" aria-pressed="false" aria-label="翻看${name}" aria-describedby="kh-${file}-effect">
          <span class="kh-flip__lift"><span class="kh-flip__turn">
            <span class="kh-flip__front"><img src="${A + file}.webp" alt="" loading="lazy" /></span>
            <span class="kh-flip__back"><b>${name}</b><span id="kh-${file}-effect">${type}<br/>${effect}</span></span>
          </span></span>
          <span class="kh-flip__caption"><b>${name}</b><span class="kh-flip__cue"><span aria-hidden="true">↻</span> <span>翻看背面</span></span></span>
        </button>`).join("")}
      </div>
      ${fig("k21.webp", "世界观与叙事设计 · 卡牌核心机制 · 基础对战规则")}
      <div class="w-two">${fig("k23.webp", "界面功能架构")}${fig("k24.webp", "首页 / 地图探索模块")}</div>
      <div class="w-two">${fig("k25.webp", "卡牌 / 对战模块")}${fig("k26.webp", "我的 / 社交中心模块")}</div>
    </section>

    <section class="w-sec" data-chapter="项目小结">
      ${head("柒", "SUMMARY", "从被动观光，到主动探索")}
      <div class="kh-pain" data-reveal>
        <div><span>传统景区观光被动、缺乏互动</span><i></i><p><b>线上引导探索：</b>以水墨地图为引导，结合 AR 实景触发，将观光变为主动探索式体验。</p></div>
        <div><span>文化传播枯燥、难以被年轻人接受</span><i></i><p><b>卡牌文化叙事：</b>用卡牌 + 五行对战承载在地文化，让用户在玩法中自然理解故事与内涵。</p></div>
        <div><span>线下打卡无记忆点、缺少分享载体</span><i></i><p><b>打卡沉淀社交：</b>打造虚拟路牌 UGC 体系，让每一次打卡都可沉淀、可传播、可社交。</p></div>
        <div><span>游览无目标、流程碎片化</span><i></i><p><b>体验闭环养成：</b>构建线上规划 — 线下触发 — 自动战斗 — 奖励养成闭环，让游览有目标、有反馈。</p></div>
      </div>
      ${fig("k27.webp", "项目小结 · 设计闭环与核心价值")}
    </section>`,

    mount(root) {
      const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];

      /* ---------- 旅程情绪曲线 ---------- */
      const svg = $("#khSvg"), info = $("#khJinfo");
      const pts = JOURNEY_POINTS;
      let d = `M0 ${pts[0][1] + 30} C 20 ${pts[0][1]}, 30 ${pts[0][1]}, ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += ` C ${x0 + 50} ${y0}, ${x1 - 50} ${y1}, ${x1} ${y1}`; }
      d += ` C 580 ${pts[5][1]}, 590 ${pts[5][1] + 10}, 600 175`;
      svg.innerHTML = `<defs><linearGradient id="khArea" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0" stop-color="#6fa6a1" stop-opacity=".4"/><stop offset="1" stop-color="#6fa6a1" stop-opacity="0"/></linearGradient></defs>
        <path class="area" d="${d} L600 190 L0 190 Z"/><path class="curve" d="${d}"/>`;
      const journeyButtons = $$(".kh-pt, .kh-stages button");
      let stage = -1;
      const showJ = (i) => {
        if (stage === i) return;
        stage = i;
        const [name, quote, pain, opportunity] = JOURNEY[i];
        journeyButtons.forEach((button) => button.setAttribute("aria-pressed", String(+button.dataset.i === i)));
        info.innerHTML = `<div><b>${name} · 核心痛点</b><q>${quote}</q><p>${pain}</p></div><div><b>机会点</b><p>${opportunity}</p></div>`;
      };
      showJ(0);
      journeyButtons.forEach((el) => {
        el.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") showJ(+el.dataset.i); });
        el.addEventListener("click", () => { showJ(+el.dataset.i); App.sound.tick(1); });
      });

      /* ---------- 五行 ---------- */
      const penta = $("#khPenta"), wx = $("#khWx");
      const L = (a, b, cls) => { const [x1, y1] = pos(a), [x2, y2] = pos(b); return `<line class="${cls}" data-a="${a}" data-b="${b}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; };
      penta.innerHTML = `<svg viewBox="0 0 100 100">${Object.entries(SHENG).map(([a, b]) => L(a, b, "sheng")).join("")}${Object.entries(KE).map(([a, b]) => L(a, b, "ke")).join("")}</svg>` +
        ORDER.map((e) => { const [x, y] = pos(e); return `<button class="kh-el" data-e="${e}" style="left:${x}%;top:${y}%">${e}</button>`; }).join("");
      const showWx = (e) => {
        const s = SPOTS.find((x) => x.id === e);
        const by = Object.keys(SHENG).find((k) => SHENG[k] === e), byKe = Object.keys(KE).find((k) => KE[k] === e);
        $$(".kh-el", penta).forEach((b) => { b.classList.toggle("is-on", b.dataset.e === e); b.classList.toggle("is-sheng", b.dataset.e === SHENG[e]); b.classList.toggle("is-ke", b.dataset.e === KE[e]); });
        $$("line", penta).forEach((l) => { l.classList.toggle("on-sheng", l.classList.contains("sheng") && l.dataset.a === e); l.classList.toggle("on-ke", l.classList.contains("ke") && l.dataset.a === e); });
        wx.innerHTML = `<h4>${e}<small>${s.name}</small></h4><dl><dt>卡牌类型</dt><dd>${s.type}</dd><dt>核心效果</dt><dd>${s.fx}</dd><dt>文化对应</dt><dd>${s.eco}</dd></dl>
          <div class="rel"><span class="s">${e}生${SHENG[e]}：触发连携加成</span><span class="k">${e}克${KE[e]}：造成额外伤害</span><span class="s">${by}生${e}</span><span class="k">被${byKe}克时减伤</span></div>`;
      };
      showWx("水");
      $$(".kh-el", penta).forEach((b) => b.addEventListener("click", () => { App.sound.knob(); showWx(b.dataset.e); App.lcd.say(`五行 · ${b.dataset.e} · 生${SHENG[b.dataset.e]} 克${KE[b.dataset.e]}`, 1500); }));

      /* ---------- 地图打卡掉卡 ---------- */
      const drop = $("#khDrop"), got = new Set();
      $$(".kh-spot").forEach((b) => b.addEventListener("click", () => {
        const s = SPOTS.find((x) => x.id === b.dataset.id);
        $$(".kh-spot").forEach((x) => x.classList.toggle("is-on", x === b));
        b.classList.add("is-done"); got.add(s.id);
        drop.innerHTML = `<div class="kh-card"><span class="kh-card__el">${s.id}</span><span class="kh-card__name">${s.name}</span><span class="kh-card__type">${s.type}</span><span class="kh-card__fx">${s.fx} · ${s.eco}</span></div>`;
        $(`.kh-collect span[data-e="${s.id}"]`).classList.add("on");
        App.sound.ok();
        if (got.size === 5) { App.lcd.say("五行集齐 · 可挑战 BOSS「鳌鱼」", 2600, true); }
        else App.lcd.say(`AR 打卡 · ${s.name} · 获得「${s.id}」卡 ${got.size}/5`, 1800, true);
      }));

      /* ---------- 卡牌翻面 ---------- */
      $$(".kh-flip").forEach((card) => card.addEventListener("click", () => {
        const flipped = card.classList.toggle("is-back");
        if (App.isPhone()) card.classList.add("has-flipped");
        card.setAttribute("aria-pressed", String(flipped));
        card.querySelector(".kh-flip__cue span:last-child").textContent = flipped ? "返回正面" : "翻看背面";
        App.sound.knob();
      }));
    },
  });
})();
