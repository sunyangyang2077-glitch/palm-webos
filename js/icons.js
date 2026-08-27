const ICONS = {
  calendar: `<svg viewBox="0 0 46 46"><defs><linearGradient id="gcal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f06a4a"/><stop offset="1" stop-color="#c43a28"/></linearGradient></defs><rect x="4" y="7" width="38" height="35" rx="8" fill="#f7f1e8"/><rect x="4" y="7" width="38" height="13" rx="8" fill="url(#gcal)"/><rect x="4" y="14" width="38" height="6" fill="url(#gcal)"/><circle cx="14" cy="11" r="2.1" fill="#f7d7d0"/><circle cx="32" cy="11" r="2.1" fill="#f7d7d0"/><text x="23" y="36" text-anchor="middle" font-size="14" font-weight="800" fill="#c43a28" font-family="Nunito,sans-serif">${new Date().getDate()}</text></svg>`,
  calculator: `<svg viewBox="0 0 46 46"><rect x="6" y="3" width="34" height="40" rx="8" fill="#6d635a"/><rect x="10" y="8" width="26" height="10" rx="3" fill="#cfd6c4"/><rect x="11" y="22" width="7" height="6" rx="1.5" fill="#ece4d8"/><rect x="20" y="22" width="7" height="6" rx="1.5" fill="#ece4d8"/><rect x="29" y="22" width="7" height="6" rx="1.5" fill="#e09a4a"/><rect x="11" y="30" width="7" height="6" rx="1.5" fill="#ece4d8"/><rect x="20" y="30" width="7" height="6" rx="1.5" fill="#ece4d8"/><rect x="29" y="30" width="7" height="6" rx="1.5" fill="#e09a4a"/></svg>`,
  draw: `<svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="18" fill="#f3e1b6"/><circle cx="15" cy="18" r="5" fill="#e05b4c"/><circle cx="24" cy="14" r="5" fill="#f0c14a"/><circle cx="32" cy="20" r="5" fill="#5aa96b"/><circle cx="30" cy="29" r="5" fill="#4a86c8"/><circle cx="20" cy="30" r="5" fill="#8e6cc0"/><rect x="21" y="22" width="4" height="16" rx="2" fill="#8a5a32" transform="rotate(-25 23 30)"/></svg>`,
  notes: `<svg viewBox="0 0 46 46"><rect x="8" y="5" width="30" height="36" rx="4" fill="#f6e27a"/><rect x="8" y="5" width="30" height="8" fill="#e7c84a"/><path d="M14 20h18M14 26h18M14 32h12" stroke="#8a7430" stroke-width="2" stroke-linecap="round"/></svg>`,
  photos: `<svg viewBox="0 0 46 46"><rect x="8" y="12" width="26" height="22" rx="3" fill="#efe6d6" transform="rotate(-8 21 23)"/><rect x="12" y="10" width="26" height="24" rx="3" fill="#fff"/><rect x="15" y="13" width="20" height="14" fill="#7eb1c9"/><circle cx="20" cy="18" r="2" fill="#ffe08a"/><path d="M15 27l5-5 4 4 3-3 8 8H15z" fill="#3d7a4a"/></svg>`,
  weather: `<svg viewBox="0 0 46 46"><circle cx="18" cy="18" r="8" fill="#f0c14a"/><ellipse cx="26" cy="27" rx="12" ry="8" fill="#f7f1e8"/><ellipse cx="18" cy="28" rx="8" ry="6" fill="#efe6d8"/></svg>`,
  todo: `<svg viewBox="0 0 46 46"><rect x="8" y="6" width="30" height="34" rx="6" fill="#7bb37a"/><rect x="12" y="12" width="22" height="24" rx="3" fill="#f7f1e8"/><path d="M16 20l4 4 8-9" fill="none" stroke="#3d7a4a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  stocks: `<svg viewBox="0 0 46 46"><rect x="6" y="6" width="34" height="34" rx="8" fill="#2f4a3a"/><path d="M12 30l6-8 5 4 9-12" fill="none" stroke="#8fdf8a" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="14" r="2.2" fill="#8fdf8a"/></svg>`
};

const APPS = [
  { id: "calendar", name: "日历" },
  { id: "calculator", name: "计算器" },
  { id: "draw", name: "画画" },
  { id: "notes", name: "笔记" },
  { id: "photos", name: "相册" },
  { id: "weather", name: "天气" },
  { id: "todo", name: "待办事项" },
  { id: "stocks", name: "股票" }
];
