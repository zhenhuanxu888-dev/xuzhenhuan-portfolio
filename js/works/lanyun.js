/* 03 蓝耘天衍 / 星河 · 桌面端智能体与 AI 营销智能体
   主题：天衍 = 浅蓝玻璃；星河 = 深紫星空。滚动到星河部分时，整个频道自动切换成深色。
   专属交互：工作记录浏览器（搜索 / 筛选 / 展开）、调研频次条、六步主线 → 直接跳到原型对应步骤、3 个可操作原型 */
(function () {
  const App = window.App;
  const A = "assets/lanyun/";

  App.defineProto("ty-onboarding", {
    file: "tianyan-onboarding", title: "完成你的第一次桌面任务", poster: A + "p04.webp",
    intro: "从场景选择、示例指令到新手任务，体验一条首次使用路径。",
    entries: [
      ["welcome", "完整新手路径", "点击「开始引导」进入产品引导，跟随提示了解工作区与任务入口。"],
      ["scene", "场景与示例", "选择一个工作场景，确认后体验使用提示与示例任务。"],
      ["task", "新手任务清单", "查看任务清单，试试示例指令与右下角的使用技巧。"],
    ],
  });
  App.defineProto("ty-team", {
    file: "tianyan-team", title: "让一项任务在团队中接力", poster: A + "p06.webp", responsive: true,
    intro: "带着项目上下文进入节点，查看结果，再决定提交审核还是继续修改。",
    entries: [
      ["room", "节点协作与审核", "在右侧查看上下文和产出；试着提交当前节点，再进入审核流程。"],
      ["flow", "任务接力", "查看节点状态与负责人，点击已解锁节点，观察上一棒的交接信息。"],
      ["knowledge", "知识与权限", "切换知识库目录，查看文件可见范围；再从左侧进入项目与成员管理。"],
    ],
  });
  App.defineProto("xinghe", {
    file: "xinghe", title: "从营销目标到可编辑的内容", poster: A + "p09.webp", mobilePan: .66,
    intro: "可以顺着六个阶段体验，也可以直接进入品牌资料、策略比较或发布预览。",
    entries: [
      ["intent", "任务创建", "输入营销目标、选择渠道与内容形式，点击下一步进入洞察。"],
      ["brand", "品牌资料", "切换人设、产品、案例与品牌词库，查看持续创作所需的品牌上下文。"],
      ["insight", "洞察依据", "打开洞察卡片，查看案例、热点与品牌匹配信息，再进入策略选择。"],
      ["strategy", "策略与生成", "比较策略、调整生成参数，确认后查看模拟生成过程。"],
      ["edit", "人工优化", "直接编辑初稿，或通过对话提出修改要求，再进入发布预览。"],
      ["publish", "发布预览", "选择渠道、时间并查看预览。这里仅演示流程，不会真实发布。"],
    ],
  });

  /* 工作记录：摘自原「需求管理 / Bug 管理」表，仅保留标题、描述、优先级与状态 */
  const RECORDS = [
    ["需求", "创建自定义技能（Skill）", "P0", "已完成", "能力扩展", "支持用户创建自定义技能。", "让用户能够按自己的任务补充技能入口。"],
    ["需求", "提升反应速度", "P0", "待启动", "执行反馈", "用户普遍反馈反应速度较慢。", "任务等待时间与用户对执行状态的理解。"],
    ["需求", "工作区文件管理", "P2", "待启动", "文件管理", "提示工作区权限不足、是否增加文件夹恢复按钮、工作区引导。", "文件操作需要明确权限、恢复入口与操作引导。"],
    ["需求", "Token 用量及余额可视化", "P1", "已完成", "成本感知", "让用户明确用了多少 Token、本次预计使用多少、剩余多少。", "把模型调用成本转化为用户可理解的反馈。"],
    ["需求", "文件一键拖入对话框", "P1", "已完成", "任务输入", "支持直接将文件拖入对话框。", "缩短从本地文件到任务输入的操作路径。"],
    ["需求", "增加产品新手引导与讲解视频", "P1", "已完成", "首次使用", "原表未填写详细描述。", "首次使用时，帮助用户理解产品价值与操作入口。"],
    ["Bug", "网络检索失败", "P0", "已解决", "工具调用", "网络检索失败。", "外部信息获取失败对任务链路的影响。"],
    ["Bug", "生成内容复制粘贴后与实际不符", "P0", "已解决", "结果交付", "生成的内容复制粘贴之后与实际不符。", "展示结果与实际可使用内容的一致性。"],
    ["Bug", "执行中失败提醒过于明显", "P1", "已解决", "执行反馈", "失败提示建议改为浅灰色，当前执行过程中的失败提醒过于明显。", "异常提醒的视觉权重与任务执行状态之间的关系。"],
    ["Bug", "Skill 没有自动引用", "P0", "已解决", "上下文传递", "从技能中心点击「去使用」时没有带到对话窗口，手动选择则可以。", "从技能中心进入对话时，选择结果是否正确传递。"],
    ["Bug", "逐字稿导出功能不可用", "P2", "未解决", "结果交付", "逐字稿导出功能用不了。", "生成之后的导出同样属于交付链路。"],
    ["Bug", "对话输出内容没有自动滚动", "P0", "已解决", "执行反馈", "对话输出内容没有自动滚动。", "持续输出时，最新内容能否及时进入视野。"],
  ];

  const SIX = [
    ["意图", "说明目标、体裁与渠道", "intent", "一句话说清楚要做什么：营销目标、内容体裁和发布渠道，品牌资料自动带入。"],
    ["洞察", "查看案例、热点与人设", "insight", "系统结合品牌资料、案例与热点给出方向，并展示推荐依据，避免「黑盒答案」。"],
    ["策略", "选择方向并调整参数", "strategy", "把洞察转化为角度、字数、配图和关键词等可执行参数，用户确认后才开始生成。"],
    ["生成", "多 Agent 协作产出", "strategy", "呈现 Agent 调用、执行进度与品牌一致性，让生成过程可观察。"],
    ["优化", "编辑、重写或确认", "edit", "直接编辑初稿，或用自然语言提出修改要求，用户保留最后的判断权。"],
    ["发布", "选择渠道并查看预览", "publish", "按渠道预览内容，并记录版本、来源与状态。原型只演示流程，不会真实发布。"],
  ];

  const fig = (src, cap) => `<figure class="w-fig" data-reveal data-zoom="${A + src}" data-cap="${cap}"><div class="w-fig__frame"><img src="${A + src}" alt="${cap}" loading="lazy" /></div><figcaption>${cap}</figcaption></figure>`;
  const head = (n, en, t, lead = "") => `<div class="w-sec__head" data-reveal><span class="w-sec__num">${n}</span><span class="w-sec__en">${en}</span><h2 class="w-sec__title">${t}</h2>${lead ? `<p class="w-sec__lead">${lead}</p>` : ""}</div>`;

  App.registerWork("03", {
    theme: "lanyun",
    html: () => `
    <header class="w-hero" data-reveal>
      <div>
        <p class="w-kicker">CH 03 · AI 产品实习 · 蓝耘科技</p>
        <h1 class="w-hero__title">蓝耘天衍<br />/ 星河</h1>
        <p class="w-hero__sub">桌面端 Agent × 产品方法复盘 × 团队协作设计</p>
        <p class="w-hero__lead">围绕桌面端 AI Agent 与 AI 营销智能体两条产品线，参与产品定位、用户场景研究、交互方案设计、需求与 Bug 跟踪，重点探索如何把模型、企业知识和工具能力，组织成<b>可完成、可审核、可沉淀</b>的业务任务。</p>
        <dl class="w-meta">
          <div><dt>ROLE</dt><dd>AI 产品实习生 · 产品体验 / 原型设计</dd></div>
          <div><dt>TIME</dt><dd>2026.04 – 2026.08</dd></div>
          <div><dt>COLLAB</dt><dd>产品、研发、测试与设计团队</dd></div>
          <div><dt>OUTPUT</dt><dd>3 套可交互原型 · 1 套产品定位</dd></div>
        </dl>
      </div>
      <figure class="w-hero__fig" data-zoom="${A}p01.webp" data-cap="蓝耘科技 · AI 产品实习总览"><img src="${A}p01.webp" alt="蓝耘科技 AI 产品实习总览" /></figure>
    </header>
    <div class="ly-products" data-reveal>
      <button class="ly-prod" data-jump="ty"><h3>蓝耘天衍<small>桌面端智能体</small></h3><p>产品走查 · 需求与 Bug 跟踪 · 新手引导与团队协作版交互原型</p>
        <div class="ly-prod__stats"><span><b data-count="27">0</b>条需求梳理与跟踪</span><span><b data-count="34">0</b>条 Bug 记录与归因</span><span><b data-count="2">0</b>套交互原型设计</span></div>
        <div class="ly-prod__route"><span>产品定位</span><i>→</i><span>走查发现</span><i>→</i><span>新手引导</span><i>→</i><span>团队协作版</span></div></button>
      <button class="ly-prod ly-prod--xh" data-jump="xh"><h3>蓝耘星河<small>营销智能体</small></h3><p>公开内容调研 · 需求归纳 · 竞品分析 · 产品定位与 MVP 原型</p>
        <div class="ly-prod__stats"><span><b data-count="500" data-suf="+">0</b>公开内容调研</span><span><b data-count="180">0</b>条高价值样本</span><span><b data-count="6">0</b>类核心需求</span></div>
        <div class="ly-prod__route"><span>产品定位</span><i>→</i><span>调研洞察</span><i>→</i><span>主线原型</span><i>→</i><span>持续运营</span></div></button>
    </div>

    <!-- ================= 蓝耘天衍 ================= -->
    <div data-sub="tianyan" id="lyTy">
      <div class="ly-part" data-reveal><h2>蓝耘天衍</h2><span>PART A · DESKTOP AGENT · 桌面端智能体</span></div>

      <section class="w-sec" data-chapter="天衍 · 产品定位">
        ${head("01", "PRODUCT UNDERSTANDING", "它解决的不是聊天，而是任务交付", "天衍连接模型、知识、Skill 与本地文件，让用户通过对话组织任务，并直接获得文档、PPT、网页等可继续编辑的结果。")}
        <div class="w-flow" data-reveal>
          <div><b>输入</b><strong>目标与上下文</strong><span>用户说明任务，并授权文件、知识与工具。</span></div><i>→</i>
          <div class="is-scope"><b>执行</b><strong>模型与技能协同</strong><span>系统调用模型、知识库、Skill 或 MCP 完成步骤。</span></div><i>→</i>
          <div><b>输出</b><strong>可编辑交付物</strong><span>结果不止是回答，而是可预览、修改和复用的产物。</span></div>
        </div>
        ${fig("p02.webp", "天衍在蓝耘 AI 产品体系中的位置：把企业知识、模型与工具能力编排成可完成的任务过程")}
      </section>

      <section class="w-sec" data-chapter="天衍 · 走查发现">
        ${head("02", "AUDIT & TESTING", "把「感觉不好用」变成可跟进的问题", "以首次使用、文件处理、长任务与多轮修改为核心场景进行探索式走查，记录复现路径、预期结果与实际表现，并区分体验、逻辑与模型问题。")}
        <div class="w-flow" data-reveal>
          <div><b>01</b><strong>定义任务</strong><span>明确用户、输入与预期产物</span></div><i>→</i>
          <div><b>02</b><strong>执行走查</strong><span>覆盖主路径与异常路径</span></div><i>→</i>
          <div><b>03</b><strong>记录证据</strong><span>环境、步骤、截图与结果</span></div><i>→</i>
          <div><b>04</b><strong>问题归因</strong><span>体验 / 逻辑 / 模型 / 性能</span></div><i>→</i>
          <div><b>05</b><strong>确认优先级</strong><span>影响 × 频率 × 阻塞程度</span></div><i>→</i>
          <div><b>06</b><strong>复测关闭</strong><span>验证修复并补充回归场景</span></div>
        </div>
        <h3 class="w-sub" data-reveal>真实工作记录 <small>// 从原表精选 12 条，可搜索、筛选、展开</small></h3>
        <div class="ly-issues" data-reveal>
          <div class="ly-issues__stats">
            <div><strong data-count="27">0</strong><span>条需求</span><p>15 已完成 · 2 开发中 · 8 待启动 · 2 未填写状态</p><div class="ly-bar"><i style="width:55.6%;background:#17a866"></i><i style="width:7.4%;background:#4f5cf0"></i><i style="width:29.6%;background:#f3b13a"></i></div></div>
            <div><strong data-count="34">0</strong><span>条 Bug</span><p>29 已解决 · 4 未解决 · 1 未填写状态</p><div class="ly-bar"><i style="width:85.3%;background:#17a866"></i><i style="width:11.8%;background:#e0343a"></i></div></div>
          </div>
          <div class="ly-issues__tools">
            <input type="search" id="lyQ" placeholder="搜索：试试 Skill、文件、引导" aria-label="搜索工作记录" />
            <button data-f="all" class="is-on">全部</button><button data-f="需求">需求</button><button data-f="Bug">Bug</button><button data-f="P0">只看 P0</button>
            <span class="ly-issues__count" id="lyCount"></span>
          </div>
          <div id="lyList"></div>
        </div>
        <p class="w-note" data-reveal>统计来自工作簿快照，不代表当前线上状态，也不代表个人独立修复数量。</p>
        ${fig("p03.webp", "走查与归因：按问题类型与优先级整理的需求与 Bug")}
      </section>

      <section class="w-sec" data-chapter="天衍 · 新手引导">
        ${head("03", "ONBOARDING", "让用户在第一次任务中理解产品", "首次进入产品时，用户不仅不知道「能做什么」，也不知道如何选择模型、Skill 与知识。引导被设计为一条可完成的首次价值路径。")}
        <div class="w-flow" data-reveal>
          <div><b>01</b><strong>建立认知</strong></div><i>→</i><div><b>02</b><strong>选择场景</strong></div><i>→</i><div><b>03</b><strong>示例启动</strong></div><i>→</i><div><b>04</b><strong>获得结果</strong></div><i>→</i><div class="is-scope"><b>05</b><strong>完成新手任务</strong></div>
        </div>
        <div class="w-cards" data-reveal style="margin-top:16px">
          <article class="w-card"><span class="w-card__k">场景化</span><h4>从目标出发</h4><p>用写作、分析、PPT 等任务场景替代功能名词堆叠。</p></article>
          <article class="w-card"><span class="w-card__k">示例启动</span><h4>降低空白页压力</h4><p>预填可编辑指令，并展示将调用的知识与工具。</p></article>
          <article class="w-card"><span class="w-card__k">渐进反馈</span><h4>用完成感促学习</h4><p>新手任务清单与悬浮技巧按场景出现，不打断主任务。</p></article>
        </div>
        ${fig("p04.webp", "新手引导：从「我是谁」到「我能做什么」的首次任务路径")}
        <h3 class="w-sub" data-reveal>新手引导原型 <small>// 第一步，不必从空白开始</small></h3>
        <div data-proto="ty-onboarding" data-reveal></div>
      </section>

      <section class="w-sec" data-chapter="天衍 · 团队协作版">
        ${head("04", "TEAM WORKSPACE", "给 AI 执行增加上下文、责任与审核", "团队任务不能让 AI 从头到尾自行运行。原型以项目为容器，将知识、成员、节点状态与人工审核纳入同一条执行链路。")}
        <div class="w-cards" data-reveal>
          <article class="w-card"><span class="w-card__k">01</span><h4>共享上下文</h4><p>团队知识库和项目资料统一管理，AI 继承可用上下文。</p></article>
          <article class="w-card"><span class="w-card__k">02</span><h4>明确责任</h4><p>节点可分配给成员或 AI，并保留角色与权限边界。</p></article>
          <article class="w-card"><span class="w-card__k">03</span><h4>人工接管</h4><p>关键结果需要查看、修改与审核后才能流转和归档。</p></article>
        </div>
        <div class="w-two">${fig("p05.webp", "从个人助手到团队协作：机制设计")}${fig("p06.webp", "六个界面串起协作链路：知识库 → 项目 → 任务接力 → 节点审核")}</div>
        <h3 class="w-sub" data-reveal>团队协作原型 <small>// AI 执行之后，由谁确认？</small></h3>
        <div data-proto="ty-team" data-reveal></div>
      </section>

      <section class="w-sec" data-chapter="天衍 · 复盘">
        ${head("05", "RETROSPECTIVE", "从体验观察，走向产品判断")}
        <div class="w-cards" data-reveal>
          <article class="w-card"><span class="w-card__k">方法</span><h4>以任务而非页面为测试单元</h4><p>一条完整任务链更容易暴露上下文断裂、状态不清与结果不可控的问题。</p></article>
          <article class="w-card"><span class="w-card__k">边界</span><h4>区分产品问题与模型问题</h4><p>先判断输入、编排、检索和交互是否可靠，再讨论模型能力与评测。</p></article>
          <article class="w-card"><span class="w-card__k">闭环</span><h4>让问题能被复现和验证</h4><p>记录环境、输入、预期与实际结果，并在修复后进行同场景复测。</p></article>
        </div>
      </section>
    </div>

    <!-- ================= 蓝耘星河（深色） ================= -->
    <div data-sub="xinghe" id="lyXh">
      <div class="ly-part" data-reveal><h2>蓝耘星河</h2><span>PART B · MARKETING AGENT · 营销智能体</span></div>

      <section class="w-sec" data-chapter="星河 · 产品定位">
        ${head("01", "POSITIONING", "从内容平台上的真实需求出发，提出星河的产品定位", "目标用户是内容团队较小、需要持续产出公众号、小红书与短视频内容的中小企业运营人员。")}
        <p class="w-note" data-reveal><b>面向中小企业运营人员的 AI 营销内容生产工具：</b>用户上传品牌资料并说明推广目标，系统按营销步骤生成可编辑的多平台内容。</p>
        <div class="w-cards" data-reveal style="margin-top:16px">
          <article class="w-card"><span class="w-card__k">目标用户</span><h4>小团队、持续产出</h4><p>内容团队较小、需要持续生产营销内容的中小企业运营人员。</p></article>
          <article class="w-card"><span class="w-card__k">核心差异</span><h4>持续复用品牌资料</h4><p>按任务流程引导，并让用户在关键节点确认结果。</p></article>
          <article class="w-card"><span class="w-card__k">原型边界</span><h4>覆盖发布前流程</h4><p>覆盖需求输入到发布预览，不包含广告投放与真实效果验证。</p></article>
        </div>
        ${fig("p07.webp", "星河 · 产品定位：输入品牌资料与目标 → 洞察并推荐策略 → 输出符合品牌表达的多平台内容")}
      </section>

      <section class="w-sec" data-chapter="星河 · 调研洞察">
        ${head("02", "RESEARCH", "从公开内容中识别任务信号", "研究目标不是估算市场规模，而是理解用户完成营销任务时关注什么、卡在哪里，以及现有工具留下哪些产品缺口。")}
        <div class="w-flow" data-reveal>
          <div><b>01</b><strong>采集</strong><span>关键词与公开链接</span></div><i>→</i>
          <div><b>02</b><strong>筛选</strong><span>保留任务明确样本</span></div><i>→</i>
          <div><b>03</b><strong>打标</strong><span>同一标题可多标签</span></div><i>→</i>
          <div><b>04</b><strong>对比</strong><span>跨平台频次比较</span></div><i>→</i>
          <div class="is-scope"><b>05</b><strong>推导</strong><span>映射产品设计</span></div>
        </div>
        <div class="w-two" style="margin-top:26px">
          <div class="ly-bars" data-reveal>
            <div><span>低门槛学习</span><em style="--w:100%"></em><b>144</b></div>
            <div><span>批量与自动化</span><em style="--w:52%"></em><b>75</b></div>
            <div><span>选型与避雷</span><em style="--w:30%"></em><b>43</b></div>
          </div>
          <div class="w-cards" data-reveal style="grid-template-columns:1fr">
            <article class="w-card"><p><b>低门槛学习</b>说明用户需要直观的任务入口、场景模板与示例；<b>批量与自动化</b>高频出现，表明持续生产与批量执行值得优先验证；<b>选型与避雷</b>说明用户不只需要结果，也需要推荐理由、案例与备选方案。</p></article>
          </div>
        </div>
        <p class="w-note" data-reveal>标签频次只反映公开内容中的需求信号强弱，不代表用户人数或市场占比；后续仍需要访谈与真实任务测试验证。</p>
        ${fig("p08.webp", "调研洞察：500+ 条公开内容 → 180 条高价值样本 → 6 类核心需求")}
      </section>

      <section class="w-sec" data-chapter="星河 · 六步主线">
        ${head("03", "MAIN FLOW", "六步完成一次营销内容任务", "<b>点击任意一步</b>查看说明，并可以直接在下方原型中打开这一步。")}
        <div class="ly-six" data-reveal>${SIX.map((s, i) => `<button data-i="${i}" class="${i ? "" : "is-on"}"><b>${String(i + 1).padStart(2, "0")}</b><strong>${s[0]}</strong><span>${s[1]}</span></button>`).join("")}</div>
        <div class="ly-six__detail" data-reveal id="lySixDetail"></div>
        ${fig("p09.webp", "六步主线：意图 → 洞察 → 策略 → 生成 → 优化 → 发布")}
        <h3 class="w-sub" data-reveal>星河原型 <small>// 试着完成一次内容创作</small></h3>
        <div data-proto="xinghe" id="lyXhProto" data-reveal></div>
      </section>

      <section class="w-sec" data-chapter="星河 · 生成机制">
        ${head("04", "BRAND → INSIGHT → PUBLISH", "先沉淀品牌，再说明为什么，最后把判断权留给用户")}
        <div class="w-cards" data-reveal>
          <article class="w-card"><span class="w-card__k">品牌上下文</span><h4>先沉淀品牌，再启动任务</h4><p>品牌 DNA 保存人设、产品、案例与表达规范；新任务自动带入相关资料，减少重复填写，也让连续产出的内容保持一致。</p></article>
          <article class="w-card"><span class="w-card__k">洞察 → 生成</span><h4>先说明为什么，再让 AI 开始写</h4><p>系统先给出方向并展示推荐依据；策略转为字数、形式、关键词和品牌强度等参数，确认后才进入生成，过程中呈现 Agent 调用与执行进度。</p></article>
          <article class="w-card"><span class="w-card__k">优化 → 发布</span><h4>让用户保留最后的判断权</h4><p>可以直接编辑初稿，或用自然语言提出修改；发布前按渠道预览，并记录版本、来源与状态。</p></article>
        </div>
        <div class="w-flow" data-reveal style="margin-top:16px">
          <div><strong>发布结果</strong></div><i>→</i><div><strong>数据汇总</strong></div><i>→</i><div><strong>问题诊断</strong></div><i>→</i><div><strong>调整策略</strong></div><i>→</i><div class="is-scope"><strong>下一轮创作</strong></div>
        </div>
      </section>

      <section class="w-sec" data-chapter="星河 · 持续运营">
        ${head("05", "AGENT & SOP", "用 Agent 补能力，用 SOP 复用流程", "单项 Agent 适合临时任务或局部补充；SOP 将多个任务步骤和 Agent 组合为稳定流程，适合重复执行和团队共享。")}
        <div class="w-cards" data-reveal>
          <article class="w-card"><span class="w-card__k">基础用户</span><h4>跟随主线完成任务</h4><p>无需理解复杂配置即可完成一次内容生产。</p></article>
          <article class="w-card"><span class="w-card__k">进阶用户</span><h4>按需调用专业 Agent</h4><p>针对热点、SEO、选题等局部任务补充能力。</p></article>
          <article class="w-card"><span class="w-card__k">团队用户</span><h4>保存并共享 SOP</h4><p>把稳定的方法与参数沉淀为可重复使用的流程。</p></article>
        </div>
        ${fig("p10.webp", "持续运营：从「用一次」到「持续用」——Agent 商城、SOP 管理与效果归因")}
      </section>

      <section class="w-sec" data-chapter="星河 · 结论">
        ${head("06", "CONCLUSION", "这是一套待验证的产品假设")}
        <div class="w-cards" data-reveal>
          <article class="w-card"><span class="w-card__k">已完成</span><h4>研究、定位与原型</h4><p>用公开内容信号梳理核心需求，形成产品框架和桌面端交互方案。</p></article>
          <article class="w-card"><span class="w-card__k">需要验证</span><h4>真实任务可用性</h4><p>通过目标用户访谈与任务测试，验证任务入口、策略解释和编辑成本。</p></article>
          <article class="w-card"><span class="w-card__k">需要补充</span><h4>模型与效果评测</h4><p>建立品牌一致性、事实准确性、内容质量与渠道表现的评测指标。</p></article>
        </div>
      </section>
    </div>`,

    mount(root) {
      const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
      const scroller = document.getElementById("wvScroll");
      const topOf = (el) => el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;

      /* 产品卡片 → 跳到对应部分 */
      $$("[data-jump]").forEach((b) => b.addEventListener("click", () => {
        App.sound.key();
        scroller.scrollTo({ top: topOf($(b.dataset.jump === "ty" ? "#lyTy" : "#lyXh")) - 60, behavior: "smooth" });
      }));

      /* 工作记录浏览器 */
      const list = $("#lyList"), q = $("#lyQ"), count = $("#lyCount");
      let f = "all";
      const render = () => {
        const kw = q.value.trim().toLowerCase();
        const rows = RECORDS.filter((r) => (f === "all" || r[0] === f || (f === "P0" && r[2] === "P0")) && r.join(" ").toLowerCase().includes(kw));
        count.textContent = `精选 ${RECORDS.length} 条 · 显示 ${rows.length} 条`;
        list.innerHTML = rows.length ? rows.map((r) => `
          <details class="ly-issue"><summary>
            <span class="ly-tag ${r[0] === "Bug" ? "ly-tag--bug" : ""}">${r[0]}</span><span>${r[1]}</span>
            <span class="ly-pri ${r[2] === "P0" ? "ly-pri--p0" : ""}">${r[2]}</span>
            <span class="ly-st ${["已完成", "已解决"].includes(r[3]) ? "ly-st--done" : ""}">${r[3]}</span>
          </summary><div class="ly-issue__body"><p><b>记录内容</b>　${r[5]}</p><p><b>关注点 · ${r[4]}</b>　${r[6]}</p></div></details>`).join("")
          : `<p class="ly-empty">没有匹配的记录，换个关键词试试。</p>`;
      };
      render();
      q.addEventListener("input", () => { render(); App.sound.tick(0.5); });
      $$(".ly-issues__tools button").forEach((b) => b.addEventListener("click", () => {
        f = b.dataset.f; App.sound.key();
        $$(".ly-issues__tools button").forEach((x) => x.classList.toggle("is-on", x === b));
        render();
      }));
      list.addEventListener("toggle", (e) => { if (e.target.open) App.sound.tick(1); }, true);

      /* 六步主线 */
      const detail = $("#lySixDetail");
      const showStep = (i) => {
        const s = SIX[i];
        detail.innerHTML = `<p><b>${String(i + 1).padStart(2, "0")} ${s[0]}</b>　${s[3]}</p><button class="btn-line" data-entry="${s[2]}">在原型中打开这一步 ↓</button>`;
      };
      showStep(0);
      $$(".ly-six button").forEach((b) => b.addEventListener("click", () => {
        $$(".ly-six button").forEach((x) => x.classList.toggle("is-on", x === b));
        App.sound.knob(); showStep(+b.dataset.i);
        App.lcd.say(`STEP ${String(+b.dataset.i + 1).padStart(2, "0")} · ${SIX[+b.dataset.i][0]}`, 1400);
      }));
      detail.addEventListener("click", (e) => {
        const b = e.target.closest("[data-entry]");
        if (b) { App.sound.key(); $("#lyXhProto").startAt(b.dataset.entry); }
      });
    },
  });
})();
