const PT_KIND = {
  alkali: "碱金属",
  alkaline: "碱土金属",
  transition: "过渡金属",
  post: "主族金属",
  metalloid: "类金属",
  nonmetal: "非金属",
  halogen: "卤素",
  noble: "稀有气体",
  lanthanide: "镧系",
  actinide: "锕系",
  unknown: "性质未定"
};

const PT_ROWS = [
  [1, "H", "氢", "nonmetal", 1, 1],
  [2, "He", "氦", "noble", 1, 18],
  [3, "Li", "锂", "alkali", 2, 1],
  [4, "Be", "铍", "alkaline", 2, 2],
  [5, "B", "硼", "metalloid", 2, 13],
  [6, "C", "碳", "nonmetal", 2, 14],
  [7, "N", "氮", "nonmetal", 2, 15],
  [8, "O", "氧", "nonmetal", 2, 16],
  [9, "F", "氟", "halogen", 2, 17],
  [10, "Ne", "氖", "noble", 2, 18],
  [11, "Na", "钠", "alkali", 3, 1],
  [12, "Mg", "镁", "alkaline", 3, 2],
  [13, "Al", "铝", "post", 3, 13],
  [14, "Si", "硅", "metalloid", 3, 14],
  [15, "P", "磷", "nonmetal", 3, 15],
  [16, "S", "硫", "nonmetal", 3, 16],
  [17, "Cl", "氯", "halogen", 3, 17],
  [18, "Ar", "氩", "noble", 3, 18],
  [19, "K", "钾", "alkali", 4, 1],
  [20, "Ca", "钙", "alkaline", 4, 2],
  [21, "Sc", "钪", "transition", 4, 3],
  [22, "Ti", "钛", "transition", 4, 4],
  [23, "V", "钒", "transition", 4, 5],
  [24, "Cr", "铬", "transition", 4, 6],
  [25, "Mn", "锰", "transition", 4, 7],
  [26, "Fe", "铁", "transition", 4, 8],
  [27, "Co", "钴", "transition", 4, 9],
  [28, "Ni", "镍", "transition", 4, 10],
  [29, "Cu", "铜", "transition", 4, 11],
  [30, "Zn", "锌", "transition", 4, 12],
  [31, "Ga", "镓", "post", 4, 13],
  [32, "Ge", "锗", "metalloid", 4, 14],
  [33, "As", "砷", "metalloid", 4, 15],
  [34, "Se", "硒", "nonmetal", 4, 16],
  [35, "Br", "溴", "halogen", 4, 17],
  [36, "Kr", "氪", "noble", 4, 18],
  [37, "Rb", "铷", "alkali", 5, 1],
  [38, "Sr", "锶", "alkaline", 5, 2],
  [39, "Y", "钇", "transition", 5, 3],
  [40, "Zr", "锆", "transition", 5, 4],
  [41, "Nb", "铌", "transition", 5, 5],
  [42, "Mo", "钼", "transition", 5, 6],
  [43, "Tc", "锝", "transition", 5, 7],
  [44, "Ru", "钌", "transition", 5, 8],
  [45, "Rh", "铑", "transition", 5, 9],
  [46, "Pd", "钯", "transition", 5, 10],
  [47, "Ag", "银", "transition", 5, 11],
  [48, "Cd", "镉", "transition", 5, 12],
  [49, "In", "铟", "post", 5, 13],
  [50, "Sn", "锡", "post", 5, 14],
  [51, "Sb", "锑", "metalloid", 5, 15],
  [52, "Te", "碲", "metalloid", 5, 16],
  [53, "I", "碘", "halogen", 5, 17],
  [54, "Xe", "氙", "noble", 5, 18],
  [55, "Cs", "铯", "alkali", 6, 1],
  [56, "Ba", "钡", "alkaline", 6, 2],
  [57, "La", "镧", "lanthanide", 6, 3],
  [58, "Ce", "铈", "lanthanide", 6, 4],
  [59, "Pr", "镨", "lanthanide", 6, 5],
  [60, "Nd", "钕", "lanthanide", 6, 6],
  [61, "Pm", "钷", "lanthanide", 6, 7],
  [62, "Sm", "钐", "lanthanide", 6, 8],
  [63, "Eu", "铕", "lanthanide", 6, 9],
  [64, "Gd", "钆", "lanthanide", 6, 10],
  [65, "Tb", "铽", "lanthanide", 6, 11],
  [66, "Dy", "镝", "lanthanide", 6, 12],
  [67, "Ho", "钬", "lanthanide", 6, 13],
  [68, "Er", "铒", "lanthanide", 6, 14],
  [69, "Tm", "铥", "lanthanide", 6, 15],
  [70, "Yb", "镱", "lanthanide", 6, 16],
  [71, "Lu", "镥", "lanthanide", 6, 17],
  [72, "Hf", "铪", "transition", 6, 4],
  [73, "Ta", "钽", "transition", 6, 5],
  [74, "W", "钨", "transition", 6, 6],
  [75, "Re", "铼", "transition", 6, 7],
  [76, "Os", "锇", "transition", 6, 8],
  [77, "Ir", "铱", "transition", 6, 9],
  [78, "Pt", "铂", "transition", 6, 10],
  [79, "Au", "金", "transition", 6, 11],
  [80, "Hg", "汞", "transition", 6, 12],
  [81, "Tl", "铊", "post", 6, 13],
  [82, "Pb", "铅", "post", 6, 14],
  [83, "Bi", "铋", "post", 6, 15],
  [84, "Po", "钋", "metalloid", 6, 16],
  [85, "At", "砹", "halogen", 6, 17],
  [86, "Rn", "氡", "noble", 6, 18],
  [87, "Fr", "钫", "alkali", 7, 1],
  [88, "Ra", "镭", "alkaline", 7, 2],
  [89, "Ac", "锕", "actinide", 7, 3],
  [90, "Th", "钍", "actinide", 7, 4],
  [91, "Pa", "镤", "actinide", 7, 5],
  [92, "U", "铀", "actinide", 7, 6],
  [93, "Np", "镎", "actinide", 7, 7],
  [94, "Pu", "钚", "actinide", 7, 8],
  [95, "Am", "镅", "actinide", 7, 9],
  [96, "Cm", "锔", "actinide", 7, 10],
  [97, "Bk", "锫", "actinide", 7, 11],
  [98, "Cf", "锎", "actinide", 7, 12],
  [99, "Es", "锿", "actinide", 7, 13],
  [100, "Fm", "镄", "actinide", 7, 14],
  [101, "Md", "钔", "actinide", 7, 15],
  [102, "No", "锘", "actinide", 7, 16],
  [103, "Lr", "铹", "actinide", 7, 17],
  [104, "Rf", "鑪", "transition", 7, 4],
  [105, "Db", "杜", "transition", 7, 5],
  [106, "Sg", "喜", "transition", 7, 6],
  [107, "Bh", "波", "unknown", 7, 7],
  [108, "Hs", "黑", "unknown", 7, 8],
  [109, "Mt", "麦", "unknown", 7, 9],
  [110, "Ds", "达", "unknown", 7, 10],
  [111, "Rg", "仑", "unknown", 7, 11],
  [112, "Cn", "鎶", "transition", 7, 12],
  [113, "Nh", "鉨", "unknown", 7, 13],
  [114, "Fl", "鈇", "unknown", 7, 14],
  [115, "Mc", "镆", "unknown", 7, 15],
  [116, "Lv", "立", "unknown", 7, 16],
  [117, "Ts", "鿬", "unknown", 7, 17],
  [118, "Og", "鿫", "unknown", 7, 18]
];

