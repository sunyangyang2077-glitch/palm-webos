const TICKERS = [
  { s: "AAPL", n: "苹果" }, { s: "TSLA", n: "特斯拉" }, { s: "NVDA", n: "英伟达" },
  { s: "BABA", n: "阿里巴巴" }, { s: "0700.HK", n: "腾讯" }, { s: "600519.SS", n: "贵州茅台" }
];
const NAME_MAP = {
  "苹果": "AAPL", "特斯拉": "TSLA", "微软": "MSFT", "谷歌": "GOOGL", "英伟达": "NVDA",
  "阿里": "BABA", "阿里巴巴": "BABA", "腾讯": "0700.HK", "茅台": "600519.SS",
  "贵州茅台": "600519.SS", "五粮液": "000858.SZ"
};

function mockSeries(symbol, price, prev) {
  let h = 0;
  for (let i = 0; i < symbol.length; i++) h = (h * 33 + symbol.charCodeAt(i)) | 0;
  const rnd = (i) => {
    h = (h * 1664525 + 1013904223 + i) | 0;
    return ((h >>> 0) % 1000) / 1000;
  };
  const base = price || 40 + (Math.abs(h) % 400);
  const closes = [];
  let p = prev || base * 0.97;
  for (let i = 0; i < 29; i++) {
    p = Math.max(1, p * (1 + (rnd(i) - 0.48) * 0.04));
    closes.push(+p.toFixed(2));
  }
  closes.push(+Number(base).toFixed(2));
  return closes;
}

const loadScript = (url) => new Promise((resolve, reject) => {
  const script = document.createElement("script");
  script.charset = "gb2312";
  script.src = url;
  script.onload = () => { script.remove(); resolve(); };
  script.onerror = () => { script.remove(); reject(new Error("net")); };
  document.head.appendChild(script);
});

const quoteListCode = (hit, symbol) => {
  const full = String(hit?.full || "").toLowerCase();
  const code = String(hit?.code || "").toLowerCase();
  if (/^(sh|sz|hk)\d/.test(full)) return full;
  if (/^(sh|sz|hk)\d/.test(code)) return code;
  if (/^\d{5}$/.test(code)) return `hk${code.padStart(5, "0")}`;
  if (/^\d{6}\.SS$/i.test(symbol)) return `sh${symbol.slice(0, 6)}`;
  if (/^\d{6}\.SZ$/i.test(symbol)) return `sz${symbol.slice(0, 6)}`;
  if (/^\d+\.HK$/i.test(symbol)) return `hk${symbol.replace(/\D/g, "").padStart(5, "0")}`;
  if (/^\d{6}$/.test(symbol)) return symbol.startsWith("6") ? `sh${symbol}` : `sz${symbol}`;
  const sym = String(hit?.symbol || symbol || code).toUpperCase().replace(/\.(SS|SZ|HK)$/i, "").replace(/-/g, "");
  return `us${sym.split(".")[0]}`;
};

const decodeGbk = (buf) => {
  try {
    return new TextDecoder("gbk").decode(buf);
  } catch {
    return new TextDecoder().decode(buf);
  }
};

const parseGtimgQuote = (text, listCode) => {
  const key = listCode.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = text.match(new RegExp(`v_${key}="([^"]*)"`, "i"));
  if (!m) return null;
  const p = m[1].split("~");
  const price = +p[3];
  const prev = +p[4];
  if (!price) return null;
  return { name: p[1] || listCode, price, prev: prev || price, source: "gtimg" };
};

async function fetchGtimgQuote(listCode) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 7000);
  try {
    const res = await fetch(`https://qt.gtimg.cn/q=${encodeURIComponent(listCode)}`, { signal: ctrl.signal });
    if (!res.ok) return null;
    const text = decodeGbk(await res.arrayBuffer());
    return parseGtimgQuote(text, listCode);
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

const yahooFromHit = (hit) => {
  const full = String(hit.full || "").toLowerCase();
  const code = String(hit.code || hit.symbol || "").toUpperCase();
  if (full.startsWith("sh")) return `${hit.code}.SS`;
  if (full.startsWith("sz")) return `${hit.code}.SZ`;
  if (full.startsWith("hk")) return `${String(hit.code).replace(/^0+/, "")}.HK`;
  return code.replace(/\./g, "-").toUpperCase();
};

const parseSuggest = (raw) => {
  if (!raw) return [];
  const seen = new Set();
  return raw.split(";").map((row) => row.trim()).filter(Boolean).map((row) => {
    const p = row.split(",");
    return {
      name: p[0] || "",
      code: p[2] || "",
      full: p[3] || p[2] || "",
      market: p[1] || "",
      symbol: yahooFromHit({ code: p[2], full: p[3] })
    };
  }).filter((hit) => {
    if (!hit.code || seen.has(hit.full || hit.code)) return false;
    seen.add(hit.full || hit.code);
    return true;
  });
};

async function searchOnline(query) {
  const key = String(query || "").trim();
  if (!key) return [];
  const url = `https://suggest3.sinajs.cn/suggest/type=11,12,13,14,15,41,42&key=${encodeURIComponent(key)}`;
  try {
    window.suggestvalue = "";
    await loadScript(url);
    return parseSuggest(window.suggestvalue).slice(0, 8);
  } catch {
    return [];
  }
}

async function fetchYahooChart(symbol) {
  const target = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1mo`;
  const urls = [
    target,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(target)}`,
    `https://corsproxy.io/?${encodeURIComponent(target)}`
  ];
  for (const url of urls) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 7000);
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(t);
      if (!res.ok) continue;
      const json = await res.json();
      const r = json.chart?.result?.[0];
      const closes = (r?.indicators?.quote?.[0]?.close || []).filter((x) => x != null);
      if (!closes.length) continue;
      const meta = r.meta || {};
      return {
        name: meta.shortName || symbol,
        price: meta.regularMarketPrice || closes.at(-1),
        prev: meta.chartPreviousClose || closes.at(-2),
        closes,
        source: "yahoo"
      };
    } catch {}
  }
  return null;
}

