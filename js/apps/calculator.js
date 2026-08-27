PalmApps.calculator = function mountCalc(root) {
  let cur = "0", prev = null, op = null, fresh = false;
  const keys = ["C", "±", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "="];
  root.innerHTML = `<div class="calc"><div class="calc-screen"><div class="calc-expr" id="ce"></div><div class="calc-out" id="co">0</div></div><div class="calc-keys" id="ck"></div></div>`;
  const ck = root.querySelector("#ck");
  keys.forEach((k) => {
    const b = document.createElement("button");
    b.textContent = k;
    if (k === "0") b.className = "span2";
    if ("÷×−+".includes(k)) b.className = "op";
    if (k === "=") b.className = "eq";
    ck.appendChild(b);
  });
  const n = (x) => parseFloat(x);
  const calc = (a, b, o) => o === "+" ? a + b : o === "−" ? a - b : o === "×" ? a * b : b === 0 ? "Error" : a / b;
  const show = () => {
    root.querySelector("#co").textContent = cur;
    root.querySelector("#ce").textContent = prev != null && op ? `${prev} ${op}` : "";
  };
  ck.addEventListener("click", (e) => {
    const k = e.target.textContent;
    if (!k) return;
    if (k === "C") { cur = "0"; prev = op = null; }
    else if (k === "±") cur = String(-n(cur));
    else if (k === "%") cur = String(n(cur) / 100);
    else if ("÷×−+".includes(k)) {
      if (prev != null && op && !fresh) {
        const r = calc(n(prev), n(cur), op);
        cur = String(r);
        prev = r === "Error" ? null : r;
      } else prev = n(cur);
      op = k;
      fresh = true;
    } else if (k === "=") {
      if (prev != null && op) { cur = String(calc(n(prev), n(cur), op)); prev = op = null; }
    } else if (k === ".") {
      if (fresh) { cur = "0."; fresh = false; }
      else if (!cur.includes(".")) cur += ".";
    } else {
      cur = (cur === "0" || fresh) ? k : cur + k;
      fresh = false;
    }
    show();
  });
};
