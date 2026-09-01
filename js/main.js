window.addEventListener("keydown", (e) => {
  if (isLocked()) return;
  if (e.key === "Escape" && closeLauncher()) return;
  if (!os.cards.length) return;
  if (e.key === "Escape") {
    restoreMaximized();
    return;
  }
  if (e.key === "ArrowLeft") focusBy(-1);
  if (e.key === "ArrowRight") focusBy(1);
});
window.addEventListener("resize", () => layout());

applyTheme(load(STORE.theme, "warm"));
paintStatusMode();
bindStatusMode();
renderDock();
bindCardInteractions();
tickClock();
setInterval(tickClock, 1000);
initBattery();
restoreSession();
initLock();
