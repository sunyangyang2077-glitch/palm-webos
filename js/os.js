const os = {
  cards: [],
  active: 0
};

function tickClock() {
  const n = new Date();
  const time = `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
  const date = `${n.getMonth() + 1}月${n.getDate()}日 ${WEEK[n.getDay()]}`;
  document.getElementById("clock").textContent = time;
  document.getElementById("dateLabel").textContent = date;
  const lockClock = document.getElementById("lockClock");
  const lockDate = document.getElementById("lockDate");
  if (lockClock) lockClock.textContent = time;
  if (lockDate) lockDate.textContent = date;
  syncBattery();
}

let batteryMonitor = null;

function paintBattery(pct, charging) {
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  const bars = p <= 5 ? 0 : p <= 25 ? 1 : p <= 50 ? 2 : p <= 75 ? 3 : 4;
  const icon = document.getElementById("batteryIcon");
  if (!icon) return;
  icon.dataset.bars = String(bars);
  document.getElementById("batteryBolt").hidden = !charging;
  document.getElementById("battery").title = (charging ? "充电中 " : "") + p + "%";
}

function syncBattery() {
  if (!batteryMonitor) return;
  paintBattery(batteryMonitor.level * 100, batteryMonitor.charging);
}

function initBattery() {
  const bind = (b) => {
    batteryMonitor = b;
    syncBattery();
    b.addEventListener("levelchange", syncBattery);
    b.addEventListener("chargingchange", syncBattery);
  };
  if (navigator.getBattery) {
    navigator.getBattery().then(bind).catch(() => {});
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncBattery();
  });
}

function applyTheme(id) {
  const ok = THEMES.some((t) => t.id === id) ? id : "warm";
  document.documentElement.dataset.theme = ok;
  save(STORE.theme, ok);
}

function currentMode() {
  const id = load(STORE.mode, "life");
  return MODES.some((m) => m.id === id) ? id : "life";
}

function isAppVisible(app) {
  if (app === "settings") return true;
  const meta = APPS.find((a) => a.id === app);
  if (!meta) return false;
  return (meta.modes || ["life"]).includes(currentMode());
}

function dockApps() {
  return APPS.filter((a) => isAppVisible(a.id));
}

function inMode(c) {
  return isAppVisible(cardApp(c));
}

function rememberModeActive() {
  const id = os.cards[os.active]?.id;
  if (!id || !inMode(os.cards[os.active])) return;
  const map = load(STORE.modeActive, {});
  map[currentMode()] = id;
  save(STORE.modeActive, map);
}

function restoreModeActive(preferred) {
  const map = load(STORE.modeActive, {});
  const want = [preferred, map[currentMode()]];
  for (const id of want) {
    const i = os.cards.findIndex((c) => c.id === id && inMode(c));
    if (i >= 0) {
      os.active = i;
      return;
    }
  }
  const vis = visibleCards();
  if (vis.length) os.active = os.cards.indexOf(vis[0]);
  else {
    const i = os.cards.findIndex((c) => inMode(c));
    if (i >= 0) os.active = i;
  }
}

function applyMode(id) {
  const ok = MODES.some((m) => m.id === id) ? id : "life";
  rememberModeActive();
  save(STORE.mode, ok);
  paintStatusMode();
  restoreModeActive();
  paintDock();
  updateDockOverflow();
  layout();
}

function paintStatusMode() {
  const el = document.getElementById("statusMode");
  if (!el) return;
  const meta = MODES.find((m) => m.id === currentMode());
  el.textContent = meta ? meta.name : "生活";
}

function cycleMode() {
  if (isLocked()) return;
  const i = MODES.findIndex((m) => m.id === currentMode());
  applyMode(MODES[(i + 1) % MODES.length].id);
}

function bindStatusMode() {
  const el = document.getElementById("statusMode");
  if (!el || el.dataset.bound) return;
  el.dataset.bound = "1";
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    cycleMode();
  });
}

const LAYOUTS = [
  { id: "stage", name: "台前调度" },
  { id: "cards", name: "卡片式" }
];

function currentLayout() {
  const id = load(STORE.layout, "stage");
  return LAYOUTS.some((l) => l.id === id) ? id : "stage";
}

function paintStatusLayout() {
  const el = document.getElementById("statusLayout");
  if (!el) return;
  const stage = currentLayout() === "stage";
  el.title = stage ? "切换为卡片式" : "切换为台前调度";
  el.setAttribute("aria-label", el.title);
  el.dataset.layout = currentLayout();
}

function applyLayout(id, opts = {}) {
  const ok = LAYOUTS.some((l) => l.id === id) ? id : "stage";
  save(STORE.layout, ok);
  const root = document.getElementById("os");
  root.classList.toggle("is-stage", ok === "stage");
  root.classList.toggle("is-cards", ok === "cards");
  paintStatusLayout();
  if (!opts.skipLayout) layout();
}

function toggleLayout() {
  if (isLocked()) return;
  applyLayout(currentLayout() === "stage" ? "cards" : "stage");
}

function bindStatusLayout() {
  const el = document.getElementById("statusLayout");
  if (!el || el.dataset.bound) return;
  el.dataset.bound = "1";
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleLayout();
  });
}

let lockDigits = "";
let lockSetup = "";
let lockMode = "unlock";

function currentPin() {
  const pin = load(STORE.pin, "");
  return typeof pin === "string" ? pin : "";
}

function isLocked() {
  const el = document.getElementById("lockScreen");
  return Boolean(el && !el.hidden);
}

function lockHintText() {
  if (lockMode === "setup") return "设定 6 位锁屏密码";
  if (lockMode === "confirm") return "再输入一次以确认";
  return "输入锁屏密码";
}

function paintLockDots() {
  const dots = document.getElementById("lockDots");
  if (!dots) return;
  dots.innerHTML = Array.from({ length: 6 }, (_, i) =>
    `<span class="lock-dot${i < lockDigits.length ? " on" : ""}"></span>`
  ).join("");
  const hint = document.getElementById("lockHint");
  if (hint) hint.textContent = lockHintText();
}

function lockFail(msg) {
  const screen = document.getElementById("lockScreen");
  screen.classList.remove("err");
  void screen.offsetWidth;
  screen.classList.add("err");
  lockDigits = "";
  paintLockDots();
  if (msg) document.getElementById("lockHint").textContent = msg;
}

function lockPush(ch) {
  if (!isLocked() || lockDigits.length >= 6) return;
  lockDigits += ch;
  paintLockDots();
  if (lockDigits.length === 6) lockSubmit();
}

function lockBack() {
  if (!isLocked()) return;
  lockDigits = lockDigits.slice(0, -1);
  paintLockDots();
}

function lockSubmit() {
  const saved = currentPin();
  if (lockMode === "setup") {
    lockSetup = lockDigits;
    lockDigits = "";
    lockMode = "confirm";
    paintLockDots();
    return;
  }
  if (lockMode === "confirm") {
    if (lockDigits === lockSetup) {
      save(STORE.pin, lockDigits);
      unlockNow();
    } else {
      lockMode = "setup";
      lockSetup = "";
      lockFail("两次不一致，请重试");
    }
    return;
  }
  if (saved && lockDigits === saved) unlockNow();
  else lockFail("密码错误");
}

function lockNow() {
  closeLauncher();
  lockDigits = "";
  lockSetup = "";
  lockMode = currentPin() ? "unlock" : "setup";
  const screen = document.getElementById("lockScreen");
  screen.hidden = false;
  screen.classList.remove("err");
  document.getElementById("os").classList.add("is-locked");
  paintLockDots();
}

function unlockNow() {
  const screen = document.getElementById("lockScreen");
  screen.hidden = true;
  screen.classList.remove("err");
  document.getElementById("os").classList.remove("is-locked");
  lockDigits = "";
  lockSetup = "";
}

function initLock() {
  const pad = document.getElementById("lockPad");
  pad.innerHTML = ["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((k) =>
    `<button class="lock-key" data-k="${k}">${k}</button>`
  ).join("") +
    `<button class="lock-key wide" data-k="0">0</button>`;
  pad.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-k]");
    if (!btn || !isLocked()) return;
    lockPush(btn.dataset.k);
  });
  document.getElementById("statusLock").addEventListener("click", (e) => {
    e.stopPropagation();
    if (!isLocked()) lockNow();
  });
  window.addEventListener("keydown", (e) => {
    if (!isLocked()) return;
    if (e.key >= "0" && e.key <= "9") {
      e.preventDefault();
      lockPush(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      lockBack();
    }
  }, true);
  lockNow();
}

const DOCK_BTN = 48;
const DOCK_GAP = 16;
const DOCK_PAD_X = 28;

function dockCapacity() {
  const wrap = document.querySelector(".dock-wrap");
  const cs = getComputedStyle(wrap);
  const inner = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const avail = Math.max(0, inner - DOCK_PAD_X);
  const n = dockApps().length;
  const allW = n * DOCK_BTN + Math.max(0, n - 1) * DOCK_GAP;
  if (allW <= avail) return { visible: n, launcher: false };
  let vis = 0;
  for (let i = 0; i <= n; i++) {
    const icons = i + 1;
    const w = icons * DOCK_BTN + Math.max(0, icons - 1) * DOCK_GAP;
    if (w <= avail) vis = i;
    else break;
  }
  return { visible: vis, launcher: true };
}

function closeLauncher() {
  const panel = document.getElementById("launcher");
  if (!panel || panel.hidden) return false;
  panel.hidden = true;
  delete panel.dataset.mode;
  document.querySelector(".dock-wrap").classList.remove("launcher-open");
  return true;
}

function fillLauncher() {
  const panel = document.getElementById("launcher");
  const grid = document.getElementById("launcherGrid");
  if (!panel || !grid) return;
  const apps = dockApps();
  const { visible, launcher } = dockCapacity();
  const all = panel.dataset.mode === "all";
  const list = all ? apps : (launcher ? apps.slice(visible) : []);
  const head = panel.querySelector(".launcher-head");
  if (head) head.textContent = all ? "打开应用" : "应用";
  grid.innerHTML = list.map((a) =>
    `<button class="launcher-item" data-app="${a.id}" title="${a.name}">${ICONS[a.id]}<span>${a.name}</span></button>`
  ).join("");
}

function openLauncher(mode = "overflow") {
  const panel = document.getElementById("launcher");
  if (!panel) return;
  panel.hidden = false;
  panel.dataset.mode = mode;
  document.querySelector(".dock-wrap").classList.add("launcher-open");
  fillLauncher();
}

function toggleLauncher(mode = "overflow") {
  const panel = document.getElementById("launcher");
  if (!panel.hidden && panel.dataset.mode === mode) {
    closeLauncher();
    return;
  }
  openLauncher(mode);
}

function updateDockOverflow() {
  const dock = document.getElementById("dock");
  const launcherBtn = document.getElementById("launcherBtn");
  if (!dock || !launcherBtn) return;
  const apps = dockApps();
  const { visible, launcher } = dockCapacity();
  apps.forEach((a, i) => {
    const btn = dock.querySelector(`[data-app="${a.id}"]`);
    if (btn) btn.hidden = launcher && i >= visible;
  });
  launcherBtn.hidden = !launcher;
  const panel = document.getElementById("launcher");
  if (panel && !panel.hidden) fillLauncher();
  else if (!launcher) closeLauncher();
  document.getElementById("os").classList.toggle("launcher-visible", launcher);
}

function paintDock() {
  const dock = document.getElementById("dock");
  if (!dock) return;
  dock.innerHTML = dockApps().map((a) =>
    `<button class="dock-btn" data-app="${a.id}" title="${a.name}">${ICONS[a.id]}</button>`
  ).join("") +
    `<button class="dock-btn" id="launcherBtn" title="应用" hidden>${ICONS.launcher}</button>`;
}

function renderDock() {
  const dock = document.getElementById("dock");
  paintDock();
  dock.addEventListener("click", (e) => {
    if (e.target.closest("#launcherBtn")) {
      toggleLauncher("overflow");
      return;
    }
    const btn = e.target.closest("[data-app]");
    if (btn) launch(btn.dataset.app);
  });
  document.getElementById("launcherGrid").addEventListener("click", (e) => {
    const item = e.target.closest("[data-app]");
    if (!item) return;
    launch(item.dataset.app);
    closeLauncher();
  });
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest("#launcher, #launcherBtn, #stageAdd")) return;
    closeLauncher();
  });
  const add = document.getElementById("stageAdd");
  if (add) {
    add.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleLauncher("all");
    });
  }
  new ResizeObserver(() => updateDockOverflow()).observe(document.querySelector(".dock-wrap"));
  updateDockOverflow();
}

function mountApp(app, root, cardId) {
  const fn = PalmApps[app];
  if (fn) fn(root, cardId);
}

function visibleCards() {
  return os.cards.filter((c) => inMode(c) && c.state !== "minimized");
}

function bumpCard(i) {
  if (i < 0 || i >= os.cards.length) return;
  const [card] = os.cards.splice(i, 1);
  os.cards.push(card);
  os.active = os.cards.length - 1;
}

function focusCardAt(i) {
  if (i < 0) return;
  if (os.cards[i].state === "minimized") os.cards[i].state = "normal";
  if (currentLayout() === "stage") bumpCard(i);
  else os.active = i;
  syncWinButtons(os.cards[os.active]);
  layout();
}

const MULTI_APPS = { draw: 3 };

function isMultiApp(app) {
  return Object.prototype.hasOwnProperty.call(MULTI_APPS, app);
}

function cardApp(c) {
  return c.app || c.id;
}

function appCount(app) {
  return os.cards.filter((c) => cardApp(c) === app).length;
}

function lastCardIndex(app) {
  for (let i = os.cards.length - 1; i >= 0; i--) {
    if (cardApp(os.cards[i]) === app) return i;
  }
  return -1;
}

function sessionApp(c) {
  if (!c || typeof c.id !== "string") return null;
  if (c.app && APPS.some((a) => a.id === c.app)) return c.app;
  if (APPS.some((a) => a.id === c.id)) return c.id;
  const colon = c.id.indexOf(":");
  if (colon > 0) {
    const app = c.id.slice(0, colon);
    if (isMultiApp(app)) return app;
  }
  return null;
}

function persistSession() {
  save(STORE.session, {
    cards: os.cards.map((c) => ({
      id: c.id,
      app: cardApp(c),
      state: c.state,
      title: c.title
    })),
    active: os.cards[os.active]?.id ?? null
  });
}

function restoreSession() {
  const session = load(STORE.session, null);
  if (!session || !Array.isArray(session.cards)) {
    launch("photos");
    launch("calendar");
    launch("todo");
    os.active = os.cards.findIndex((c) => c.id === "calendar");
    layout();
    return;
  }
  const cards = [];
  const seen = new Set();
  session.cards.forEach((c) => {
    const app = sessionApp(c);
    if (!app) return;
    const id = isMultiApp(app) ? c.id : app;
    if (seen.has(id)) return;
    if (isMultiApp(app) && cards.filter((x) => x.app === app).length >= MULTI_APPS[app]) return;
    seen.add(id);
    cards.push({ ...c, app, id });
  });
  cards.forEach((c) => launch(c.app, { id: c.id, title: c.title, restore: true }));
  cards.forEach((c) => {
    const card = os.cards.find((x) => x.id === c.id);
    if (!card) return;
    card.state = c.state === "maximized" || c.state === "minimized" ? c.state : "normal";
    syncWinButtons(card);
  });
  restoreModeActive(session.active);
  layout();
}

function nextCardTitle(app, restored) {
  if (restored) return restored;
  const meta = APPS.find((a) => a.id === app);
  const name = meta?.name || app;
  if (!isMultiApp(app)) return name;
  const n = os.cards.filter((c) => cardApp(c) === app).length;
  return n === 0 ? name : `${name} ${n + 1}`;
}

function launch(app, opts = {}) {
  if (!opts.restore && !isAppVisible(app)) return;
  const multi = isMultiApp(app);
  if (!multi) {
    const i = os.cards.findIndex((c) => cardApp(c) === app);
    if (i >= 0) {
      focusCardAt(i);
      return;
    }
  }
  const id = opts.id || (multi ? `${app}:${uid()}` : app);
  const existing = os.cards.findIndex((c) => c.id === id);
  if (existing >= 0) {
    focusCardAt(existing);
    return;
  }
  if (multi && appCount(app) >= MULTI_APPS[app]) {
    focusCardAt(lastCardIndex(app));
    return;
  }
  const meta = APPS.find((a) => a.id === app);
  if (!meta) return;
  if (!opts.restore) restoreMaximized();
  const title = nextCardTitle(app, opts.title);
  const el = document.createElement("article");
  el.className = "card";
  el.innerHTML = `
    <div class="card-head">
      <span class="card-grip" aria-hidden="true"></span>
      <div class="mini">${ICONS[app]}</div>
      <h2>${esc(title)}</h2>
      <button class="close" data-close="${id}">×</button>
    </div>
    <div class="card-body" data-body="${id}"></div>`;
  document.getElementById("deck").appendChild(el);
  const card = { id, app, el, state: "normal", title };
  os.cards.push(card);
  os.active = os.cards.length - 1;
  el.querySelector("[data-close]").addEventListener("click", (e) => {
    e.stopPropagation();
    closeApp(id);
  });
  el.addEventListener("pointerdown", (e) => onCardPointer(e, id));
  mountApp(app, el.querySelector("[data-body]"), id);
  syncWinButtons(card);
  layout();
}

function closeApp(id) {
  const i = os.cards.findIndex((c) => c.id === id);
  if (i < 0) return;
  if (cardApp(os.cards[i]) === "draw") {
    try { localStorage.removeItem(`${STORE.drawing}.${id}`); } catch {}
    if (id === "draw") {
      try { localStorage.removeItem(STORE.drawing); } catch {}
    }
  }
  os.cards[i].el.remove();
  os.cards.splice(i, 1);
  if (!os.cards.length) {
    os.active = 0;
  } else if (os.active > i) {
    os.active -= 1;
  } else {
    os.active = Math.min(os.active, os.cards.length - 1);
  }
  layout();
}

function syncWinButtons(card) {
  const fsBtn = card.el.querySelector(".draw-fs, .games-fs, .video-fs, .maps-fs, .pt-fs");
  if (!fsBtn) return;
  const maxed = card.state === "maximized";
  fsBtn.textContent = maxed ? "退出全屏" : "全屏";
  fsBtn.title = fsBtn.textContent;
  fsBtn.setAttribute("aria-label", fsBtn.textContent);
}

function toggleMaximize(id) {
  const card = os.cards.find((c) => c.id === id);
  if (!card) return;
  card.state = card.state === "maximized" ? "normal" : "maximized";
  if (card.state === "maximized") os.active = os.cards.indexOf(card);
  syncWinButtons(card);
  layout();
}

function minimizeApp(id) {
  const card = os.cards.find((c) => c.id === id);
  if (!card) return;
  card.state = "minimized";
  const vis = visibleCards();
  if (os.cards[os.active] === card) {
    os.active = vis.length ? os.cards.indexOf(vis[0]) : 0;
  }
  syncWinButtons(card);
  layout();
}

function restoreApp(id) {
  const card = os.cards.find((c) => c.id === id);
  if (!card) return;
  card.state = "normal";
  os.active = os.cards.indexOf(card);
  syncWinButtons(card);
  layout();
}

function restoreMaximized() {
  const maxed = os.cards.find((c) => c.state === "maximized" && inMode(c));
  if (!maxed) return false;
  maxed.state = "normal";
  syncWinButtons(maxed);
  layout();
  return true;
}

function focusBy(delta) {
  const vis = visibleCards();
  if (!vis.length) return;
  restoreMaximized();
  const vis2 = visibleCards();
  let idx = vis2.findIndex((c) => c === os.cards[os.active]);
  if (idx < 0) idx = 0;
  idx = (idx + delta + vis2.length) % vis2.length;
  focusCardAt(os.cards.indexOf(vis2[idx]));
}

function focusCard(card) {
  const i = os.cards.indexOf(card);
  if (i < 0) return;
  focusCardAt(i);
}

function cardAt(x, y) {
  const hits = visibleCards().filter((c) => {
    if (c.el.style.opacity === "0") return false;
    const r = c.el.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  });
  hits.sort((a, b) => (parseInt(b.el.style.zIndex, 10) || 0) - (parseInt(a.el.style.zIndex, 10) || 0));
  return hits[0] || null;
}

function beginCardSelect(e, card) {
  const startX = e.clientX, startY = e.clientY;
  let moved = false;
  const move = (ev) => {
    if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) moved = true;
  };
  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    if (!moved) focusCard(card);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}

function bindCardInteractions() {
  document.getElementById("stage").addEventListener("pointerdown", (e) => {
    if (e.target.closest(".close, .win-btn, .min-chip")) return;
    if (os.cards.some((c) => c.state === "maximized" && inMode(c))) return;
    const card = cardAt(e.clientX, e.clientY);
    if (!card || card === os.cards[os.active]) return;
    e.preventDefault();
    e.stopPropagation();
    beginCardSelect(e, card);
  }, true);
}

function renderMinTray() {
  let tray = document.getElementById("minTray");
  if (!tray) {
    tray = document.createElement("div");
    tray.id = "minTray";
    tray.className = "min-tray";
    document.getElementById("stage").appendChild(tray);
  }
  const mins = os.cards.filter((c) => c.state === "minimized" && inMode(c));
  tray.innerHTML = mins.map((c) => {
    const app = cardApp(c);
    const meta = APPS.find((a) => a.id === app);
    return `<button class="min-chip" data-restore="${c.id}">
      <span class="mini">${ICONS[app]}</span>
      <span>${esc(c.title || meta?.name || app)}</span>
    </button>`;
  }).join("");
  tray.querySelectorAll("[data-restore]").forEach((btn) => {
    btn.onclick = () => restoreApp(btn.dataset.restore);
  });
}

function wrapOffset(i, active, n) {
  if (n <= 1) return 0;
  let d = ((i - active) % n + n) % n;
  if (d > Math.floor(n / 2)) d -= n;
  return d;
}

function appWidth() {
  const stage = document.getElementById("stage");
  const w = stage ? stage.clientWidth : window.innerWidth;
  return Math.round(Math.max(350, Math.min(400, w * 0.4)));
}

function cardStep() {
  const stage = document.getElementById("stage");
  return Math.max(62, Math.min(stage.clientWidth * 0.1, 92));
}

function stageMetrics() {
  const stage = document.getElementById("stage");
  const rail = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--stage-rail")) || 128;
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  const thumbW = Math.min(122, Math.max(96, rail - 10)) - 5;
  const availH = Math.max(300, h - 28);
  const mainW = appWidth();
  const mainH = Math.min(availH, 620);
  const mainLeft = Math.max(rail + 12, Math.round((w - mainW) / 2));
  const mainPad = Math.max(12, Math.round((h - mainH) / 2));
  const scale = thumbW / mainW;
  const tilt = 44.5;
  const thumbH = mainH * scale;
  const plusH = 70;
  const topPad = 8;
  const gap = 18;
  const fit = Math.max(1, Math.min(4, Math.floor((h - topPad - plusH) / Math.max(thumbH + gap, 1))));
  return { rail, thumbW, thumbH, scale, tilt, mainLeft, mainPad, mainW, mainH, topPad, gap, fit, h, plusH };
}

function layout() {
  updateDockOverflow();
  const here = os.cards.filter((c) => inMode(c));
  document.getElementById("emptyHint").classList.toggle("show", here.length === 0);
  renderMinTray();

  os.cards.forEach((c) => {
    const on = inMode(c);
    c.el.hidden = !on;
    c.el.classList.toggle("maximized", on && c.state === "maximized");
    c.el.classList.toggle("minimized", on && c.state === "minimized");
    if (!on) {
      c.el.classList.remove("active", "is-thumb", "is-thumb-stack");
    }
  });

  const deck = document.getElementById("deck");
  const maxed = os.cards.find((c) => c.state === "maximized" && inMode(c));
  document.getElementById("os").classList.toggle("is-maxed", Boolean(maxed));
  if (maxed) {
    os.cards.forEach((c) => {
      if (!inMode(c)) return;
      c.el.classList.remove("is-thumb", "is-thumb-stack");
      if (c === maxed) {
        c.el.classList.add("active");
        c.el.style.opacity = "1";
        c.el.style.pointerEvents = "auto";
        c.el.style.zIndex = "400";
        c.el.style.left = "0";
        c.el.style.top = "0";
        c.el.style.right = "0";
        c.el.style.bottom = "0";
        c.el.style.transform = "none";
      } else if (c.state !== "minimized") {
        c.el.classList.remove("active");
        c.el.style.opacity = "0";
        c.el.style.pointerEvents = "none";
      }
    });
    persistSession();
    return;
  }

  os.cards.forEach((c) => {
    if (c.el.parentElement !== deck) deck.appendChild(c.el);
  });

  const vis = visibleCards();
  if (currentLayout() === "cards") {
    layoutCards(vis);
    persistSession();
    return;
  }
  layoutStage(vis);
  persistSession();
}

function layoutCards(vis, extraX = 0, extraY = 0) {
  let activeVis = vis.findIndex((c) => c === os.cards[os.active]);
  if (activeVis < 0 && vis.length) {
    activeVis = 0;
    os.active = os.cards.indexOf(vis[0]);
  }
  const step = cardStep();
  vis.forEach((c, i) => {
    const offset = wrapOffset(i, activeVis, vis.length);
    const abs = Math.abs(offset);
    c.el.classList.toggle("active", offset === 0);
    c.el.classList.remove("is-thumb", "is-thumb-stack");
    c.el.style.width = `${appWidth()}px`;
    c.el.style.height = "";
    c.el.style.zIndex = String(100 - abs);
    c.el.style.opacity = abs > 3 ? "0" : "1";
    c.el.style.pointerEvents = abs > 3 ? "none" : "auto";
    const x = offset * step + extraX;
    const z = -abs * 56;
    const s = offset === 0 ? 1 : Math.max(0.78, 1 - abs * 0.1);
    c.el.style.left = "50%";
    c.el.style.top = "50%";
    c.el.style.right = "";
    c.el.style.bottom = "";
    c.el.style.transform = `translate(-50%,-50%) translateX(${x}px) translateY(${extraY}px) translateZ(${z}px) scale(${s})`;
  });
}

function stageThumbGroups(others) {
  const groups = [];
  const stacks = new Map();
  others.forEach((c) => {
    const app = cardApp(c);
    if (!isMultiApp(app)) {
      groups.push([c]);
      return;
    }
    let g = stacks.get(app);
    if (!g) {
      g = [];
      stacks.set(app, g);
      groups.push(g);
    }
    g.push(c);
  });
  return groups;
}

function layoutStage(vis) {
  let active = os.cards[os.active];
  if (!vis.includes(active) && vis.length) {
    os.active = os.cards.indexOf(vis[0]);
    active = vis[0];
  }

  const m = stageMetrics();
  const others = vis.filter((c) => c !== active).reverse();
  const groups = stageThumbGroups(others);
  const peek = 28;
  const peekX = 7;
  const visualW = Math.round(m.thumbW * Math.cos((m.tilt * Math.PI) / 180));
  const thumbX = Math.round((m.rail - visualW) / 2);
  const thumbXf = `perspective(900px) rotateY(${m.tilt}deg) scale(${m.scale})`;

  vis.forEach((c) => {
    c.el.style.width = `${m.mainW}px`;
    c.el.style.height = `${m.mainH}px`;
    c.el.style.right = "";
    c.el.style.bottom = "";
  });

  if (active) {
    active.el.classList.add("active");
    active.el.classList.remove("is-thumb", "is-thumb-stack");
    active.el.style.opacity = "1";
    active.el.style.pointerEvents = "auto";
    active.el.style.zIndex = "20";
    active.el.style.left = `${m.mainLeft}px`;
    active.el.style.top = `${m.mainPad}px`;
    active.el.style.transform = "none";
  }

  const hidden = [];
  let y = m.topPad;
  let slot = 0;
  let overflow = false;
  groups.forEach((group) => {
    const extra = Math.max(0, group.length - 1) * peek;
    const blockH = m.thumbH + extra;
    if (overflow || slot >= m.fit || y + blockH + m.plusH > m.h) {
      overflow = true;
      hidden.push(...group);
      return;
    }
    group.forEach((c, k) => {
      c.el.classList.remove("active");
      c.el.classList.add("is-thumb");
      c.el.classList.toggle("is-thumb-stack", group.length > 1);
      c.el.style.opacity = "1";
      c.el.style.pointerEvents = "auto";
      c.el.style.zIndex = String(16 - slot * 4 - k);
      c.el.style.left = `${thumbX + k * peekX}px`;
      c.el.style.top = `${y + k * peek}px`;
      c.el.style.transform = thumbXf;
    });
    y += blockH + m.gap;
    slot += 1;
  });

  hidden.forEach((c) => {
    c.el.classList.remove("active", "is-thumb", "is-thumb-stack");
    c.el.style.opacity = "0";
    c.el.style.pointerEvents = "none";
    c.el.style.zIndex = "1";
    c.el.style.left = `${thumbX}px`;
    c.el.style.top = `${m.topPad}px`;
    c.el.style.transform = thumbXf;
  });

  const add = document.getElementById("stageAdd");
  if (add) {
    add.style.top = `${y}px`;
    add.style.left = `${thumbX}px`;
    add.style.width = `${visualW}px`;
    add.style.marginLeft = "0";
  }
}

function onCardPointer(e, id) {
  if (e.target.closest("button, input, textarea, select, canvas, a, iframe, audio, video, .lightbox, .draw-bar, .draw-viewport, .photo-del, .min-chip, .todo-ord, .games-grid, .games-frame, .music-now, .video-stage, .media-row, .video-tile, .video-grid, .asset-cats, .asset-grid, .asset-hero, .book-cats, .book-grid, .book-hero, .maps-view, .map-hud, .map-dock, .map-cities, .health-cal, .health-plot, .reading-cal, .mind-board, .cy-list, .cy-detail, .pt-table, .pt-modes, .pt-pop")) return;
  const i = os.cards.findIndex((c) => c.id === id);
  const card = os.cards[i];
  if (!card || !inMode(card) || card.state === "maximized" || card.state === "minimized") return;

  if (currentLayout() === "cards") {
    if (i !== os.active) {
      window.addEventListener("pointerup", () => focusCardAt(i), { once: true });
      return;
    }
    const startX = e.clientX, startY = e.clientY;
    let moved = false;
    const vis = visibleCards();
    const activeVis = vis.findIndex((c) => c === card);
    const step = cardStep();
    const move = (ev) => {
      const dx = ev.clientX - startX, dy = ev.clientY - startY;
      if (Math.hypot(dx, dy) > 8) moved = true;
      if (!moved) return;
      vis.forEach((c) => c.el.classList.add("dragging"));
      vis.forEach((c, idx) => {
        const offset = wrapOffset(idx, activeVis, vis.length);
        const abs = Math.abs(offset);
        const x = offset * step + dx * 0.7;
        const s = offset === 0 ? 1 : Math.max(0.78, 1 - abs * 0.1);
        c.el.style.transform = `translate(-50%,-50%) translateX(${x}px) scale(${s})`;
      });
    };
    const up = (ev) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      vis.forEach((c) => c.el.classList.remove("dragging"));
      const dx = ev.clientX - startX;
      if (!moved) return;
      if (dx < -50) focusBy(1);
      else if (dx > 50) focusBy(-1);
      else layout();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return;
  }

  if (i !== os.active) return;
  const startX = e.clientX, startY = e.clientY;
  let moved = false;
  const move = (ev) => {
    if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 8) moved = true;
  };
  const up = (ev) => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    const dx = ev.clientX - startX;
    if (!moved) return;
    if (dx < -50) focusBy(1);
    else if (dx > 50) focusBy(-1);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}
