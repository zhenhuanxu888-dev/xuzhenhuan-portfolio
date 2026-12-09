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
  const SCREENS = {
    home: ["首页", "home.webp", "点开澡位卡片或高峰预测，再从底栏进入洗浴。", [
      ["选择学校", "school", 5, 24, 43, 8], ["澡位空余", "seats", 5, 37, 41, 25],
      ["高峰预测", "peak", 86, 37, 14, 25], ["我的钱包", "recharge", 5, 64, 90, 23],
    ]],
    seats: ["澡位空余", "seats.png", "查看各澡位的占用情况和剩余时间。点右侧箭头可查看储物柜和高峰预测。", [
      ["储物柜与高峰预测", "peak", 86, 40, 14, 12],
    ]],
    peak: ["储物柜与高峰预测", "peak.png", "选择时段，比较预计人流并安排出发时间。", [
      ["澡位空余", "seats", 0, 39, 12, 10],
    ]],
    school: ["选择学校", "school.png", "点列表中的学校预览切换结果。", [
      ["北京工业大学", "choose-school:北京工业大学", 7, 42, 43, 5],
      ["北京航空航天大学", "choose-school:北京航空航天大学", 7, 47, 43, 5],
      ["北京服装学院", "choose-school:北京服装学院", 7, 76, 43, 5],
    ]],
    shower: ["洗浴", "shower.webp", "先设置水温，再模拟开阀。也可以查看密码开阀和故障处理界面。", [
      ["客服", "support", 81, 6, 17, 8], ["蓝牙开阀", "start", 23, 16, 54, 26],
      ["扫码开阀", "start", 25, 48, 17, 9], ["密码开阀", "password", 42, 48, 17, 9],
      ["结束使用", "end", 59, 48, 17, 9], ["故障申报", "feedback", 76, 48, 23, 9],
      ["钱包充值", "recharge", 5, 59, 52, 23], ["水温预设", "temperature", 60, 59, 36, 23],
    ]],
    temperature: ["水温预设", "temperature.png", "滑动调节水温，返回洗浴页后会沿用这次设置。", []],
    password: ["密码开阀", "password.png", "点密码卡片，使用预填的演示密码开阀。", [
      ["使用演示密码开阀", "start", 5, 30, 90, 24],
    ]],
    success: ["洗浴进行中", "success.png", "演示中每秒代表 1 分钟。结束后可查看扣费和公益捐款。", []],
    failure: ["开阀失败", "failure.png", "蓝牙开阀失败时，可以重试或改用密码开阀。", [
      ["改用密码开阀", "password", 6, 57, 44, 8], ["重试开阀", "start", 50, 57, 45, 8],
    ]],
    recharge: ["钱包充值", "recharge.png", "选一个金额，点击「去支付」模拟充值。", [
      ["查看订单记录", "orders", 65, 35, 31, 8],
      ...[10, 20, 50, 100].map((amount, i) => [`充 ${amount} 元`, `amount:${amount}`, 4 + i * 23.4, 46, 22, 11]),
      ["去支付", "pay", 68, 89, 30, 10],
    ]],
    mine: ["我的", "mine.webp", "按订单状态查看记录，也可以从这里联系浴室客服。", [
      ["客服", "support", 81, 6, 17, 8], ["全部订单", "orders:全部", 5, 36, 90, 6],
      ["待付款", "orders:待付款", 6, 42, 28, 14], ["已完成", "orders:已完成", 35, 42, 28, 14], ["待评价", "orders:待评价", 64, 42, 29, 14],
      ["常见问题", "support", 6, 68, 88, 8], ["故障申报", "feedback", 35, 76, 33, 7],
    ]],
    orders: ["洗浴订单", "orders.webp", "可展开时间筛选，或查看一笔示例订单。", [
      ["按时间筛选", "filter", 33, 10, 34, 9], ["查看订单详情", "detail", 5, 18, 90, 19],
    ]],
    filter: ["订单筛选", "filter.png", "选择时间范围后返回订单列表。订单内容为演示数据。", [
      ...["全部", "最近七天", "最近十五天", "近一个月", "近三个月"].map((period, i) => [`筛选${period}`, `period:${period}`, 30, 18.5 + i * 3.3, 40, 3.3]),
    ]],
    detail: ["订单详情", "detail.webp", "查看示例账单、公益捐款入口和服务评分。", [
      ["查看公益捐款", "donation", 52, 55, 41, 8], ["意见反馈", "feedback", 74, 77, 24, 9],
    ]],
    donation: ["确认捐款", "donation.png", "查看洗浴后的回执，也可以在原型里确认公益捐款。", [
      ["确认捐款", "donate", 52, 54, 44, 9], ["意见反馈", "feedback", 74, 76, 24, 10],
      ["客服", "support", 84, 6, 16, 8],
    ]],
    support: ["客服中心", "support.png", "从客服中心可转到意见反馈。", [
      ["意见反馈", "feedback", 39, 11, 21, 11],
    ]],
    feedback: ["意见反馈", "feedback.png", "可试填一条意见。提交后只在当前原型显示回执。", [
      ["提交意见", "submit", 31, 84, 38, 11],
    ]],
  };
  const SCREEN_ASSETS = A + "screens/";
  const PROTOTYPE_TABS = [["首页", "home"], ["洗浴", "shower"], ["我的", "mine"]];
  const TABBED_SCREENS = new Set(["home", "seats", "peak", "school", "shower", "mine", "orders", "filter", "detail", "donation"]);
  const WASH_SCREENS = new Set(["shower", "temperature", "password", "success", "failure"]);
  const PEAK = [["19:30", 30], ["20:00", 45], ["20:30", 45], ["21:00", 88], ["21:30", 104]];
  const ORDER_STATES = [["待付款", 0], ["已完成", 3], ["待评价", 1]];

  const sideButton = (label, action, primary = false) => `<button type="button" data-sh-action="${action}"${primary ? ' class="sh-action--primary"' : ""}>${label}</button>`;
  const metric = (label, value, action = "") => {
    const content = `<span>${label}</span><strong>${value}</strong>`;
    return action ? `<button type="button" class="sh-metric" data-sh-action="${action}">${content}<span class="sh-metric__arrow" aria-hidden="true">↗</span></button>` : `<div class="sh-metric">${content}</div>`;
  };
  const metrics = (...items) => `<div class="sh-metrics">${items.join("")}</div>`;

  function mountPrototype(root) {
    const phone = root.querySelector("#shApp");
    const screen = phone.querySelector(".sh-phone__image");
    const overlay = phone.querySelector(".sh-phone__controls");
    const demo = root.querySelector(".sh-demo");
    const panel = demo.querySelector(".sh-demo__side");
    const name = panel.querySelector("#shScreenName");
    const help = panel.querySelector("#shScreenHelp");
    const status = panel.querySelector("#shScreenStatus");
    const board = panel.querySelector("#shScreenBoard");
    const actions = panel.querySelector("#shScreenActions");
    const tabs = [...panel.querySelectorAll(".sh-demo__tabs button")];
    const back = panel.querySelector(".sh-demo__back");
    const history = [];
    let current = "home", step = "home", balance = 1009, amount = 10, temperature = 45, peak = 0;
    let school = "北京服装学院", orderPeriod = "全部", orderState = "全部", feedback = "", donated = false;
    let run = null, started = 0, minutes = 0, sessionTemp = 45, receipt = null;
    const yuan = (cents) => (cents / 100).toFixed(2);
    const currentFee = () => Math.min(minutes * 10, balance);
    const boothStatus = () => `已洗浴 ${minutes} 分钟 · 水温 ${sessionTemp}℃ · 预计扣费 ¥${yuan(currentFee())}`;
    const peakStatus = () => {
      const [time, index] = PEAK[peak];
      return `${time} · 人流指数 ${index} · ${index >= 70 ? "预计较拥挤" : "预计较宽松"}`;
    };
    const hit = ([label, action, x, y, w, h]) => `<button type="button" class="sh-hit" data-sh-action="${action}" aria-label="${label}" style="--hit-x:${x}%;--hit-y:${y}%;--hit-w:${w}%;--hit-h:${h}%"></button>`;
    screen.addEventListener("load", () => {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) screen.animate([{ opacity: .72 }, { opacity: 1 }], { duration: 170 });
    });

    function render(message = "") {
      const [label, file, instruction, hotspots] = SCREENS[current];
      phone.dataset.screen = current;
      screen.alt = `${label}界面`;
      if (App.isPhone() || App.isCompact()) {
        App.mobileImages.set(screen, SCREEN_ASSETS + file, { eager: screen.hasAttribute("src") });
      } else if (screen.getAttribute("src") !== SCREEN_ASSETS + file) screen.src = SCREEN_ASSETS + file;
      name.textContent = label;
      help.textContent = instruction;
      tabs.forEach((tab) => {
        if (tab.dataset.shAction === `tab:${step}`) tab.setAttribute("aria-current", "step");
        else tab.removeAttribute("aria-current");
      });
      back.hidden = ["home", "shower", "mine"].includes(current);
      const controls = [...hotspots];
      if (current !== "home" && current !== "shower" && current !== "mine") controls.unshift(["返回上一页", "back", 3, 5.5, 28, 7]);
      if (TABBED_SCREENS.has(current)) PROTOTYPE_TABS.forEach(([tab, key], i) => controls.push([tab, `tab:${key}`, 12 + i * 25.7, 91, 24, 9]));
      let extras = "";
      let dashboard = "";
      let shortcuts = [];
      switch (current) {
        case "home":
          dashboard = metrics(metric("澡位空余", "72%", "seats"), metric("预测下次高峰", "20:00", "peak"), metric("钱包余额", `¥${yuan(balance)}`, "recharge"));
          shortcuts = [["去洗澡", "tab:shower", true]];
          if (school !== "北京服装学院") extras = `<span class="sh-readout sh-readout--school">▸ ${school}</span>`;
          if (balance !== 1009) extras += `<span class="sh-readout sh-readout--home-balance">${yuan(balance)}¥</span>`;
          break;
        case "seats":
          dashboard = metrics(metric("当前澡位空余", "72%"), metric("预测下次高峰", "20:00", "peak"));
          shortcuts = [["去洗澡", "tab:shower", true]];
          break;
        case "peak":
          extras = `<input class="sh-range sh-range--peak" type="range" aria-label="选择预测时段" aria-valuetext="${peakStatus()}" min="0" max="4" value="${peak}">`;
          dashboard = `<div class="sh-forecast" role="group" aria-label="选择预测时段">${PEAK.map(([hour, index], i) => `<button type="button" data-sh-action="peak:${i}" aria-pressed="${i === peak}" aria-label="${hour}，人流指数 ${index}"><span class="sh-forecast__bar" aria-hidden="true"><i style="--sh-fill:${(index / 120) * 100}%"></i></span><span>${hour}</span></button>`).join("")}</div>`;
          message = peakStatus();
          shortcuts = [["去洗澡", "tab:shower", true], ["查看澡位", "seats"]];
          break;
        case "shower":
          dashboard = metrics(metric("水温预设", `${temperature}℃`, "temperature"), metric("钱包余额", `¥${yuan(balance)}`, "recharge"));
          shortcuts = [[run === null ? "模拟蓝牙开阀" : "继续洗浴", "start", true]];
          if (run === null) shortcuts.push(["查看开阀失败", "failure"]);
          if (temperature !== 45) extras += `<span class="sh-readout sh-readout--preset">${temperature}℃</span>`;
          if (balance !== 1009) extras += `<span class="sh-readout sh-readout--shower-balance">${yuan(balance)}¥</span>`;
          break;
        case "temperature":
          extras = `<output class="sh-readout sh-readout--temperature" for="shTemperature" id="shTemperatureValue">${temperature}<small>℃</small></output>
            <input class="sh-range sh-range--temperature" id="shTemperature" type="range" aria-label="调节水温" aria-valuetext="${temperature} 摄氏度" min="36" max="45" value="${temperature}">`;
          dashboard = `<div class="sh-setpoint"><button type="button" aria-label="降低一度" data-sh-action="temp:-1">−</button><output id="shBoardTemp">${temperature}℃</output><button type="button" aria-label="提高一度" data-sh-action="temp:1">+</button></div>`;
          shortcuts = [["保存并返回", "back", true]];
          break;
        case "password": shortcuts = [["使用演示密码开阀", "start", true]]; break;
        case "success":
          controls[0] = ["返回洗浴", "tab:shower", 3, 5.5, 28, 7];
          extras = `<div class="sh-session"><p id="shRunTime">${boothStatus()}</p>${sideButton("结束洗浴", "end")}</div>`;
          dashboard = metrics(metric("已洗浴", `<span id="shBoardElapsed">${minutes} 分钟</span>`), metric("当前水温", `${sessionTemp}℃`), metric("预计扣费", `<span id="shBoardFee">¥${yuan(currentFee())}</span>`));
          shortcuts = [["结束洗浴", "end", true]];
          break;
        case "failure": shortcuts = [["重试开阀", "start", true], ["改用密码开阀", "password"]]; break;
        case "recharge":
          if (balance !== 1009) extras = `<span class="sh-readout sh-readout--wallet">${yuan(balance)}¥</span>`;
          if (amount !== 10) extras += `<span class="sh-readout sh-readout--amount">充值金额 ${amount} 元</span>`;
          dashboard = `<div class="sh-amounts" role="group" aria-label="选择充值金额">${[10, 20, 50, 100].map((value) => `<button type="button" data-sh-action="amount:${value}" aria-pressed="${amount === value}">¥${value}</button>`).join("")}</div>`;
          shortcuts = [["模拟支付", "pay", true], ["查看订单", "orders:全部"]];
          message ||= `已选 ¥${amount} · 当前余额 ¥${yuan(balance)}`;
          break;
        case "mine":
          dashboard = metrics(...ORDER_STATES.map(([state, count]) => metric(state, `${count} 笔`, `orders:${state}`)));
          shortcuts = [["全部订单", "orders:全部", true], ["联系客服", "support"]];
          break;
        case "orders": {
          const states = orderState === "全部" ? ORDER_STATES : ORDER_STATES.filter(([state]) => state === orderState);
          if (orderState === "待付款") {
            const detail = controls.find(([, action]) => action === "detail");
            controls.splice(controls.indexOf(detail), 1);
            extras = `<div class="sh-empty-orders">暂无待付款订单</div>`;
          }
          dashboard = metrics(...states.map(([state, count]) => metric(state, count ? "查看记录" : "暂无订单", count ? "detail" : "")));
          message = `${orderState} · ${orderPeriod}`;
          shortcuts = [["筛选时间", "filter", true]];
          if (orderState !== "全部") shortcuts.push(["全部订单", "orders:全部"]);
          break;
        }
        case "filter":
          dashboard = `<div class="sh-amounts sh-periods">${hotspots.map(([option, action]) => sideButton(option.replace(/^筛选/, ""), action)).join("")}</div>`;
          break;
        case "detail": shortcuts = [["公益捐款", "donation"]]; break;
        case "donation":
          if (receipt) {
            extras = `<div class="sh-receipt"><strong>已扣费 ¥${yuan(receipt.fee)}</strong><span>本次洗浴 ${receipt.minutes} 分钟 · ${receipt.temperature}℃</span><span>钱包余额 ¥${yuan(balance)}</span></div>`;
            extras += `<span class="sh-readout sh-readout--donation">可捐赠 ¥${yuan(Math.min(receipt.fee, 1))}</span>`;
            dashboard = metrics(metric("本次扣费", `¥${yuan(receipt.fee)}`), metric("洗浴时长", `${receipt.minutes} 分钟`), metric("钱包余额", `¥${yuan(balance)}`));
          }
          if (donated) extras += `<span class="sh-readout sh-readout--donated">已确认捐款</span>`;
          else shortcuts = [["确认捐款", "donate", true]];
          break;
        case "support": shortcuts = [["意见反馈", "feedback"]]; break;
        case "feedback":
          extras = `<textarea id="shFeedback" class="sh-feedback" aria-label="意见反馈内容" placeholder="写下你的意见" maxlength="250"></textarea>`;
          break;
      }
      overlay.innerHTML = controls.map(hit).join("") + extras;
      if (current === "recharge") {
        overlay.querySelectorAll('[data-sh-action^="amount:"]').forEach((button) => {
          button.setAttribute("aria-pressed", String(button.dataset.shAction === `amount:${amount}`));
        });
      }
      if (current === "donation") overlay.querySelector('[data-sh-action="donate"]').disabled = donated;
      if (current === "feedback") overlay.querySelector("textarea").value = feedback;
      status.textContent = message;
      board.innerHTML = dashboard;
      actions.innerHTML = shortcuts.map(([label, action, primary]) => sideButton(label, action, primary)).join("");
      if (current === "temperature") updateTemperature(temperature, false);
    }

    function updateTemperature(value, announce = true) {
      temperature = Math.min(45, Math.max(36, value));
      const field = overlay.querySelector("#shTemperature");
      field.value = temperature;
      field.setAttribute("aria-valuetext", `${temperature} 摄氏度`);
      overlay.querySelector("#shTemperatureValue").firstChild.nodeValue = temperature;
      board.querySelector("#shBoardTemp").textContent = `${temperature}℃`;
      board.querySelector('[data-sh-action="temp:-1"]').setAttribute("aria-disabled", String(temperature === 36));
      board.querySelector('[data-sh-action="temp:1"]').setAttribute("aria-disabled", String(temperature === 45));
      if (announce) status.textContent = `当前预设 ${temperature}℃`;
    }

    function updatePeak(value) {
      peak = value;
      const field = overlay.querySelector(".sh-range--peak");
      field.value = peak;
      field.setAttribute("aria-valuetext", peakStatus());
      board.querySelectorAll(".sh-forecast button").forEach((button, i) => button.setAttribute("aria-pressed", String(i === peak)));
      status.textContent = peakStatus();
    }

    function go(next, { replace = false, tab = false, message = "" } = {}) {
      if (!replace && !tab && next !== current) history.push(current);
      if (tab) history.length = 0;
      if (WASH_SCREENS.has(next)) step = "shower";
      else if (["home", "seats", "peak", "school"].includes(next)) step = "home";
      else if (["mine", "orders", "filter", "detail", "donation"].includes(next)) step = "mine";
      current = next;
      render(message);
    }

    function act(action) {
      const [type, value] = action.split(":");
      switch (type) {
        case "tab": go(value, { tab: true }); break;
        case "back": go(history.pop() || "home", { replace: true }); break;
        case "choose-school": school = value; go("home", { tab: true, message: `已选择${school}` }); break;
        case "orders": orderState = value || "全部"; go("orders"); break;
        case "peak": if (value === undefined) go("peak"); else updatePeak(Number(value)); break;
        case "temp": updateTemperature(temperature + Number(value)); break;
        case "period":
          orderPeriod = value;
          history.pop();
          go("orders", { replace: true });
          break;
        case "amount": amount = Number(value); render(); break;
        case "pay":
          balance += amount * 100;
          App.sound.ok();
          render(`模拟充值成功 · 当前余额 ¥${yuan(balance)}`);
          break;
        case "start":
          if (run === null && balance === 0) {
            go("recharge", { message: "钱包余额不足，请先模拟充值。" });
            break;
          }
          if (run === null) {
            minutes = 0;
            sessionTemp = temperature;
            started = Date.now();
            run = setInterval(() => {
              minutes = Math.floor((Date.now() - started) / 1000);
              const time = overlay.querySelector("#shRunTime");
              if (!time) return;
              time.textContent = boothStatus();
              board.querySelector("#shBoardElapsed").textContent = `${minutes} 分钟`;
              board.querySelector("#shBoardFee").textContent = `¥${yuan(currentFee())}`;
            }, 500);
            App.sound.ok();
          }
          go("success");
          break;
        case "end":
          if (run === null) {
            status.textContent = "请先模拟开阀。";
            break;
          }
          clearInterval(run);
          run = null;
          minutes = Math.floor((Date.now() - started) / 1000);
          receipt = { minutes, fee: currentFee(), temperature: sessionTemp };
          balance -= receipt.fee;
          donated = false;
          go("donation", { tab: true, message: `洗浴结束 · 本次扣费 ¥${yuan(receipt.fee)} · 休息一下，再回到校园日程` });
          App.sound.ok();
          break;
        case "donate":
          if (donated) break;
          donated = true;
          render("已确认模拟捐款");
          App.sound.ok();
          break;
        case "submit":
          if (!feedback.trim()) {
            status.textContent = "请先填写意见。";
            overlay.querySelector("textarea").focus({ preventScroll: true });
            break;
          }
          feedback = "";
          render("已提交演示反馈");
          App.sound.ok();
          break;
        default: go(type);
      }
    }

    demo.addEventListener("click", (e) => {
      const button = e.target.closest("[data-sh-action]");
      if (!button || button.getAttribute("aria-disabled") === "true") return;
      const fromPhone = phone.contains(button);
      App.sound.tick(1);
      act(button.dataset.shAction);
      if (e.detail === 0 && !button.isConnected) {
        const container = fromPhone ? overlay : panel;
        const next = [...container.querySelectorAll("button:not(:disabled)")].find((item) => item.dataset.shAction === button.dataset.shAction);
        (next || (fromPhone ? phone : name)).focus({ preventScroll: true });
      }
    });
    overlay.addEventListener("input", (e) => {
      const field = e.target;
      if (field.id === "shTemperature") {
        updateTemperature(field.valueAsNumber);
      } else if (field.classList.contains("sh-range--peak")) {
        updatePeak(field.valueAsNumber);
      } else if (field === overlay.querySelector("textarea")) {
        feedback = field.value;
      }
    });
    render();
    return () => clearInterval(run);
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
      <div class="sh-demo" data-reveal>
        <div class="sh-demo__device">
          <div class="sh-phone">
            <div class="sh-phone__screen" id="shApp" tabindex="-1" role="group" aria-labelledby="shScreenName">
              <img class="sh-phone__image" width="832" height="1748" loading="lazy" decoding="async" alt="首页界面">
              <div class="sh-phone__controls"></div>
            </div>
          </div>
        </div>
        <div class="sh-demo__side">
          <nav class="sh-demo__tabs" aria-label="原型导航">${PROTOTYPE_TABS.map(([label, key]) => `<button type="button" data-sh-action="tab:${key}">${label}</button>`).join("")}</nav>
          <div class="sh-demo__content">
            <div class="sh-demo__heading"><h4 id="shScreenName" tabindex="-1">首页</h4><button type="button" class="sh-demo__back" data-sh-action="back" hidden>← 返回</button></div>
            <p class="sh-demo__help" id="shScreenHelp"></p>
            <div id="shScreenBoard"></div>
            <p class="sh-demo__status" id="shScreenStatus" role="status"></p>
            <div class="sh-demo__actions" id="shScreenActions"></div>
          </div>
          <p class="sh-demo__note">手机界面和面板均可操作，使用演示数据。</p>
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
