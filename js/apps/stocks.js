const TICKERS = [
  { s: "AAPL", n: "苹果" }, { s: "TSLA", n: "特斯拉" }, { s: "NVDA", n: "英伟达" },
  { s: "BABA", n: "阿里巴巴" }, { s: "0700.HK", n: "腾讯" }, { s: "600519.SS", n: "贵州茅台" }
];
const NAME_MAP = {
  "苹果": "AAPL", "特斯拉": "TSLA", "微软": "MSFT", "谷歌": "GOOGL", "英伟达": "NVDA",
  "阿里": "BABA", "阿里巴巴": "BABA", "腾讯": "0700.HK", "茅台": "600519.SS",
  "贵州茅台": "600519.SS", "五粮液": "000858.SZ"
};

function mockSeries(symbol) {
  let h = 0;
  for (let i = 0; i < symbol.length; i++) h = (h * 33 + symbol.charCodeAt(i)) | 0;
  const rnd = (i) => {
    h = (h * 1664525 + 1013904223 + i) | 0;
    return ((h >>> 0) % 1000) / 1000;
  };
  const base = 40 + (Math.abs(h) % 400);
  const closes = [];
  let p = base;
  for (let i = 0; i < 30; i++) {
    p = Math.max(1, p * (1 + (rnd(i) - 0.48) * 0.04));
    closes.push(+p.toFixed(2));
  }
  return { symbol, name: symbol, price: closes.at(-1), prev: closes.at(-2), closes, demo: true };
}

async function fetchQuote(symbol) {
  const endpoints = [
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1mo`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent("https://query1.finance.yahoo.com/v8/finance/chart/" + symbol + "?interval=1d&range=1mo")}`
  ];
  for (const url of endpoints) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(t);
      if (!res.ok) continue;
      const json = await res.json();
      const r = json.chart.result[0];
      const closes = (r.indicators.quote[0].close || []).filter((x) => x != null);
      const meta = r.meta;
      if (!closes.length) continue;
      return {
        symbol,
        name: meta.shortName || symbol,
        price: meta.regularMarketPrice || closes.at(-1),
        prev: meta.chartPreviousClose || closes.at(-2),
        closes,
        demo: false
      };
    } catch {}
  }
  return mockSeries(symbol);
}

PalmApps.stocks = function mountStocks(root) {
  let watch = load(STORE.watch, ["AAPL", "0700.HK", "600519.SS"]);
  let current = "AAPL";
  const drawChart = (canvas, closes) => {
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.clientWidth * devicePixelRatio;
    canvas.height = 140 * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    const W = canvas.clientWidth, H = 140;
    ctx.clearRect(0, 0, W, H);
    const min = Math.min(...closes), max = Math.max(...closes);
    const up = closes.at(-1) >= closes[0];
    ctx.beginPath();
    closes.forEach((p, i) => {
      const x = (i / (closes.length - 1)) * (W - 8) + 4;
      const y = 10 + (1 - (p - min) / (max - min || 1)) * (H - 24);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.strokeStyle = up ? "#c0392b" : "#1e8a4c";
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  const paint = async (symbol) => {
    current = symbol;
    root.innerHTML = `<div class="pad">
      <div class="row"><input class="field" id="q" placeholder="代码或名称，如 AAPL / 茅台" /><button class="accent-btn" id="go">查询</button></div>
      <div class="chip-row">${TICKERS.map((t) => `<button class="chip" data-s="${t.s}">${t.n}</button>`).join("")}</div>
      <p class="muted">正在获取 ${esc(symbol)} …</p>
    </div>`;
    const data = await fetchQuote(symbol);
    if (current !== symbol) return;
    const chg = data.price - data.prev;
    const pct = data.prev ? (chg / data.prev) * 100 : 0;
    const cls = chg >= 0 ? "up" : "down";
    root.innerHTML = `<div class="pad">
      <div class="row"><input class="field" id="q" placeholder="代码或名称，如 AAPL / 茅台" /><button class="accent-btn" id="go">查询</button></div>
      <div class="chip-row">${TICKERS.map((t) => `<button class="chip" data-s="${t.s}">${t.n}</button>`).join("")}</div>
      <div class="quote">
        <div class="muted">${esc(data.name)} · ${esc(data.symbol)}${data.demo ? " · 演示行情" : ""}</div>
        <div class="px ${cls}">${Number(data.price).toFixed(2)}</div>
        <div class="${cls}">${chg >= 0 ? "+" : ""}${chg.toFixed(2)} (${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%)</div>
      </div>
      <canvas id="spark" style="width:100%;height:140px"></canvas>
      <div class="row" style="margin:8px 0"><button class="accent-btn" id="fav">${watch.includes(symbol) ? "移出自选" : "加入自选"}</button></div>
      <ul class="watch">${watch.map((s) => `<li data-s="${s}"><span>${esc(s)}</span><span class="muted">查看</span></li>`).join("")}</ul>
    </div>`;
    drawChart(root.querySelector("#spark"), data.closes);
    bind();
    root.querySelector("#fav").onclick = () => {
      if (watch.includes(symbol)) watch = watch.filter((x) => x !== symbol);
      else watch.unshift(symbol);
      save(STORE.watch, watch);
      paint(symbol);
    };
  };
  const resolve = (raw) => NAME_MAP[raw.trim()] || raw.trim().toUpperCase();
  const bind = () => {
    const go = () => {
      const v = root.querySelector("#q").value.trim();
      if (v) paint(resolve(v));
    };
    root.querySelector("#go").onclick = go;
    root.querySelector("#q").onkeydown = (e) => { if (e.key === "Enter") go(); };
    root.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => paint(b.dataset.s));
  };
  paint(current);
};
