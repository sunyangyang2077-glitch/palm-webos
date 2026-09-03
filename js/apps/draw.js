PalmApps.draw = function mountDraw(root, cardId) {
  root.innerHTML = `<div class="draw">
    <div class="draw-viewport"><div class="draw-sheet"><canvas></canvas></div></div>
    <div class="draw-bar"></div>
  </div>`;
  const colors = ["#3a3128", "#c45c26", "#c0392b", "#e0a14a", "#2e7d4f", "#2b6cb0", "#7c4a9e", "#ffffff"];
  const bar = root.querySelector(".draw-bar");
  bar.innerHTML = colors.map((c, i) =>
    `<button class="swatch${i === 0 ? " on" : ""}" data-c="${c}" style="background:${c};${c === "#ffffff" ? "border:1px solid #ccc" : ""}"></button>`
  ).join("") +
    `<input type="range" min="2" max="24" value="5" class="draw-sz" title="笔刷" />` +
    `<button class="ghost draw-eraser">橡皮</button>` +
    `<button class="ghost draw-undo">撤销</button>` +
    `<button class="ghost draw-clr">清空</button>` +
    `<span class="zoom-label">缩放</span>` +
    `<input type="range" min="50" max="400" value="100" class="draw-zoom" />` +
    `<span class="zoom-label draw-zoom-val">100%</span>` +
    `<button class="ghost draw-fs">全屏</button>` +
    `<span class="draw-ratio-label">画布</span>` +
    `<button type="button" class="ghost draw-ratio on" data-ratio="16:9">16:9</button>` +
    `<button type="button" class="ghost draw-ratio" data-ratio="9:16">9:16</button>`;
  const viewport = root.querySelector(".draw-viewport");
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  let color = "#3a3128", size = 5, drawing = false, last = null, stack = [];
  let ready = false, userZoom = 1, logicalW = 0, logicalH = 0, erasing = false;
  const storeKey = `${STORE.drawing}.${cardId}`;
  const ratioKey = `${STORE.drawing}.ratio.${cardId}`;
  const loadSaved = () => {
    try {
      const own = localStorage.getItem(storeKey);
      if (own) return own;
      if (cardId === "draw") return localStorage.getItem(STORE.drawing) || "";
    } catch {}
    return "";
  };
  const loadRatio = () => {
    try {
      const v = localStorage.getItem(ratioKey);
      if (v === "9:16" || v === "16:9") return v;
    } catch {}
    return "";
  };
  const saved = loadSaved();
  let ratio = loadRatio() || "16:9";
  const paperSize = (r) => (r === "9:16" ? { w: 720, h: 1280 } : { w: 1280, h: 720 });
  const card = () => os.cards.find((c) => c.id === cardId);

  const dpr = () => devicePixelRatio || 1;
  const setCtx = () => ctx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
  const snap = () => stack.push(canvas.toDataURL());
  const viewScale = () => {
    if (logicalW < 1 || logicalH < 1) return 1;
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    if (vw < 1 || vh < 1) return 1;
    return Math.min(vw / logicalW, vh / logicalH);
  };
  const isMaxed = () => card()?.state === "maximized";
  const syncZoomUi = () => {
    const pct = Math.round(userZoom * 100);
    bar.querySelector(".draw-zoom").value = String(pct);
    bar.querySelector(".draw-zoom-val").textContent = `${pct}%`;
  };
  const zoomToFill = () => {
    if (logicalW < 1 || logicalH < 1) return;
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    const contain = viewScale();
    if (contain < 1e-6 || vw < 8 || vh < 8) return;
    const cover = Math.max(vw / logicalW, vh / logicalH);
    userZoom = Math.min(4, Math.max(0.5, cover / contain));
    syncZoomUi();
    applyView();
  };
  const applyView = () => {
    if (logicalW < 1 || logicalH < 1) return;
    const zoom = userZoom * viewScale();
    canvas.style.width = `${logicalW * zoom}px`;
    canvas.style.height = `${logicalH * zoom}px`;
    const g = 24 * zoom;
    canvas.style.backgroundSize = `${g}px ${g}px`;
  };
  const allocPaper = (w, h) => {
    logicalW = Math.max(1, w);
    logicalH = Math.max(1, h);
    canvas.width = Math.max(1, Math.round(logicalW * dpr()));
    canvas.height = Math.max(1, Math.round(logicalH * dpr()));
    setCtx();
    applyView();
  };
  const paintImage = (src, done) => {
    if (!src) { done?.(); return; }
    const img = new Image();
    img.onload = () => {
      setCtx();
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, logicalW, logicalH);
      ctx.drawImage(img, 0, 0, logicalW, logicalH);
      done?.();
    };
    img.src = src;
  };
  const paintSaved = (img) => {
    setCtx();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, logicalW, logicalH);
    const dw = img.naturalWidth / dpr();
    const dh = img.naturalHeight / dpr();
    const s = Math.min(logicalW / dw, logicalH / dh);
    const w = dw * s;
    const h = dh * s;
    ctx.drawImage(img, (logicalW - w) / 2, (logicalH - h) / 2, w, h);
  };
  const syncRatioUi = () => {
    bar.querySelectorAll(".draw-ratio").forEach((b) => {
      b.classList.toggle("on", b.dataset.ratio === ratio);
    });
  };
  const fitAfterSize = () => {
    if (isMaxed()) {
      userZoom = 1;
      syncZoomUi();
      applyView();
    } else {
      zoomToFill();
    }
  };
  const persistRatio = () => {
    try { localStorage.setItem(ratioKey, ratio); } catch {}
  };
  const setRatio = (next) => {
    if (next !== "16:9" && next !== "9:16") return;
    if (next === ratio && ready) return;
    ratio = next;
    persistRatio();
    syncRatioUi();
    const { w, h } = paperSize(ratio);
    if (!ready) {
      if (viewport.clientWidth >= 8 && viewport.clientHeight >= 8) {
        allocPaper(w, h);
        ready = true;
        fitAfterSize();
      }
      return;
    }
    const src = canvas.toDataURL("image/png");
    const prevW = logicalW;
    const prevH = logicalH;
    const img = new Image();
    img.onload = () => {
      allocPaper(w, h);
      setCtx();
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, logicalW, logicalH);
      ctx.drawImage(img, (logicalW - prevW) / 2, (logicalH - prevH) / 2, prevW, prevH);
      stack = [];
      end();
      fitAfterSize();
    };
    img.src = src;
  };
  const bootEmpty = () => {
    if (ready) return;
    if (viewport.clientWidth < 8 || viewport.clientHeight < 8) return;
    const { w, h } = paperSize(ratio);
    allocPaper(w, h);
    ready = true;
    persistRatio();
    syncRatioUi();
    fitAfterSize();
  };
  const bootSaved = (src) => {
    const img = new Image();
    img.onload = () => {
      if (!loadRatio()) {
        ratio = img.naturalHeight > img.naturalWidth ? "9:16" : "16:9";
        persistRatio();
      }
      const { w, h } = paperSize(ratio);
      allocPaper(w, h);
      paintSaved(img);
      ready = true;
      syncRatioUi();
      fitAfterSize();
    };
    img.onerror = bootEmpty;
    img.src = src;
  };

  syncRatioUi();
  if (saved) bootSaved(saved);
  else requestAnimationFrame(bootEmpty);
  new ResizeObserver(() => {
    if (!ready) {
      if (!saved) bootEmpty();
      return;
    }
    applyView();
  }).observe(viewport);
  card()?.el.addEventListener("transitionend", (e) => {
    if (e.propertyName !== "width" && e.propertyName !== "transform") return;
    if (!isMaxed()) zoomToFill();
  });

  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: r.width ? (e.clientX - r.left) * (logicalW / r.width) : 0,
      y: r.height ? (e.clientY - r.top) * (logicalH / r.height) : 0
    };
  };
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    snap();
    last = pos(e);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const p = pos(e);
    ctx.globalCompositeOperation = erasing ? "destination-out" : "source-over";
    ctx.strokeStyle = erasing ? "#000" : color;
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
    try { localStorage.setItem(storeKey, canvas.toDataURL("image/png")); } catch {}
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  bar.addEventListener("click", (e) => {
    const s = e.target.closest(".swatch");
    if (s) {
      erasing = false;
      color = s.dataset.c;
      bar.querySelector(".draw-eraser").classList.remove("on");
      bar.querySelectorAll(".swatch").forEach((x) => x.classList.toggle("on", x === s));
    }
  });
  bar.querySelector(".draw-sz").oninput = (e) => size = Number(e.target.value);
  bar.querySelector(".draw-zoom").oninput = (e) => {
    userZoom = Number(e.target.value) / 100;
    bar.querySelector(".draw-zoom-val").textContent = `${e.target.value}%`;
    applyView();
  };
  bar.querySelector(".draw-eraser").onclick = () => {
    erasing = true;
    bar.querySelectorAll(".swatch").forEach((x) => x.classList.remove("on"));
    bar.querySelector(".draw-eraser").classList.add("on");
  };
  bar.querySelector(".draw-clr").onclick = () => {
    snap();
    setCtx();
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, logicalW, logicalH);
    end();
  };
  bar.querySelector(".draw-fs").onclick = () => {
    const leaving = isMaxed();
    toggleMaximize(cardId);
    if (leaving) {
      const fill = () => { if (!isMaxed()) zoomToFill(); };
      requestAnimationFrame(fill);
      setTimeout(fill, 400);
    } else {
      userZoom = 1;
      syncZoomUi();
      requestAnimationFrame(applyView);
    }
  };
  bar.querySelector(".draw-undo").onclick = () => {
    const url = stack.pop();
    if (!url) return;
    paintImage(url, end);
  };
  bar.querySelectorAll(".draw-ratio").forEach((b) => {
    b.onclick = () => setRatio(b.dataset.ratio);
  });
};
