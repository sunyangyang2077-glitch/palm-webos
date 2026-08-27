const THEME_SWATCH = {
  warm: "linear-gradient(180deg,#d7c6b0,#a89074)",
  ocean: "linear-gradient(180deg,#7eafc4,#3d738c)",
  forest: "linear-gradient(180deg,#8fa886,#557352)",
  dusk: "linear-gradient(180deg,#8a7398,#544060)"
};

PalmApps.settings = function mountSettings(root) {
  const paint = () => {
    const theme = load(STORE.theme, "warm");
    const hasPin = Boolean(currentPin());
    root.innerHTML = `<div class="pad settings">
      <div class="settings-block">
        <h3>外观</h3>
        <div class="theme-grid">
          ${THEMES.map((t) => `<button class="theme-card${t.id === theme ? " on" : ""}" data-theme="${t.id}">
            <span class="theme-swatch" style="background:${THEME_SWATCH[t.id]}"></span>
            <span>${t.name}</span>
          </button>`).join("")}
        </div>
      </div>
      <div class="settings-block">
        <h3>锁屏密码</h3>
        <p class="muted">${hasPin ? "已设置 6 位数字密码" : "尚未设置，锁屏时会引导你设定"}</p>
        <div class="pin-row">
          ${hasPin ? `<input class="field" id="pinOld" type="password" inputmode="numeric" maxlength="6" placeholder="当前密码" autocomplete="off" />` : ""}
          <input class="field" id="pinNew" type="password" inputmode="numeric" maxlength="6" placeholder="新的 6 位密码" autocomplete="off" />
          <input class="field" id="pinNew2" type="password" inputmode="numeric" maxlength="6" placeholder="再输入一次" autocomplete="off" />
          <p class="muted" id="pinMsg"></p>
          <div class="row">
            <button class="accent-btn" id="pinSave">保存密码</button>
            ${hasPin ? `<button class="ghost" id="pinClear">清除密码</button>` : ""}
          </div>
        </div>
      </div>
    </div>`;
    root.querySelectorAll("[data-theme]").forEach((btn) => {
      btn.onclick = () => {
        applyTheme(btn.dataset.theme);
        paint();
      };
    });
    const digits = (el) => (el?.value || "").replace(/\D/g, "").slice(0, 6);
    root.querySelectorAll("#pinOld, #pinNew, #pinNew2").forEach((el) => {
      el.addEventListener("input", () => { el.value = digits(el); });
    });
    const msg = (text) => { root.querySelector("#pinMsg").textContent = text; };
    root.querySelector("#pinSave").onclick = () => {
      const oldEl = root.querySelector("#pinOld");
      const a = digits(root.querySelector("#pinNew"));
      const b = digits(root.querySelector("#pinNew2"));
      if (hasPin && digits(oldEl) !== currentPin()) return msg("当前密码不正确");
      if (!/^\d{6}$/.test(a)) return msg("请输入 6 位数字");
      if (a !== b) return msg("两次输入不一致");
      save(STORE.pin, a);
      msg("已保存");
      paint();
    };
    const clearBtn = root.querySelector("#pinClear");
    if (clearBtn) {
      clearBtn.onclick = () => {
        const oldEl = root.querySelector("#pinOld");
        if (digits(oldEl) !== currentPin()) return msg("请输入当前密码再清除");
        save(STORE.pin, "");
        msg("已清除");
        paint();
      };
    }
  };
  paint();
};