const PT_MASS = [
  1.008, 4.003, 6.94, 9.012, 10.81, 12.01, 14.01, 16.00, 19.00, 20.18,
  22.99, 24.31, 26.98, 28.09, 30.97, 32.06, 35.45, 39.95, 39.10, 40.08,
  44.96, 47.87, 50.94, 52.00, 54.94, 55.85, 58.93, 58.69, 63.55, 65.38,
  69.72, 72.63, 74.92, 78.97, 79.90, 83.80, 85.47, 87.62, 88.91, 91.22,
  92.91, 95.95, "[98]", 101.1, 102.9, 106.4, 107.9, 112.4, 114.8, 118.7,
  121.8, 127.6, 126.9, 131.3, 132.9, 137.3, 138.9, 140.1, 140.9, 144.2,
  "[145]", 150.4, 152.0, 157.3, 158.9, 162.5, 164.9, 167.3, 168.9, 173.0,
  175.0, 178.5, 180.9, 183.8, 186.2, 190.2, 192.2, 195.1, 197.0, 200.6,
  204.4, 207.2, 209.0, "[209]", "[210]", "[222]", "[223]", "[226]", "[227]", 232.0,
  231.0, 238.0, "[237]", "[244]", "[243]", "[247]", "[247]", "[251]", "[252]", "[257]",
  "[258]", "[259]", "[266]", "[267]", "[268]", "[269]", "[270]", "[277]", "[278]", "[281]",
  "[282]", "[285]", "[286]", "[289]", "[290]", "[293]", "[294]", "[294]"
];

