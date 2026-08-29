PalmApps.todo = function mountTodo(root) {
  let todos = load(STORE.todos, [
    { id: uid(), text: "给 Palm 卡片换张壁纸", done: false },
    { id: uid(), text: "写一则短笔记", done: true },
    { id: uid(), text: "查看明天的天气", done: false }
  ]);
  let editing = null;
  const persist = () => save(STORE.todos, todos);
  const paint = () => {
    root.innerHTML = `<div class="pad">
      <div class="row"><input class="field" id="td" placeholder="想起什么，写下来…" /><button class="accent-btn" id="add">添加</button></div>
      <div class="todo-list">${todos.map((t) => {
        const on = t.id === editing;
        return `<div class="item" data-id="${t.id}">
        <button class="todo-ord" type="button" data-id="${t.id}" title="拖动排序" aria-label="拖动排序"></button>
        <button class="check ${t.done ? "on" : ""}" data-tog="${t.id}">${t.done ? "✓" : ""}</button>
        ${on
          ? `<input class="field todo-edit" data-edit="${t.id}" />`
          : `<span class="grow todo-text ${t.done ? "done" : ""}" data-open="${t.id}">${esc(t.text)}</span>`}
        <button class="ghost" data-edit-btn="${t.id}">${on ? "完成" : "编辑"}</button>
        <button class="ghost" data-del="${t.id}">删除</button>
      </div>`;
      }).join("")}</div>
    </div>`;
    const add = () => {
      const v = root.querySelector("#td").value.trim();
      if (!v) return;
      todos.unshift({ id: uid(), text: v, done: false });
      persist();
      paint();
    };
    root.querySelector("#add").onclick = add;
    root.querySelector("#td").onkeydown = (e) => { if (e.key === "Enter") add(); };
    root.querySelectorAll("[data-tog]").forEach((b) => b.onclick = () => {
      const t = todos.find((x) => x.id === b.dataset.tog);
      t.done = !t.done;
      persist();
      paint();
    });
    const saveEdit = () => {
      const inp = root.querySelector(".todo-edit");
      if (!inp || !editing) return;
      const v = inp.value.trim();
      const t = todos.find((x) => x.id === editing);
      if (t && v) t.text = v;
      persist();
    };
    const commit = (ok) => {
      if (!editing) return;
      if (ok) saveEdit();
      editing = null;
      paint();
    };
    root.querySelectorAll("[data-del]").forEach((b) => {
      b.onmousedown = (e) => e.preventDefault();
      b.onclick = () => {
        todos = todos.filter((x) => x.id !== b.dataset.del);
        if (editing === b.dataset.del) editing = null;
        persist();
        paint();
      };
    });
    root.querySelectorAll("[data-open]").forEach((el) => el.onclick = () => {
      if (editing) saveEdit();
      editing = el.dataset.open;
      paint();
    });
    root.querySelectorAll("[data-edit-btn]").forEach((b) => {
      b.onmousedown = (e) => e.preventDefault();
      b.onclick = () => {
        if (editing === b.dataset.editBtn) commit(true);
        else {
          if (editing) saveEdit();
          editing = b.dataset.editBtn;
          paint();
        }
      };
    });
    root.querySelectorAll(".todo-ord").forEach((h) => {
      h.addEventListener("pointerdown", (e) => {
        if (e.button) return;
        e.preventDefault();
        e.stopPropagation();
        const row = h.closest(".item");
        const list = root.querySelector(".todo-list");
        const scroller = root.closest(".card-body") || root;
        const startY = e.clientY;
        let moved = false;
        let grab = 0;
        let ph = null;
        let lastY = e.clientY;
        let raf = 0;
        let done = false;
        let needPaint = false;
        try { h.setPointerCapture(e.pointerId); } catch {}

        const lift = () => {
          const rr = row.getBoundingClientRect();
          const lr = list.getBoundingClientRect();
          grab = lastY - rr.top;
          ph = document.createElement("div");
          ph.className = "todo-ph";
          ph.style.height = rr.height + "px";
          row.before(ph);
          list.appendChild(row);
          list.classList.add("todo-sorting");
          row.classList.add("todo-dragging");
          row.style.width = rr.width + "px";
          row.style.left = (rr.left - lr.left) + "px";
          row.style.top = (rr.top - lr.top) + "px";
        };

        const place = (clientY) => {
          if (!ph) return;
          const lr = list.getBoundingClientRect();
          const maxTop = Math.max(0, list.offsetHeight - row.offsetHeight);
          let top = clientY - lr.top - grab;
          if (top < 0) top = 0;
          if (top > maxTop) top = maxTop;
          row.style.top = top + "px";
          let next = null;
          list.querySelectorAll(".item:not(.todo-dragging)").forEach((it) => {
            if (next) return;
            const r = it.getBoundingClientRect();
            if (clientY < r.top + r.height / 2) next = it;
          });
          if (next ? ph.nextElementSibling === next : ph.nextElementSibling === row || !ph.nextElementSibling) return;
          const others = [...list.querySelectorAll(".item:not(.todo-dragging)")];
          const first = others.map((el) => el.getBoundingClientRect().top);
          if (next) list.insertBefore(ph, next);
          else list.appendChild(ph);
          others.forEach((el, i) => {
            const d = first[i] - el.getBoundingClientRect().top;
            if (!d) return;
            el.style.transition = "none";
            el.style.transform = `translateY(${d}px)`;
            requestAnimationFrame(() => {
              el.style.transition = "transform .18s ease";
              el.style.transform = "";
            });
          });
        };

        const scrollTick = () => {
          raf = 0;
          if (!moved || done) return;
          const box = scroller.getBoundingClientRect();
          let dy = 0;
          if (lastY < box.top + 44) dy = -12;
          else if (lastY > box.bottom - 44) dy = 12;
          if (dy) {
            scroller.scrollTop += dy;
            place(lastY);
            raf = requestAnimationFrame(scrollTick);
          }
        };

        const move = (ev) => {
          lastY = ev.clientY;
          if (!moved && Math.abs(ev.clientY - startY) > 6) {
            moved = true;
            lift();
          }
          if (!moved) return;
          place(ev.clientY);
          if (!raf) raf = requestAnimationFrame(scrollTick);
        };

        const finish = () => {
          if (done || !ph) return;
          done = true;
          list.insertBefore(row, ph);
          ph.remove();
          row.classList.remove("todo-dragging");
          row.removeAttribute("style");
          list.classList.remove("todo-sorting");
          list.querySelectorAll(".item").forEach((el) => {
            el.style.transition = "";
            el.style.transform = "";
          });
          todos = [...list.querySelectorAll(".item")].map((el) => todos.find((t) => t.id === el.dataset.id)).filter(Boolean);
          persist();
          if (needPaint) paint();
        };

        const up = () => {
          window.removeEventListener("pointermove", move, true);
          window.removeEventListener("pointerup", up, true);
          window.removeEventListener("pointercancel", up, true);
          try { h.releasePointerCapture(e.pointerId); } catch {}
          if (raf) cancelAnimationFrame(raf);
          if (!moved) return;
          if (editing) { saveEdit(); editing = null; needPaint = true; }
          list.querySelectorAll(".item:not(.todo-dragging)").forEach((el) => {
            el.style.transition = "";
            el.style.transform = "";
          });
          const dest = ph.getBoundingClientRect();
          const lr = list.getBoundingClientRect();
          row.style.transition = "top .16s ease, transform .16s ease, box-shadow .16s ease";
          row.style.top = (dest.top - lr.top) + "px";
          row.style.transform = "scale(1)";
          row.addEventListener("transitionend", finish, { once: true });
          setTimeout(finish, 220);
        };

        window.addEventListener("pointermove", move, true);
        window.addEventListener("pointerup", up, true);
        window.addEventListener("pointercancel", up, true);
      });
    });
    const inp = root.querySelector(".todo-edit");
    if (inp) {
      const t = todos.find((x) => x.id === editing);
      inp.value = t ? t.text : "";
      inp.focus();
      const end = inp.value.length;
      inp.setSelectionRange(end, end);
      inp.onkeydown = (e) => {
        if (e.key === "Enter") { e.preventDefault(); commit(true); }
        if (e.key === "Escape") { e.preventDefault(); commit(false); }
      };
      inp.onblur = () => { if (editing) commit(true); };
    }
  };
  paint();
};
