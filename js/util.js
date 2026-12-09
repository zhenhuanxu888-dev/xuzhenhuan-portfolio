/* 通用小工具：乱码解码、打字机、合成音效 */
(function () {
  const App = (window.App = window.App || {});
  const GLYPHS = "!<>-_\\/[]{}—=+*^?#%@$01アイウエオカキクケコ░▒▓";
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  App.sleep = sleep;
  App.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 乱码解码：文字先变成随机字符，再逐个"解码"成正确内容 */
  App.scramble = function (el, finalText, opts = {}) {
    const text = finalText ?? el.dataset.text ?? el.textContent;
    const dur = opts.duration ?? 900;
    const keepNodes = opts.keepNodes; // 若元素内还有子元素（如光标），只替换首个文本节点
    const target = keepNodes ? [...el.childNodes].find((n) => n.nodeType === 3) : el;
    if (!target) return Promise.resolve();
    const set = (s) => (keepNodes ? (target.nodeValue = s) : (el.textContent = s));
    return new Promise((resolve) => {
      const start = performance.now();
      const len = text.length;
      const reveal = [...Array(len)].map(() => Math.random() * 0.7);
      function frame(now) {
        const t = Math.min(1, (now - start) / dur);
        let out = "";
        for (let i = 0; i < len; i++) {
          const c = text[i];
          if (c === " " || t >= reveal[i] + 0.3) out += c;
          else if (t >= reveal[i]) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
          else out += t < 0.05 ? "" : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        set(out);
        if (t < 1) requestAnimationFrame(frame);
        else { set(text); resolve(); }
      }
      requestAnimationFrame(frame);
    });
  };

  /* 打字机：支持带 html 标签的字符串（标签整体输出，不逐字） */
  App.type = async function (el, html, speed = 28) {
    el.classList.add("typing");
    const tokens = html.match(/<[^>]+>|&[a-z]+;|[\s\S]/g) || [];
    let out = "";
    for (const tk of tokens) {
      out += tk;
      if (tk[0] === "<") continue;
      el.innerHTML = out;
      App.sound.tick(0.15);
      await sleep(speed + Math.random() * speed * 0.8);
    }
    el.innerHTML = out;
    el.classList.remove("typing");
  };

  /* 合成音效（WebAudio，无需音频文件） */
  let ctx = null;
  let enabled = true;
  const ensure = () => {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };
  function blip(freq, dur, type = "square", vol = 0.04, slide = 0) {
    if (!enabled) return;
    const c = ensure(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, c.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start(); o.stop(c.currentTime + dur + 0.02);
  }
  function noise(dur = 0.08, vol = 0.05, hp = 1200, type = "highpass") {
    if (!enabled) return;
    const c = ensure(); if (!c) return;
    const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = type; f.frequency.value = hp; g.gain.value = vol;
    s.buffer = buf; s.connect(f).connect(g).connect(c.destination); s.start();
  }
  App.sound = {
    unlock: ensure,
    get on() { return enabled; },
    set on(v) { enabled = v; },
    tick: (v = 1) => blip(2400, 0.012, "square", 0.012 * v),
    key: () => { noise(0.04, 0.08, 2500); blip(180, 0.05, "triangle", 0.05); },
    knob: () => blip(3200, 0.01, "square", 0.02),
    hover: () => blip(1800, 0.02, "sine", 0.012),
    // 换台：柔和的下滑音 + 很轻的低频沙沙声（替换原来刺耳的高频噪声）
    channel: () => { blip(660, 0.16, "sine", 0.035, 0.5); setTimeout(() => blip(990, 0.1, "sine", 0.018, 0.7), 60); noise(0.18, 0.02, 900, "lowpass"); },
    power: () => { blip(60, 0.9, "sawtooth", 0.05, 3); noise(0.5, 0.04, 300); },
    ok: () => { blip(880, 0.06, "sine", 0.04); setTimeout(() => blip(1320, 0.09, "sine", 0.04), 70); },
  };
})();
