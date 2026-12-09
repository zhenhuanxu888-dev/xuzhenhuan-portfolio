/* 01 ZMind · AI 数据标注平台体验优化
   主题：浅色工作台，紫 + 黄（与作品集 ZMind 页一致）
   专属交互：画像切换、断点→需求→思路翻牌、功能架构聚焦、色板复制、改版前后对比、可操作原型 */
(function () {
  const App = window.App;
  const A = "assets/zmind/";

  App.defineProto("zmind", {
    file: "zmind", title: "ZMind 标注端 · 高保真原型", poster: A + "a1.webp", width: 1280, height: 800, responsive: true,
    intro: "从任务广场出发，完整走一遍「找任务 → 报名测评 → 查进度 → 作业结算」。",
    entries: [["", "完整原型", "试试：筛选任务 → 报名「数学能力认证」→ 保存草稿再正式提交 → 去「我的任务」看进度 → 查看「作业记录」。"]],
  });

  const PERSONAS = [
    { img: "p1", name: "未入职实习生", scene: "报名前",
      quote: "我学过统计，看到数学方向会点进去。如果要做试卷、还要填问卷，我想先看看每份考什么，再看截止时间，决定这周能不能做完。",
      story: "一名统计专业学生第一次打开数学集训的招募详情。她对任务方向有兴趣，准备填表前先查看考核安排。",
      goal: "判断自己对考核内容是否有准备，以及能否在报名截止前完成全部必需环节。",
      needs: ["知道每份试卷考什么", "提前看到全部必做环节", "确认报名截止时间"] },
    { img: "p2", name: "已入职实习生", scene: "中断回访",
      quote: "昨天填到学校和专业时，我想先查一下，就停了。今天我会先去广场搜项目名。我想知道昨天填的还在不在，以及从哪里接着补。",
      story: "一名实习生填到一半保存了草稿。隔天回来时，他记得项目名称，于是先回任务广场查找。",
      goal: "找回昨天那份申请，保留已填内容，继续补齐缺项。",
      needs: ["认出自己已开始的申请", "知道哪些资料还没填", "从上次停下的位置继续"] },
    { img: "p3", name: "领域专家", scene: "定向邀请",
      quote: "收到邀请我会直接点开详情。我想先看一条交付样例，再确认是按题还是按项目计费。",
      story: "一名法律领域专家收到定向邀请。项目方向与她的专业相关，她打开详情评估具体工作量和合作条件。",
      goal: "了解一份交付要做到什么程度，再结合计费口径决定是否接受邀请。",
      needs: ["确认具体要交付什么", "用交付样例估算工作量", "看清按题还是按项目计费"] },
  ];

  const FLIPS = [
    ["找任务", "公开任务卡片缺少报酬与计价信息", "报名前比较任务报酬与计费方式", "让任务信息呈现更直观"],
    ["报名和测评", "「确认弹窗」看不到本次要提交的资料", "正式提交前核对本次提交的资料", "明确保存与提交的范围"],
    ["查进度、继续申请", "申请状态缺少明确的行动指引", "回访时找回原申请，确认待办并继续办理", "从列表直接接续原申请"],
    ["看结果、加入任务", "笔试通过后的行动顺序不清楚", "通过后确认是否还需办理手续，以及何时、从哪里开始参与", "按参与条件提供下一步入口"],
  ];
  const FLIP_LBL = ["体验断点", "用户需求", "设计思路"];

  const CMPS = [
    { tab: "任务广场", b: "b1", a: "a1", k: "找任务 · 任务广场", h: "01 | 任务卡片同时展示金额与计价方式",
      p: "定向邀请收成一行，首屏留出更多空间展示公开任务。每张卡片都在相同位置列出金额、计价方式和报名截止日期，用户浏览时就能分清「项目总资金」和「每条单价」，再决定是否报名。",
      li: [["定向邀请", "收成一行通知条，不再占据首屏"], ["报酬口径", "金额旁标明「每条」或「项目总资金」"], ["日期和入口", "截止日期固定在卡片底部，方便横向比较"]] },
    { tab: "任务详情", b: "b2", a: "a2", k: "报名和测评 · 提交资料", h: "02 | 区分暂存与提交，提交前核对本次资料",
      p: "报名、试卷和问卷被拆成一列可追踪的步骤，每一步都说明当前状态和解锁条件。",
      li: [["保存草稿", "保存草稿，下次从原申请继续填写"], ["正式提交", "列出本次提交的内容，并说明哪些信息会同步到履历、哪些提交后无法修改"], ["继续测评", "用完成、可操作、锁定区分步骤，说明解锁条件"]] },
    { tab: "我的任务", b: "b3", a: "a3", k: "查进度 · 我的任务", h: "03 | 申请列表逐项说明进度和下一步",
      p: "「我的任务」按待处理、审核中和历史任务分组。待处理记录写明还缺什么，并提供入口；进入审核后提示等待结果；审核通过且需要签约时，记录直接提示联系 HR 办理协议。",
      li: [["资料待补", "→ 补充资料"], ["试卷待完成", "→ 继续作答"], ["审核通过后", "→ 联系 HR"]] },
    { tab: "作业记录", b: "b4", a: "a4", k: "参与之后 · 作业记录", h: "04 | 核对出勤和结算",
      p: "参与任务后，可在同一页查看出勤日历、作业量、合格率与收入构成，并完成薪资确认。",
      li: [["出勤", "按日历展示正常、请假、未出勤与未记录"], ["收入", "日薪、计件与奖励分开列出"], ["确认", "薪资单待确认时置顶提醒"]] },
  ];

  const SWATCHES = [["#FFFFFF", "页面底色"], ["#F8F8F8", "内容容器"], ["#F1F1F3", "导航底色"], ["#FDD864", "主要操作"], ["#161616", "深色文字"]];

  const sigma = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 4h32l-4 8H18l10 8-10 8h14l4 8H4l14-16z" fill="#6c3ce0"/><path d="M18 12h14l4-8-14 8z" fill="#9b7af0"/></svg>`;

  App.registerWork("01", {
    theme: "zmind",
    html: () => `
    <header class="w-hero" data-reveal>
      <div>
        <p class="w-kicker">CH 01 · UI / UX 设计 · 智谱华章 · 实习</p>
        <h1 class="w-hero__title"><span class="zm-logo">${sigma}ZMind</span></h1>
        <p class="w-hero__sub">AI 数据标注平台体验优化</p>
        <p class="w-hero__lead">ZMind 是面向实习生和领域专家的 AI 数据标注协作平台。我梳理了三类角色的申请旅程，重构了任务广场、任务详情与我的任务，让参与者能<span class="zm-hl">看清报酬、核对提交、随时接着办</span>。</p>
        <dl class="w-meta">
          <div><dt>ROLE</dt><dd>AI 数据实习生 · 交互设计</dd></div>
          <div><dt>TIME</dt><dd>2026.10 – 至今</dd></div>
          <div><dt>PLATFORM</dt><dd>Web 标注端</dd></div>
          <div><dt>OUTPUT</dt><dd>改版方案 · 设计规范 · 高保真原型</dd></div>
        </dl>
        <div class="w-stats">
          <div class="w-stat"><b data-count="3">0</b><span>类角色旅程</span></div>
          <div class="w-stat"><b data-count="10">0</b><span>类对象状态</span></div>
          <div class="w-stat"><b data-count="5">0</b><span>个页面重构</span></div>
        </div>
      </div>
      <figure class="w-hero__fig" data-zoom="${A}showcase.webp" data-cap="ZMind · 设计呈现"><img src="${A}showcase.webp" alt="ZMind 标注端界面总览" /></figure>
    </header>

    <section class="w-sec" data-chapter="项目背景">
      <div class="w-sec__head" data-reveal>
        <span class="w-sec__num">01</span><span class="w-sec__en">PROJECT BACKGROUND</span>
        <h2 class="w-sec__title">从一次性笔试，变成持续招募</h2>
      </div>
      <div class="w-cards zm-www" data-reveal>
        <article class="w-card"><span class="w-card__k">WHAT</span><p>ZMind 是面向实习生和领域专家的 AI 数据标注协作平台。参与者可以浏览任务或接收定向邀请，按项目要求提交资料、完成测评，在审核与合作手续完成后开始作业。</p></article>
        <article class="w-card"><span class="w-card__k">WHY</span><p>业务从一次性的入职笔试扩展到持续招募，用户需要在报名前比较任务，也需要在中断后回来继续办理。旧版公开卡片难以直接比较报酬，处于不同进度的申请又共用「查看任务」，用户要进入详情才知道该继续操作还是等待。</p></article>
        <article class="w-card"><span class="w-card__k">HOW</span><p>通过旧版走查、业务规则核对和用户调研，梳理报名、提交与回访三个关键环节：在任务广场补齐计价信息，在详情页呈现当前步骤与后续要求，在「我的任务」提供个人进度对应的操作，并用交互原型核对流程衔接。</p></article>
      </div>
      <h3 class="w-sub" data-reveal>业务流程 <small>// 高亮为本案例主要改版范围，悬停查看</small></h3>
      <div class="w-flow" data-reveal>
        <div><b>01</b><strong>项目发布招募</strong><span>业务方发布任务与要求</span></div><i>→</i>
        <div class="is-scope"><b>02</b><strong>参与者选择任务</strong><span>浏览、比较、接收邀请</span></div><i>→</i>
        <div class="is-scope"><b>03</b><strong>提交资料与测评</strong><span>填写资料、完成试卷与问卷</span></div><i>→</i>
        <div class="is-scope"><b>04</b><strong>审核与合作确认</strong><span>审核结果、签约手续</span></div><i>→</i>
        <div><b>05</b><strong>开始标注或评测</strong><span>进入作业环节</span></div><i>→</i>
        <div class="is-scope"><b>06</b><strong>作业与结算</strong><span>出勤、收入与薪资确认</span></div>
      </div>
    </section>

    <section class="w-sec" data-chapter="用户与情境">
      <div class="w-sec__head" data-reveal>
        <span class="w-sec__num">02</span><span class="w-sec__en">USER AND USAGE CONTEXT</span>
        <h2 class="w-sec__title">三类角色，三种进入方式</h2>
        <p class="w-sec__lead">点击左侧切换角色，查看他们的典型情境、当前目标与核心需求。</p>
      </div>
      <div class="zm-persona" data-reveal>
        <div class="zm-persona__tabs" role="tablist">
          ${PERSONAS.map((p, i) => `<button role="tab" data-i="${i}" class="${i ? "" : "is-on"}"><img src="${A + p.img}.webp" alt="" /><span><strong>${p.name}</strong><span>场景：${p.scene}</span></span></button>`).join("")}
        </div>
        <div class="zm-persona__card" id="zmPersona"></div>
      </div>
      <h3 class="w-sub" data-reveal>访谈需求摘要</h3>
      <div class="zm-interview" data-reveal>
        <article class="w-card"><span class="w-card__k">报名前</span><h4>比较任务与预估投入</h4><p>了解任务内容、计价方式与考核安排，结合截止时间评估是否适合报名。<q>我想知道一天<mark>多少钱</mark>，大概要<mark>做多久</mark>。</q><q>如果要做五份卷、还要填问卷，我会先看<mark>截止时间</mark>。</q></p></article>
        <article class="w-card"><span class="w-card__k">填报时</span><h4>确认保存与提交的影响范围</h4><p>明确草稿保存和正式提交各自会产生什么结果，并确认本次提交的字段及其对个人履历的影响。<q>专业还没核实，我想先把填好的内容<mark>存成草稿</mark>。</q><q>正式提交前，我想知道这次会<mark>交哪些资料</mark>，刚改的专业会不会同步到履历。</q></p></article>
        <article class="w-card"><span class="w-card__k">回访时</span><h4>找回同一次申请</h4><p>从熟悉的入口定位原有申请，确认已填内容被保留，并从上次中断的位置继续办理。<q>第二天我先去任务广场<mark>搜项目名</mark>，因为上次就是从那儿进去的。</q><q>我想先看到<mark>之前填过的内容</mark>，确认还是上次那份申请，再接着补。</q></p></article>
      </div>
    </section>

    <section class="w-sec" data-chapter="设计思路">
      <div class="w-sec__head" data-reveal>
        <span class="w-sec__num">03</span><span class="w-sec__en">DESIGN CONCEPT</span>
        <h2 class="w-sec__title">从体验断点，推导到设计思路</h2>
        <p class="w-sec__lead">四个环节各是一张卡片，<b>点击卡片</b>依次查看：体验断点 → 用户需求 → 设计思路。</p>
      </div>
      <div class="zm-flips" data-reveal>
        ${FLIPS.map((f, i) => `<button class="zm-flip" data-i="${i}" data-s="0"><span class="zm-flip__stage"><span class="zm-flip__h">${f[0]}</span><span class="zm-flip__steps"><i></i><i></i><i></i></span><span class="zm-flip__lbl">${FLIP_LBL[0]}</span><span class="zm-flip__txt">${f[1]}</span><span class="zm-flip__hint">点击 → ${FLIP_LBL[1]}</span></span></button>`).join("")}
      </div>
      <p class="w-note" data-reveal><b>一句话总结：</b>让任务信息更直观、明确保存与提交的范围、从列表直接接续原申请、按参与条件提供下一步入口。</p>
    </section>

    <section class="w-sec" data-chapter="功能架构">
      <div class="w-sec__head" data-reveal>
        <span class="w-sec__num">04</span><span class="w-sec__en">FUNCTIONAL ARCHITECTURE</span>
        <h2 class="w-sec__title">五个模块，围绕一次申请流转</h2>
      </div>
      <div class="zm-arch" id="zmArch" data-reveal>
        <button class="zm-node" data-key="market" data-link="detail" style="grid-area:market"><strong>任务广场</strong><p>发现并比较可报名任务</p><ul><li>任务邀请 · 公开任务</li><li>搜索与筛选</li><li>任务详情</li></ul></button>
        <i class="zm-arr" style="grid-area:a1">→</i>
        <button class="zm-node zm-node--y" data-key="detail" data-link="market mine resume" style="grid-area:detail"><strong>任务详情</strong><p>查看要求、报名与测评</p><ul><li>步骤与解锁条件</li><li>保存草稿 / 正式提交</li></ul></button>
        <i class="zm-arr" style="grid-area:a2">→</i>
        <button class="zm-node" data-key="mine" data-link="detail records" style="grid-area:mine"><strong>我的任务</strong><p>继续或查询已有申请</p><ul><li>待处理</li><li>审核中</li><li>历史任务</li></ul></button>
        <button class="zm-node zm-node--sub" data-key="resume" data-link="detail" data-conn="↑ 资料预填与提交快照" style="grid-area:resume"><strong>我的履历</strong><p>维护可复用的个人资料</p><ul><li>个人信息</li><li>合作协议</li><li>账号安全</li></ul></button>
        <button class="zm-node zm-node--sub" data-key="records" data-link="mine" data-conn="↓ 参与任务后" style="grid-area:records"><strong>作业记录</strong><p>参与过的工作与薪资结算</p><ul><li>出勤与作业明细</li><li>收入统计</li><li>薪资确认</li></ul></button>
        <p class="zm-arch__hint" style="grid-area:hint">// 悬停任意模块，查看与它直接相连的模块 · 全局入口：设置 · 通知 · 账号</p>
      </div>
    </section>

    <section class="w-sec" data-chapter="设计呈现">
      <div class="w-sec__head" data-reveal>
        <span class="w-sec__num">05</span><span class="w-sec__en">DESIGN PRESENTATION</span>
        <h2 class="w-sec__title">从低保真到高保真</h2>
      </div>
      <h3 class="w-sub" data-reveal>低保真页面 <small>// 8 个关键步骤</small></h3>
      <figure class="w-fig" data-reveal data-zoom="${A}lofi.webp" data-cap="低保真页面：点开任务 → 核对提交 → 继续测评 → 交卷 → 问卷 → 审核 → 手续 → 参与方式"><div class="w-fig__frame"><img src="${A}lofi.webp" alt="ZMind 低保真页面" loading="lazy" /></div></figure>

      <h3 class="w-sub" data-reveal>设计规范 <small>// 点击色块复制色值</small></h3>
      <div class="w-two" data-reveal>
        <div>
          <p class="w-sec__lead" style="margin:0">ZMind 的标识取形于求和符号「Σ」，用相接的几何折面表达不同专业判断的汇聚。字体选用阿里巴巴普惠体 3.0，中英文与数字混排简洁，任务列表里的名称和金额一眼就能找到重点。白与浅灰容器划分区域，<b>黄色只留给关键操作</b>。</p>
          <div class="zm-swatches">${SWATCHES.map(([c, n]) => `<button class="zm-swatch" data-hex="${c}"><i style="background:${c}"></i><span><b>${c}</b>${n}</span></button>`).join("")}</div>
        </div>
        <figure class="w-fig" style="margin:0" data-zoom="${A}spec.webp" data-cap="设计规范：Logo 与品牌 · 字体与层级 · 配色与状态 · 组件与视觉层级"><div class="w-fig__frame"><img src="${A}spec.webp" alt="设计规范" loading="lazy" /></div></figure>
      </div>

      <h3 class="w-sub" data-reveal>视觉探索 <small>// 早期探索 → 结构调整 → 信息收敛</small></h3>
      <figure class="w-fig" data-reveal data-zoom="${A}explore.webp" data-cap="视觉探索：强化招募状态和任务入口 → 减弱背景色 → 把金额与任务摘要放到重要位置"><div class="w-fig__frame"><img src="${A}explore.webp" alt="视觉探索" loading="lazy" /></div></figure>

      <h3 class="w-sub" data-reveal>改版前后 <small>// 拖动或移动鼠标对比 · 左：改版前 / 右：改版后</small></h3>
      <div class="zm-cmp" data-reveal>
        <div>
          <div class="zm-cmp__tabs">${CMPS.map((c, i) => `<button data-i="${i}" class="${i ? "" : "is-on"}">${c.tab}</button>`).join("")}</div>
          <div class="cmp" data-compare id="zmCmp">
            <img class="cmp__after" src="${A}a1.webp" alt="改版后" />
            <div class="cmp__before"><img src="${A}b1.webp" alt="改版前" /></div>
            <i class="cmp__line"></i>
            <span class="cmp__tag cmp__tag--b">BEFORE 改版前</span><span class="cmp__tag cmp__tag--a">AFTER 改版后</span>
          </div>
        </div>
        <aside class="zm-cmp__info" id="zmCmpInfo"></aside>
      </div>
    </section>

    <section class="w-sec" data-chapter="交互原型">
      <div class="w-sec__head" data-reveal>
        <span class="w-sec__num">06</span><span class="w-sec__en">INTERACTIVE PROTOTYPE</span>
        <h2 class="w-sec__title">亲手走一遍申请流程</h2>
        <p class="w-sec__lead">这是交付给研发的高保真交互原型，可以直接在下面操作；点右上角「全屏」获得更大的操作空间。</p>
      </div>
      <div data-proto="zmind" data-reveal></div>
    </section>

    <section class="w-sec" data-chapter="申请旅程">
      <div class="w-sec__head" data-reveal>
        <span class="w-sec__num">07</span><span class="w-sec__en">APPLICANT JOURNEY</span>
        <h2 class="w-sec__title">改版后的申请旅程</h2>
      </div>
      <div class="zm-journey">
        <div class="zm-stop" data-reveal><img src="${A}j1.webp" alt="" loading="lazy" /><b>STEP 01</b><h4>在卡片上比较报酬</h4><small>选择任务 · 任务广场</small><p>金额旁标明「每条」或「项目总资金」，截止日期固定在卡片底部，方便横向比较。</p></div>
        <div class="zm-stop" data-reveal><img src="${A}j2.webp" alt="" loading="lazy" /><b>STEP 02</b><h4>草稿与正式提交分开</h4><small>填写资料 · 报名表单</small><p>资料未齐时可先存草稿。正式提交前，确认窗口列出本次字段和履历同步范围。</p></div>
        <div class="zm-stop" data-reveal><img src="${A}j3.webp" alt="" loading="lazy" /><b>STEP 03</b><h4>从原申请接着办</h4><small>次日回访 · 我的任务</small><p>「待处理」记录直接写明缺哪些资料或还剩哪份试卷，旁边提供「补充资料」或「继续作答」。</p></div>
        <div class="zm-stop" data-reveal><img src="${A}j4.webp" alt="" loading="lazy" /><b>STEP 04</b><h4>通过后看清签约安排</h4><small>跟进结果 · 我的任务</small><p>需要签约的记录同时显示审核结果、待办手续和「联系 HR」入口。</p></div>
      </div>
    </section>`,

    mount(root) {
      const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];

      /* 画像切换 */
      const card = $("#zmPersona");
      const renderP = (i) => {
        const p = PERSONAS[i];
        card.innerHTML = `<div class="zm-bubble">“${p.quote}”</div>
          <div class="zm-persona__grid">
            <div><h5>典型情境</h5><p>${p.story}</p></div>
            <div><h5>当前目标</h5><p>${p.goal}</p></div>
            <div><h5>核心需求</h5><div class="zm-needs">${p.needs.map((n) => `<span>${n}</span>`).join("")}</div></div>
          </div>`;
      };
      renderP(0);
      $$(".zm-persona__tabs button").forEach((b) => b.addEventListener("click", () => {
        $$(".zm-persona__tabs button").forEach((x) => x.classList.toggle("is-on", x === b));
        card.classList.add("is-swap"); App.sound.key();
        setTimeout(() => { renderP(+b.dataset.i); card.classList.remove("is-swap"); }, 220);
        App.lcd.say("PERSONA · " + PERSONAS[+b.dataset.i].name, 1400);
      }));

      /* 翻牌：断点 → 需求 → 思路 */
      $$(".zm-flip").forEach((f) => f.addEventListener("click", () => {
        if (f.classList.contains("is-flipping")) return;
        const i = +f.dataset.i, s = (+f.dataset.s + 1) % 3;
        f.classList.add("is-flipping"); App.sound.knob();
        setTimeout(() => {
          f.dataset.s = s;
          f.querySelector(".zm-flip__lbl").textContent = FLIP_LBL[s];
          f.querySelector(".zm-flip__txt").textContent = FLIPS[i][s + 1];
          f.querySelector(".zm-flip__hint").textContent = s < 2 ? `点击 → ${FLIP_LBL[s + 1]}` : "↺ 再点一次从头看";
          f.classList.remove("is-flipping");
          if (s === 2) App.lcd.say("INSIGHT · " + FLIPS[i][3], 1800, true);
        }, 250);
      }));

      /* 功能架构：悬停聚焦相连模块 */
      const arch = $("#zmArch");
      const nodes = $$(".zm-node");
      const focus = (node) => {
        const links = node ? node.dataset.link.split(" ") : [];
        arch.classList.toggle("is-focus", !!node);
        nodes.forEach((n) => n.classList.toggle("is-on", n === node || links.includes(n.dataset.key)));
      };
      if (App.isPhone() || App.isCompact()) {
        let selected = null;
        $(".zm-arch__hint", arch).textContent = "点按任意模块，查看与它直接相连的模块 · 全局入口：设置 · 通知 · 账号";
        nodes.forEach((n) => {
          n.setAttribute("aria-pressed", "false");
          n.addEventListener("click", () => {
            selected = selected === n ? null : n;
            focus(selected);
            nodes.forEach((m) => m.setAttribute("aria-pressed", String(m === selected)));
          });
        });
      } else {
        nodes.forEach((n) => {
          n.addEventListener("mouseenter", () => focus(n));
          n.addEventListener("mouseleave", () => focus(null));
        });
      }

      /* 色板：点击复制 */
      $$(".zm-swatch").forEach((s) => s.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(s.dataset.hex); } catch (e) {}
        s.classList.add("is-copied"); App.sound.ok();
        App.lcd.say("COPIED ✓ " + s.dataset.hex, 1500, true);
        setTimeout(() => s.classList.remove("is-copied"), 1600);
      }));

      /* 改版前后 */
      const cmp = $("#zmCmp"), info = $("#zmCmpInfo");
      const renderC = (i) => {
        const c = CMPS[i];
        App.mobileImages.set(cmp.querySelector(".cmp__after"), A + c.a + ".webp");
        App.mobileImages.set(cmp.querySelector(".cmp__before img"), A + c.b + ".webp");
        info.innerHTML = `<small>✦ ${c.k}</small><h4>${c.h}</h4><p>${c.p}</p><ul>${c.li.map(([b, t]) => `<li><b>${b}</b>　${t}</li>`).join("")}</ul>`;
      };
      renderC(0);
      $$(".zm-cmp__tabs button").forEach((b) => b.addEventListener("click", () => {
        $$(".zm-cmp__tabs button").forEach((x) => x.classList.toggle("is-on", x === b));
        App.sound.key(); renderC(+b.dataset.i);
        cmp.style.setProperty("--p", "50%");
      }));
    },
  });
})();
