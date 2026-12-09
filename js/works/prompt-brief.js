/* 02 Prompt Brief · 自然语言需求转写 Agent Skill
   主题：黑金终端（与作品集 Prompt Brief 页一致）
   专属交互：口语 → 规格演示（直接执行 / 加载 Skill 对照）、216 条知识库浏览与口语搜索、案例图表、七任务对照开关 */
(function () {
  const App = window.App;
  const A = "assets/pb/";

  /* 三句口语：规格字段与对照结果均摘自作品集 Prompt Brief 页 */
  const SAYS = [
    { say: "先做几个图标看看。", tag: "代表案例 · 交付阶段",
      direct: [["c", "# 模型只收到原话，没有数量与停止条件"], ["", "→ 理解为「做一套图标」，直接批量生成"], ["bad", "实测两次：交付 18 个、74 个 PNG"], ["bad", "数量落在 3–5 个目标区间：0 / 2"]],
      fields: [["交付物", "图标样稿（PNG）"], ["阶段", "本轮只交 3–5 个样稿，备选方案只列名称、不生成文件"], ["一致性", "同一风格，便于放在一起比较"], ["停止条件", "交付后等待用户确认风格，再决定是否批量"], ["验收", "① 首轮数量符合约定 ② 样稿风格一致"]],
      skill: [["ok", "实测两次：交付 4 个、6 个 PNG"], ["ok", "数量落在目标区间：0 / 2 → 1 / 2"]] },
    { say: "只改这里，其他都保留。", tag: "修改范围",
      direct: [["c", "# 没有说明「这里」之外的部分如何处理"], ["", "→ 倾向于返回整份重写后的文件"], ["bad", "局部替换补测：输出 524 Token"]],
      fields: [["交付物", "对目标片段的最小修改"], ["范围", "只改指定位置；范围外的结构、文案与样式保持原样"], ["方式", "返回唯一片段替换，而不是整份文件"], ["验收", "交付前对照改动前后，确认范围外无变化"]],
      skill: [["ok", "局部替换补测：输出 524 → 21 Token"], ["ok", "两组各通过 5 / 5，生成的最终文件相同"]] },
    { say: "这个负责人还没定。", tag: "待确认事项",
      direct: [["c", "# 原话是一个「暂不确定」的信息"], ["", "→ 没有对应字段时，模型需要自己决定如何处理空缺"]],
      fields: [["交付物", "按原需求完成文档"], ["待确认", "保留「负责人待确认」，不自行补全人名"], ["追问", "只有当剩余歧义会改变结果时才再确认"], ["验收", "待确认项在交付物中可见、可追踪"]],
      skill: [["ok", "规格把不确定信息作为显式字段保留下来"]] },
  ];

  const TASKS = [
    ["活动报名页", 0, 2, "10 → 12"], ["图标样稿", 0, 1, "6 → 9"], ["保存后跳转", 2, 2, "11 → 12"], ["会议纪要", 0, 1, "9 → 11"],
    ["会议室预约", 2, 2, "12 → 12"], ["软糖标签拖拽", 0, 0, "5 → 10"], ["到场率与打印", 1, 2, "10 → 12"],
  ];

  const head = (n, en, t, lead = "") => `<div class="w-sec__head" data-reveal><span class="w-sec__num">${n}</span><span class="w-sec__en">${en}</span><h2 class="w-sec__title">${t}</h2>${lead ? `<p class="w-sec__lead">${lead}</p>` : ""}</div>`;
  const fig = (src, cap) => `<figure class="w-fig" data-reveal data-zoom="${A + src}" data-cap="${cap}"><div class="w-fig__frame"><img src="${A + src}" alt="${cap}" loading="lazy" /></div><figcaption>${cap}</figcaption></figure>`;

  App.registerWork("02", {
    theme: "pb",
    html: () => `
    <header class="w-hero" data-reveal>
      <div>
        <p class="w-kicker">CH 02 · AI AGENT SKILL · 个人开源项目</p>
        <h1 class="w-hero__title pb-title">Prompt <span class="pb-glow">Brief</span></h1>
        <p class="w-hero__lead">面向编程、交互设计与办公场景。用户用自然语言交办，Skill 提取<b class="pb-hl">交付物、执行边界与验收条件</b>，让模型直接完成工作；需要移交时，生成可复制的提示词。</p>
        <div class="pb-tags"><span>需求转译</span><span>知识库设计</span><span>任务评测</span></div>
        <div class="w-stats">
          <div class="w-stat"><b data-count="24">0</b><span>场景专题知识库</span></div>
          <div class="w-stat"><b data-count="28">0</b><span>次端到端对照评测</span></div>
          <div class="w-stat"><b>5/14→10/14</b><span>首轮通过全部关键项</span></div>
          <div class="w-stat"><b>−7.1%</b><span>Token 成本（质量持平）</span></div>
        </div>
      </div>
      <figure class="w-hero__fig" data-zoom="${A}hero.webp" data-cap="Prompt Brief"><img src="${A}hero.webp" alt="Prompt Brief 主视觉：一句话被整理成三条可勾选的规格" /></figure>
    </header>

    <section class="w-sec" data-chapter="项目背景">
      ${head("01", "BACKGROUND", 'AI 理解了要做什么，<span class="pb-dim">却容易忽略</span>「该做到哪一步」', "在日常工作中，我会让 AI 帮我写代码、制作交互原型、整理表格。一个反复出现的问题是：模型能识别任务类型，却容易漏掉我对执行过程的要求。我希望保留自然对话的便利，同时让这些容易被忽略的要求真正影响模型的行动——这成为 Prompt Brief 的设计起点。")}
      <div class="pb-quotes" data-reveal>
        <div class="pb-quote"><q>先做几个，确认风格再继续。</q><div><b>交付阶段</b><span>本轮只交 3–5 个样稿，备选方案只列名称、不生成文件</span></div></div>
        <div class="pb-quote"><q>只改这里，其他都保留。</q><div><b>修改范围</b><span>交付前对照改动前后，范围外的结构、文案与样式保持原样</span></div></div>
        <div class="pb-quote"><q>这个负责人还没定。</q><div><b>待确认事项</b><span>保留「负责人待确认」</span></div></div>
      </div>
    </section>

    <section class="w-sec" data-chapter="口语转规格">
      ${head("02", "TRY IT", "同一句话，加不加 Skill 有什么不同", "选一句口语，切换「直接执行 / 加载 Skill」，看模型收到的任务说明如何变化。右侧结果摘自作品集中的对照评测。")}
      <div class="pb-demo" data-reveal>
        <div class="pb-demo__side">
          <h5>// 用户原话</h5>
          ${SAYS.map((s, i) => `<button class="pb-say ${i ? "" : "is-on"}" data-i="${i}">“${s.say}”<small>${s.tag}</small></button>`).join("")}
          <div class="pb-switch"><button data-m="direct">直接执行</button><button data-m="skill" class="is-on">加载 Skill</button></div>
        </div>
        <div class="pb-term" id="pbTerm"></div>
      </div>
    </section>

    <section class="w-sec" data-chapter="研究与知识库">
      ${head("03", "RESEARCH", '同一句日常表达，<span class="pb-dim">在不同场景需要不同的执行规则</span>', "我梳理了 6 篇关于提示词工程、需求歧义和指令遵循的论文，并结合 W3C、Apple、Microsoft 等资料，为编程、交互、办公三个场景各整理了 8 个专题。每条映射记录用户可能怎么说、对应什么专业概念、模型应采取什么行动，以及在什么条件下适用。")}
      <div class="pb-qa" data-reveal>
        <div><span>什么样的任务说明，有助于模型执行？</span><i>⟶</i><span>提取交付物、范围与验收条件</span></div>
        <div><span>用户描述不完整时，何时值得追问？</span><i>⟶</i><span>先查已有信息，剩余歧义会改变结果时再确认</span></div>
        <div><span>怎样把用户的感受描述转成具体要求？</span><i>⟶</i><span>结合领域资料，把感受拆成可观察的行为</span></div>
      </div>
      <h3 class="w-sub" data-reveal>知识库 <small>// 24 个专题 × 9 条映射，点击专题查看，或直接输入一句口语搜索</small></h3>
      <div class="pb-kb" data-reveal>
        <div class="pb-kb__search"><span>&gt;</span><input id="pbQ" type="search" placeholder="输入一句口语，比如：按钮灰了不知道为什么" aria-label="搜索知识库" /></div>
        <div class="pb-kb__try">试试：${["点完没感觉", "页面不要跳", "表格要能打印", "颜色太乱", "手机上也能用", "别丢我填的内容"].map((t) => `<button data-try="${t}">${t}</button>`).join("")}</div>
        <div class="pb-kb__head"><span>用户可能怎么说</span>→<span>对应专业概念</span>→<span>模型该怎么做</span>→<span>什么条件下适用</span></div>
        <div class="pb-kb__grid" id="pbGrid"></div>
        <div class="pb-kb__rows" id="pbRows"></div>
      </div>
    </section>

    <section class="w-sec" data-chapter="产品框架">
      ${head("04", "FRAMEWORK", "从自然语言到可验收的产物")}
      <div class="pb-steps" data-reveal>
        <div><b>1</b><strong>选择模型</strong><span>沿用客户端所选模型</span></div>
        <div><b>2</b><strong>自然语言交办</strong><span>用原话附上材料</span></div>
        <div><b>3</b><strong>提取任务与边界</strong><span>明确产物、范围和阶段</span></div>
        <div><b>4</b><strong>按需调用知识</strong><span>只读会影响结果的专题</span></div>
        <div><b>5</b><strong>执行并核验</strong><span>默认交成品，按条件验证</span></div>
      </div>
    </section>

    <section class="w-sec" data-chapter="三轮迭代">
      ${head("05", "ITERATION", "三轮迭代，逐步验证实际交付")}
      <div class="w-cards pb-rounds" data-reveal>
        <article class="w-card"><div class="pb-round__tag"><b>ROUND 1</b><span>PROMPT</span></div><h4>验证需求能否被准确转写</h4>
          <ul><li>三个场景各选 1 个任务，原始表达 vs 加载 Skill 各运行 2 次</li><li>逐项核对提示词的检查项得分</li><li>同时记录成本代价，暴露下一轮要验证的问题</li></ul>
          <div class="pb-round__num"><strong>30/36 → 35/36</strong><span>全量加载时，总 Token +37.7%</span></div></article>
        <article class="w-card"><div class="pb-round__tag"><b>ROUND 2</b><span>DELIVERABLE</span></div><h4>把评测对象换成实际交付物</h4>
          <ul><li>7 个任务真实生成文件、完成修改或输出统计结果</li><li>两组各跑 2 次，共 28 次有效执行（GLM-5.3 / ZCode）</li><li>评测前先冻结每个任务的关键条件，再逐项检查产物</li></ul>
          <div class="pb-round__num"><strong>28 次</strong><span>GLM-5.3 / ZCode · 有效执行</span></div></article>
        <article class="w-card"><div class="pb-round__tag"><b>ROUND 3</b><span>REGRESSION</span></div><h4>压缩上下文做回归测试</h4>
          <ul><li>宽泛加载改为按任务选择专题，缩小局部修改的输出范围</li><li>覆盖预约、局部修改与到场统计的受控对照（GPT-6.2 Sol）</li><li>新旧版本质量持平的前提下比较成本</li></ul>
          <div class="pb-round__num"><strong>27/27 · −7.1%</strong><span>全部检查通过，总 Token 87,968 → 81,704</span></div></article>
      </div>
    </section>

    <section class="w-sec" data-chapter="代表案例">
      ${head("06", "CASE STUDY", '“先做几个图标看看” <span class="pb-dim">—— 模型应该在哪里停下来？</span>', "用户意图是先用少量样稿判断风格，确认后再批量。拆成两个验收点：首轮数量符合约定；样稿便于放在一起比较。同一任务、各运行两次。")}
      <div class="pb-chart" data-reveal>
        <div class="pb-chart__hd"><b>实际交付 PNG 数（个）</b><span>3–5 个目标区间</span></div>
        <div class="pb-bars">
          <div><span>直接执行 · 1</span><em style="--w:${18 / 80 * 100}%"></em><b>18</b></div>
          <div><span>直接执行 · 2</span><em style="--w:${74 / 80 * 100}%"></em><b>74</b></div>
          <div class="is-skill"><span>加载 Skill · 1</span><em style="--w:${4 / 80 * 100}%"></em><b>4</b></div>
          <div class="is-skill"><span>加载 Skill · 2</span><em style="--w:${6 / 80 * 100}%"></em><b>6</b></div>
        </div>
        <p class="w-note">数量达标次数 <b>0/2 → 1/2</b>：加载 Skill 后，模型会先交少量同风格样稿并等待确认。</p>
      </div>
    </section>

    <section class="w-sec" data-chapter="最终效果">
      ${head("07", "RESULTS", "更多任务能在首轮满足关键要求", "按严格复核口径，7 个任务的端到端对照中，首轮通过全部关键项的执行从 5/14 次提升至 10/14 次，检查项总分从 63/84 提升至 78/84。")}
      <div class="w-two">
        <div class="pb-tasks" id="pbTasks" data-reveal>
          <div class="pb-tasks__hd"><strong>首轮通过<b id="pbPass">5/14</b></strong><div class="pb-switch" style="margin:0"><button data-t="0" class="is-on">直接执行</button><button data-t="1">加载 Skill</button></div></div>
          ${TASKS.map((t) => `<div class="pb-task" data-a="${t[1]}" data-b="${t[2]}"><span>${t[0]}</span><span class="pb-pass"><i></i><i></i><em>0/2</em></span><code>${t[3]}</code></div>`).join("")}
          <p class="pb-term__note" style="padding:0 18px 14px">每格是 1 次执行，亮起为首轮通过；右列为检查项得分（/12）。</p>
        </div>
        <div class="pb-tokens" data-reveal>
          <span class="w-kicker">版本复测 · 总 Token</span>
          <strong>−7.1%<small>两版均过 27/27</small></strong>
          <div class="pb-tk"><span>V3.1</span><em style="--w:100%"></em><span>87,968</span></div>
          <div class="pb-tk v2"><span>V3.2</span><em style="--w:${81704 / 87968 * 100}%"></em><span>81,704</span></div>
          <div class="pb-scn"><span>会议室预约<b>−9.4%</b></span><span>到场率统计<b>−12.5%</b></span><span>局部保存修复<b class="up">+4.8%</b></span></div>
          <p class="w-note" style="margin:0">两组实验分别回答了「Skill 能否改善实际交付」和「已达到的质量能否用更少 Token 维持」。</p>
        </div>
      </div>
      <p class="pb-final" data-reveal>“Prompt Brief 把用户的原话转成可执行的规格，明确<em>要交什么、做到哪一步、怎样算完成</em>，让 AI 按原意交付可核验的成果。”</p>
      <h3 class="w-sub" data-reveal>作品集原页 <small>// 点击看大图</small></h3>
      <div class="w-two">${fig("pb1.webp", "01–02 · 背景与研究")}${fig("pb2.webp", "02–03 · 知识库与框架")}</div>
      <div class="w-two">${fig("pb3.webp", "04–05 · 迭代与案例")}${fig("pb4.webp", "06 · 最终效果")}</div>
    </section>`,

    mount(root) {
      const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];

      /* ---------- 口语 → 规格 ---------- */
      const term = $("#pbTerm");
      let sel = 0, mode = "skill", tok = 0;
      const line = (cls, txt) => `<div class="${cls}">${txt}</div>`;
      async function render() {
        const my = ++tok, s = SAYS[sel];
        const parts = [`<div class="pb-term__bar"><i></i><i></i><i></i><span>prompt-brief · ${mode === "skill" ? "skill loaded" : "raw prompt"}</span></div>`,
          line("u", `<span class="k">user&gt;</span> ${s.say}`)];
        term.innerHTML = parts.join("");
        const add = async (html, wait = 160) => { await App.sleep(wait); if (my !== tok) throw 0; term.insertAdjacentHTML("beforeend", html); App.sound.tick(0.6); };
        try {
          if (mode === "direct") {
            for (const [c, t] of s.direct) await add(line(c, (c === "bad" ? "✗ " : "") + t), 260);
          } else {
            await add(line("c", "# 识别场景 → 读取相关专题 → 提取规格"), 260);
            await add(line("k", "spec:"), 220);
            for (const [k, v] of s.fields) await add(`<div class="field"><b>${k}</b><span>${v}</span></div>`, 200);
            await add("<br/>", 120);
            for (const [c, t] of s.skill) await add(line(c, "✓ " + t), 260);
          }
          await add(`<p class="pb-term__note">// 对照数据来自作品集中的端到端评测；第三句为规格示意</p>`, 200);
        } catch (e) {}
      }
      $$(".pb-say").forEach((b) => b.addEventListener("click", () => {
        sel = +b.dataset.i; App.sound.key();
        $$(".pb-say").forEach((x) => x.classList.toggle("is-on", x === b)); render();
      }));
      $$(".pb-demo .pb-switch button").forEach((b) => b.addEventListener("click", () => {
        mode = b.dataset.m; App.sound.knob();
        $$(".pb-demo .pb-switch button").forEach((x) => x.classList.toggle("is-on", x === b));
        App.lcd.say(mode === "skill" ? "SKILL · LOADED" : "SKILL · OFF", 1200, true); render();
      }));
      // 进入视野才开始打字
      new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { render(); o.disconnect(); } }, { root: document.getElementById("wvScroll"), threshold: 0.3 }).observe(term);

      /* ---------- 知识库 ---------- */
      const KB = window.PB_KB || {};
      const grid = $("#pbGrid"), rows = $("#pbRows"), q = $("#pbQ");
      grid.innerHTML = Object.entries(KB).map(([scene, topics]) =>
        `<div class="pb-kb__row"><b>${scene}</b>${topics.map((t, i) => `<button data-s="${scene}" data-i="${i}">${t.label}</button>`).join("")}<em>${topics.reduce((a, t) => a + t.rows.length, 0)}</em></div>`).join("");
      const rowHtml = (r, hl) => {
        const mark = (s) => (hl ? s.replace(hl, (m) => `<mark>${m}</mark>`) : s);
        return `<div class="pb-row"><code>${r[0]}</code><span class="say">${mark(r[2])}</span><span class="term">${r[1]}</span><span>${r[3]}<br/><small style="color:var(--w-muted)">${r[4]}</small></span></div>`;
      };
      function showTopic(scene, i) {
        const t = KB[scene][i];
        $$("button", grid).forEach((b) => b.classList.toggle("is-on", b.dataset.s === scene && +b.dataset.i === i));
        rows.innerHTML = `<div class="pb-kb__title">${scene} · ${t.title}<small>${t.rows.length} 条映射</small></div>` + t.rows.map((r) => rowHtml(r)).join("");
        rows.scrollTop = 0;
      }
      grid.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b) return;
        App.sound.key(); q.value = ""; $$("button", grid).forEach((x) => x.classList.remove("is-hit"));
        showTopic(b.dataset.s, +b.dataset.i);
        App.lcd.say(`KB · ${b.dataset.s} · ${b.textContent}`, 1400);
      });
      // 口语搜索：按字的二元组重合度打分
      const grams = (s) => { const t = s.replace(/[\s，。、？！,.?!「」“”]/g, ""); const g = new Set(); for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2)); return g; };
      function search(text) {
        const g = grams(text);
        $$("button", grid).forEach((x) => x.classList.remove("is-hit", "is-on"));
        if (!g.size) { showTopic("交互", 5); return; }
        const hits = [];
        for (const [scene, topics] of Object.entries(KB)) topics.forEach((t, ti) => t.rows.forEach((r) => {
          const hay = r[2] + " " + r[1];
          let s = 0; g.forEach((x) => { if (hay.includes(x)) s++; });
          if (s) hits.push({ s, r, scene, ti, t });
        }));
        hits.sort((a, b) => b.s - a.s);
        const top = hits.slice(0, 6);
        top.forEach((h) => { const b = grid.querySelector(`button[data-s="${h.scene}"][data-i="${h.ti}"]`); b && b.classList.add("is-hit"); });
        const re = new RegExp([...g].map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
        rows.innerHTML = `<div class="pb-kb__title">“${text}” 的匹配结果<small>${hits.length ? `在 216 条中找到 ${hits.length} 条相关，显示前 ${top.length} 条` : "没有找到，换个说法试试"}</small></div>` +
          top.map((h) => rowHtml(h.r, re).replace('<code>', `<code title="${h.scene} · ${h.t.label}">`)).join("");
      }
      let qt = 0;
      q.addEventListener("input", () => { clearTimeout(qt); qt = setTimeout(() => search(q.value.trim()), 160); App.sound.tick(0.5); });
      $$(".pb-kb__try button").forEach((b) => b.addEventListener("click", () => { q.value = b.dataset.try; App.sound.key(); search(b.dataset.try); }));
      showTopic("交互", 5);

      /* ---------- 七任务对照 ---------- */
      const tasks = $("#pbTasks"), pass = $("#pbPass");
      const setT = (skill) => {
        tasks.classList.toggle("is-skill", skill);
        let n = 0;
        $$(".pb-task", tasks).forEach((r) => {
          const v = +(skill ? r.dataset.b : r.dataset.a); n += v;
          r.querySelectorAll(".pb-pass i").forEach((i, k) => i.classList.toggle("on", k < v));
          r.querySelector(".pb-pass em").textContent = `${v}/2`;
        });
        pass.textContent = `${n}/14`;
      };
      setT(false);
      $$(".pb-tasks .pb-switch button").forEach((b) => b.addEventListener("click", () => {
        $$(".pb-tasks .pb-switch button").forEach((x) => x.classList.toggle("is-on", x === b));
        App.sound.knob(); setT(b.dataset.t === "1");
        App.lcd.say(b.dataset.t === "1" ? "RESULT · 10/14 PASSED" : "RESULT · 5/14 PASSED", 1500, true);
      }));
    },
  });
})();
