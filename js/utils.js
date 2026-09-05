const WEEK = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
const DOW = ["日", "一", "二", "三", "四", "五", "六"];
const STORE = {
  notes: "palm.notes",
  todos: "palm.todos",
  assets: "palm.assets",
  books: "palm.books",
  events: "palm.events",
  drawing: "palm.drawing",
  watch: "palm.watch",
  city: "palm.city",
  photos: "palm.photos",
  music: "palm.music",
  videos: "palm.videos",
  session: "palm.session",
  theme: "palm.theme",
  pin: "palm.pin",
  mode: "palm.mode",
  modeActive: "palm.modeActive",
  layout: "palm.layout",
  places: "palm.places",
  mapHere: "palm.mapHere",
  health: "palm.health",
  reading: "palm.reading",
  chengyu: "palm.chengyu",
  periodic: "palm.periodic"
};

const THEMES = [
  { id: "warm", name: "暖沙" },
  { id: "ocean", name: "海湾" },
  { id: "forest", name: "竹影" },
  { id: "dusk", name: "暮紫" }
];

const MODES = [
  { id: "life", name: "生活" },
  { id: "work", name: "工作" },
  { id: "study", name: "学习" },
  { id: "travel", name: "旅行" }
];

const PalmApps = {};

const load = (k, fallback) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};
const uid = () => Math.random().toString(36).slice(2, 9);
const fmtDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
}[c]));
