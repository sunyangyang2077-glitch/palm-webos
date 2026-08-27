window.addEventListener("keydown", (e) => {
  if (!os.cards.length) return;
  if (e.key === "Escape") {
    restoreMaximized();
    return;
  }
  if (e.key === "ArrowLeft") focusBy(-1);
  if (e.key === "ArrowRight") focusBy(1);
});
window.addEventListener("resize", () => layout());

renderDock();
bindCardInteractions();
tickClock();
setInterval(tickClock, 1000);
initBattery();
launch("photos");
launch("calendar");
launch("todo");
os.active = os.cards.findIndex((c) => c.id === "calendar");
layout();
