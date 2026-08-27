const os = {
  cards: [],
  active: 0
};

function tickClock() {
  const n = new Date();
  document.getElementById("clock").textContent =
    `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
  document.getElementById("dateLabel").textContent =
    `${n.getMonth() + 1}月${n.getDate()}日 ${WEEK[n.getDay()]}`;
}

function initBattery() {
  const set = (pct, charging) => {
    const p = Math.max(1, Math.min(100, Math.round(pct)));
    document.getElementById("batteryLevel").style.width = p + "%";
    document.getElementById("batteryText").textContent = (charging ? "⚡" : "") + p + "%";
    document.getElementById("batteryLevel").style.background = p < 20
      ? "linear-gradient(180deg,#f0b0a0,#c45c26)"
      : "linear-gradient(180deg,#d8f0a8,#8fbf4a)";
  };
  if (navigator.getBattery) {
    navigator.getBattery().then((b) => {
      const up = () => set(b.level * 100, b.charging);
      up();
      b.addEventListener("levelchange", up);
      b.addEventListener("chargingchange", up);
    }).catch(() => set(78, false));
  } else set(78, false);
}

function renderDock() {
  const dock = document.getElementById("dock");
  dock.innerHTML = APPS.map((a) =>
    `<button class="dock-btn" data-app="${a.id}" title="${a.name}">${ICONS[a.id]}</button>`
  ).join("");
  dock.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-app]");
    if (btn) launch(btn.dataset.app);
  });
}

function mountApp(id, root) {
  const fn = PalmApps[id];
  if (fn) fn(root);
}

function visibleCards() {
  return os.cards.filter((c) => c.state !== "minimized");
}

function wrapOffset(i, active, n) {
  if (n <= 1) return 0;
  let d = ((i - active) % n + n) % n;
  if (d > n / 2) d -= n;
  return d;
}

function cardStep() {
  const stage = document.getElementById("stage");
  return Math.max(88, Math.min(stage.clientWidth * 0.14, 126));
}

function launch(id) {
  const i = os.cards.findIndex((c) => c.id === id);
  if (i >= 0) {
    if (os.cards[i].state === "minimized") os.cards[i].state = "normal";
    os.active = i;
    syncWinButtons(os.cards[i]);
    layout();
    return;
  }
  const meta = APPS.find((a) => a.id === id);
  const el = document.createElement("article");
  el.className = "card";
  el.innerHTML = `
    <div class="card-head">
      <div class="mini">${ICONS[id]}</div>
      <h2>${meta.name}</h2>
      ${id === "draw" ? `<div class="win-btns">
        <button class="win-btn min" title="最小化" aria-label="最小化">–</button>
        <button class="win-btn max" title="最大化" aria-label="最大化">□</button>
      </div>` : ""}
      <button class="close" data-close="${id}">×</button>
    </div>
    <div class="card-body" data-body="${id}"></div>`;
  document.getElementById("deck").appendChild(el);
  const card = { id, el, state: "normal" };
  os.cards.push(card);
  os.active = os.cards.length - 1;
  el.querySelector("[data-close]").addEventListener("click", (e) => {
    e.stopPropagation();
    closeApp(id);
  });
  const minBtn = el.querySelector(".win-btn.min");
  const maxBtn = el.querySelector(".win-btn.max");
  if (minBtn) minBtn.addEventListener("click", (e) => { e.stopPropagation(); minimizeApp(id); });
  if (maxBtn) maxBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleMaximize(id); });
  el.addEventListener("pointerdown", (e) => onCardPointer(e, id));
  mountApp(id, el.querySelector("[data-body]"));
  layout();
}

function closeApp(id) {
  const i = os.cards.findIndex((c) => c.id === id);
  if (i < 0) return;
  os.cards[i].el.remove();
  os.cards.splice(i, 1);
  os.active = Math.max(0, Math.min(os.active, os.cards.length - 1));
  layout();
}

function syncWinButtons(card) {
  const maxBtn = card.el.querySelector(".win-btn.max");
  if (!maxBtn) return;
  const maxed = card.state === "maximized";
  maxBtn.textContent = maxed ? "❐" : "□";
  maxBtn.title = maxed ? "还原" : "最大化";
  maxBtn.setAttribute("aria-label", maxBtn.title);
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
  const maxed = os.cards.find((c) => c.state === "maximized");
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
  os.active = os.cards.indexOf(vis2[idx]);
  layout();
}

function focusCard(card) {
  const i = os.cards.indexOf(card);
  if (i < 0 || card.state === "minimized") return;
  if (os.active === i && card.state !== "minimized") return;
  os.active = i;
  layout();
}

function cardAt(x, y) {
  const vis = visibleCards();
  if (!vis.length) return null;
  const active = os.cards[os.active];
  if (active && active.state !== "minimized") {
    const r = active.el.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return active;
  }
  let best = null, bestDist = Infinity;
  vis.forEach((c) => {
    if (c === active) return;
    const r = c.el.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return;
    const d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  });
  return best;
}

function beginCardSelect(e, card) {
  const startX = e.clientX, startY = e.clientY;
  let moved = false;
  const move = (ev) => {
    if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) moved = true;
  };
  const up = (ev) => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    const dx = ev.clientX - startX;
    if (!moved) {
      focusCard(card);
      return;
    }
    if (dx < -48) focusBy(1);
    else if (dx > 48) focusBy(-1);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}

function bindCardInteractions() {
  document.getElementById("stage").addEventListener("pointerdown", (e) => {
    if (e.target.closest(".close, .win-btn, .min-chip")) return;
    if (os.cards.some((c) => c.state === "maximized")) return;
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
  const mins = os.cards.filter((c) => c.state === "minimized");
  tray.innerHTML = mins.map((c) => {
    const meta = APPS.find((a) => a.id === c.id);
    return `<button class="min-chip" data-restore="${c.id}">
      <span class="mini">${ICONS[c.id]}</span>
      <span>${meta.name}</span>
    </button>`;
  }).join("");
  tray.querySelectorAll("[data-restore]").forEach((btn) => {
    btn.onclick = () => restoreApp(btn.dataset.restore);
  });
}

function layout(extraX = 0, extraY = 0) {
  document.getElementById("emptyHint").classList.toggle("show", os.cards.length === 0);
  renderMinTray();

  os.cards.forEach((c) => {
    c.el.classList.toggle("maximized", c.state === "maximized");
    c.el.classList.toggle("minimized", c.state === "minimized");
  });

  const maxed = os.cards.find((c) => c.state === "maximized");
  if (maxed) {
    os.cards.forEach((c) => {
      if (c === maxed) {
        c.el.classList.add("active");
        c.el.style.opacity = "1";
        c.el.style.pointerEvents = "auto";
        c.el.style.zIndex = "200";
        c.el.style.left = "50%";
        c.el.style.top = "50%";
        c.el.style.transform = "translate(-50%,-50%)";
      } else if (c.state !== "minimized") {
        c.el.classList.remove("active");
        c.el.style.opacity = "0";
        c.el.style.pointerEvents = "none";
      }
    });
    return;
  }

  const vis = visibleCards();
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
    c.el.style.zIndex = String(100 - abs);
    c.el.style.opacity = abs > 3 ? "0" : "1";
    c.el.style.pointerEvents = abs > 2 ? "none" : "auto";
    const x = offset * step + extraX;
    const z = -abs * 56;
    const s = offset === 0 ? 1 : Math.max(0.78, 1 - abs * 0.1);
    c.el.style.left = "50%";
    c.el.style.top = "50%";
    c.el.style.transform = `translate(-50%,-50%) translateX(${x}px) translateY(${extraY}px) translateZ(${z}px) scale(${s})`;
  });
}

function onCardPointer(e, id) {
  if (e.target.closest("button, input, textarea, select, canvas, a, .lightbox, .draw-bar, .photo-del, .min-chip")) return;
  const i = os.cards.findIndex((c) => c.id === id);
  const card = os.cards[i];
  if (!card || card.state === "maximized" || card.state === "minimized") return;

  if (i !== os.active) {
    window.addEventListener("pointerup", () => {
      os.active = i;
      layout();
    }, { once: true });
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
    card.el.classList.add("dragging");
    vis.forEach((c) => c.el.classList.add("dragging"));
    vis.forEach((c, idx) => {
      const offset = wrapOffset(idx, activeVis, vis.length);
      const abs = Math.abs(offset);
      const x = offset * step + dx * 0.7;
      const s = offset === 0 ? 1 : Math.max(0.78, 1 - abs * 0.1);
      c.el.style.transform = `translate(-50%,-50%) translateX(${x}px) translateY(${Math.min(0, dy)}px) scale(${s})`;
    });
  };
  const up = (ev) => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    vis.forEach((c) => c.el.classList.remove("dragging"));
    const dx = ev.clientX - startX, dy = ev.clientY - startY;
    if (!moved) return;
    if (dy < -90) { closeApp(id); return; }
    if (dx < -50) focusBy(1);
    else if (dx > 50) focusBy(-1);
    else layout();
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}
