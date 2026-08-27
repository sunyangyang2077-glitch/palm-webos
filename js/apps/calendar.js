PalmApps.calendar = function mountCalendar(root) {
  let view = new Date();
  let sel = fmtDate(new Date());
  let events = load(STORE.events, [
    { id: uid(), date: fmtDate(new Date()), title: "Palm webOS 发布回顾" },
    { id: uid(), date: fmtDate(new Date()), title: "下午整理相册" }
  ]);
  const paint = () => {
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
      const cls = ["day", out ? "out" : "", dateStr === fmtDate(new Date()) ? "today" : "", dateStr === sel ? "sel" : "", events.some((e) => e.date === dateStr) ? "has" : ""].join(" ");
      cells.push(`<button class="${cls}" data-day="${dateStr}">${d}</button>`);
    }
    const list = events.filter((e) => e.date === sel);
    root.innerHTML = `
      <div class="pad">
        <div class="row cal-nav">
          <button class="ghost" data-nav="-1">‹</button>
          <strong>${y}年${m + 1}月</strong>
          <button class="ghost" data-nav="1">›</button>
        </div>
        <div class="cal-grid">${DOW.map((d) => `<div class="dow">${d}</div>`).join("")}${cells.join("")}</div>
        <div class="item" style="border:none"><strong>${sel}</strong></div>
        ${list.map((e) => `<div class="item"><span class="grow">${esc(e.title)}</span><button class="ghost" data-del="${e.id}">删除</button></div>`).join("") || `<p class="muted">这一天还没有日程</p>`}
        <div class="row" style="margin-top:10px">
          <input class="field" id="evTitle" placeholder="添加日程…" />
          <button class="accent-btn" id="evAdd">添加</button>
        </div>
      </div>`;
    root.querySelectorAll("[data-nav]").forEach((b) => b.onclick = () => { view = new Date(y, m + Number(b.dataset.nav), 1); paint(); });
    root.querySelectorAll("[data-day]").forEach((b) => b.onclick = () => { sel = b.dataset.day; paint(); });
    root.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => { events = events.filter((e) => e.id !== b.dataset.del); save(STORE.events, events); paint(); });
    root.querySelector("#evAdd").onclick = () => {
      const title = root.querySelector("#evTitle").value.trim();
      if (!title) return;
      events.push({ id: uid(), date: sel, title });
      save(STORE.events, events);
      paint();
    };
  };
  paint();
};
