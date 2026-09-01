const LUNAR_FEST = {
  spring: {
    2024: "02-10", 2025: "01-29", 2026: "02-17", 2027: "02-06", 2028: "01-26",
    2029: "02-13", 2030: "02-03", 2031: "01-23", 2032: "02-11", 2033: "01-31",
    2034: "02-19", 2035: "02-08"
  },
  duanwu: {
    2024: "06-10", 2025: "05-31", 2026: "06-19", 2027: "06-09", 2028: "05-28",
    2029: "06-16", 2030: "06-05", 2031: "06-25", 2032: "06-14", 2033: "06-03",
    2034: "06-23", 2035: "06-12"
  },
  qixi: {
    2024: "08-10", 2025: "08-29", 2026: "08-19", 2027: "08-08", 2028: "08-26",
    2029: "08-16", 2030: "08-05", 2031: "08-24", 2032: "08-12", 2033: "08-02",
    2034: "08-21", 2035: "08-11"
  },
  midautumn: {
    2024: "09-17", 2025: "10-06", 2026: "09-25", 2027: "09-15", 2028: "10-03",
    2029: "09-22", 2030: "09-12", 2031: "10-01", 2032: "09-19", 2033: "09-08",
    2034: "09-27", 2035: "09-16"
  },
  chongyang: {
    2024: "10-11", 2025: "10-29", 2026: "10-18", 2027: "10-08", 2028: "10-26",
    2029: "10-16", 2030: "10-05", 2031: "10-24", 2032: "10-12", 2033: "10-01",
    2034: "10-20", 2035: "10-10"
  }
};

function dayStart(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function parseDay(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function daysUntilIso(iso) {
  return Math.round((dayStart(parseDay(iso)) - dayStart(new Date())) / 86400000);
}

function shiftIso(iso, days) {
  const t = parseDay(iso);
  t.setDate(t.getDate() + days);
  return fmtDate(t);
}

function nextSolar(month, day) {
  const now = new Date();
  let y = now.getFullYear();
  let iso = `${y}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  if (daysUntilIso(iso) < 0) {
    y += 1;
    iso = `${y}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
  return iso;
}

function qingmingIso(year) {
  const y = year % 100;
  const day = Math.floor(y * 0.2422 + 4.81) - Math.floor(y / 4);
  return `${year}-04-${String(day).padStart(2, "0")}`;
}

function nextQingming() {
  const y = new Date().getFullYear();
  for (const year of [y, y + 1]) {
    const iso = qingmingIso(year);
    if (daysUntilIso(iso) >= 0) return iso;
  }
  return qingmingIso(y + 1);
}

function nextLunar(kind, offset = 0) {
  const y = new Date().getFullYear();
  for (const year of [y, y + 1, y + 2]) {
    const md = LUNAR_FEST[kind]?.[year];
    if (!md) continue;
    const iso = shiftIso(`${year}-${md}`, offset);
    if (daysUntilIso(iso) >= 0) return iso;
  }
  return null;
}

function holidayList() {
  const rows = [
    { id: "yuandan", name: "元旦", kind: "legal", iso: nextSolar(1, 1) },
    { id: "chuxi", name: "除夕", kind: "trad", iso: nextLunar("spring", -1) },
    { id: "spring", name: "春节", kind: "legal", iso: nextLunar("spring") },
    { id: "yuanxiao", name: "元宵节", kind: "trad", iso: nextLunar("spring", 14) },
    { id: "qingming", name: "清明节", kind: "legal", iso: nextQingming() },
    { id: "labor", name: "劳动节", kind: "legal", iso: nextSolar(5, 1) },
    { id: "duanwu", name: "端午节", kind: "legal", iso: nextLunar("duanwu") },
    { id: "qixi", name: "七夕", kind: "trad", iso: nextLunar("qixi") },
    { id: "midautumn", name: "中秋节", kind: "legal", iso: nextLunar("midautumn") },
    { id: "national", name: "国庆节", kind: "legal", iso: nextSolar(10, 1) },
    { id: "chongyang", name: "重阳节", kind: "trad", iso: nextLunar("chongyang") }
  ];
  return rows.filter((r) => r.iso).map((h) => ({ ...h, days: daysUntilIso(h.iso) }))
    .sort((a, b) => a.days - b.days || a.name.localeCompare(b.name, "zh"));
}

function fmtHoliday(iso) {
  const d = parseDay(iso);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${WEEK[d.getDay()]}`;
}

PalmApps.countdown = function mountCountdown(root) {
  let filter = "all";

  const paint = () => {
    const all = holidayList();
    const list = filter === "all" ? all : all.filter((r) => r.kind === filter);
    const hero = list[0];
    const rest = list.slice(1);
    root.innerHTML = `<div class="cd">
      ${hero ? `<div class="cd-hero">
        <div class="cd-kicker">${hero.days === 0 ? "就是今天" : "距离"}</div>
        <div class="cd-name">${esc(hero.name)}</div>
        <div class="cd-num">${hero.days === 0 ? "0" : hero.days}</div>
        <div class="cd-unit">${hero.days === 0 ? "天" : "天后"}</div>
        <div class="muted cd-when">${esc(fmtHoliday(hero.iso))}</div>
      </div>` : `<div class="cd-hero"><p class="muted">暂无即将到来的节日</p></div>`}
      <div class="cd-tabs">
        <button type="button" class="cd-tab${filter === "all" ? " on" : ""}" data-f="all">全部</button>
        <button type="button" class="cd-tab${filter === "legal" ? " on" : ""}" data-f="legal">法定假日</button>
        <button type="button" class="cd-tab${filter === "trad" ? " on" : ""}" data-f="trad">传统节日</button>
      </div>
      <div class="cd-list">
        ${rest.map((r) => `<div class="cd-row">
          <div class="cd-copy">
            <div class="cd-row-name">${esc(r.name)}</div>
            <div class="muted">${esc(fmtHoliday(r.iso))}</div>
          </div>
          <div class="cd-row-days">${r.days === 0 ? "今天" : r.days + " 天"}</div>
        </div>`).join("") || `<p class="muted pad">没有更多节日</p>`}
      </div>
    </div>`;

    root.querySelectorAll("[data-f]").forEach((btn) => {
      btn.onclick = () => { filter = btn.dataset.f; paint(); };
    });
  };

  paint();
};