async function fetchQuote(input) {
  const symbol = typeof input === "string" ? input : input.symbol;
  const hit = typeof input === "object" ? input : null;
  const listCode = quoteListCode(hit || {}, symbol);
  const yahoo = symbol.includes(".") || /^[A-Z]{1,5}$/.test(symbol) ? symbol : yahooFromHit(hit || { code: symbol, full: listCode });

  const [quote, chart] = await Promise.all([
    fetchGtimgQuote(listCode),
    fetchYahooChart(yahoo)
  ]);

  if (quote || chart) {
    const price = quote?.price ?? chart?.price;
    const prev = quote?.prev ?? chart?.prev ?? price;
    const closes = chart?.closes?.length ? chart.closes : mockSeries(yahoo, price, prev);
    if (closes.length && price != null) closes[closes.length - 1] = +Number(price).toFixed(2);
    return {
      symbol: yahoo,
      name: quote?.name || chart?.name || hit?.name || symbol,
      price,
      prev,
      closes,
      demo: !quote && !chart,
      remote: Boolean(quote || chart)
    };
  }

  const demo = mockSeries(yahoo);
  return {
    symbol: yahoo,
    name: hit?.name || symbol,
    price: demo.at(-1),
    prev: demo.at(-2),
    closes: demo,
    demo: true,
    remote: false
  };
}

