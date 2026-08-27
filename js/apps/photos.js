const PHOTO_SVGS = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><linearGradient id="p1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4a261"/><stop offset="1" stop-color="#6d3b2c"/></linearGradient></defs><rect width="300" height="300" fill="url(#p1)"/><circle cx="230" cy="70" r="36" fill="#ffe08a"/><path d="M0 190 Q80 140 160 190 T300 170 V300 H0Z" fill="#3d5a3a"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#7eb1c9"/><circle cx="60" cy="60" r="28" fill="#fff6c8"/><ellipse cx="150" cy="230" rx="160" ry="50" fill="#e8d5b5"/><path d="M40 230 q40 -90 80 0" fill="#c45c26"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#2b3a55"/><circle cx="220" cy="70" r="20" fill="#f1e4c4"/><circle cx="80" cy="120" r="8" fill="#fff"/><circle cx="140" cy="90" r="4" fill="#fff"/><path d="M0 200 L80 140 L150 210 L220 120 L300 190 V300 H0Z" fill="#1b2434"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#d9c4a5"/><circle cx="150" cy="150" r="70" fill="#e07a5f"/><circle cx="130" cy="140" r="10" fill="#3a3128"/><circle cx="175" cy="140" r="10" fill="#3a3128"/><path d="M125 185 q25 18 50 0" stroke="#3a3128" fill="none" stroke-width="4"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#88b04b"/><circle cx="150" cy="110" r="40" fill="#f4e3b2"/><rect x="80" y="150" width="140" height="90" fill="#c45c26"/><rect x="130" y="185" width="40" height="55" fill="#6d3b2c"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#4a90a4"/><path d="M0 180 Q75 80 150 180 T300 160 V300 H0Z" fill="#2e7d4f"/><circle cx="240" cy="70" r="30" fill="#ffe08a"/></svg>`
];

function defaultPhotos() {
  return PHOTO_SVGS.map((svg, i) => ({
    id: "seed-" + i,
    name: "插画 " + (i + 1),
    src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)
  }));
}

function loadPhotos() {
  if (localStorage.getItem(STORE.photos) == null) {
    const seed = defaultPhotos();
    save(STORE.photos, seed);
    return seed;
  }
  return load(STORE.photos, []);
}

function persistPhotos(photos) {
  if (save(STORE.photos, photos)) return true;
  const compact = photos.map((p) => ({ id: p.id, name: p.name, src: p.src }));
  return save(STORE.photos, compact);
}

function fileToDataURL(file, maxSize, quality) {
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

PalmApps.photos = function mountPhotos(root) {
  let photos = loadPhotos();
  let hint = "";
  let preview = null;

  const paint = () => {
    root.innerHTML = `
      <div class="pad">
        <div class="row">
          <button class="accent-btn" id="importBtn">导入</button>
          <input id="filePick" type="file" accept="image/*" multiple hidden />
          <span class="muted grow">${photos.length} 张照片</span>
        </div>
        ${hint ? `<p class="muted" style="margin-top:8px">${esc(hint)}</p>` : ""}
        <div class="photos" style="margin-top:10px">
          ${photos.map((p) => `
            <div class="photo" data-id="${p.id}">
              <img src="${p.src}" alt="${esc(p.name || "照片")}" />
              <button class="photo-del" data-del="${p.id}" title="删除">×</button>
            </div>`).join("") || `<p class="muted">还没有照片，点导入添加</p>`}
        </div>
      </div>
      <div class="lightbox${preview ? " show" : ""}" id="lb">
        ${preview ? `<img src="${preview.src}" alt="${esc(preview.name || "照片")}" />` : ""}
      </div>`;

    const pick = root.querySelector("#filePick");
    root.querySelector("#importBtn").onclick = () => pick.click();
    pick.onchange = async () => {
      const files = [...pick.files];
      pick.value = "";
      if (!files.length) return;
      hint = "正在导入…";
      paint();
      let added = 0;
      for (const file of files) {
        if (!file.type.startsWith("image/")) continue;
        try {
          let src = await fileToDataURL(file, 900, 0.72);
          const item = { id: uid(), name: file.name, src };
          const next = [item, ...photos];
          if (!persistPhotos(next)) {
            src = await fileToDataURL(file, 640, 0.5);
            item.src = src;
            if (!persistPhotos([item, ...photos])) {
              hint = "存储空间不足，请先删除一些照片后再导入。";
              paint();
              return;
            }
          }
          photos = [item, ...photos];
          added += 1;
        } catch {
          hint = `导入失败：${file.name}`;
        }
      }
      hint = added ? `已导入 ${added} 张` : (hint || "没有可导入的图片");
      paint();
    };

    root.querySelectorAll("[data-del]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        photos = photos.filter((p) => p.id !== btn.dataset.del);
        persistPhotos(photos);
        if (preview && preview.id === btn.dataset.del) preview = null;
        hint = "";
        paint();
      };
    });
    root.querySelectorAll(".photo").forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest("[data-del]")) return;
        preview = photos.find((p) => p.id === el.dataset.id) || null;
        paint();
      };
    });
    root.querySelector("#lb").onclick = () => { preview = null; paint(); };
  };

  paint();
};
