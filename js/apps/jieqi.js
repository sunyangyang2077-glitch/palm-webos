const JIEQI = [
  { name: "小寒", season: "冬" },
  { name: "大寒", season: "冬" },
  { name: "立春", season: "春" },
  { name: "雨水", season: "春" },
  { name: "惊蛰", season: "春" },
  { name: "春分", season: "春" },
  { name: "清明", season: "春" },
  { name: "谷雨", season: "春" },
  { name: "立夏", season: "夏" },
  { name: "小满", season: "夏" },
  { name: "芒种", season: "夏" },
  { name: "夏至", season: "夏" },
  { name: "小暑", season: "夏" },
  { name: "大暑", season: "夏" },
  { name: "立秋", season: "秋" },
  { name: "处暑", season: "秋" },
  { name: "白露", season: "秋" },
  { name: "秋分", season: "秋" },
  { name: "寒露", season: "秋" },
  { name: "霜降", season: "秋" },
  { name: "立冬", season: "冬" },
  { name: "小雪", season: "冬" },
  { name: "大雪", season: "冬" },
  { name: "冬至", season: "冬" }
];

const JIEQI_OFFSET = [
  0, 21208, 42467, 63836, 85337, 107014, 128867, 150921,
  173149, 195551, 218072, 240693, 263343, 285989, 308563,
  331033, 353350, 375494, 397447, 419210, 440795, 462224,
  483532, 504758
];

function jieqiDayStart(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function jieqiParse(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function jieqiDaysUntil(iso) {
  return Math.round((jieqiDayStart(jieqiParse(iso)) - jieqiDayStart(new Date())) / 86400000);
}

function jieqiIso(year, n) {
  const ms = Date.UTC(1900, 0, 6, 2, 5) + (year - 1900) * 31556925974.7 + JIEQI_OFFSET[n] * 60000;
  const cn = new Date(ms + 8 * 3600 * 1000);
  const y = cn.getUTCFullYear();
  const m = String(cn.getUTCMonth() + 1).padStart(2, "0");
  const d = String(cn.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function nextJieqi(n) {
  const y = new Date().getFullYear();
  for (const year of [y, y + 1]) {
    const iso = jieqiIso(year, n);
    if (jieqiDaysUntil(iso) > 0) return iso;
  }
  return jieqiIso(y + 2, n);
}

function jieqiList() {
  return JIEQI.map((t, n) => {
    const iso = nextJieqi(n);
    return { ...t, iso, days: jieqiDaysUntil(iso) };
  }).sort((a, b) => a.days - b.days || a.name.localeCompare(b.name, "zh"));
}

function fmtJieqi(iso) {
  const d = jieqiParse(iso);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${WEEK[d.getDay()]}`;
}

PalmApps.jieqi = function mountJieqi(root) {
  let filter = "all";

  const paint = () => {
    const all = jieqiList();
    const list = filter === "all" ? all : all.filter((r) => r.season === filter);
    const hero = list[0];
    const rest = list.slice(1);
    root.innerHTML = `<div class="cd">
      ${hero ? `<div class="cd-hero">
        <div class="cd-kicker">距离</div>
        <div class="cd-name">${esc(hero.name)}</div>
        <div class="cd-num">${hero.days}</div>
        <div class="cd-unit">天后</div>
        <div class="muted cd-when">${esc(fmtJieqi(hero.iso))}</div>
      </div>` : `<div class="cd-hero"><p class="muted">暂无未到来的节气</p></div>`}
      <div class="cd-tabs">
        <button type="button" class="cd-tab${filter === "all" ? " on" : ""}" data-f="all">全部</button>
        <button type="button" class="cd-tab${filter === "春" ? " on" : ""}" data-f="春">春</button>
        <button type="button" class="cd-tab${filter === "夏" ? " on" : ""}" data-f="夏">夏</button>
        <button type="button" class="cd-tab${filter === "秋" ? " on" : ""}" data-f="秋">秋</button>
        <button type="button" class="cd-tab${filter === "冬" ? " on" : ""}" data-f="冬">冬</button>
      </div>
      <div class="cd-list">
        ${rest.map((r) => `<div class="cd-row">
          <div class="cd-copy">
            <div class="cd-row-name">${esc(r.name)}</div>
            <div class="muted">${esc(fmtJieqi(r.iso))}</div>
          </div>
          <div class="cd-row-days">${r.days} 天</div>
        </div>`).join("") || `<p class="muted pad">没有更多节气</p>`}
      </div>
    </div>`;

    root.querySelectorAll("[data-f]").forEach((btn) => {
      btn.onclick = () => { filter = btn.dataset.f; paint(); };
    });
  };

  paint();
};
