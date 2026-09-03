PalmApps.maps = function mountMaps(root, cardId) {
  const cities = typeof CITIES !== "undefined" ? CITIES : [
    { name: "上海", lat: 31.23, lon: 121.47 },
    { name: "北京", lat: 39.90, lon: 116.40 }
  ];
  let places = load(STORE.places, []);
  let here = load(STORE.mapHere, cities[0]);
  if (!Number.isFinite(Number(here?.lat)) || !Number.isFinite(Number(here?.lon))) here = cities[0];
  let q = "";
  let hint = "";
  let map = null;
  let marker = null;

  const card = () => os.cards.find((c) => c.id === cardId);
  const persistHere = () => save(STORE.mapHere, { name: here.name, lat: here.lat, lon: here.lon });
  const persistPlaces = () => save(STORE.places, places);
  const saved = () => places.some((p) => Math.abs(p.lat - here.lat) < 1e-4 && Math.abs(p.lon - here.lon) < 1e-4);

  const wgsToGcj = (lat, lon) => {
    const out = lon < 72.004 || lon > 137.8347 || lat < 0.8293 || lat > 55.8271;
    if (out) return { lat, lon };
    const a = 6378245;
    const ee = 0.00669342162296594323;
    const tLat = (x, y) => {
      let r = -100 + 2 * x + 3 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
      r += (20 * Math.sin(6 * x * Math.PI) + 20 * Math.sin(2 * x * Math.PI)) * 2 / 3;
      r += (20 * Math.sin(y * Math.PI) + 40 * Math.sin(y / 3 * Math.PI)) * 2 / 3;
      r += (160 * Math.sin(y / 12 * Math.PI) + 320 * Math.sin(y * Math.PI / 30)) * 2 / 3;
      return r;
    };
    const tLon = (x, y) => {
      let r = 300 + x + 2 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
      r += (20 * Math.sin(6 * x * Math.PI) + 20 * Math.sin(2 * x * Math.PI)) * 2 / 3;
      r += (20 * Math.sin(x * Math.PI) + 40 * Math.sin(x / 3 * Math.PI)) * 2 / 3;
      r += (150 * Math.sin(x / 12 * Math.PI) + 300 * Math.sin(x / 30 * Math.PI)) * 2 / 3;
      return r;
    };
    const dLat = tLat(lon - 105, lat - 35);
    const dLon = tLon(lon - 105, lat - 35);
    const rad = lat / 180 * Math.PI;
    let magic = Math.sin(rad);
    magic = 1 - ee * magic * magic;
    const sqrt = Math.sqrt(magic);
    return {
      lat: lat + (dLat * 180) / ((a * (1 - ee)) / (magic * sqrt) * Math.PI),
      lon: lon + (dLon * 180) / (a / sqrt * Math.cos(rad) * Math.PI)
    };
  };

  const viewLL = () => {
    const gcj = wgsToGcj(Number(here.lat), Number(here.lon));
    return [gcj.lat, gcj.lon];
  };

  const setHint = (text) => {
    hint = text || "";
    const el = root.querySelector("#mpHint");
    if (!el) return;
    el.hidden = !hint;
    el.textContent = hint;
  };

  const paintHud = () => {
    const hereEl = root.querySelector(".map-here");
    if (hereEl) hereEl.textContent = here.name || "当前位置";
    const saveBtn = root.querySelector("#mpSave");
    if (saveBtn) {
      saveBtn.textContent = saved() ? "已收藏" : "收藏";
      saveBtn.disabled = saved();
    }
    root.querySelectorAll("[data-city]").forEach((btn) => {
      btn.classList.toggle("on", btn.dataset.city === here.name);
    });
    const box = root.querySelector("#mpPlaces");
    if (!box) return;
    if (!places.length) {
      box.innerHTML = "";
      box.hidden = true;
      return;
    }
    box.hidden = false;
    box.innerHTML = places.map((p) => `<div class="item">
      <button type="button" class="ghost" data-go="${p.id}">${esc(p.name)}</button>
      <span class="grow"></span>
      <button type="button" class="ghost" data-del="${p.id}">删除</button>
    </div>`).join("");
    box.querySelectorAll("[data-go]").forEach((btn) => {
      btn.onclick = () => {
        const p = places.find((x) => x.id === btn.dataset.go);
        if (p) go(p, 15);
      };
    });
    box.querySelectorAll("[data-del]").forEach((btn) => {
      btn.onclick = () => {
        places = places.filter((x) => x.id !== btn.dataset.del);
        persistPlaces();
        paintHud();
      };
    });
  };

  const fitMap = () => {
    if (!map) return;
    map.invalidateSize();
  };

  const go = (spot, zoom = 13) => {
    here = { name: spot.name, lat: Number(spot.lat), lon: Number(spot.lon) };
    persistHere();
    setHint("");
    const ll = viewLL();
    if (map) {
      map.setView(ll, zoom, { animate: true });
      if (marker) marker.setLatLng(ll);
    }
    paintHud();
  };

  root.innerHTML = `<div class="maps">
    <div class="maps-view" id="mapEl"></div>
    <div class="map-hud">
      <form class="map-search" id="mpForm">
        <span class="map-search-ico" aria-hidden="true">
          <svg viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="5.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12.4 12.4L16.2 16.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </span>
        <input class="map-search-q" id="mpQ" placeholder="搜索地点" autocomplete="off" />
        <button type="submit" class="map-search-go" id="mpGo">搜索</button>
      </form>
      <p class="map-hint" id="mpHint" hidden></p>
      <div class="map-cities">
        ${cities.map((c) => `<button type="button" class="map-chip${c.name === here.name ? " on" : ""}" data-city="${esc(c.name)}">${c.name}</button>`).join("")}
        <button type="button" class="map-chip" id="mpLoc">我的位置</button>
      </div>
    </div>
    <div class="map-dock">
      <div class="map-dock-row">
        <span class="grow map-here">${esc(here.name || "当前位置")}</span>
        <button type="button" class="ghost" id="mpSave">收藏</button>
        <button type="button" class="ghost maps-fs" id="mpFs">全屏</button>
      </div>
      <div class="map-places" id="mpPlaces" hidden></div>
    </div>
  </div>`;

  if (typeof L === "undefined") {
    root.querySelector("#mapEl").innerHTML = `<p class="map-fallback">地图组件未能加载</p>`;
    paintHud();
  } else {
    const pin = L.divIcon({
      className: "map-pin",
      html: "<i></i>",
      iconSize: [22, 28],
      iconAnchor: [11, 28]
    });
    map = L.map(root.querySelector("#mapEl"), {
      zoomControl: false,
      attributionControl: true,
      zoomSnap: 0.5
    }).setView(viewLL(), 13);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.tileLayer("https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}", {
      subdomains: "1234",
      maxZoom: 18,
      minZoom: 4,
      attribution: "高德"
    }).addTo(map);
    marker = L.marker(viewLL(), { icon: pin }).addTo(map);
    requestAnimationFrame(fitMap);
    new ResizeObserver(fitMap).observe(root.querySelector(".maps"));
    card()?.el.addEventListener("transitionend", (e) => {
      if (e.propertyName === "width" || e.propertyName === "transform") fitMap();
    });
  }

  paintHud();
  syncWinButtons(card());

  const search = async (e) => {
    e?.preventDefault();
    q = root.querySelector("#mpQ").value.trim();
    if (!q) return;
    const exact = cities.find((c) => c.name === q);
    if (exact) { go(exact, 13); return; }
    const local = cities.find((c) => q.includes(c.name) || c.name.includes(q))
      || places.find((p) => p.name.includes(q));
    setHint("正在搜索…");
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=zh&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, { signal: ctrl.signal });
      const data = await res.json();
      clearTimeout(timer);
      if (data[0]) {
        go({ name: data[0].display_name.split(",")[0], lat: data[0].lat, lon: data[0].lon }, 15);
        return;
      }
      if (local) { go(local, 13); return; }
      setHint("没有找到这个地点");
    } catch {
      clearTimeout(timer);
      if (local) { go(local, 13); return; }
      setHint("搜索暂时不可用，可先点城市或我的位置");
    }
  };

  root.querySelector("#mpForm").onsubmit = search;
  root.querySelectorAll("[data-city]").forEach((btn) => {
    btn.onclick = () => {
      const c = cities.find((x) => x.name === btn.dataset.city);
      if (c) go(c, 13);
    };
  });
  root.querySelector("#mpLoc").onclick = () => {
    if (!navigator.geolocation) { setHint("当前环境不支持定位"); return; }
    setHint("正在定位…");
    navigator.geolocation.getCurrentPosition(
      (pos) => go({ name: "我的位置", lat: pos.coords.latitude, lon: pos.coords.longitude }, 16),
      () => setHint("定位失败，请检查权限")
    );
  };
  root.querySelector("#mpSave").onclick = () => {
    if (saved()) return;
    places.unshift({ id: uid(), name: here.name || "收藏地点", lat: here.lat, lon: here.lon });
    persistPlaces();
    paintHud();
  };
  root.querySelector("#mpFs").onclick = () => {
    toggleMaximize(cardId);
    requestAnimationFrame(fitMap);
    setTimeout(fitMap, 80);
  };
};
