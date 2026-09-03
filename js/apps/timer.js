PalmApps.timer = function mountTimer(root) {
  const PRESETS = [5, 15, 30];
  let preset = 5;
  let remain = preset * 60000;
  let running = false;
  let endAt = 0;
  let raf = 0;
  let done = false;

  const left = () => (running ? Math.max(0, endAt - performance.now()) : remain);
  const fmt = (ms) => {
    const s = Math.ceil(ms / 1000);
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };

  const chime = () => {
    try {
      const ctx = new AudioContext();
      const beep = (at, freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.18, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(at);
        osc.stop(at + 0.3);
      };
      const t = ctx.currentTime;
      beep(t, 880);
      beep(t + 0.32, 880);
      beep(t + 0.64, 1174);
      setTimeout(() => ctx.close(), 1200);
    } catch {}
  };

  root.innerHTML = `<div class="timer-app">
    <div class="cd-tabs timer-presets">
      ${PRESETS.map((n) => `<button type="button" class="cd-tab${n === preset ? " on" : ""}" data-min="${n}">${n} 分钟</button>`).join("")}
    </div>
    <div class="sw-time" id="tmTime">${fmt(remain)}</div>
    <div class="muted timer-status" id="tmStatus">选择时长后开始</div>
    <div class="sw-actions">
      <button type="button" class="sw-btn accent-btn" id="tmToggle">开始</button>
      <button type="button" class="sw-btn ghost" id="tmReset">复位</button>
    </div>
  </div>`;

  const timeEl = root.querySelector("#tmTime");
  const statusEl = root.querySelector("#tmStatus");
  const toggle = root.querySelector("#tmToggle");

  const paintTime = () => {
    const ms = left();
    timeEl.textContent = fmt(ms);
    if (running && ms <= 0) {
      running = false;
      remain = 0;
      done = true;
      cancelAnimationFrame(raf);
      toggle.textContent = "开始";
      statusEl.textContent = "时间到";
      timeEl.classList.add("timer-done");
      chime();
      return;
    }
    if (running) {
      statusEl.textContent = "进行中";
      raf = requestAnimationFrame(paintTime);
    } else if (done) {
      statusEl.textContent = "时间到";
    } else if (remain < preset * 60000) {
      statusEl.textContent = "已暂停";
    } else {
      statusEl.textContent = "选择时长后开始";
    }
  };

  const setPreset = (n) => {
    running = false;
    cancelAnimationFrame(raf);
    done = false;
    preset = n;
    remain = n * 60000;
    toggle.textContent = "开始";
    timeEl.classList.remove("timer-done");
    root.querySelectorAll("[data-min]").forEach((b) => {
      b.classList.toggle("on", Number(b.dataset.min) === n);
    });
    paintTime();
  };

  root.querySelectorAll("[data-min]").forEach((b) => {
    b.onclick = () => setPreset(Number(b.dataset.min));
  });

  toggle.onclick = () => {
    if (running) {
      remain = left();
      running = false;
      cancelAnimationFrame(raf);
      toggle.textContent = "开始";
      paintTime();
      return;
    }
    if (done || remain <= 0) remain = preset * 60000;
    done = false;
    timeEl.classList.remove("timer-done");
    endAt = performance.now() + remain;
    running = true;
    toggle.textContent = "暂停";
    paintTime();
  };

  root.querySelector("#tmReset").onclick = () => setPreset(preset);

  const watch = setInterval(() => {
    if (!root.isConnected) {
      cancelAnimationFrame(raf);
      clearInterval(watch);
    }
  }, 800);

  paintTime();
};