const PT = PT_ROWS.map(([z, symbol, name, kind, period, group]) => {
  let row = period;
  let col = group;
  if (z >= 57 && z <= 71) {
    row = 9;
    col = z - 54;
  } else if (z >= 89 && z <= 103) {
    row = 10;
    col = z - 86;
  }
  return { z, symbol, name, kind, period, group, row, col, mass: PT_MASS[z - 1] };
});

function ptGroupLabel(e) {
  if (e.kind === "lanthanide") return "镧系";
  if (e.kind === "actinide") return "锕系";
  return `${e.group} 族`;
}

function ptShells(z) {
  const order = [
    [0, 2], [1, 2], [1, 6], [2, 2], [2, 6],
    [3, 2], [2, 10], [3, 6], [4, 2], [3, 10], [4, 6],
    [5, 2], [3, 14], [4, 10], [5, 6],
    [6, 2], [4, 14], [5, 10], [6, 6]
  ];
  const shells = [0, 0, 0, 0, 0, 0, 0];
  let left = z;
  for (const [i, cap] of order) {
    if (left <= 0) break;
    const take = Math.min(cap, left);
    shells[i] += take;
    left -= take;
  }
  while (shells.length && shells[shells.length - 1] === 0) shells.pop();
  return shells;
}

function ptAtomHTML(e) {
  const shells = ptShells(e.z);
  const n = shells.length;
  const orbits = shells.map((count, i) => {
    const show = Math.min(count, 18);
    const dots = Array.from({ length: show }, (_, k) =>
      `<i class="pt-e" style="--a:${((360 / show) * k).toFixed(2)}deg"></i>`
    ).join("");
    const dur = (6.2 + i * 2.8).toFixed(1);
    const dir = i % 2 ? "reverse" : "normal";
    return `<span class="pt-orbit" style="--i:${i + 1};--n:${n};--dur:${dur}s;--dir:${dir}">${dots}</span>`;
  }).join("");
  return `<div class="pt-atom" aria-hidden="true">
    <span class="pt-nucleus kind-${e.kind}">${e.symbol}</span>
    ${orbits}
  </div>`;
}

function loadPeriodic() {
  const raw = load(STORE.periodic, {});
  const mode = raw.mode === "notes" ? "notes" : "full";
  const lit = Array.isArray(raw.lit)
    ? raw.lit.map(Number).filter((z) => z >= 1 && z <= 118)
    : [];
  return { mode, lit: [...new Set(lit)] };
}

