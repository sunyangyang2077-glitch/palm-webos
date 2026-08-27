PalmApps.stopwatch = function mountStopwatch(root) {
  let running = false;
  let base = 0;
  let started = 0;
  let laps = [];
  let raf = 0;

  const fmt = (ms) => {
    const cs = Math.floor(ms / 10) % 100;
    const s = Math.floor(ms / 1000) % 60;
    const m = Math.floor(ms / 60000);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
  };
  const now = () => running ? base + (performance.now() - started) : base;

  root.innerHTML = `
    <div class="stopwatch-app">
      <div class="sw-time" id="swTime">00:00.00</div>
      <div class="sw-actions">
        <button class="sw-btn ghost" id="swLap">计次</button>
        <button class="sw-btn accent-btn" id="swToggle">启动</button>
        <button class="sw-btn ghost" id="swReset">复位</button>
      </div>
      <div class="sw-laps" id="swLaps"></div>
    </div>`;

  const timeEl = root.querySelector("#swTime");
  const toggle = root.querySelector("#swToggle");
  const lapBtn = root.querySelector("#swLap");
  const resetBtn = root.querySelector("#swReset");
  const lapsEl = root.querySelector("#swLaps");

  const renderLaps = () => {
    if (!laps.length) {
      lapsEl.innerHTML = `<p class="muted">计次记录会显示在这里</p>`;
      return;
    }
    lapsEl.innerHTML = laps.map((ms, i) => {
      const prev = i === laps.length - 1 ? 0 : laps[i + 1];
      const split = ms - prev;
      return `<div class="sw-lap"><span>计次 ${laps.length - i}</span><span>${fmt(split)}</span><span class="muted">${fmt(ms)}</span></div>`;
    }).join("");
  };

  const paint = () => {
    timeEl.textContent = fmt(now());
    if (running) raf = requestAnimationFrame(paint);
  };

  toggle.onclick = () => {
    if (running) {
      base = now();
      running = false;
      cancelAnimationFrame(raf);
      toggle.textContent = "启动";
      paint();
    } else {
      started = performance.now();
      running = true;
      toggle.textContent = "停止";
      paint();
    }
  };
  lapBtn.onclick = () => {
    if (!running && !base) return;
    laps.unshift(now());
    renderLaps();
  };
  resetBtn.onclick = () => {
    running = false;
    cancelAnimationFrame(raf);
    base = 0;
    started = 0;
    laps = [];
    toggle.textContent = "启动";
    paint();
    renderLaps();
  };

  const watch = setInterval(() => {
    if (!root.isConnected) {
      cancelAnimationFrame(raf);
      clearInterval(watch);
    }
  }, 800);

  renderLaps();
  paint();
};
