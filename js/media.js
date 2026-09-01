const MediaDB = (() => {
  const NAME = "palm.media";
  const STORE_NAME = "blobs";
  const mem = new Map();
  let p = null;

  const open = () => {
    if (p) return p;
    p = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("no-idb"));
        return;
      }
      const req = indexedDB.open(NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE_NAME)) req.result.createObjectStore(STORE_NAME);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return p;
  };

  const put = async (id, blob) => {
    try {
      const db = await open();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(blob, id);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
      mem.delete(id);
      return true;
    } catch {
      mem.set(id, blob);
      return false;
    }
  };

  const get = async (id) => {
    if (mem.has(id)) return mem.get(id);
    try {
      const db = await open();
      return await new Promise((resolve, reject) => {
        const req = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  };

  const del = async (id) => {
    mem.delete(id);
    dropMediaUrl(id);
    try {
      const db = await open();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch {}
  };

  return { put, get, del };
})();

const mediaUrls = new Map();

function dropMediaUrl(id) {
  const url = mediaUrls.get(id);
  if (!url) return;
  URL.revokeObjectURL(url);
  mediaUrls.delete(id);
}

async function mediaUrl(id) {
  if (mediaUrls.has(id)) return mediaUrls.get(id);
  const blob = await MediaDB.get(id);
  if (!blob) return "";
  const url = URL.createObjectURL(blob);
  mediaUrls.set(id, url);
  return url;
}

function isAudioFile(file) {
  return file.type.startsWith("audio/") || /\.(mp3|m4a|aac|wav|ogg|flac|oga)$/i.test(file.name);
}

function isVideoFile(file) {
  return file.type.startsWith("video/") || /\.(mp4|m4v|webm|mov|mkv|ogv)$/i.test(file.name);
}

function fileBase(name) {
  return String(name || "未命名").replace(/\.[^.]+$/, "") || "未命名";
}

function fmtTime(s) {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}

function mediaDuration(file, kind) {
  return new Promise((resolve) => {
    const el = document.createElement(kind === "video" ? "video" : "audio");
    const url = URL.createObjectURL(file);
    let settled = false;
    const done = (d) => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(d) && d > 0 ? d : 0);
    };
    el.preload = "metadata";
    el.onloadedmetadata = () => done(el.duration);
    el.onerror = () => done(0);
    setTimeout(() => done(el.duration || 0), 4000);
    el.src = url;
  });
}

async function hydrateMedia(key) {
  const list = load(key, []);
  const kept = [];
  for (const item of list) {
    if (item?.id && await MediaDB.get(item.id)) kept.push(item);
  }
  if (kept.length !== list.length) save(key, kept);
  return kept;
}

async function importMediaFiles(files, kind) {
  const check = kind === "video" ? isVideoFile : isAudioFile;
  const added = [];
  let persisted = true;
  for (const file of files) {
    if (!check(file)) continue;
    const id = uid();
    const ok = await MediaDB.put(id, file);
    if (!ok) persisted = false;
    const duration = await mediaDuration(file, kind);
    added.push({
      id,
      name: file.name,
      type: file.type || kind,
      size: file.size,
      duration
    });
  }
  return { added, persisted };
}

function captureVideoPoster(src) {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    let settled = false;
    const done = (data) => {
      if (settled) return;
      settled = true;
      v.removeAttribute("src");
      try { v.load(); } catch {}
      resolve(data || "");
    };
    v.addEventListener("seeked", () => {
      try {
        const vw = v.videoWidth || 16;
        const vh = v.videoHeight || 9;
        const w = 320;
        const h = Math.max(1, Math.round(w * vh / vw));
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        c.getContext("2d").drawImage(v, 0, 0, w, h);
        done(c.toDataURL("image/jpeg", 0.68));
      } catch {
        done("");
      }
    }, { once: true });
    v.onloadedmetadata = () => {
      const t = Math.min(1, (v.duration || 0) * 0.12) || 0.05;
      try { v.currentTime = t; } catch { try { v.currentTime = 0; } catch { done(""); } }
    };
    v.onerror = () => done("");
    setTimeout(() => done(""), 5000);
    v.src = src;
  });
}

function pauseOtherMedia(keep) {
  document.querySelectorAll("audio, video").forEach((el) => {
    if (el !== keep) el.pause();
  });
}
