PalmApps.video = function mountVideo(root, cardId) {
  let library = [];
  let currentId = null;

  const current = () => library.find((t) => t.id === currentId) || null;
  const persist = () => {
    if (save(STORE.videos, library)) return;
    save(STORE.videos, library.map(({ poster, ...rest }) => rest));
  };
  const card = () => os.cards.find((c) => c.id === cardId);

  const shell = () => {
    root.innerHTML = `<div class="video">
      <div class="video-bar">
        <button type="button" class="accent-btn" id="vImport">导入</button>
        <input id="vPick" type="file" accept="video/*,.mp4,.m4v,.webm,.mov" multiple hidden />
        <span class="muted grow" id="vCount">0 部</span>
        <button type="button" class="ghost" id="vDel" disabled>删除</button>
        <button type="button" class="ghost video-fs" id="vFs">全屏</button>
      </div>
      <p class="muted music-hint" id="vHint" hidden></p>
      <div class="video-stage">
        <video id="vEl" playsinline controls preload="metadata"></video>
        <div class="video-empty" id="vEmpty">点导入添加本地视频</div>
      </div>
      <div class="video-grid" id="vList"></div>
    </div>`;
  };

  const el = () => root.querySelector("#vEl");

  const setHint = (text) => {
    const node = root.querySelector("#vHint");
    if (!node) return;
    node.hidden = !text;
    node.textContent = text || "";
  };

  const paintNow = () => {
    const t = current();
    const v = el();
    root.querySelector("#vEmpty").hidden = Boolean(t);
    root.querySelector("#vCount").textContent = `${library.length} 部`;
    v.classList.toggle("on", Boolean(t));
    root.querySelector("#vFs").disabled = !t;
    root.querySelector("#vDel").disabled = !t;
    syncWinButtons(card());
  };

  const paintList = () => {
    const list = root.querySelector("#vList");
    list.innerHTML = library.map((t) => `
      <button type="button" class="video-tile${t.id === currentId ? " on" : ""}" data-play="${t.id}" title="${esc(fileBase(t.name))}">
        <span class="video-thumb">
          ${t.poster ? `<img src="${t.poster}" alt="" />` : `<span class="video-ph">▶</span>`}
          <span class="video-playmark">▶</span>
          <span class="video-dur">${fmtTime(t.duration)}</span>
        </span>
        <span class="video-caption">${esc(fileBase(t.name))}</span>
        <span class="photo-del" data-del="${t.id}" title="删除">×</span>
      </button>`).join("") || `<p class="muted pad">还没有视频，点导入添加</p>`;
    list.querySelectorAll("[data-play]").forEach((tile) => {
      tile.onclick = (e) => {
        if (e.target.closest("[data-del]")) return;
        loadClip(tile.dataset.play, true);
      };
    });
    list.querySelectorAll("[data-del]").forEach((btn) => {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        removeClip(btn.dataset.del);
      };
    });
  };

  const fillPosters = async () => {
    let changed = false;
    for (const t of library) {
      if (t.poster) continue;
      const url = await mediaUrl(t.id);
      if (!url) continue;
      const poster = await captureVideoPoster(url);
      if (!poster) continue;
      t.poster = poster;
      changed = true;
      paintList();
    }
    if (changed) persist();
  };

  const loadClip = async (id, autoplay) => {
    const t = library.find((x) => x.id === id);
    if (!t) return;
    currentId = id;
    const v = el();
    const url = await mediaUrl(id);
    if (!url) {
      setHint("找不到文件，请重新导入");
      return;
    }
    if (v.src !== url) {
      v.src = url;
      v.load();
    }
    paintList();
    paintNow();
    if (autoplay) {
      pauseOtherMedia(v);
      try { await v.play(); } catch { setHint("无法播放该格式"); }
    }
  };

  const removeClip = async (id) => {
    const v = el();
    const was = currentId === id;
    library = library.filter((t) => t.id !== id);
    persist();
    await MediaDB.del(id);
    if (was) {
      v.pause();
      v.removeAttribute("src");
      v.load();
      currentId = library[0]?.id || null;
      if (currentId) loadClip(currentId, false);
      else {
        paintList();
        paintNow();
      }
    } else {
      paintList();
      paintNow();
    }
  };

  const bind = () => {
    const v = el();
    const pick = root.querySelector("#vPick");
    root.querySelector("#vImport").onclick = () => pick.click();
    pick.onchange = async () => {
      const files = [...pick.files];
      pick.value = "";
      if (!files.length) return;
      setHint("正在导入…");
      const { added, persisted } = await importMediaFiles(files, "video");
      if (!added.length) {
        setHint("没有可导入的视频");
        return;
      }
      library = [...added, ...library];
      persist();
      currentId = added[0].id;
      setHint(persisted ? `已导入 ${added.length} 部` : `已导入 ${added.length} 部，本次可能无法长期保存`);
      paintList();
      paintNow();
      await loadClip(currentId, false);
      await fillPosters();
    };
    root.querySelector("#vFs").onclick = () => {
      if (!currentId) return;
      toggleMaximize(cardId);
    };
    root.querySelector("#vDel").onclick = () => {
      if (!currentId) return;
      removeClip(currentId);
    };
    v.onplay = () => pauseOtherMedia(v);
    v.onloadedmetadata = () => {
      const t = current();
      if (t && v.duration && Math.abs((t.duration || 0) - v.duration) > 0.5) {
        t.duration = v.duration;
        persist();
        paintList();
      }
    };
    v.onerror = () => setHint("无法播放该文件");
  };

  (async () => {
    shell();
    bind();
    paintList();
    paintNow();
    library = await hydrateMedia(STORE.videos);
    currentId = library[0]?.id || null;
    paintList();
    paintNow();
    if (currentId) await loadClip(currentId, false);
    fillPosters();
  })();
};
