PalmApps.calculator = function mountCalc(root) {
  const MODES = [
    { id: "std", name: "标准" },
    { id: "sci", name: "科学" },
    { id: "prg", name: "程序员" }
  ];
  const STD = [
    { k: "C" }, { k: "pm", l: "±" }, { k: "pct", l: "%" }, { k: "div", l: "÷", cls: "op" },
    { k: "7" }, { k: "8" }, { k: "9" }, { k: "mul", l: "×", cls: "op" },
    { k: "4" }, { k: "5" }, { k: "6" }, { k: "sub", l: "−", cls: "op" },
    { k: "1" }, { k: "2" }, { k: "3" }, { k: "add", l: "+", cls: "op" },
    { k: "0", cls: "span2" }, { k: "dot", l: "." }, { k: "eq", l: "=", cls: "eq" }
  ];
  const SCI = [
    { k: "deg", l: "Deg", cls: "fn" }, { k: "sin", l: "sin", cls: "fn" }, { k: "cos", l: "cos", cls: "fn" }, { k: "tan", l: "tan", cls: "fn" }, { k: "pi", l: "π", cls: "fn" },
    { k: "ln", l: "ln", cls: "fn" }, { k: "log", l: "log", cls: "fn" }, { k: "sqrt", l: "√", cls: "fn" }, { k: "sq", l: "x²", cls: "fn" }, { k: "inv", l: "1/x", cls: "fn" },
    { k: "fact", l: "n!", cls: "fn" }, { k: "pow", l: "xʸ", cls: "op" }, { k: "e", l: "e", cls: "fn" }, { k: "pct", l: "%", cls: "fn" }, { k: "div", l: "÷", cls: "op" },
    { k: "7" }, { k: "8" }, { k: "9" }, { k: "pm", l: "±" }, { k: "mul", l: "×", cls: "op" },
    { k: "4" }, { k: "5" }, { k: "6" }, { k: "dot", l: "." }, { k: "sub", l: "−", cls: "op" },
    { k: "1" }, { k: "2" }, { k: "3" }, { k: "C" }, { k: "add", l: "+", cls: "op" },
    { k: "0", cls: "span2" }, { k: "eq", l: "=", cls: "eq span3" }
  ];
  const PRG = [
    { k: "and", l: "AND", cls: "op" }, { k: "or", l: "OR", cls: "op" }, { k: "xor", l: "XOR", cls: "op" }, { k: "not", l: "NOT", cls: "fn" },
    { k: "lsh", l: "<<", cls: "op" }, { k: "rsh", l: ">>", cls: "op" }, { k: "mod", l: "MOD", cls: "op" }, { k: "div", l: "÷", cls: "op" },
    { k: "D" }, { k: "E" }, { k: "F" }, { k: "mul", l: "×", cls: "op" },
    { k: "A" }, { k: "B" }, { k: "C" }, { k: "sub", l: "−", cls: "op" },
    { k: "7" }, { k: "8" }, { k: "9" }, { k: "add", l: "+", cls: "op" },
    { k: "4" }, { k: "5" }, { k: "6" }, { k: "pm", l: "±" },
    { k: "1" }, { k: "2" }, { k: "3" }, { k: "clr", l: "AC" },
    { k: "0", cls: "span2" }, { k: "eq", l: "=", cls: "eq span2" }
  ];
  const HEX_DIGITS = { A: 10, B: 11, C: 12, D: 13, E: 14, F: 15 };
  const ARITH = new Set(["add", "sub", "mul", "div", "pow", "and", "or", "xor", "lsh", "rsh", "mod"]);

  let mode = "std", deg = true, cur = "0", prev = null, op = null, fresh = false;
  let u = 0, typing = false, base = 10;

  root.innerHTML = `<div class="calc">
    <div class="calc-top">
      <div class="calc-mode-wrap">
        <button class="calc-mode" id="cm" type="button">标准</button>
        <div class="calc-mode-menu" id="cmm" hidden>
          ${MODES.map((m) => `<button type="button" data-mode="${m.id}">${m.name}</button>`).join("")}
        </div>
      </div>
    </div>
    <div class="calc-screen">
      <div class="calc-expr" id="ce"></div>
      <div class="calc-out" id="co">0</div>
    </div>
    <div class="calc-bases" id="cb" hidden>
      <button type="button" data-base="16">HEX</button>
      <button type="button" data-base="10" class="on">DEC</button>
      <button type="button" data-base="8">OCT</button>
      <button type="button" data-base="2">BIN</button>
    </div>
    <div class="calc-keys" id="ck"></div>
  </div>`;

  const ck = root.querySelector("#ck");
  const cm = root.querySelector("#cm");
  const cmm = root.querySelector("#cmm");
  const cb = root.querySelector("#cb");

  const n = (x) => parseFloat(x);
  const rad = (x) => deg ? x * Math.PI / 180 : x;
  const wrap32 = (x) => x >>> 0;
  const signed32 = (x) => x << 0;
  const fact = (x) => {
    if (x < 0 || x !== Math.floor(x) || x > 170) return NaN;
    let r = 1;
    for (let i = 2; i <= x; i++) r *= i;
    return r;
  };
  const fmt = (x) => {
    if (x === "Error" || Number.isNaN(+x) || !Number.isFinite(+x)) return "Error";
    const v = +x;
    const a = Math.abs(v);
    if (a !== 0 && (a >= 1e12 || a < 1e-9)) return v.toExponential(8).replace(/\.?0+e/, "e");
    return String(parseFloat(v.toPrecision(12)));
  };
  const fmtPrg = () => {
    const uns = wrap32(u);
    if (base === 10) return String(signed32(uns));
    if (base === 16) return uns.toString(16).toUpperCase();
    if (base === 8) return uns.toString(8);
    return uns.toString(2);
  };
  const binLabel = (o) => ({ add: "+", sub: "−", mul: "×", div: "÷", pow: "xʸ", and: "AND", or: "OR", xor: "XOR", lsh: "<<", rsh: ">>", mod: "MOD" }[o] || o);
  const apply = (a, b, o) => {
    switch (o) {
      case "add": return a + b;
      case "sub": return a - b;
      case "mul": return a * b;
      case "div": return b === 0 ? NaN : a / b;
      case "pow": return Math.pow(a, b);
      case "and": return wrap32(a) & wrap32(b);
      case "or": return wrap32(a) | wrap32(b);
      case "xor": return wrap32(a) ^ wrap32(b);
      case "lsh": return wrap32(wrap32(a) << (wrap32(b) & 31));
      case "rsh": return wrap32(wrap32(a) >>> (wrap32(b) & 31));
      case "mod": return wrap32(b) === 0 ? NaN : wrap32(a) % wrap32(b);
      default: return b;
    }
  };
  const show = () => {
    if (mode === "prg") {
      root.querySelector("#co").textContent = fmtPrg();
      root.querySelector("#ce").textContent = prev != null && op ? `${wrap32(prev).toString(base).toUpperCase()} ${binLabel(op)}` : `DEC ${signed32(u)}`;
      return;
    }
    root.querySelector("#co").textContent = cur;
    root.querySelector("#ce").textContent = prev != null && op ? `${fmt(prev)} ${binLabel(op)}` : "";
  };
  const reset = () => {
    cur = "0";
    prev = op = null;
    fresh = false;
    u = 0;
    typing = false;
  };
  const setDegBtn = () => {
    const b = ck.querySelector('[data-k="deg"]');
    if (b) b.textContent = deg ? "Deg" : "Rad";
  };
  const digitOk = (d) => {
    if (d in HEX_DIGITS) return base > HEX_DIGITS[d];
    return Number(d) < base;
  };
  const renderKeys = () => {
    const layout = mode === "sci" ? SCI : mode === "prg" ? PRG : STD;
    ck.className = `calc-keys ${mode}`;
    ck.innerHTML = "";
    layout.forEach((key) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.k = key.k;
      b.textContent = key.l || key.k;
      if (key.cls) b.className = key.cls;
      ck.appendChild(b);
    });
    cb.hidden = mode !== "prg";
    setDegBtn();
    syncPrgDigits();
  };
  const syncPrgDigits = () => {
    if (mode !== "prg") return;
    ck.querySelectorAll("button[data-k]").forEach((b) => {
      const k = b.dataset.k;
      if (/^[0-9A-F]$/.test(k)) b.disabled = !digitOk(k);
    });
    cb.querySelectorAll("[data-base]").forEach((b) => b.classList.toggle("on", Number(b.dataset.base) === base));
  };
  const finishBin = () => {
    if (prev == null || !op || fresh) return;
    const r = apply(n(prev), n(cur), op);
    cur = fmt(r);
    prev = Number.isFinite(r) ? r : null;
  };
  const unary = (fn) => {
    const r = fn(n(cur));
    cur = fmt(r);
    fresh = true;
  };
  const pressStd = (k) => {
    if (k === "C") reset();
    else if (k === "pm") cur = fmt(-n(cur));
    else if (k === "pct") cur = fmt(n(cur) / 100);
    else if (k === "pi") { cur = fmt(Math.PI); fresh = true; }
    else if (k === "e") { cur = fmt(Math.E); fresh = true; }
    else if (k === "sin") unary((x) => Math.sin(rad(x)));
    else if (k === "cos") unary((x) => Math.cos(rad(x)));
    else if (k === "tan") unary((x) => Math.tan(rad(x)));
    else if (k === "ln") unary((x) => x <= 0 ? NaN : Math.log(x));
    else if (k === "log") unary((x) => x <= 0 ? NaN : Math.log10(x));
    else if (k === "sqrt") unary((x) => x < 0 ? NaN : Math.sqrt(x));
    else if (k === "sq") unary((x) => x * x);
    else if (k === "inv") unary((x) => x === 0 ? NaN : 1 / x);
    else if (k === "fact") unary(fact);
    else if (k === "deg") { deg = !deg; setDegBtn(); }
    else if (ARITH.has(k)) {
      if (prev != null && op && !fresh) finishBin();
      else prev = n(cur);
      op = k;
      fresh = true;
    } else if (k === "eq") {
      if (prev != null && op) {
        cur = fmt(apply(n(prev), n(cur), op));
        prev = op = null;
        fresh = true;
      }
    } else if (k === "dot") {
      if (fresh) { cur = "0."; fresh = false; }
      else if (!cur.includes(".")) cur += ".";
    } else if (/^[0-9]$/.test(k)) {
      cur = (cur === "0" || fresh || cur === "Error") ? k : cur + k;
      fresh = false;
    }
  };
  const pressPrg = (k) => {
    if (k === "clr") reset();
    else if (k === "not") { u = wrap32(~u); typing = false; fresh = true; }
    else if (k === "pm") { u = wrap32(-signed32(u)); typing = false; }
    else if (ARITH.has(k)) {
      if (prev != null && op && !fresh) {
        const r = apply(prev, u, op);
        u = Number.isFinite(r) ? wrap32(r) : 0;
        prev = Number.isFinite(r) ? u : null;
      } else prev = u;
      op = k;
      fresh = true;
      typing = false;
    } else if (k === "eq") {
      if (prev != null && op) {
        const r = apply(prev, u, op);
        u = Number.isFinite(r) ? wrap32(r) : 0;
        prev = op = null;
        fresh = true;
        typing = false;
      }
    } else if (/^[0-9A-F]$/.test(k) && digitOk(k)) {
      const d = k in HEX_DIGITS ? HEX_DIGITS[k] : Number(k);
      u = typing && !fresh ? wrap32(wrap32(u) * base + d) : d;
      typing = true;
      fresh = false;
    }
  };

  const setMode = (id) => {
    mode = id;
    base = 10;
    deg = true;
    cm.textContent = MODES.find((m) => m.id === id).name;
    cmm.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === id));
    cmm.hidden = true;
    reset();
    renderKeys();
    show();
  };

  cm.addEventListener("click", (e) => {
    e.stopPropagation();
    cmm.hidden = !cmm.hidden;
  });
  cmm.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode]");
    if (b) setMode(b.dataset.mode);
  });
  root.addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".calc-mode-wrap")) cmm.hidden = true;
  });
  cb.addEventListener("click", (e) => {
    const b = e.target.closest("[data-base]");
    if (!b) return;
    base = Number(b.dataset.base);
    syncPrgDigits();
    show();
  });
  ck.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-k]");
    if (!b || b.disabled) return;
    if (mode === "prg") pressPrg(b.dataset.k);
    else pressStd(b.dataset.k);
    show();
  });

  setMode("std");
};
