function dayNum(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
}

function cubicSpline(xs, ys) {
  const n = xs.length;
  if (!n) return () => null;
  if (n === 1) return () => ys[0];
  if (n === 2) {
    const dx = xs[1] - xs[0] || 1;
    return (x) => ys[0] + ((x - xs[0]) / dx) * (ys[1] - ys[0]);
  }
  const h = xs.slice(1).map((x, i) => x - xs[i]);
  const a = Array(n).fill(0);
  const b = Array(n).fill(1);
  const c = Array(n).fill(0);
  const d = Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    a[i] = h[i - 1] / 6;
    b[i] = (h[i - 1] + h[i]) / 3;
    c[i] = h[i] / 6;
    d[i] = (ys[i + 1] - ys[i]) / h[i] - (ys[i] - ys[i - 1]) / h[i - 1];
  }
  const cp = Array(n).fill(0);
  const dp = Array(n).fill(0);
  cp[0] = c[0] / b[0];
  dp[0] = d[0] / b[0];
  for (let i = 1; i < n; i++) {
    const denom = b[i] - a[i] * cp[i - 1];
    cp[i] = denom ? c[i] / denom : 0;
    dp[i] = denom ? (d[i] - a[i] * dp[i - 1]) / denom : 0;
  }
  const M = Array(n).fill(0);
  M[n - 1] = dp[n - 1];
  for (let i = n - 2; i >= 0; i--) M[i] = dp[i] - cp[i] * M[i + 1];
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && xs[i + 1] < x) i++;
    const hi = h[i];
    const dx0 = x - xs[i];
    const dx1 = xs[i + 1] - x;
    return (M[i] * dx1 ** 3 + M[i + 1] * dx0 ** 3) / (6 * hi)
      + (ys[i] / hi - M[i] * hi / 6) * dx1
      + (ys[i + 1] / hi - M[i + 1] * hi / 6) * dx0;
  };
}

function seriesOf(logs, key) {
  return logs
    .filter((r) => r[key] != null && Number.isFinite(Number(r[key])))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => ({ x: dayNum(r.date), y: Number(r[key]), date: r.date }));
}

