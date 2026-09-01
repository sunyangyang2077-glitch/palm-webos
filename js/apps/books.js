const BOOK_CATS = [
  { id: "lit", name: "文学", bg: "#c45c4a" },
  { id: "social", name: "社科", bg: "#6a8aa8" },
  { id: "tech", name: "科技", bg: "#5a8a78" },
  { id: "art", name: "艺术", bg: "#b08958" },
  { id: "life", name: "生活", bg: "#7aa06a" },
  { id: "other", name: "其他", bg: "#8a8178" }
];

function bookCat(id) {
  return BOOK_CATS.find((c) => c.id === id) || BOOK_CATS[BOOK_CATS.length - 1];
}

function bookCatMark(id) {
  const map = {
    lit: `<rect x="13" y="10" width="9" height="26" rx="1.5" fill="#fbf6ee"/><rect x="24" y="10" width="9" height="26" rx="1.5" fill="#f4e4c8"/><path d="M22 10v26" stroke="#c45c4a" stroke-width="1.4"/>`,
    social: `<circle cx="18" cy="18" r="4" fill="#fbf6ee"/><circle cx="28" cy="18" r="4" fill="#fbf6ee"/><path d="M12 32c1-6 5-8 11-8s10 2 11 8" fill="#fbf6ee"/>`,
    tech: `<circle cx="23" cy="23" r="8" fill="none" stroke="#fbf6ee" stroke-width="2"/><circle cx="23" cy="23" r="2.4" fill="#fbf6ee"/><circle cx="23" cy="11" r="1.6" fill="#fbf6ee"/><circle cx="33" cy="28" r="1.6" fill="#fbf6ee"/><circle cx="13" cy="28" r="1.6" fill="#fbf6ee"/>`,
    art: `<circle cx="18" cy="18" r="5" fill="#fbf6ee"/><circle cx="28" cy="16" r="4" fill="#f4e4c8"/><circle cx="26" cy="26" r="5" fill="#efe0c4"/>`,
    life: `<path d="M23 12c6 8 10 12 10 18a10 10 0 01-20 0c0-6 4-10 10-18z" fill="#fbf6ee"/>`,
    other: `<rect x="14" y="12" width="18" height="24" rx="2" fill="#fbf6ee"/><path d="M18 18h10M18 23h10M18 28h6" stroke="#8a8178" stroke-width="1.6" stroke-linecap="round"/>`
  };
  const c = bookCat(id);
  return `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="${c.bg}"/>${map[c.id] || map.other}</svg>`;
}

