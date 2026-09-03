PalmApps.reading = function mountReading(root) {
  let logs = load(STORE.reading, []);
  let view = new Date();
  let sel = fmtDate(new Date());
  let hint = "";

  const persist = () => save(STORE.reading, logs);
  const byDate = (date) => logs.find((r) => r.date === date) || null;
  const hasDay = (date) => Boolean(byDate(date));
  let minutes = byDate(sel)?.minutes === 30 ? 30 : 15;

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
      const cls = ["day", out ? "out" : "", dateStr === fmtDate(new Date()) ? "today" : "", dateStr === sel ? "sel" : "", hasDay(dateStr) ? "has" : ""].join(" ");
      cells.push(`<button type="button" class="${cls}" data-day="${dateStr}">${d}</button>`);
    }
    const rec = byDate(sel);
    root.innerHTML = `<div class="reading">
      <div class="pad">
        <div class="row cal-nav">
          <button type="button" class="ghost" data-nav="-1">‹</button>
          <strong>${y}年${m + 1}月</strong>
          <button type="button" class="ghost" data-nav="1">›</button>
        </div>
        <div class="cal-grid reading-cal">${DOW.map((d) => `<div class="dow">${d}</div>`).join("")}${cells.join("")}</div>
      </div>
      <div class="pad reading-detail">
        <div class="row"><strong class="grow">${sel}</strong></div>
        ${hint ? `<p class="muted" style="margin-top:6px">${esc(hint)}</p>` : ""}
        <label class="reading-label">书名
          <input class="field" id="rdTitle" type="text" maxlength="80" placeholder="正在读的书" />
        </label>
        <div class="muted" style="margin:10px 0 6px;font-size:11px;font-weight:800">阅读时长</div>
        <div class="cd-tabs" style="padding:0 0 8px">
          <button type="button" class="cd-tab${minutes === 15 ? " on" : ""}" data-min="15">15 分钟</button>
          <button type="button" class="cd-tab${minutes === 30 ? " on" : ""}" data-min="30">30 分钟</button>
        </div>
        <div class="row" style="margin-top:6px">
          <button type="button" class="accent-btn" id="rdSave">打卡</button>
          <button type="button" class="ghost" id="rdClear">清除</button>
        </div>
      </div>
    </div>`;

    const titleEl = root.querySelector("#rdTitle");
    titleEl.value = rec?.title || "";

    root.querySelectorAll("[data-nav]").forEach((b) => {
      b.onclick = () => { view = new Date(y, m + Number(b.dataset.nav), 1); hint = ""; paint(); };
    });
    root.querySelectorAll("[data-day]").forEach((b) => {
      b.onclick = () => {
        sel = b.dataset.day;
        const next = byDate(sel);
        minutes = next?.minutes === 30 ? 30 : 15;
        hint = "";
        paint();
      };
    });
    root.querySelectorAll("[data-min]").forEach((b) => {
      b.onclick = () => {
        minutes = Number(b.dataset.min) === 30 ? 30 : 15;
        root.querySelectorAll("[data-min]").forEach((x) => {
          x.classList.toggle("on", Number(x.dataset.min) === minutes);
        });
      };
    });
    root.querySelector("#rdSave").onclick = () => {
      const title = titleEl.value.trim();
      if (!title) {
        hint = "请填写书名";
        paint();
        return;
      }
      logs = logs.filter((r) => r.date !== sel);
      logs.push({ date: sel, title, minutes });
      logs.sort((a, b) => a.date.localeCompare(b.date));
      persist();
      hint = "已打卡";
      paint();
    };
    root.querySelector("#rdClear").onclick = () => {
      logs = logs.filter((r) => r.date !== sel);
      persist();
      hint = "已清除";
      minutes = 15;
      paint();
    };
  };

  paint();
};
