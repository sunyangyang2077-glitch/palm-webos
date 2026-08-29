PalmApps.notes = function mountNotes(root) {
  let notes = load(STORE.notes, [{
    id: uid(),
    title: "欢迎来到 palm",
    body: "左右滑动切换卡片。上滑卡片或点右上角 × 可关闭应用。相册支持导入和删除，图片会保存在本地。"
  }]);
  if (!notes.length) notes = [{ id: uid(), title: "新笔记", body: "" }];
  let cur = notes[0].id;
  const paint = () => {
    const n = notes.find((x) => x.id === cur) || notes[0];
    cur = n.id;
    root.innerHTML = `<div class="notes">
      <div class="note-list">${notes.map((x) => `<div class="note-item ${x.id === cur ? "on" : ""}" data-id="${x.id}">${esc(x.title || "未命名")}</div>`).join("")}</div>
      <div class="note-bar">
        <button class="accent-btn" id="newNote">新增</button>
        <button class="ghost" id="delNote">删除</button>
      </div>
      <div class="pad note-editor">
        <input class="field note-title" id="nt" />
        <textarea class="area note-body" id="nb"></textarea>
      </div>
    </div>`;
    const nt = root.querySelector("#nt"), nb = root.querySelector("#nb");
    nt.value = n.title;
    nb.value = n.body;
    const persist = () => {
      n.title = nt.value || "未命名";
      n.body = nb.value;
      save(STORE.notes, notes);
      root.querySelector(".note-item.on").textContent = n.title;
    };
    nt.oninput = persist;
    nb.oninput = persist;
    root.querySelectorAll("[data-id]").forEach((el) => el.onclick = () => { cur = el.dataset.id; paint(); });
    root.querySelector("#newNote").onclick = () => {
      const x = { id: uid(), title: "新笔记", body: "" };
      notes.unshift(x);
      cur = x.id;
      save(STORE.notes, notes);
      paint();
    };
    root.querySelector("#delNote").onclick = () => {
      const idx = notes.findIndex((x) => x.id === cur);
      notes = notes.filter((x) => x.id !== cur);
      if (!notes.length) notes = [{ id: uid(), title: "新笔记", body: "" }];
      cur = notes[Math.min(Math.max(idx, 0), notes.length - 1)].id;
      save(STORE.notes, notes);
      paint();
    };
  };
  paint();
};
