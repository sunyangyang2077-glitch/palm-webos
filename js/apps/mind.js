const MINDS = [
  {
    id: "arts",
    name: "文科",
    hint: "用语言、文本和人文脉络理解问题",
    detail: "从文本、典故、人物与社会语境出发，用叙事、比较和释义抓住意义。先问这句话在讲谁、在何种传统里成立，而不是立刻拆成公式。",
    bg: "#c45c4a",
    icon: `<path d="M7 5.5h7.5c1.4 0 2.5 1 2.5 2.4V19c-1.3-.8-2.6-1.2-4.2-1.2H7z" fill="#f4e4c8"/><path d="M17 5.5h-2.2c1.1.6 1.8 1.6 1.8 2.8V18" fill="none" stroke="#f4e4c8" stroke-width="1.6"/><path d="M9 9h5M9 12h4" stroke="#c45c4a" stroke-width="1.3" stroke-linecap="round"/>`
  },
  {
    id: "sci",
    name: "理科",
    hint: "用符号、实验和因果链条推演",
    detail: "把现象写成可检验的关系：定义清楚、标出变量、追问因果，再用计算或实验核对。先问能不能算、能不能证、错在哪一步。",
    bg: "#4a7c8a",
    icon: `<circle cx="12" cy="12" r="3.2" fill="none" stroke="#f4e4c8" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="8" ry="3.2" fill="none" stroke="#f4e4c8" stroke-width="1.4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="8" ry="3.2" fill="none" stroke="#f4e4c8" stroke-width="1.4" transform="rotate(-60 12 12)"/><circle cx="12" cy="12" r="1.4" fill="#f4e4c8"/>`
  },
  {
    id: "time",
    name: "时间",
    hint: "沿先后次序看变化与节奏",
    detail: "按先后、周期和节奏来看问题：什么已经发生，什么正在变化，下一步会落在哪一刻。把过程摊成时间轴，比只看结果更容易下手。",
    bg: "#c4783a",
    icon: `<circle cx="12" cy="13" r="6.5" fill="#f4e4c8"/><path d="M12 13V9.2M12 13l3.2 2" stroke="#c4783a" stroke-width="1.6" stroke-linecap="round"/><path d="M10 5.2h4" stroke="#f4e4c8" stroke-width="1.8" stroke-linecap="round"/>`
  },
  {
    id: "space",
    name: "空间",
    hint: "在位置、形状与关系里把握结构",
    detail: "用位置、方向、层次和相邻关系理解结构。把抽象问题摆进可看见的地图或剖面里，谁挨着谁、谁包含谁，往往比文字清单更清楚。",
    bg: "#6a8aa8",
    icon: `<path d="M12 5l7 4v6l-7 4-7-4V9z" fill="none" stroke="#f4e4c8" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 5v8l7 4M12 13L5 9" stroke="#f4e4c8" stroke-width="1.4"/>`
  },
  {
    id: "future",
    name: "未来式",
    hint: "从当下推演尚未发生的可能",
    detail: "不停留在现状，而是写出几种尚未发生的可能，并倒推现在该准备什么。未来式是一种时态，也是一种把「下一步」说清楚的习惯。",
    bg: "#7c4a9e",
    icon: `<path d="M5 12h9" stroke="#f4e4c8" stroke-width="1.8" stroke-linecap="round"/><path d="M12 7.5L17.5 12 12 16.5" fill="none" stroke="#f4e4c8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.2" cy="12" r="1.5" fill="#f0c14a"/>`
  },
  {
    id: "group",
    name: "分组与分类",
    hint: "按共性归拢，按差异分开",
    detail: "先找共同点把事物归堆，再按差异切开。分类是为了检索和比较：同类放一起，边界说清楚，后面的判断才不会混成一锅。",
    bg: "#5a8f6a",
    icon: `<circle cx="8.2" cy="9" r="2.2" fill="#f4e4c8"/><circle cx="12.6" cy="8.2" r="2.2" fill="#efe0c4"/><circle cx="10.2" cy="12.2" r="2.2" fill="#d4e4c8"/><circle cx="16.6" cy="15.4" r="2.4" fill="#f4e4c8"/>`
  },
  {
    id: "divide",
    name: "分而治之",
    hint: "把大问题拆成可解的小块",
    detail: "把大问题切成彼此尽量独立的小块，分别解决后再拼回去。每一次只处理一个切口，避免一次吞下全部复杂度。",
    bg: "#8b3a32",
    icon: `<path d="M12 5v4.5M12 9.5L7.5 14M12 9.5L16.5 14" fill="none" stroke="#f4e4c8" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="5" r="1.5" fill="#f4e4c8"/><rect x="5.4" y="14.6" width="4.2" height="4.2" rx="1" fill="#f4e4c8"/><rect x="14.4" y="14.6" width="4.2" height="4.2" rx="1" fill="#f4e4c8"/>`
  },
  {
    id: "map",
    name: "一一对应",
    hint: "两边元素无遗漏地配对",
    detail: "两边集合里每个元素都恰好配上一个对象。用来检查有没有遗漏、错位或重复：名单对座位、条件对结论、步骤对结果。",
    bg: "#6d635a",
    icon: `<circle cx="7" cy="7.5" r="1.7" fill="#f4e4c8"/><circle cx="7" cy="16.5" r="1.7" fill="#f4e4c8"/><circle cx="17" cy="7.5" r="1.7" fill="#f4e4c8"/><circle cx="17" cy="16.5" r="1.7" fill="#f4e4c8"/><path d="M9 7.5h6M9 16.5h6" stroke="#f4e4c8" stroke-width="1.5" stroke-linecap="round"/>`
  }
];