function compressBookImage(file, maxSize, quality) {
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

PalmApps.books = function mountBooks(root) {
  let items = load(STORE.books, []);
  let view = "home";
  let formFrom = "home";
  let catId = "lit";
  let openId = null;
  let draft = null;
  let hint = "";

  const persist = () => {
    if (save(STORE.books, items)) return true;
    const slim = items.map((b) => ({ ...b, cover: b.cover && b.cover.length > 80000 ? "" : b.cover }));
    return save(STORE.books, slim);
  };
  const inCat = (id) => items.filter((b) => b.cat === id);
  const current = () => items.find((b) => b.id === openId) || null;
  const dash = (v) => v || "—";

  const goHome = () => { view = "home"; draft = null; openId = null; hint = ""; paint(); };
  const goCat = (id) => { view = "cat"; catId = id; draft = null; openId = null; hint = ""; paint(); };
  const goDetail = (id) => { view = "detail"; openId = id; draft = null; hint = ""; paint(); };
  const goForm = (item) => {
    formFrom = view === "detail" ? "detail" : view === "cat" ? "cat" : "home";
    view = "form";
    draft = item ? { ...item } : {
      id: uid(),
      title: "",
      author: "",
      publisher: "",
      published: "",
      isbn: "",
      cat: formFrom === "cat" ? catId : "other",
      cover: ""
    };
    hint = "";
    paint();
  };

  const coverEl = (src, cat) => src
    ? `<img src="${src}" alt="" />`
    : bookCatMark(cat);

  const paintHome = () => `<div class="books">
    <div class="pad">
      <div class="row">
        <span class="muted grow">${items.length} 本</span>
        <button type="button" class="accent-btn" id="bkAdd">添加</button>
      </div>
    </div>
    <div class="book-cats">
      ${BOOK_CATS.map((c) => `<button type="button" class="book-cat" data-cat="${c.id}">
        ${bookCatMark(c.id)}
        <span>${c.name}</span>
        <span class="muted">${inCat(c.id).length}</span>
      </button>`).join("")}
    </div>
  </div>`;

  const paintCat = () => {
    const cat = bookCat(catId);
    const list = inCat(catId);
    return `<div class="books">
      <div class="pad">
        <div class="row">
          <button type="button" class="ghost" id="bkBack">返回</button>
          <span class="grow book-head">${esc(cat.name)}</span>
          <button type="button" class="accent-btn" id="bkAdd">添加</button>
        </div>
      </div>
      <div class="book-grid">
        ${list.map((b) => `<button type="button" class="book-tile" data-open="${b.id}">
          <span class="book-thumb">${coverEl(b.cover, b.cat)}</span>
          <span class="book-caption">${esc(b.title || "未命名")}</span>
          <span class="muted book-sub">${esc(b.author || "佚名")}</span>
        </button>`).join("") || `<p class="muted pad">还没有书，点添加</p>`}
      </div>
    </div>`;
  };

  const paintDetail = () => {
    const b = current();
    if (!b) return paintHome();
    const cat = bookCat(b.cat);
    return `<div class="books">
      <div class="pad">
        <div class="row">
          <button type="button" class="ghost" id="bkBack">返回</button>
          <span class="grow book-head">详情</span>
          <button type="button" class="ghost" id="bkEdit">编辑</button>
          <button type="button" class="ghost" id="bkDel">删除</button>
        </div>
      </div>
      <div class="book-hero">${coverEl(b.cover, b.cat)}</div>
      <div class="pad book-fields">
        <div class="book-title">${esc(b.title || "未命名")}</div>
        <div class="item"><span class="muted">分类</span><span class="grow">${esc(cat.name)}</span></div>
        <div class="item"><span class="muted">作者</span><span class="grow">${esc(dash(b.author))}</span></div>
        <div class="item"><span class="muted">出版社</span><span class="grow">${esc(dash(b.publisher))}</span></div>
        <div class="item"><span class="muted">出版时间</span><span class="grow">${esc(dash(b.published))}</span></div>
        <div class="item"><span class="muted">ISBN</span><span class="grow">${esc(dash(b.isbn))}</span></div>
      </div>
    </div>`;
  };

  const paintForm = () => {
    const d = draft;
    return `<div class="books">
      <div class="pad">
        <div class="row">
          <button type="button" class="ghost" id="bkBack">返回</button>
          <span class="grow book-head">${items.some((x) => x.id === d.id) ? "编辑" : "添加"}</span>
          <button type="button" class="accent-btn" id="bkSave">保存</button>
        </div>
        ${hint ? `<p class="muted" style="margin-top:8px">${esc(hint)}</p>` : ""}
      </div>
      <button type="button" class="book-hero pick" id="bkImg">
        ${d.cover ? `<img src="${d.cover}" alt="" />` : `<span class="muted">点此添加封面</span>`}
      </button>
      <input id="bkPick" type="file" accept="image/*" hidden />
      <div class="pad book-fields">
        <input class="field" id="bkTitle" placeholder="书名" />
        <input class="field" id="bkAuthor" placeholder="作者" />
        <input class="field" id="bkPublisher" placeholder="出版社" />
        <input class="field" id="bkPublished" type="date" />
        <input class="field" id="bkIsbn" placeholder="ISBN" />
        <div class="book-cat-pick">
          ${BOOK_CATS.map((c) => `<button type="button" class="book-chip${d.cat === c.id ? " on" : ""}" data-cat="${c.id}">${c.name}</button>`).join("")}
        </div>
      </div>
    </div>`;
  };

  const bindForm = () => {
    const d = draft;
    root.querySelector("#bkTitle").value = d.title || "";
    root.querySelector("#bkAuthor").value = d.author || "";
    root.querySelector("#bkPublisher").value = d.publisher || "";
    root.querySelector("#bkPublished").value = d.published || "";
    root.querySelector("#bkIsbn").value = d.isbn || "";
    const read = () => {
      d.title = root.querySelector("#bkTitle").value.trim();
      d.author = root.querySelector("#bkAuthor").value.trim();
      d.publisher = root.querySelector("#bkPublisher").value.trim();
      d.published = root.querySelector("#bkPublished").value;
      d.isbn = root.querySelector("#bkIsbn").value.trim();
    };
    root.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.onclick = () => { read(); d.cat = btn.dataset.cat; paint(); };
    });
    const pick = root.querySelector("#bkPick");
    root.querySelector("#bkImg").onclick = () => pick.click();
    pick.onchange = async () => {
      const file = pick.files[0];
      pick.value = "";
      if (!file || !file.type.startsWith("image/")) return;
      read();
      hint = "正在处理封面…";
      paint();
      try {
        d.cover = await compressBookImage(file, 480, 0.62);
        hint = "";
      } catch {
        hint = "图片读取失败";
      }
      paint();
    };
    root.querySelector("#bkSave").onclick = () => {
      read();
      if (!d.title) { hint = "请填写书名"; paint(); return; }
      const item = {
        id: d.id,
        title: d.title,
        author: d.author,
        publisher: d.publisher,
        published: d.published,
        isbn: d.isbn,
        cat: d.cat || "other",
        cover: d.cover || ""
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
        hint = "存储空间不足，请换一张更小的封面，或先删除一些图书。";
        paint();
        return;
      }
      catId = item.cat;
      goDetail(item.id);
    };
    root.querySelector("#bkBack").onclick = () => {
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

    const addBtn = root.querySelector("#bkAdd");
    if (addBtn) addBtn.onclick = () => goForm(null);
    const back = root.querySelector("#bkBack");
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
    const del = root.querySelector("#bkDel");
    if (del) del.onclick = () => {
      const b = current();
      if (!b) return;
      items = items.filter((x) => x.id !== b.id);
      persist();
      goCat(b.cat);
    };
    const edit = root.querySelector("#bkEdit");
    if (edit) edit.onclick = () => goForm(current());
    if (view === "form") bindForm();
  };

  paint();
};
