/* 五个作品的统一图标：11×11 点阵，和网站的半调 / ASCII 语言一致
   X = 亮点，. = 暗格（显示为很淡的底点，像点阵屏） */
(function () {
  const App = window.App;
  const MAPS = {
    // 01 ZMind：品牌标识 Σ
    "01": [
      "XXXXXXXXXX.",
      "XXX......X.",
      ".XXX.......",
      "..XXX......",
      "...XXX.....",
      "....XXX....",
      "...XXX.....",
      "..XXX......",
      ".XXX.......",
      "XXX......X.",
      "XXXXXXXXXX.",
    ],
    // 02 Prompt Brief：对话气泡里的结构化规格
    "02": [
      ".XXXXXXXXX.",
      "X.........X",
      "X.XX.XXXX.X",
      "X.........X",
      "X.XX.XXX..X",
      "X.........X",
      "X.XX.XXXX.X",
      "X.........X",
      ".XXXXXXXXX.",
      "..XX.......",
      "..X........",
    ],
    // 03 蓝耘：带天线的智能体
    "03": [
      ".X.......X.",
      "..X.....X..",
      "..XXXXXXX..",
      ".X.......X.",
      "X..XX.XX..X",
      "X..XX.XX..X",
      "X.........X",
      "X...XXX...X",
      ".X.......X.",
      "..XXXXXXX..",
      "...........",
    ],
    // 04 开化寻踪：山水卡牌
    "04": [
      "XXXXXXXXXXX",
      "X.........X",
      "X......XX.X",
      "X......XX.X",
      "X...X.....X",
      "X..XXX..X.X",
      "X.XXXXXXXXX",
      "XXXXXXXXXXX",
      "X.........X",
      "X.XXXXXX..X",
      "XXXXXXXXXXX",
    ],
    // 05 Shower enjoyment：水滴
    "05": [
      ".....X.....",
      "....XXX....",
      "...XXXXX...",
      "..XXXXXXX..",
      ".XXXXXXXXX.",
      ".XX.XXXXXX.",
      "XXX.XXXXXXX",
      "XXXX.XXXXXX",
      ".XXXXXXXXX.",
      "..XXXXXXX..",
      "....XXX....",
    ],
  };
  /* 作品数据：目录页、预览卡、控制台共用（文案与作品集目录页一致） */
  App.WORKS = {
    "01": { name: "ZMind", sub: "AI 数据标注平台体验优化", tag: "智谱华章 · 实习", type: "intern",
      stats: [[3, "", "类角色旅程"], [10, "", "类对象状态"], [5, "", "个页面重构"]],
      desc: "梳理三类角色的申请旅程，重构任务广场、任务详情与我的任务", tags: ["Web 标注端", "UX 重构", "状态设计"] },
    "02": { name: "Prompt Brief", sub: "自然语言需求转写 Agent Skill", tag: "个人开源项目", type: "other",
      stats: [[24, "", "个场景专题"], [28, "", "次对照评测"], [10, "/14", "首轮通过"]],
      desc: "把用户原话转成可执行规格，首轮通过全部关键项 5/14 → 10/14", tags: ["Agent Skill", "知识库设计", "对照评测"] },
    "03": { name: "蓝耘天衍 / 星河", sub: "桌面端智能体与 AI 营销智能体", tag: "蓝耘科技 · 实习", type: "intern",
      stats: [[27, "", "条需求"], [34, "", "条 Bug 归因"], [500, "+", "条内容调研"]],
      desc: "新手引导、团队协作版原型；营销智能体需求研究与六步创作主线", tags: ["AI Agent", "产品走查", "交互原型"] },
    "04": { name: "开化寻踪", sub: "AR 卡牌叙事国家公园沉浸式服务体验", tag: "UXPA 银奖", type: "other",
      stats: [[5, "", "个景点打卡"], [5, "", "行卡牌属性"], ["银奖", "", "UXPA 2025"]],
      desc: "以卡牌为文化载体，打通线上规划、线下 AR 触发与卡牌对战", tags: ["服务设计", "游戏化", "AR"] },
    "05": { name: "Shower enjoyment", sub: "基于 AI 的校园公共浴室服务体验设计", tag: "课程项目", type: "other",
      stats: [[3, "", "阶段体验流"], [2, "", "类用户画像"], [1, "", "套服务蓝图"]],
      desc: "用 AI 高峰预测与智能调控，让洗浴成为日常减压的微空间", tags: ["服务设计", "移动端 UI", "AI 预测"] },
  };
  for (const id in App.WORKS) Object.assign(App.WORKS[id], { img: "assets/works/c" + (+id) + ".webp", tone: "assets/works/t" + (+id) + ".webp" });

  /* 生成 SVG：每个点带 --d（离中心的距离），悬停时做由内向外的涟漪 */
  App.icon = function (id, { grid = true } = {}) {
    const m = MAPS[id];
    const n = m.length, S = 10, c = (n - 1) / 2;
    let dots = "";
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < m[y].length; x++) {
        const on = m[y][x] === "X";
        if (!on && !grid) continue;
        const d = Math.hypot(x - c, y - c).toFixed(1);
        dots += `<circle class="${on ? "on" : "off"}" cx="${x * S + 5}" cy="${y * S + 5}" r="${on ? 3.7 : 1.1}" style="--d:${d}"/>`;
      }
    }
    return `<svg class="px-icon" viewBox="0 0 ${n * S} ${n * S}" aria-hidden="true">${dots}</svg>`;
  };

  document.querySelectorAll("[data-icon]").forEach((el) => {
    el.insertAdjacentHTML("afterbegin", App.icon(el.dataset.icon, { grid: el.dataset.grid !== "0" }));
  });
})();
