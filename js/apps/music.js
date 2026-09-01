PalmApps.music = function mountMusic(root) {
  let library = [];
  let currentId = null;
  let seeking = false;

  const current = () => library.find((t) => t.id === currentId) || null;
  const persist = () => save(STORE.music, library);

  const shell = () => {
    root.innerHTML = `<div class="music">
      <div class="music-bar">
        <button type="button" class="accent-btn" id="mImport">导入</button>
        <input id="mPick" type="file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac" multiple hidden />
        <span class="muted grow" id="mCount">0 首</span>
      </div>
      <div class="music-now">
        <div class="music-disc" id="mDisc">♪</div>
        <div class="music-meta">
          <div class="music-title" id="mTitle">还没有音乐</div>
          <div class="music-sub muted" id="mSub">点导入添加本地音频</div>
        </div>
        <input class="music-seek" id="mSeek" type="range" min="0" max="1000" value="0" disabled />
        <div class="music-times">
          <span id="mCur">0:00</span>
          <span id="mDur">0:00</span>
        </div>
        <div class="music-ctrls">
          <button type="button" class="ghost" id="mPrev" title="上一首">‹</button>
          <button type="button" class="accent-btn music-play" id="mPlay" disabled>播放</button>
          <button type="button" class="ghost" id="mNext" title="下一首">›</button>
        </div>
        <audio id="mAudio" preload="metadata"></audio>
      </div>
      <p class="muted music-hint" id="mHint" hidden></p>
      <div class="music-list" id="mList"></div>
    </div>`;
  };

  const audio = () => root.querySelector("#mAudio");

  const setHint = (text) => {
    const el = root.querySelector("#mHint");
    if (!el) return;
    el.hidden = !text;
    el.textContent = text || "";
  };

  const paintNow = () => {
    const t = current();
    const a = audio();
    const playing = Boolean(a && !a.paused && !a.ended);
    root.querySelector("#mTitle").textContent = t ? fileBase(t.name) : "还没有音乐";
    root.querySelector("#mSub").textContent = t ? t.name : "点导入添加本地音频";
    root.querySelector("#mDisc").classList.toggle("spin", playing);
    const playBtn = root.querySelector("#mPlay");
    playBtn.disabled = !t;
    playBtn.textContent = playing ? "暂停" : "播放";
    root.querySelector("#mPrev").disabled = library.length < 2;
    root.querySelector("#mNext").disabled = library.length < 2;
    root.querySelector("#mSeek").disabled = !t;
    root.querySelector("#mDur").textContent = fmtTime(t?.duration || a?.duration || 0);
    root.querySelector("#mCount").textContent = `${library.length} 首`;
  };

  const paintTimes = () => {
    const a = audio();
    if (!a || seeking) return;
    const dur = a.duration || current()?.duration || 0;
    const cur = a.currentTime || 0;
    root.querySelector("#mCur").textContent = fmtTime(cur);
    root.querySelector("#mDur").textContent = fmtTime(dur);
    const seek = root.querySelector("#mSeek");
    if (dur > 0) seek.value = String(Math.round((cur / dur) * 1000));
  };

  const paintList = () => {
    const list = root.querySelector("#mList");
    list.innerHTML = library.map((t) => `
      <div class="media-row${t.id === currentId ? " on" : ""}" data-play="${t.id}">
        <div class="media-copy">
          <div class="media-name">${esc(fileBase(t.name))}</div>
          <div class="muted media-file">${esc(t.name)}</div>
        </div>
        <span class="muted media-dur">${fmtTime(t.duration)}</span>
        <button type="button" class="ghost media-del" data-del="${t.id}" title="删除">删除</button>
      </div>`).join("") || `<p class="muted pad">还没有音乐，点导入添加</p>`;
    list.querySelectorAll("[data-play]").forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest("[data-del]")) return;
        loadTrack(el.dataset.play, true);
      };
    });
    list.querySelectorAll("[data-del]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        removeTrack(btn.dataset.del);
      };
    });
  };

  const loadTrack = async (id, autoplay) => {
    const t = library.find((x) => x.id === id);
    if (!t) return;
    currentId = id;
    const a = audio();
    const url = await mediaUrl(id);
    if (!url) {
      setHint("找不到文件，请重新导入");
      return;
    }
    if (a.src !== url) {
      a.src = url;
      a.load();
    }
    paintList();
    paintNow();
    if (autoplay) {
      pauseOtherMedia(a);
      try { await a.play(); } catch {}
    }
    paintNow();
  };

  const step = (dir) => {
    if (!library.length) return;
    const i = Math.max(0, library.findIndex((t) => t.id === currentId));
    const next = library[(i + dir + library.length) % library.length];
    loadTrack(next.id, true);
  };

  const removeTrack = async (id) => {
    const a = audio();
    const was = currentId === id;
    library = library.filter((t) => t.id !== id);
    persist();
    await MediaDB.del(id);
    if (was) {
      a.pause();
      a.removeAttribute("src");
      a.load();
      currentId = library[0]?.id || null;
      if (currentId) loadTrack(currentId, false);
      else {
        paintList();
        paintNow();
        paintTimes();
      }
    } else {
      paintList();
      paintNow();
    }
  };

  const bind = () => {
    const a = audio();
    const pick = root.querySelector("#mPick");
    root.querySelector("#mImport").onclick = () => pick.click();
    pick.onchange = async () => {
      const files = [...pick.files];
      pick.value = "";
      if (!files.length) return;
      setHint("正在导入…");
      const { added, persisted } = await importMediaFiles(files, "audio");
      if (!added.length) {
        setHint("没有可导入的音频");
        return;
      }
      library = [...added, ...library];
      persist();
      if (!currentId) currentId = added[0].id;
      setHint(persisted ? `已导入 ${added.length} 首` : `已导入 ${added.length} 首，本次可能无法长期保存`);
      paintList();
      paintNow();
      if (!audio().src && currentId) await loadTrack(currentId, false);
    };
    root.querySelector("#mPlay").onclick = async () => {
      if (!currentId) return;
      if (a.paused) {
        if (!a.src) await loadTrack(currentId, true);
        else {
          pauseOtherMedia(a);
          try { await a.play(); } catch { setHint("无法播放该格式"); }
        }
      } else a.pause();
      paintNow();
    };
    root.querySelector("#mPrev").onclick = () => step(-1);
    root.querySelector("#mNext").onclick = () => step(1);
    const seek = root.querySelector("#mSeek");
    seek.addEventListener("pointerdown", () => { seeking = true; });
    seek.addEventListener("pointerup", () => { seeking = false; });
    seek.oninput = () => {
      const dur = a.duration || current()?.duration || 0;
      if (dur > 0) a.currentTime = (Number(seek.value) / 1000) * dur;
      root.querySelector("#mCur").textContent = fmtTime(a.currentTime);
    };
    a.ontimeupdate = paintTimes;
    a.onloadedmetadata = () => {
      const t = current();
      if (t && a.duration && Math.abs((t.duration || 0) - a.duration) > 0.5) {
        t.duration = a.duration;
        persist();
        paintList();
      }
      paintTimes();
      paintNow();
    };
    a.onplay = () => { pauseOtherMedia(a); paintNow(); };
    a.onpause = paintNow;
    a.onended = () => (library.length > 1 ? step(1) : paintNow());
    a.onerror = () => setHint("无法播放该文件");
  };

  (async () => {
    shell();
    bind();
    paintList();
    paintNow();
    library = await hydrateMedia(STORE.music);
    currentId = library[0]?.id || null;
    paintList();
    paintNow();
    if (currentId) await loadTrack(currentId, false);
  })();
};
