const CITIES = [
  { name: "上海", lat: 31.23, lon: 121.47 },
  { name: "北京", lat: 39.90, lon: 116.40 },
  { name: "广州", lat: 23.13, lon: 113.26 },
  { name: "深圳", lat: 22.54, lon: 114.06 },
  { name: "杭州", lat: 30.27, lon: 120.15 },
  { name: "成都", lat: 30.67, lon: 104.06 },
  { name: "香港", lat: 22.32, lon: 114.17 },
  { name: "台北", lat: 25.03, lon: 121.56 }
];
const WX = {
  0: "晴", 1: "晴间多云", 2: "多云", 3: "阴", 45: "雾", 48: "雾凇",
  51: "小毛毛雨", 61: "小雨", 63: "中雨", 65: "大雨", 71: "小雪", 80: "阵雨", 95: "雷雨"
};
const wxText = (c) => WX[c] || "多云";

PalmApps.weather = function mountWeather(root) {
  let city = load(STORE.city, CITIES[0]);
  const renderShell = (body) => {
    root.innerHTML = `<div class="pad">
      <div class="row"><select class="field" id="city">${CITIES.map((c) => `<option ${c.name === city.name ? "selected" : ""}>${c.name}</option>`).join("")}</select></div>
      ${body}
    </div>`;
    root.querySelector("#city").onchange = (e) => {
      city = CITIES.find((c) => c.name === e.target.value);
      save(STORE.city, city);
      loadWx();
    };
  };
  const loadWx = async () => {
    renderShell(`<p class="muted" style="margin-top:12px">正在获取 ${city.name} 天气…</p>`);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
      const res = await fetch(url);
      const data = await res.json();
      const days = data.daily.time.map((t, i) => ({
        t, code: data.daily.weather_code[i], max: data.daily.temperature_2m_max[i], min: data.daily.temperature_2m_min[i]
      }));
      renderShell(`
        <div class="wx-now">
          <div class="muted">${city.name} · ${wxText(data.current.weather_code)}</div>
          <div class="wx-temp">${Math.round(data.current.temperature_2m)}°</div>
          <div class="muted">风速 ${Math.round(data.current.wind_speed_10m)} km/h</div>
        </div>
        <div class="wx-days">${days.slice(0, 7).map((d) => {
          const dt = new Date(d.t);
          return `<div class="wx-day"><span>${dt.getMonth() + 1}/${dt.getDate()} ${DOW[dt.getDay()]}</span><span>${wxText(d.code)}</span><span>${Math.round(d.min)}° / ${Math.round(d.max)}°</span></div>`;
        }).join("")}</div>`);
    } catch {
      renderShell(`<p class="muted" style="margin-top:12px">天气服务暂时不可用，请检查网络后重试。</p>`);
    }
  };
  loadWx();
};
