const ASSET_CATS = [
  { id: "digital", name: "数码", bg: "#6a8aa8" },
  { id: "appliance", name: "家电", bg: "#6a9a78" },
  { id: "furniture", name: "家具", bg: "#b08958" },
  { id: "vehicle", name: "出行", bg: "#8a6a9a" },
  { id: "wear", name: "服饰", bg: "#c4786a" },
  { id: "other", name: "其他", bg: "#8a8178" }
];

function assetCat(id) {
  return ASSET_CATS.find((c) => c.id === id) || ASSET_CATS[ASSET_CATS.length - 1];
}

function assetCatMark(id) {
  const map = {
    digital: `<rect x="12" y="14" width="22" height="16" rx="3" fill="#fbf6ee"/><rect x="16" y="30" width="14" height="3" rx="1.5" fill="#fbf6ee"/>`,
    appliance: `<rect x="14" y="12" width="18" height="24" rx="3" fill="#fbf6ee"/><circle cx="23" cy="22" r="5" fill="#6a9a78"/>`,
    furniture: `<rect x="12" y="18" width="22" height="12" rx="2" fill="#fbf6ee"/><rect x="14" y="30" width="4" height="6" fill="#fbf6ee"/><rect x="28" y="30" width="4" height="6" fill="#fbf6ee"/>`,
    vehicle: `<rect x="10" y="20" width="26" height="10" rx="3" fill="#fbf6ee"/><circle cx="16" cy="30" r="3.5" fill="#fbf6ee"/><circle cx="30" cy="30" r="3.5" fill="#fbf6ee"/>`,
    wear: `<path d="M14 14l9 5 9-5 3 8-6 2v10H17V24l-6-2z" fill="#fbf6ee"/>`,
    other: `<rect x="14" y="14" width="18" height="18" rx="4" fill="#fbf6ee"/>`
  };
  const c = assetCat(id);
  return `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="${c.bg}"/>${map[c.id] || map.other}</svg>`;
}

function fmtPrice(n) {
  const x = Number(n);
  if (!Number.isFinite(x)) return "—";
  return "¥" + x.toLocaleString("zh-CN", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function compressAssetImage(file, maxSize, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("无法读取图片"));
    };
    img.src = url;
  });
}

