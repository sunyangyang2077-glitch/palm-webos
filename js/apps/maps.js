PalmApps.maps = function mountMaps(root) {
  const cities = typeof CITIES !== "undefined" ? CITIES : [
    { name: "上海", lat: 31.23, lon: 121.47 },
    { name: "北京", lat: 39.90, lon: 116.40 }
  ];
  let places = load(STORE.places, []);
  let here = load(STORE.mapHere, cities[0]);
  let q = "";
  let hint = "";

  const persistHere = () => save(STORE.mapHere, { name: here.name, lat: here.lat, lon: here.lon });
  const persistPlaces = () => save(STORE.places, places);
  const span = 0.04;
  const embedSrc = () => {
    const { lat, lon } = here;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${lon - span},${lat - span},${lon + span},${lat + span}&layer=mapnik&marker=${lat},${lon}`;
  };
  const go = (spot) => {
    here = { name: spot.name, lat: Number(spot.lat), lon: Number(spot.lon) };
    persistHere();
    hint = "";
    paint();
  };
  const saved = () => places.some((p) => Math.abs(p.lat - here.lat) < 1e-4 && Math.abs(p.lon - here.lon) < 1e-4);

  const paint = () => {
    root.innerHTML = `<div class="maps">
      <div class="pad">
        <div class="row">
          <input class="field" id="mpQ" placeholder="搜索地点" />
          <button type="button" class="accent-btn" id="mpGo">搜索</button>
        </div>
        ${hint ? `<p class="muted" style="margin-top:8px">${esc(hint)}</p>` : ""}
        <div class="map-cities">
          ${cities.map((c) => `<button type="button" class="map-chip${c.name === here.name ? " on" : ""}" data-city="${esc(c.name)}">${c.name}</button>`).join("")}
          <button type="button" class="map-chip" id="mpLoc">我的位置</button>
        </div>
      </div>
      <iframe class="maps-frame" title="地图" src="${embedSrc()}"></iframe>
      <div class="pad map-foot">
        <div class="row">
          <span class="grow map-here">${esc(here.name || "当前位置")}</span>
          <button type="button" class="ghost" id="mpSave">${saved() ? "已收藏" : "收藏"}</button>
        </div>
        ${places.length ? `<div class="map-places">${places.map((p) => `<div class="item">
          <button type="button" class="ghost" data-go="${p.id}">${esc(p.name)}</button>
          <span class="grow"></span>
          <button type="button" class="ghost" data-del="${p.id}">删除</button>
        </div>`).join("")}</div>` : `<p class="muted">收藏的地点会列在这里</p>`}
      </div>
    </div>`;

    root.querySelector("#mpQ").value = q;
    const search = async () => {
      q = root.querySelector("#mpQ").value.trim();
      if (!q) return;
      hint = "正在搜索…";
      paint();
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
        const res = await fetch(url);
        const data = await res.json();
        if (!data[0]) { hint = "没有找到这个地点"; paint(); return; }
        go({ name: data[0].display_name.split(",")[0], lat: data[0].lat, lon: data[0].lon });
      } catch {
        hint = "搜索暂时不可用，可先点城市或我的位置";
        paint();
      }
    };
    root.querySelector("#mpGo").onclick = search;
    root.querySelector("#mpQ").onkeydown = (e) => { if (e.key === "Enter") search(); };
    root.querySelectorAll("[data-city]").forEach((btn) => {
      btn.onclick = () => {
        const c = cities.find((x) => x.name === btn.dataset.city);
        if (c) go(c);
      };
    });
    root.querySelector("#mpLoc").onclick = () => {
      if (!navigator.geolocation) { hint = "当前环境不支持定位"; paint(); return; }
      hint = "正在定位…";
      paint();
      navigator.geolocation.getCurrentPosition(
        (pos) => go({ name: "我的位置", lat: pos.coords.latitude, lon: pos.coords.longitude }),
        () => { hint = "定位失败，请检查权限"; paint(); }
      );
    };
    root.querySelector("#mpSave").onclick = () => {
      if (saved()) return;
      places.unshift({ id: uid(), name: here.name || "收藏地点", lat: here.lat, lon: here.lon });
      persistPlaces();
      paint();
    };
    root.querySelectorAll("[data-go]").forEach((btn) => {
      btn.onclick = () => {
        const p = places.find((x) => x.id === btn.dataset.go);
        if (p) go(p);
      };
    });
    root.querySelectorAll("[data-del]").forEach((btn) => {
      btn.onclick = () => {
        places = places.filter((x) => x.id !== btn.dataset.del);
        persistPlaces();
        paint();
      };
    });
  };

  paint();
};
