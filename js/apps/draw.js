PalmApps.draw = function mountDraw(root) {
  root.innerHTML = `<div class="draw"><canvas></canvas><div class="draw-bar"></div></div>`;
  const colors = ["#3a3128", "#c45c26", "#c0392b", "#e0a14a", "#2e7d4f", "#2b6cb0", "#7c4a9e", "#ffffff"];
  const bar = root.querySelector(".draw-bar");
  bar.innerHTML = colors.map((c, i) =>
    `<button class="swatch${i === 0 ? " on" : ""}" data-c="${c}" style="background:${c};${c === "#ffffff" ? "border:1px solid #ccc" : ""}"></button>`
  ).join("") +
    `<input type="range" min="2" max="24" value="5" id="sz" />` +
    `<button class="ghost" id="eraser">橡皮</button>` +
    `<button class="ghost" id="undo">撤销</button>` +
    `<button class="ghost" id="clr">清空</button>`;
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  let color = "#3a3128", size = 5, drawing = false, last = null, stack = [], ready = false;
  const snap = () => stack.push(canvas.toDataURL());
  const restore = (src, done) => {
    if (!src) { done?.(); return; }
    const img = new Image();
    img.onload = () => {
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      ctx.drawImage(img, 0, 0, canvas.clientWidth, canvas.clientHeight);
      done?.();
    };
    img.src = src;
  };
  const resize = () => {
    const snapshot = ready ? canvas.toDataURL() : (localStorage.getItem(STORE.drawing) || "");
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, r.width * devicePixelRatio);
    canvas.height = Math.max(1, r.height * devicePixelRatio);
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    restore(snapshot, () => { ready = true; });
  };
  requestAnimationFrame(resize);
  new ResizeObserver(resize).observe(canvas);
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  canvas.addEventListener("pointerdown", (e) => {
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    snap();
    last = pos(e);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const p = pos(e);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = p;
  });
  const end = () => {
    drawing = false;
    try { localStorage.setItem(STORE.drawing, canvas.toDataURL("image/png")); } catch {}
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  bar.addEventListener("click", (e) => {
    const s = e.target.closest(".swatch");
    if (s) {
      color = s.dataset.c;
      bar.querySelectorAll(".swatch").forEach((x) => x.classList.toggle("on", x === s));
    }
  });
  bar.querySelector("#sz").oninput = (e) => size = Number(e.target.value);
  bar.querySelector("#eraser").onclick = () => { color = "#fffdf8"; };
  bar.querySelector("#clr").onclick = () => { snap(); ctx.clearRect(0, 0, canvas.width, canvas.height); end(); };
  bar.querySelector("#undo").onclick = () => {
    const url = stack.pop();
    if (!url) return;
    const i = new Image();
    i.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(i, 0, 0, canvas.clientWidth, canvas.clientHeight);
      end();
    };
    i.src = url;
  };
};
