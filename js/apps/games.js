const GAMES = [
  { id: "hound-fox", name: "猎犬与狐狸", src: "games/hound-fox/index.html" }
];

PalmApps.games = function mountGames(root, cardId) {
  const card = () => os.cards.find((c) => c.id === cardId);
  const isMaxed = () => card()?.state === "maximized";

  const showFolder = () => {
    if (isMaxed()) toggleMaximize(cardId);
    root.innerHTML = `<div class="games">
      <div class="games-head">游戏</div>
      <div class="games-grid">
        ${GAMES.map((g) => `<button type="button" class="games-tile" data-game="${g.id}">
          ${ICONS[g.id]}<span>${g.name}</span>
        </button>`).join("")}
      </div>
    </div>`;
    root.querySelectorAll("[data-game]").forEach((btn) => {
      btn.onclick = () => showGame(btn.dataset.game);
    });
  };

  const showGame = (id) => {
    const g = GAMES.find((x) => x.id === id);
    if (!g) return;
    root.innerHTML = `<div class="games games-play">
      <div class="games-bar">
        <button type="button" class="ghost games-back">返回</button>
        <h3>${esc(g.name)}</h3>
        <button type="button" class="ghost games-fs">全屏</button>
      </div>
      <iframe class="games-frame" src="${g.src}" title="${esc(g.name)}" allow="autoplay"></iframe>
    </div>`;
    root.querySelector(".games-back").onclick = showFolder;
    root.querySelector(".games-fs").onclick = () => toggleMaximize(cardId);
    syncWinButtons(card());
  };

  showFolder();
};
