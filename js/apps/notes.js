PalmApps.notes = function mountNotes(root) {
  let notes = load(STORE.notes, [{
    id: uid(),
    title: "欢迎来到 palm",
    body: "左右滑动切换卡片。上滑卡片或点右上角 × 可关闭应用。相册支持导入和删除，图片会保存在本地。"
  }]);
  let cur = notes[0].id;
  const paint = () => {
    const n = notes.find((x) => x.id === cur) || notes[0];
    root.innerHTML = `<div class="notes">
      <div class="note-list">${notes.map((x) => `<div class="note-item ${x.id === cur ? "on" : ""}" data-id="${x.id}">${esc(x.title || "未命名")}</div>`).join("")}
        <div class="pad" style="padding-top:6px"><button class="accent-btn" id="newNote">新建笔记</button></div>
      </div>
      <div class="pad"><input class="field" id="nt" value="" /><textarea class="area" id="nb" style="margin-top:8px;min-height:180px"></textarea></div>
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
  };
  paint();
};
