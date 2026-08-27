PalmApps.clock = function mountClock(root) {
  const marks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30) * Math.PI / 180;
    const x1 = 110 + Math.sin(a) * 78;
    const y1 = 110 - Math.cos(a) * 78;
    const x2 = 110 + Math.sin(a) * (i % 3 === 0 ? 66 : 72);
    const y2 = 110 - Math.cos(a) * (i % 3 === 0 ? 66 : 72);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8a6a4a" stroke-width="${i % 3 === 0 ? 3 : 1.5}" stroke-linecap="round"/>`;
  }).join("");

  root.innerHTML = `
    <div class="clock-app">
      <svg class="clock-face" viewBox="0 0 220 220">
        <circle cx="110" cy="110" r="104" fill="#fbf6ee" stroke="#c4b094" stroke-width="6"/>
        ${marks}
        <g class="clock-hands">
          <line class="hand hour" x1="110" y1="110" x2="110" y2="52" stroke="#3a3128" stroke-width="6" stroke-linecap="round"/>
          <line class="hand minute" x1="110" y1="110" x2="110" y2="36" stroke="#5a4a3a" stroke-width="4" stroke-linecap="round"/>
          <line class="hand second" x1="110" y1="122" x2="110" y2="28" stroke="#c45c26" stroke-width="2" stroke-linecap="round"/>
          <circle cx="110" cy="110" r="6" fill="#c45c26"/>
        </g>
      </svg>
      <div class="clock-digital" id="clockDigital">00:00:00</div>
      <div class="clock-date muted" id="clockDate"></div>
    </div>`;

  const hour = root.querySelector(".hand.hour");
  const minute = root.querySelector(".hand.minute");
  const second = root.querySelector(".hand.second");
  const digital = root.querySelector("#clockDigital");
  const dateEl = root.querySelector("#clockDate");

  const tick = () => {
    if (!root.isConnected) {
      clearInterval(timer);
      return;
    }
    const n = new Date();
    const ms = n.getMilliseconds();
    const s = n.getSeconds() + ms / 1000;
    const m = n.getMinutes() + s / 60;
    const h = (n.getHours() % 12) + m / 60;
    hour.setAttribute("transform", `rotate(${h * 30} 110 110)`);
    minute.setAttribute("transform", `rotate(${m * 6} 110 110)`);
    second.setAttribute("transform", `rotate(${s * 6} 110 110)`);
    digital.textContent =
      `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}:${String(n.getSeconds()).padStart(2, "0")}`;
    dateEl.textContent = `${n.getFullYear()}年${n.getMonth() + 1}月${n.getDate()}日 ${WEEK[n.getDay()]}`;
  };
  const timer = setInterval(tick, 200);
  tick();
};