PalmApps.stocks = function mountStocks(root) {
  let watch = load(STORE.watch, ["AAPL", "0700.HK", "600519.SS"]);
  let current = "AAPL";
  let q = "";
  let hint = "";
  let searching = false;
  let results = [];

  const resolveLocal = (raw) => {
    const key = String(raw || "").trim();
    if (!key) return null;
    if (NAME_MAP[key]) return { symbol: NAME_MAP[key], name: key, local: true };
    const upper = key.toUpperCase();
    const hit = TICKERS.find((t) => t.s === upper || t.n === key);
    if (hit) return { symbol: hit.s, name: hit.n, local: true };
    if (/^\d{6}$/.test(key)) return { symbol: key.startsWith("6") ? `${key}.SS` : `${key}.SZ`, name: key, local: true };
    if (/^[A-Z]{1,5}(\.[A-Z]{1,2})?$/.test(upper) || /^\d+\.HK$/i.test(key)) {
      return { symbol: upper.replace(/(\d+)\.HK/i, (_, n) => `${n.padStart(4, "0")}.HK`), name: key, local: true };
    }
    return null;
  };

  const drawChart = (canvas, closes) => {
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.clientWidth * devicePixelRatio;
    canvas.height = 140 * devicePixelRatio;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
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

  const setHint = (text) => {
    hint = text || "";
    const el = root.querySelector("#stkHint");
    if (!el) return;
    el.hidden = !hint;
    el.textContent = hint;
  };

  const bindSearch = () => {
    const input = root.querySelector("#q");
    const go = () => searchNow();
    root.querySelector("#go").onclick = go;
    if (input) {
      input.value = q;
      input.onkeydown = (e) => { if (e.key === "Enter") go(); };
    }
    root.querySelectorAll("[data-s]").forEach((b) => {
      b.onclick = () => paint(b.dataset.s);
    });
    root.querySelectorAll(".stk-row").forEach((btn) => {
      btn.onclick = () => paint({
        symbol: btn.dataset.symbol,
        name: btn.dataset.name,
        code: btn.dataset.code,
        full: btn.dataset.full
      });
    });
  };

  const paintLoading = (label) => {
    root.innerHTML = `<div class="pad stocks">
      <div class="row stk-search">
        <input class="field" id="q" placeholder="代码或名称，如 AAPL / 茅台" autocomplete="off" />
        <button class="accent-btn" id="go">${searching ? "查询中" : "搜索"}</button>
      </div>
      <p class="stk-hint" id="stkHint"${hint ? "" : " hidden"}>${esc(hint)}</p>
      <div class="chip-row">${TICKERS.map((t) => `<button class="chip" data-s="${t.s}">${t.n}</button>`).join("")}</div>
      <p class="muted pad">正在获取 ${esc(label)} …</p>
      ${results.length ? `<div class="stk-results">${results.map((hit) => resultRow(hit)).join("")}</div>` : ""}
      <ul class="watch">${watch.map((s) => `<li data-s="${s}"><span>${esc(s)}</span><span class="muted">查看</span></li>`).join("")}</ul>
    </div>`;
    bindSearch();
  };

  const resultRow = (hit) => `<button type="button" class="stk-row" data-symbol="${esc(hit.symbol)}" data-name="${esc(hit.name)}" data-code="${esc(hit.code || "")}" data-full="${esc(hit.full || "")}">
    <span class="stk-row-top"><span>${esc(hit.name)}</span>${hit.remote === false ? "" : `<span class="stk-badge">网络</span>`}</span>
    <span class="muted">${esc(hit.symbol)}${hit.full ? ` · ${esc(hit.full)}` : ""}</span>
  </button>`;

  const paintResults = () => {
    root.innerHTML = `<div class="pad stocks">
      <div class="row stk-search">
        <input class="field" id="q" placeholder="代码或名称，如 AAPL / 茅台" autocomplete="off" />
        <button class="accent-btn" id="go">${searching ? "查询中" : "搜索"}</button>
      </div>
      <p class="stk-hint" id="stkHint"${hint ? "" : " hidden"}>${esc(hint)}</p>
      <div class="chip-row">${TICKERS.map((t) => `<button class="chip" data-s="${t.s}">${t.n}</button>`).join("")}</div>
      <div class="stk-results">${results.map((hit) => resultRow(hit)).join("")}</div>
      <ul class="watch">${watch.map((s) => `<li data-s="${s}"><span>${esc(s)}</span><span class="muted">查看</span></li>`).join("")}</ul>
    </div>`;
    bindSearch();
  };

  const searchNow = async () => {
    const input = root.querySelector("#q");
    q = (input ? input.value : q).trim();
    if (input) input.value = q;
    if (!q) {
      results = [];
      setHint("");
      paintResults();
      return;
    }
    const local = resolveLocal(q);
    searching = true;
    setHint("正在联网搜索…");
    paintLoading(q);
    const net = await searchOnline(q);
    searching = false;
    const seen = new Set();
    results = [];
    if (local) {
      results.push({ ...local, symbol: local.symbol, remote: false });
      seen.add(local.symbol);
    }
    net.forEach((hit) => {
      if (!seen.has(hit.symbol)) {
        results.push({ ...hit, remote: true });
        seen.add(hit.symbol);
      }
    });
    if (results.length === 1) {
      paint(results[0]);
      return;
    }
    setHint(results.length ? `找到 ${results.length} 条，点选查看` : "没有找到，换个代码或名称试试");
    paintResults();
  };

  const paint = async (input) => {
    const hit = typeof input === "object" ? input : { symbol: input, name: input };
    const symbol = hit.symbol || hit;
    current = symbol;
    q = hit.name && hit.name !== symbol ? hit.name : q;
    paintLoading(hit.name || symbol);
    const data = await fetchQuote(hit);
    if (current !== symbol) return;
    const chg = data.price - data.prev;
    const pct = data.prev ? (chg / data.prev) * 100 : 0;
    const cls = chg >= 0 ? "up" : "down";
    const tag = data.demo ? "演示行情" : (data.remote ? "网络" : "本地");
    root.innerHTML = `<div class="pad stocks">
      <div class="row stk-search">
        <input class="field" id="q" placeholder="代码或名称，也可联网搜索" autocomplete="off" value="${esc(q || symbol)}" />
        <button class="accent-btn" id="go">搜索</button>
      </div>
      <p class="stk-hint" id="stkHint" hidden></p>
      <div class="chip-row">${TICKERS.map((t) => `<button class="chip" data-s="${t.s}">${t.n}</button>`).join("")}</div>
      <div class="quote">
        <div class="muted">${esc(data.name)} · ${esc(data.symbol)} · ${tag}</div>
        <div class="px ${cls}">${Number(data.price).toFixed(2)}</div>
        <div class="${cls}">${chg >= 0 ? "+" : ""}${chg.toFixed(2)} (${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%)</div>
      </div>
      <canvas id="spark" style="width:100%;height:140px"></canvas>
      <div class="row" style="margin:8px 0"><button class="accent-btn" id="fav">${watch.includes(symbol) ? "移出自选" : "加入自选"}</button></div>
      <ul class="watch">${watch.map((s) => `<li data-s="${s}"><span>${esc(s)}</span><span class="muted">查看</span></li>`).join("")}</ul>
    </div>`;
    drawChart(root.querySelector("#spark"), data.closes);
    bindSearch();
    root.querySelector("#fav").onclick = () => {
      if (watch.includes(symbol)) watch = watch.filter((x) => x !== symbol);
      else watch.unshift(symbol);
      save(STORE.watch, watch);
      paint(hit);
    };
  };

  paint(current);
};
