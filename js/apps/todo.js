PalmApps.todo = function mountTodo(root) {
  let todos = load(STORE.todos, [
    { id: uid(), text: "给 Palm 卡片换张壁纸", done: false },
    { id: uid(), text: "写一则短笔记", done: true },
    { id: uid(), text: "查看明天的天气", done: false }
  ]);
  const paint = () => {
    root.innerHTML = `<div class="pad">
      <div class="row"><input class="field" id="td" placeholder="想起什么，写下来…" /><button class="accent-btn" id="add">添加</button></div>
      <div style="margin-top:8px">${todos.map((t) => `<div class="item">
        <button class="check ${t.done ? "on" : ""}" data-tog="${t.id}">${t.done ? "✓" : ""}</button>
        <span class="grow todo-text ${t.done ? "done" : ""}">${esc(t.text)}</span>
        <button class="ghost" data-del="${t.id}">删除</button>
      </div>`).join("")}</div>
    </div>`;
    const add = () => {
      const v = root.querySelector("#td").value.trim();
      if (!v) return;
      todos.unshift({ id: uid(), text: v, done: false });
      save(STORE.todos, todos);
      paint();
    };
    root.querySelector("#add").onclick = add;
    root.querySelector("#td").onkeydown = (e) => { if (e.key === "Enter") add(); };
    root.querySelectorAll("[data-tog]").forEach((b) => b.onclick = () => {
      const t = todos.find((x) => x.id === b.dataset.tog);
      t.done = !t.done;
      save(STORE.todos, todos);
      paint();
    });
    root.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => {
      todos = todos.filter((x) => x.id !== b.dataset.del);
      save(STORE.todos, todos);
      paint();
    });
  };
  paint();
};