PalmApps.mind = function mountMind(root) {
  let openId = null;

  const rowsOf = () => {
    const rows = [];
    for (let i = 0; i < MINDS.length; i += 3) rows.push(MINDS.slice(i, i + 3));
    return rows;
  };

  const tile = (m) => `<button type="button" class="mind-tile${m.id === openId ? " on" : ""}" data-mind="${m.id}">
    <span class="mind-ico" style="background:${m.bg}">
      <svg viewBox="0 0 24 24">${m.icon}</svg>
    </span>
    <span class="mind-name">${esc(m.name)}</span>
  </button>`;

  const drawer = (m, col, opened) => `<div class="mind-drawer${opened ? " on" : ""}" data-col="${col}">
    <div class="mind-drawer-inner">
      <div class="mind-arrow"></div>
      <div class="mind-folder">
        <div class="mind-folder-head">
          <span class="mind-folder-ico" style="background:${m.bg}" aria-hidden="true">
            <svg viewBox="0 0 24 24">${m.icon}</svg>
          </span>
          <div class="mind-folder-copy">
            <div class="mind-folder-title">${esc(m.name)}</div>
            <div class="mind-folder-kicker">${esc(m.hint)}</div>
          </div>
        </div>
        <p class="mind-folder-body">${esc(m.detail)}</p>
      </div>
    </div>
  </div>`;

  const paint = (animate) => {
    const rows = rowsOf();
    root.innerHTML = `<div class="mind${openId ? " open" : ""}">
      <div class="mind-board">
        ${rows.map((row) => {
          const idx = row.findIndex((m) => m.id === openId);
          return `<div class="mind-row">${row.map(tile).join("")}</div>${
            idx >= 0 ? drawer(row[idx], idx, !animate) : ""
          }`;
        }).join("")}
      </div>
    </div>`;

    root.querySelectorAll("[data-mind]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.mind;
        if (openId === id) close();
        else open(id);
      };
    });

    if (animate && openId) {
      const el = root.querySelector(".mind-drawer");
      if (el) requestAnimationFrame(() => el.classList.add("on"));
    }
  };

  const rowOf = (id) => {
    const i = MINDS.findIndex((m) => m.id === id);
    return i < 0 ? -1 : Math.floor(i / 3);
  };

  const open = (id) => {
    const sameRow = openId && rowOf(openId) === rowOf(id);
    openId = id;
    paint(!sameRow);
  };

  const close = () => {
    const el = root.querySelector(".mind-drawer");
    if (!el || !el.classList.contains("on")) {
      openId = null;
      paint(false);
      return;
    }
    el.classList.remove("on");
    root.querySelector(".mind")?.classList.remove("open");
    let closed = false;
    const done = () => {
      if (closed) return;
      closed = true;
      openId = null;
      paint(false);
    };
    el.addEventListener("transitionend", done, { once: true });
    setTimeout(done, 280);
  };

  paint(false);
};