PalmApps.assets = function mountAssets(root) {
  let items = load(STORE.assets, []);
  let view = "home";
  let formFrom = "home";
  let catId = "digital";
  let openId = null;
  let draft = null;
  let hint = "";

  const persist = () => {
    if (save(STORE.assets, items)) return true;
    const slim = items.map((a) => ({ ...a, img: a.img && a.img.length > 80000 ? "" : a.img }));
    return save(STORE.assets, slim);
  };
  const inCat = (id) => items.filter((a) => a.cat === id);
  const current = () => items.find((a) => a.id === openId) || null;
  const total = () => items.reduce((s, a) => s + (Number(a.price) || 0), 0);

  const goHome = () => { view = "home"; draft = null; openId = null; hint = ""; paint(); };
  const goCat = (id) => { view = "cat"; catId = id; draft = null; openId = null; hint = ""; paint(); };
  const goDetail = (id) => { view = "detail"; openId = id; draft = null; hint = ""; paint(); };
  const goForm = (item) => {
    formFrom = view === "detail" ? "detail" : view === "cat" ? "cat" : "home";
    view = "form";
    draft = item ? { ...item } : {
      id: uid(),
      name: "",
      model: "",
      price: "",
      bought: fmtDate(new Date()),
      cat: formFrom === "cat" ? catId : "other",
      img: ""
    };
    hint = "";
    paint();
  };

  const paintHome = () => `<div class="assets">
    <div class="pad">
      <div class="row">
        <span class="muted grow">${items.length} 件 · ${fmtPrice(total())}</span>
        <button type="button" class="accent-btn" id="asAdd">添加</button>
      </div>
    </div>
    <div class="asset-cats">
      ${ASSET_CATS.map((c) => `<button type="button" class="asset-cat" data-cat="${c.id}">
        ${assetCatMark(c.id)}
        <span>${c.name}</span>
        <span class="muted">${inCat(c.id).length}</span>
      </button>`).join("")}
    </div>
  </div>`;

  const paintCat = () => {
    const cat = assetCat(catId);
    const list = inCat(catId);
    return `<div class="assets">
      <div class="pad">
        <div class="row">
          <button type="button" class="ghost" id="asBack">返回</button>
          <span class="grow asset-head">${esc(cat.name)}</span>
          <button type="button" class="accent-btn" id="asAdd">添加</button>
        </div>
      </div>
      <div class="asset-grid">
        ${list.map((a) => `<button type="button" class="asset-tile" data-open="${a.id}">
          <span class="asset-thumb">${a.img ? `<img src="${a.img}" alt="" />` : assetCatMark(a.cat)}</span>
          <span class="asset-caption">${esc(a.name || "未命名")}</span>
          <span class="muted asset-sub">${esc(fmtPrice(a.price))}</span>
        </button>`).join("") || `<p class="muted pad">还没有资产，点添加</p>`}
      </div>
    </div>`;
  };

  const paintDetail = () => {
    const a = current();
    if (!a) return paintHome();
    const cat = assetCat(a.cat);
    return `<div class="assets">
      <div class="pad">
        <div class="row">
          <button type="button" class="ghost" id="asBack">返回</button>
          <span class="grow asset-head">详情</span>
          <button type="button" class="ghost" id="asEdit">编辑</button>
          <button type="button" class="ghost" id="asDel">删除</button>
        </div>
      </div>
      <div class="asset-hero">${a.img ? `<img src="${a.img}" alt="" />` : assetCatMark(a.cat)}</div>
      <div class="pad asset-fields">
        <div class="asset-title">${esc(a.name || "未命名")}</div>
        <div class="item"><span class="muted">分类</span><span class="grow">${esc(cat.name)}</span></div>
        <div class="item"><span class="muted">产品型号</span><span class="grow">${esc(a.model || "—")}</span></div>
        <div class="item"><span class="muted">购买价格</span><span class="grow">${esc(fmtPrice(a.price))}</span></div>
        <div class="item"><span class="muted">购买时间</span><span class="grow">${esc(a.bought || "—")}</span></div>
      </div>
    </div>`;
  };

  const paintForm = () => {
    const d = draft;
    return `<div class="assets">
      <div class="pad">
        <div class="row">
          <button type="button" class="ghost" id="asBack">返回</button>
          <span class="grow asset-head">${items.some((x) => x.id === d.id) ? "编辑" : "添加"}</span>
          <button type="button" class="accent-btn" id="asSave">保存</button>
        </div>
        ${hint ? `<p class="muted" style="margin-top:8px">${esc(hint)}</p>` : ""}
      </div>
      <button type="button" class="asset-hero pick" id="asImg">
        ${d.img ? `<img src="${d.img}" alt="" />` : `<span class="muted">点此添加图片</span>`}
      </button>
      <input id="asPick" type="file" accept="image/*" hidden />
      <div class="pad asset-fields">
        <input class="field" id="asName" placeholder="名称" />
        <input class="field" id="asModel" placeholder="产品型号" />
        <input class="field" id="asPrice" type="number" min="0" step="0.01" placeholder="购买价格" />
        <input class="field" id="asBought" type="date" />
        <div class="asset-cat-pick">
          ${ASSET_CATS.map((c) => `<button type="button" class="asset-chip${d.cat === c.id ? " on" : ""}" data-cat="${c.id}">${c.name}</button>`).join("")}
        </div>
      </div>
    </div>`;
  };

  const bindForm = () => {
    const d = draft;
    root.querySelector("#asName").value = d.name || "";
    root.querySelector("#asModel").value = d.model || "";
    root.querySelector("#asPrice").value = d.price === "" || d.price == null ? "" : d.price;
    root.querySelector("#asBought").value = d.bought || fmtDate(new Date());
    const read = () => {
      d.name = root.querySelector("#asName").value.trim();
      d.model = root.querySelector("#asModel").value.trim();
      d.price = root.querySelector("#asPrice").value;
      d.bought = root.querySelector("#asBought").value;
    };
    root.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.onclick = () => { read(); d.cat = btn.dataset.cat; paint(); };
    });
    const pick = root.querySelector("#asPick");
    root.querySelector("#asImg").onclick = () => pick.click();
    pick.onchange = async () => {
      const file = pick.files[0];
      pick.value = "";
      if (!file || !file.type.startsWith("image/")) return;
      read();
      hint = "正在处理图片…";
      paint();
      try {
        d.img = await compressAssetImage(file, 480, 0.62);
        hint = "";
      } catch {
        hint = "图片读取失败";
      }
      paint();
    };
    root.querySelector("#asSave").onclick = () => {
      read();
      if (!d.name) { hint = "请填写名称"; paint(); return; }
      const item = {
        id: d.id,
        name: d.name,
        model: d.model,
        price: (() => { const p = Number(d.price); return Number.isFinite(p) ? p : ""; })(),
        bought: d.bought,
        cat: d.cat || "other",
        img: d.img || ""
      };
      const i = items.findIndex((x) => x.id === item.id);
      const prev = i >= 0 ? items[i] : null;
      if (i >= 0) items[i] = item;
      else items.unshift(item);
      if (!persist()) {
        if (prev) {
          const j = items.findIndex((x) => x.id === item.id);
          if (j >= 0) items[j] = prev;
        } else items = items.filter((x) => x.id !== item.id);
        hint = "存储空间不足，请换一张更小的图片，或先删除一些资产。";
        paint();
        return;
      }
      catId = item.cat;
      goDetail(item.id);
    };
    root.querySelector("#asBack").onclick = () => {
      if (formFrom === "detail" && items.some((x) => x.id === d.id)) goDetail(d.id);
      else if (formFrom === "cat") goCat(catId);
      else goHome();
    };
  };

  const paint = () => {
    if (view === "form") root.innerHTML = paintForm();
    else if (view === "detail") root.innerHTML = paintDetail();
    else if (view === "cat") root.innerHTML = paintCat();
    else root.innerHTML = paintHome();

    const add = () => goForm(null);
    const addBtn = root.querySelector("#asAdd");
    if (addBtn) addBtn.onclick = add;
    const back = root.querySelector("#asBack");
    if (back && view !== "form") {
      back.onclick = () => (view === "detail" ? goCat(current()?.cat || catId) : goHome());
    }
    root.querySelectorAll("[data-cat]").forEach((btn) => {
      if (view !== "home") return;
      btn.onclick = () => goCat(btn.dataset.cat);
    });
    root.querySelectorAll("[data-open]").forEach((btn) => {
      btn.onclick = () => goDetail(btn.dataset.open);
    });
    const del = root.querySelector("#asDel");
    if (del) del.onclick = () => {
      const a = current();
      if (!a) return;
      items = items.filter((x) => x.id !== a.id);
      persist();
      goCat(a.cat);
    };
    const edit = root.querySelector("#asEdit");
    if (edit) edit.onclick = () => goForm(current());
    if (view === "form") bindForm();
  };

  paint();
};