PalmApps.periodic = function mountPeriodic(root, cardId) {
  const state = loadPeriodic();
  let sel = 0;
  const card = () => os.cards.find((c) => c.id === cardId);

  const persist = () => save(STORE.periodic, { mode: state.mode, lit: state.lit });
  const isOn = (z) => state.mode === "full" || state.lit.includes(z);
  const elAt = (z) => PT.find((e) => e.z === z);

  const paint = () => {
    const picked = elAt(sel);
    const n = state.lit.length;
    const maxed = card()?.state === "maximized";
    root.innerHTML = `<div class="pt">
      <div class="pt-bar">
        <div class="pt-modes">
          <button type="button" class="pt-mode${state.mode === "full" ? " on" : ""}" data-pt="full">完整</button>
          <button type="button" class="pt-mode${state.mode === "notes" ? " on" : ""}" data-pt="notes">笔记</button>
        </div>
        <span class="pt-count">${state.mode === "notes" ? `已点亮 ${n} / 118` : "118 种元素"}</span>
        <button type="button" class="ghost pt-fs">${maxed ? "退出全屏" : "全屏"}</button>
      </div>
      <div class="pt-table pt-${state.mode}">${PT.map((e) => {
        const on = isOn(e.z);
        const cur = e.z === sel ? " is-sel" : "";
        return `<button type="button" class="pt-cell kind-${e.kind}${on ? " on" : ""}${cur}" style="grid-column:${e.col};grid-row:${e.row}" data-z="${e.z}" title="${e.z} ${e.symbol} ${e.name}">
          <span class="pt-num">${e.z}</span><span class="pt-sym">${e.symbol}</span>
        </button>`;
      }).join("")}</div>
      ${picked && maxed ? `<button type="button" class="pt-mask" aria-label="关闭详情"></button>` : ""}
      ${picked ? `<div class="pt-pop" role="dialog" aria-label="${picked.name} 元素详情">
        <button type="button" class="ghost pt-pop-hide">收起</button>
        ${ptAtomHTML(picked)}
        <div class="pt-pop-side">
          <div class="pt-pop-hero kind-${picked.kind}">
            <span class="pt-z">${picked.z}</span>
            <span class="pt-big">${picked.symbol}</span>
            <span class="pt-cn">${picked.name}</span>
          </div>
          <dl class="pt-pop-meta">
            <div><dt>类别</dt><dd>${PT_KIND[picked.kind]}</dd></div>
            <div><dt>周期</dt><dd>${picked.period}</dd></div>
            <div><dt>族</dt><dd>${ptGroupLabel(picked)}</dd></div>
            <div><dt>相对原子质量</dt><dd>${picked.mass}</dd></div>
          </dl>
        </div>
      </div>` : ""}
    </div>`;

    root.querySelectorAll("[data-pt]").forEach((btn) => {
      btn.onclick = () => {
        state.mode = btn.dataset.pt === "notes" ? "notes" : "full";
        persist();
        paint();
      };
    });
    root.querySelectorAll(".pt-cell").forEach((btn) => {
      btn.onclick = () => {
        const z = Number(btn.dataset.z);
        sel = z;
        if (state.mode === "notes" && !state.lit.includes(z)) {
          state.lit.push(z);
          persist();
        }
        paint();
      };
    });
    root.querySelector(".pt-fs").onclick = () => {
      toggleMaximize(cardId);
      paint();
    };
    const hide = root.querySelector(".pt-pop-hide");
    if (hide) hide.onclick = () => { sel = 0; paint(); };
    const mask = root.querySelector(".pt-mask");
    if (mask) mask.onclick = () => { sel = 0; paint(); };
    requestAnimationFrame(placePop);
  };

  const placePop = () => {
    const pop = root.querySelector(".pt-pop");
    const cell = root.querySelector(".pt-cell.is-sel");
    const host = root.querySelector(".pt");
    if (!pop || !host) return;
    if (card()?.state !== "maximized" || !cell) {
      pop.style.left = "";
      pop.style.top = "";
      pop.style.right = "";
      pop.style.bottom = "";
      pop.style.transform = "";
      return;
    }
    const hr = host.getBoundingClientRect();
    const cr = cell.getBoundingClientRect();
    const pad = 10;
    const gap = 8;
    const pw = pop.offsetWidth;
    const ph = pop.offsetHeight;
    let left = cr.right - hr.left + gap;
    if (left + pw > hr.width - pad) left = cr.left - hr.left - pw - gap;
    left = Math.max(pad, Math.min(left, hr.width - pw - pad));
    let top = cr.top - hr.top + (cr.height - ph) / 2;
    if (top < pad) top = pad;
    if (top + ph > hr.height - pad) top = hr.height - ph - pad;
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
    pop.style.right = "auto";
    pop.style.bottom = "auto";
    pop.style.transform = "none";
  };

  window.addEventListener("resize", placePop);
  paint();
};
