const ICONS = {
  calendar: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#f7f1e8"/><rect x="0" y="0" width="46" height="16" rx="12" fill="#c43a28"/><rect x="0" y="10" width="46" height="8" fill="#c43a28"/><circle cx="12" cy="8" r="2" fill="#f7d7d0"/><circle cx="34" cy="8" r="2" fill="#f7d7d0"/><text x="23" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#c43a28" font-family="Nunito,sans-serif">${new Date().getDate()}</text></svg>`,
  clock: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#efe4d2"/><circle cx="23" cy="23" r="16" fill="#fbf6ee" stroke="#8a6a4a" stroke-width="2"/><circle cx="23" cy="23" r="1.6" fill="#c45c26"/><path d="M23 23 L23 12" stroke="#3a3128" stroke-width="2.2" stroke-linecap="round"/><path d="M23 23 L31 26" stroke="#c45c26" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  stopwatch: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#e8a04a"/><circle cx="23" cy="25" r="13" fill="#fbf6ee"/><circle cx="23" cy="25" r="10.5" fill="none" stroke="#c45c26" stroke-width="1.4"/><rect x="21" y="6" width="4" height="5" rx="1" fill="#fbf6ee"/><circle cx="17" cy="8.5" r="1.6" fill="#fbf6ee"/><circle cx="29" cy="8.5" r="1.6" fill="#fbf6ee"/><path d="M23 25 L23 16" stroke="#3a3128" stroke-width="2" stroke-linecap="round"/><path d="M23 25 L29 28" stroke="#c45c26" stroke-width="1.6" stroke-linecap="round"/><circle cx="23" cy="25" r="1.5" fill="#c45c26"/></svg>`,
  calculator: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#6d635a"/><rect x="8" y="8" width="30" height="10" rx="3" fill="#cfd6c4"/><rect x="8" y="22" width="8" height="7" rx="1.5" fill="#ece4d8"/><rect x="19" y="22" width="8" height="7" rx="1.5" fill="#ece4d8"/><rect x="30" y="22" width="8" height="7" rx="1.5" fill="#e09a4a"/><rect x="8" y="32" width="8" height="7" rx="1.5" fill="#ece4d8"/><rect x="19" y="32" width="8" height="7" rx="1.5" fill="#ece4d8"/><rect x="30" y="32" width="8" height="7" rx="1.5" fill="#e09a4a"/></svg>`,
  draw: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#f3e1b6"/><circle cx="15" cy="17" r="5" fill="#e05b4c"/><circle cx="24" cy="13" r="5" fill="#f0c14a"/><circle cx="33" cy="18" r="5" fill="#5aa96b"/><circle cx="31" cy="28" r="5" fill="#4a86c8"/><circle cx="20" cy="29" r="5" fill="#8e6cc0"/><rect x="21" y="22" width="4" height="16" rx="2" fill="#8a5a32" transform="rotate(-25 23 30)"/></svg>`,
  notes: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#f6e27a"/><rect width="46" height="12" rx="12" fill="#e7c84a"/><rect y="8" width="46" height="6" fill="#e7c84a"/><path d="M12 22h22M12 29h22M12 36h14" stroke="#8a7430" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  photos: `<svg viewBox="0 0 46 46"><defs><clipPath id="palm-icon-photos"><rect x="6" y="10" width="34" height="26" rx="3"/></clipPath></defs><rect width="46" height="46" rx="12" fill="#fff"/><g clip-path="url(#palm-icon-photos)"><rect x="6" y="10" width="34" height="26" fill="#7eb1c9"/><circle cx="15" cy="17" r="2.6" fill="#ffe08a"/><path d="M6 36l8-9 6 6 6-7 14 12H6z" fill="#3d7a4a"/></g></svg>`,
  weather: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#7eb1c9"/><circle cx="18" cy="18" r="8" fill="#f0c14a"/><ellipse cx="27" cy="28" rx="12" ry="8" fill="#f7f1e8"/><ellipse cx="18" cy="29" rx="8" ry="6" fill="#efe6d8"/></svg>`,
  todo: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#7bb37a"/><rect x="10" y="10" width="26" height="26" rx="4" fill="#f7f1e8"/><path d="M16 23l5 5 10-11" fill="none" stroke="#3d7a4a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  stocks: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#2f4a3a"/><path d="M10 32l8-10 6 5 12-14" fill="none" stroke="#8fdf8a" stroke-width="2.6" stroke-linecap="round"/><circle cx="36" cy="13" r="2.4" fill="#8fdf8a"/></svg>`,
  launcher: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#ece2d4"/>${[0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => `<circle cx="${14.7 + x * 8.3}" cy="${14.7 + y * 8.3}" r="3.4" fill="#6a5a4a"/>`)).join("")}</svg>`,
  settings: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#8a8178"/><g transform="translate(23 23)" fill="#f7f1e8">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="-2.4" y="-14.4" width="4.8" height="7.6" rx="2.4" transform="rotate(${a})"/>`).join("")}<circle r="8.2"/><circle r="4.4" fill="#8a8178"/></g></svg>`,
  games: `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#c4a06a"/><path d="M10 18h26l-3 18H13z" fill="#efe0c4"/><path d="M8 14h18l3 4H11z" fill="#d7b07a"/><circle cx="18" cy="28" r="3.2" fill="#e8c85a"/><circle cx="28" cy="28" r="3.2" fill="#2a2428"/></svg>`,
  "hound-fox": `<svg viewBox="0 0 46 46"><rect width="46" height="46" rx="12" fill="#6b4228"/><rect x="8" y="8" width="15" height="15" fill="#8a5a38"/><rect x="23" y="8" width="15" height="15" fill="#5a3420"/><rect x="8" y="23" width="15" height="15" fill="#5a3420"/><rect x="23" y="23" width="15" height="15" fill="#8a5a38"/><circle cx="15.5" cy="15.5" r="4.6" fill="#e8c85a"/><circle cx="30.5" cy="30.5" r="4.6" fill="#1c181c"/></svg>`
};

const APPS = [
  { id: "calendar", name: "日历" },
  { id: "clock", name: "时钟" },
  { id: "stopwatch", name: "秒表" },
  { id: "calculator", name: "计算器" },
  { id: "draw", name: "画画" },
  { id: "notes", name: "笔记" },
  { id: "photos", name: "相册" },
  { id: "weather", name: "天气" },
  { id: "todo", name: "待办事项" },
  { id: "stocks", name: "股票" },
  { id: "games", name: "游戏" },
  { id: "settings", name: "设置" }
];