function splinePath(pts, x0, x1, toX, toY, steps) {
  if (pts.length < 2) return "";
  const f = cubicSpline(pts.map((p) => p.x), pts.map((p) => p.y));
  const n = Math.max(24, steps);
  const d = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = f(x);
    d.push(`${i ? "L" : "M"}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
  }
  return d.join(" ");
}

PalmApps.health = function mountHealth(root) {
  let logs = load(STORE.health, []);
  let view = new Date();
  let sel = fmtDate(new Date());
  let page = "cal";
  let hint = "";

  const persist = () => save(STORE.health, logs);
  const byDate = (date) => logs.find((r) => r.date === date) || null;
  const hasDay = (date) => {
    const r = byDate(date);
    return Boolean(r && (r.weight != null || r.waist != null));
  };
  const num = (el) => {
    const v = el.value.trim();
    if (!v) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const paintCal = () => {
    const y = view.getFullYear(), m = view.getMonth();
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const prevDays = new Date(y, m, 0).getDate();
    const cells = [];
    for (let i = 0; i < 42; i++) {
      let d, out = false, dateStr;
      if (i < first) { d = prevDays - first + i + 1; out = true; dateStr = fmtDate(new Date(y, m - 1, d)); }
      else if (i - first + 1 > days) { d = i - first + 1 - days; out = true; dateStr = fmtDate(new Date(y, m + 1, d)); }
      else { d = i - first + 1; dateStr = fmtDate(new Date(y, m, d)); }
      const cls = ["day", out ? "out" : "", dateStr === fmtDate(new Date()) ? "today" : "", dateStr === sel ? "sel" : "", hasDay(dateStr) ? "has" : ""].join(" ");
      cells.push(`<button type="button" class="${cls}" data-day="${dateStr}">${d}</button>`);
    }
    return `<div class="health">
      <div class="pad">
        <div class="row cal-nav">
          <button type="button" class="ghost" data-nav="-1">‹</button>
          <strong>${y}年${m + 1}月</strong>
          <button type="button" class="ghost" data-nav="1">›</button>
        </div>
        <div class="row" style="margin-bottom:8px">
          <span class="grow"></span>
          <button type="button" class="accent-btn" id="hhChart">变化曲线</button>
        </div>
        <div class="cal-grid health-cal">${DOW.map((d) => `<div class="dow">${d}</div>`).join("")}${cells.join("")}</div>
      </div>
      <div class="pad health-detail">
        <div class="row"><strong class="grow">${sel}</strong></div>
        ${hint ? `<p class="muted" style="margin-top:6px">${esc(hint)}</p>` : ""}
        <div class="health-fields">
          <label>体重<input class="field" id="hhWeight" type="number" min="0" step="0.1" placeholder="kg" /></label>
          <label>腰围<input class="field" id="hhWaist" type="number" min="0" step="0.1" placeholder="cm" /></label>
        </div>
        <div class="row" style="margin-top:10px">
          <button type="button" class="accent-btn" id="hhSave">保存</button>
          <button type="button" class="ghost" id="hhClear">清除</button>
        </div>
      </div>
    </div>`;
  };

  const paintChart = () => {
    const weight = seriesOf(logs, "weight");
    const waist = seriesOf(logs, "waist");
    const empty = weight.length < 2 && waist.length < 2;
    const W = 360, H = 220, padL = 36, padR = 36, padT = 16, padB = 28;
    let svg = "";
    if (!empty) {
      const allX = [...weight, ...waist].map((p) => p.x);
      const x0 = Math.min(...allX);
      const x1 = Math.max(...allX, x0 + 1);
      const toX = (x) => padL + ((x - x0) / (x1 - x0 || 1)) * (W - padL - padR);
      const scaleY = (pts) => {
        const ys = pts.map((p) => p.y);
        const lo = Math.min(...ys);
        const hi = Math.max(...ys);
        const span = hi - lo || 1;
        const a = lo - span * 0.12;
        const b = hi + span * 0.12;
        return {
          a, b,
          toY: (y) => padT + (1 - (y - a) / (b - a)) * (H - padT - padB)
        };
      };
      const xTicks = [];
      for (let i = 0; i <= 4; i++) {
        const x = x0 + ((x1 - x0) * i) / 4;
        const dt = new Date((x + 0.5) * 86400000);
        xTicks.push(`<text x="${toX(x).toFixed(1)}" y="${H - 8}" text-anchor="middle" class="health-axis">${dt.getMonth() + 1}/${dt.getDate()}</text>`);
      }
      let paths = "";
      let dots = "";
      let yLabels = "";
      const draw = (pts, color, side) => {
        if (!pts.length) return;
        const s = scaleY(pts);
        if (pts.length >= 2) {
          paths += `<path d="${splinePath(pts, pts[0].x, pts[pts.length - 1].x, toX, s.toY, Math.max(48, (pts[pts.length - 1].x - pts[0].x) * 6))}" fill="none" stroke="${color}" stroke-width="2" />`;
        }
        pts.forEach((p) => {
          dots += `<circle cx="${toX(p.x).toFixed(1)}" cy="${s.toY(p.y).toFixed(1)}" r="3.2" fill="${color}" />`;
        });
        for (let i = 0; i <= 3; i++) {
          const v = s.a + ((s.b - s.a) * (3 - i)) / 3;
          const x = side === "left" ? 6 : W - 4;
          const anchor = side === "left" ? "" : ` text-anchor="end"`;
          yLabels += `<text x="${x}" y="${(padT + ((H - padT - padB) * i) / 3 + 4).toFixed(1)}" class="health-axis"${anchor}>${v.toFixed(1)}</text>`;
        }
      };
      draw(weight, "#c45c26", "left");
      draw(waist, "#3d7a4a", "right");
      svg = `<svg class="health-svg" viewBox="0 0 ${W} ${H}">${paths}${dots}${xTicks.join("")}${yLabels}</svg>`;
    }
    return `<div class="health">
      <div class="pad">
        <div class="row">
          <button type="button" class="ghost" id="hhBack">返回</button>
          <span class="grow health-head">变化曲线</span>
        </div>
        <div class="health-legend">
          <span class="health-leg w">体重 kg</span>
          <span class="health-leg a">腰围 cm</span>
        </div>
      </div>
      <div class="health-plot">
        ${svg || `<p class="muted pad">至少在两个日期记下体重或腰围，才能画出变化曲线。</p>`}
      </div>
    </div>`;
  };

  const bindCal = () => {
    const rec = byDate(sel) || {};
    const set = (id, v) => { root.querySelector(id).value = v == null ? "" : v; };
    set("#hhWeight", rec.weight);
    set("#hhWaist", rec.waist);
    const y = view.getFullYear(), m = view.getMonth();
    root.querySelectorAll("[data-nav]").forEach((b) => {
      b.onclick = () => { view = new Date(y, m + Number(b.dataset.nav), 1); paint(); };
    });
    root.querySelectorAll("[data-day]").forEach((b) => {
      b.onclick = () => { sel = b.dataset.day; hint = ""; paint(); };
    });
    root.querySelector("#hhChart").onclick = () => { page = "chart"; paint(); };
    root.querySelector("#hhSave").onclick = () => {
      const item = {
        date: sel,
        weight: num(root.querySelector("#hhWeight")),
        waist: num(root.querySelector("#hhWaist"))
      };
      const empty = item.weight == null && item.waist == null;
      logs = logs.filter((r) => r.date !== sel);
      if (!empty) logs.push(item);
      logs.sort((a, b) => a.date.localeCompare(b.date));
      persist();
      hint = empty ? "已清除" : "已保存";
      paint();
    };
    root.querySelector("#hhClear").onclick = () => {
      logs = logs.filter((r) => r.date !== sel);
      persist();
      hint = "已清除";
      paint();
    };
  };

  const paint = () => {
    root.innerHTML = page === "chart" ? paintChart() : paintCal();
    if (page === "chart") {
      root.querySelector("#hhBack").onclick = () => { page = "cal"; paint(); };
      return;
    }
    bindCal();
  };

  paint();
};
