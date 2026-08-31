(() => {
  const SIZE = 8;
  const FRAME = 0.072;
  const FOX_DIRS = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
  const HOUND_DIRS = [
    [-1, 1],
    [1, 1],
  ];

  const boardEl = document.getElementById("board");
  const statusEl = document.getElementById("status");
  const restartBtn = document.getElementById("restartBtn");
  const canvas = document.getElementById("art");
  const stack = document.getElementById("stack");
  const ctx = canvas.getContext("2d");

  const LIGHT = [131, 83, 52];
  const DARK = [103, 57, 34];
  const FRAME_FILL = [40, 26, 16];

  const state = {
    hounds: [],
    fox: null,
    turn: "hounds",
    selected: -1,
    over: null,
    busy: false,
  };

  const HOUND_SLIDE_MS = 320;
  const FOX_AI_DEPTH = 3;
  let slide = null;
  let noise = null;
  let viewW = 0;
  let audioCtx = null;

  const key = (r, c) => `${r},${c}`;
  const TAU = Math.PI * 2;

  function easeOutCubic(t) {
    return 1 - (1 - t) ** 3;
  }

  function houndDrawPos(h, i) {
    if (!slide || slide.i !== i) return h;
    const t = Math.min(1, (performance.now() - slide.start) / slide.duration);
    const e = easeOutCubic(t);
    const hop = Math.sin(t * Math.PI) * 0.14;
    return {
      r: slide.fromR + (slide.toR - slide.fromR) * e - hop,
      c: slide.fromC + (slide.toC - slide.fromC) * e,
    };
  }

  function mulberry32(seed) {
    let a = seed | 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rgb(c, a = 1) {
    return a === 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  }

  function shade(c, k) {
    return [
      Math.max(0, Math.min(255, Math.round(c[0] * k))),
      Math.max(0, Math.min(255, Math.round(c[1] * k))),
      Math.max(0, Math.min(255, Math.round(c[2] * k))),
    ];
  }

  function makeNoise() {
    const n = document.createElement("canvas");
    n.width = n.height = 256;
    const nctx = n.getContext("2d");
    const img = nctx.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 40;
    }
    nctx.putImageData(img, 0, 0);
    return n;
  }

  function lightAt(nx, ny) {
    const fall = 1.28 - nx * 0.18 - ny * 0.72;
    const beam = Math.exp(-((nx * 0.45 + ny * 0.7 - 0.38) ** 2) / 0.2);
    return Math.max(0.32, Math.min(1.22, fall * 0.78 + beam * 0.38));
  }

  function occupiedSet(hounds = state.hounds, fox = state.fox) {
    const set = new Set(hounds.map((h) => key(h.r, h.c)));
    if (fox) set.add(key(fox.r, fox.c));
    return set;
  }

  function inBounds(r, c) {
    return r >= 0 && r < SIZE && c >= 0 && c < SIZE;
  }

  function genMoves(piece, dirs, hounds, fox) {
    const blocked = occupiedSet(hounds, fox);
    const moves = [];
    for (const [dr, dc] of dirs) {
      const r = piece.r + dr;
      const c = piece.c + dc;
      if (inBounds(r, c) && !blocked.has(key(r, c))) moves.push({ r, c });
    }
    return moves;
  }

  function houndMoves(hounds, fox, index) {
    return genMoves(hounds[index], HOUND_DIRS, hounds, fox);
  }

  function allHoundMoves(hounds, fox) {
    const list = [];
    hounds.forEach((_, i) => {
      for (const dest of houndMoves(hounds, fox, i)) list.push({ i, dest });
    });
    return list;
  }

  function foxMoves(hounds, fox) {
    return genMoves(fox, FOX_DIRS, hounds, fox);
  }

  function cloneSide(hounds, fox) {
    return { hounds: hounds.map((h) => ({ ...h })), fox: { ...fox } };
  }

  function evaluate(hounds, fox) {
    if (fox.c === 0) return 10000;
    const fMoves = foxMoves(hounds, fox);
    if (fMoves.length === 0) return -10000;
    const minHoundC = Math.min(...hounds.map((h) => h.c));
    const escapedGap = fox.c < minHoundC ? 90 : 0;
    const towardHome = (7 - fox.c) * 36;
    const mobility = fMoves.length * 14;
    const leftOptions = fMoves.filter((m) => m.c < fox.c).length * 22;
    const center = 8 - Math.abs(fox.r - 3.5) * 2;
    let wall = 0;
    for (const h of hounds) {
      const dr = Math.abs(h.r - fox.r);
      const dc = h.c - fox.c;
      if (dc >= 0 && dc <= 2 && dr <= 2) wall += 6;
    }
    return towardHome + mobility + leftOptions + escapedGap + center - wall;
  }

  function minimax(hounds, fox, depth, maximizing, alpha, beta) {
    if (fox.c === 0) return 10000 - (5 - depth);
    const fMoves = foxMoves(hounds, fox);
    if (fMoves.length === 0) return -10000 + (5 - depth);
    if (depth === 0) return evaluate(hounds, fox);

    if (maximizing) {
      let best = -Infinity;
      for (const dest of fMoves) {
        const next = cloneSide(hounds, fox);
        next.fox = dest;
        const score = minimax(next.hounds, next.fox, depth - 1, false, alpha, beta);
        best = Math.max(best, score);
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
      return best;
    }

    const hMoves = allHoundMoves(hounds, fox);
    if (hMoves.length === 0) return minimax(hounds, fox, depth - 1, true, alpha, beta);
    let best = Infinity;
    for (const move of hMoves) {
      const next = cloneSide(hounds, fox);
      next.hounds[move.i] = move.dest;
      const score = minimax(next.hounds, next.fox, depth - 1, true, alpha, beta);
      best = Math.min(best, score);
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }

  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function playTone(freq, dur, type, vol, slideTo) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playWood(freq, dur, vol) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime;
    const n = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < n; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = 1.1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(t);
    playTone(freq * 0.7, dur * 1.3, "triangle", vol * 0.28);
  }

  const sfx = {
    select() {
      playWood(620, 0.05, 0.18);
    },
    houndMove() {
      playWood(240, 0.09, 0.32);
    },
    foxMove() {
      playWood(140, 0.12, 0.28);
      playTone(110, 0.16, "sine", 0.06, 80);
    },
    win() {
      playTone(523, 0.16, "triangle", 0.12);
      window.setTimeout(() => playTone(659, 0.16, "triangle", 0.12), 90);
      window.setTimeout(() => playTone(784, 0.28, "triangle", 0.14), 180);
    },
    lose() {
      playTone(220, 0.22, "sawtooth", 0.07, 140);
      window.setTimeout(() => playTone(165, 0.32, "triangle", 0.08, 90), 140);
    },
  };

  function pickFoxMove() {
    const depth = FOX_AI_DEPTH;
    const options = foxMoves(state.hounds, state.fox);
    if (!options.length) return null;
    let best = options[0];
    let bestScore = -Infinity;
    for (const dest of options) {
      const next = cloneSide(state.hounds, state.fox);
      next.fox = dest;
      const score = minimax(next.hounds, next.fox, depth, false, -Infinity, Infinity);
      if (score + Math.random() * 2 > bestScore) {
        bestScore = score;
        best = dest;
      }
    }
    return best;
  }

  function innerRect() {
    const pad = viewW * FRAME;
    return { x: pad, y: pad, s: viewW - pad * 2 };
  }

  function cellBox(r, c) {
    const { x, y, s } = innerRect();
    const cs = s / SIZE;
    return { x: x + c * cs, y: y + r * cs, s: cs };
  }

  function drawCrown(cx, cy, size, lit) {
    const k = size * 0.34;
    ctx.save();
    ctx.translate(cx, cy + size * 0.04);
    ctx.fillStyle = rgb([110, 48, 32], 0.42 * Math.max(0.7, lit));
    ctx.beginPath();
    ctx.moveTo(-k, k * 0.55);
    ctx.lineTo(-k * 0.72, -k * 0.55);
    ctx.lineTo(-k * 0.18, k * 0.18);
    ctx.lineTo(0, -k * 0.72);
    ctx.lineTo(k * 0.18, k * 0.18);
    ctx.lineTo(k * 0.72, -k * 0.55);
    ctx.lineTo(k, k * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-k * 0.95, k * 0.5, k * 1.9, k * 0.18);
    ctx.restore();
  }

  function drawPiece(r, c, kind, selected, mark) {
    const box = cellBox(r, c);
    const cx = box.x + box.s * 0.5;
    const cy = box.y + box.s * 0.46;
    const rad = box.s * 0.36;
    const depth = rad * 0.2;
    const lit = lightAt((c + 0.5) / 8, (r + 0.5) / 8);
    const hound = kind === "hound";

    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${0.5 * Math.min(1, lit + 0.25)})`;
    ctx.beginPath();
    ctx.ellipse(cx + rad * 0.2, cy + rad * 0.5, rad * 0.92, rad * 0.52, 0, 0, TAU);
    ctx.fill();

    const side = hound ? shade([152, 112, 46], 0.75 * lit + 0.12) : shade([10, 9, 12], 0.75);
    ctx.fillStyle = rgb(side);
    ctx.beginPath();
    ctx.ellipse(cx, cy + depth, rad, rad * 0.98, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - rad, cy);
    ctx.lineTo(cx - rad, cy + depth);
    ctx.ellipse(cx, cy + depth, rad, rad * 0.98, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();

    const top = hound ? shade([231, 210, 119], 0.78 + lit * 0.28) : shade([36, 35, 40], 0.85 + lit * 0.15);
    const g = ctx.createRadialGradient(cx - rad * 0.28, cy - rad * 0.32, rad * 0.08, cx, cy, rad);
    if (hound) {
      g.addColorStop(0, rgb(shade([245, 228, 150], 0.9 + lit * 0.12)));
      g.addColorStop(0.55, rgb(top));
      g.addColorStop(1, rgb(shade([168, 124, 48], lit)));
    } else {
      g.addColorStop(0, rgb([58, 58, 62]));
      g.addColorStop(0.55, rgb(top));
      g.addColorStop(1, rgb([8, 8, 10]));
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rad, rad * 0.98, 0, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = hound ? rgb([120, 82, 28], 0.45) : rgb([210, 210, 215], 0.16);
    ctx.lineWidth = Math.max(1.2, rad * 0.045);
    for (const t of [0.38, 0.58, 0.78]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad * t, rad * t * 0.98, 0, 0, TAU);
      ctx.stroke();
    }

    if (selected) {
      ctx.strokeStyle = "rgba(250, 220, 120, 0.85)";
      ctx.lineWidth = Math.max(2, rad * 0.08);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad * 1.08, rad * 1.06, 0, 0, TAU);
      ctx.stroke();
    }

    if (mark === "lose") {
      ctx.strokeStyle = "#f4f4f4";
      ctx.lineWidth = Math.max(3, rad * 0.16);
      ctx.lineCap = "round";
      const m = rad * 0.42;
      ctx.beginPath();
      ctx.moveTo(cx - m, cy - m);
      ctx.lineTo(cx + m, cy + m);
      ctx.moveTo(cx + m, cy - m);
      ctx.lineTo(cx - m, cy + m);
      ctx.stroke();
    } else if (mark === "win") {
      ctx.strokeStyle = "#f3e179";
      ctx.lineWidth = Math.max(3.5, rad * 0.18);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx - rad * 0.42, cy + rad * 0.02);
      ctx.lineTo(cx - rad * 0.08, cy + rad * 0.38);
      ctx.lineTo(cx + rad * 0.48, cy - rad * 0.36);
      ctx.stroke();
    }
    ctx.restore();
  }

  function paint() {
    if (!viewW) return;
    const w = viewW;
    ctx.clearRect(0, 0, w, w);

    ctx.fillStyle = rgb([12, 10, 14]);
    ctx.fillRect(0, 0, w, w);

    const outer = w * 0.012;
    const frameGrad = ctx.createLinearGradient(0, 0, w, w);
    frameGrad.addColorStop(0, rgb([58, 38, 22]));
    frameGrad.addColorStop(0.45, rgb(FRAME_FILL));
    frameGrad.addColorStop(1, rgb([22, 14, 10]));
    ctx.fillStyle = frameGrad;
    ctx.beginPath();
    ctx.roundRect(outer, outer, w - outer * 2, w - outer * 2, w * 0.012);
    ctx.fill();

    ctx.strokeStyle = "rgba(90, 62, 38, 0.55)";
    ctx.lineWidth = Math.max(1, w * 0.004);
    ctx.stroke();

    const { x: ix, y: iy, s } = innerRect();
    ctx.save();
    ctx.beginPath();
    ctx.rect(ix, iy, s, s);
    ctx.clip();

    const cs = s / SIZE;
    for (let r = 0; r < SIZE; r += 1) {
      for (let c = 0; c < SIZE; c += 1) {
        const dark = (r + c) % 2 === 1;
        const rnd = mulberry32(r * 73 + c * 19 + 11);
        const jitter = 0.92 + rnd() * 0.16;
        const lit = lightAt((c + 0.5) / 8, (r + 0.5) / 8) * jitter;
        const base = dark ? DARK : LIGHT;
        ctx.fillStyle = rgb(shade(base, lit));
        ctx.fillRect(ix + c * cs, iy + r * cs, cs + 0.5, cs + 0.5);

        ctx.globalAlpha = 0.16;
        ctx.drawImage(noise, (c * 37) % 180, (r * 53) % 180, 80, 80, ix + c * cs, iy + r * cs, cs, cs);
        ctx.globalAlpha = 1;

        ctx.strokeStyle = rgb([20, 10, 6], 0.18 + rnd() * 0.16);
        ctx.lineWidth = 1;
        for (let i = 0; i < 7; i += 1) {
          const y0 = iy + r * cs + cs * (0.1 + rnd() * 0.8);
          const x0 = ix + c * cs + cs * rnd() * 0.3;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x0 + cs * (0.28 + rnd() * 0.55), y0 + (rnd() - 0.5) * 1.6);
          ctx.stroke();
        }

        ctx.fillStyle = rgb([18, 10, 6], 0.28);
        for (let i = 0; i < 4; i += 1) {
          ctx.beginPath();
          ctx.arc(ix + c * cs + rnd() * cs, iy + r * cs + rnd() * cs, 0.6 + rnd() * 1.6, 0, TAU);
          ctx.fill();
        }
      }
    }

    ctx.strokeStyle = "rgba(18, 8, 4, 0.55)";
    ctx.lineWidth = Math.max(1.5, s * 0.005);
    ctx.beginPath();
    ctx.moveTo(ix + s * 0.5, iy + s * 0.03);
    ctx.lineTo(ix + s * 0.5, iy + s * 0.97);
    ctx.stroke();

    for (let r = 1; r < SIZE; r += 2) {
      const box = cellBox(r, 0);
      drawCrown(box.x + box.s / 2, box.y + box.s / 2, box.s, lightAt(0.06, (r + 0.5) / 8));
    }

    const legal = new Set(legalForSelected().map((m) => key(m.r, m.c)));
    for (const k of legal) {
      const [rr, cc] = k.split(",").map(Number);
      const box = cellBox(rr, cc);
      ctx.fillStyle = "rgba(245, 220, 130, 0.8)";
      ctx.beginPath();
      ctx.arc(box.x + box.s / 2, box.y + box.s / 2, box.s * 0.09, 0, TAU);
      ctx.fill();
    }

    state.hounds.forEach((h, i) => {
      const pos = houndDrawPos(h, i);
      drawPiece(pos.r, pos.c, "hound", state.selected === i && !slide, null);
    });
    if (state.fox) {
      drawPiece(state.fox.r, state.fox.c, "fox", false, state.over);
    }

    const beam = ctx.createLinearGradient(ix + s * 0.15, iy, ix + s * 0.7, iy + s);
    beam.addColorStop(0, "rgba(255, 228, 170, 0.08)");
    beam.addColorStop(0.22, "rgba(255, 236, 190, 0.2)");
    beam.addColorStop(0.48, "rgba(255, 220, 160, 0.05)");
    beam.addColorStop(0.7, "rgba(0,0,0,0.08)");
    beam.addColorStop(1, "rgba(0, 0, 0, 0.38)");
    ctx.fillStyle = beam;
    ctx.fillRect(ix, iy, s, s);
    ctx.restore();

    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = Math.max(2, w * 0.007);
    ctx.strokeRect(ix - 1, iy - 1, s + 2, s + 2);
  }

  function fitCanvas() {
    const rect = stack.getBoundingClientRect();
    viewW = rect.width;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  }

  function reset() {
    state.hounds = [
      { r: 1, c: 0 },
      { r: 3, c: 0 },
      { r: 5, c: 0 },
      { r: 7, c: 0 },
    ];
    const rows = [1, 3, 5, 7];
    state.fox = { r: rows[Math.floor(Math.random() * rows.length)], c: 6 };
    state.turn = "hounds";
    state.selected = -1;
    state.over = null;
    state.busy = false;
    slide = null;
    render();
    setStatus("点选黄棋，拦住狐狸逃向左列王冠格");
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function legalForSelected() {
    if (state.selected < 0) return [];
    return houndMoves(state.hounds, state.fox, state.selected);
  }

  function pieceAt(r, c) {
    const hi = state.hounds.findIndex((h) => h.r === r && h.c === c);
    if (hi >= 0) return { type: "hound", index: hi };
    if (state.fox && state.fox.r === r && state.fox.c === c) return { type: "fox" };
    return null;
  }

  function endGame(result) {
    state.over = result;
    state.turn = "done";
    state.selected = -1;
    render();
    if (result === "win") {
      setStatus("围住了 · 狐狸无路可走");
      sfx.win();
    } else {
      setStatus("逃走了 · 狐狸踏进王冠格");
      sfx.lose();
    }
  }

  function afterHoundMove() {
    if (foxMoves(state.hounds, state.fox).length === 0) {
      endGame("win");
      return;
    }
    state.turn = "fox";
    state.selected = -1;
    state.busy = true;
    render();
    setStatus("狐狸正在找路…");
    window.setTimeout(() => {
      const dest = pickFoxMove();
      if (!dest) {
        endGame("win");
        return;
      }
      state.fox = dest;
      sfx.foxMove();
      if (state.fox.c === 0) {
        endGame("lose");
        return;
      }
      if (foxMoves(state.hounds, state.fox).length === 0) {
        endGame("win");
        return;
      }
      state.turn = "hounds";
      state.busy = false;
      if (allHoundMoves(state.hounds, state.fox).length === 0) {
        setStatus("猎犬已无棋可走，狐狸继续跑");
        window.setTimeout(afterHoundMove, 420);
        return;
      }
      render();
      setStatus("轮到猎犬");
    }, 380);
  }

  function onCellClick(r, c) {
    if (state.over || state.busy || state.turn !== "hounds") return;
    const sitting = pieceAt(r, c);
    if (sitting?.type === "hound") {
      state.selected = sitting.index;
      render();
      setStatus("点亮的格子可以落子");
      sfx.select();
      return;
    }
    const hit = legalForSelected().find((m) => m.r === r && m.c === c);
    if (!hit) {
      state.selected = -1;
      render();
      return;
    }
    const i = state.selected;
    const from = state.hounds[i];
    state.selected = -1;
    state.busy = true;
    slide = {
      i,
      fromR: from.r,
      fromC: from.c,
      toR: r,
      toC: c,
      start: performance.now(),
      duration: HOUND_SLIDE_MS,
    };
    render();
    sfx.houndMove();
    requestAnimationFrame(tickSlide);
  }

  function tickSlide() {
    if (!slide) return;
    paint();
    const t = (performance.now() - slide.start) / slide.duration;
    if (t < 1) {
      requestAnimationFrame(tickSlide);
      return;
    }
    const done = slide;
    slide = null;
    state.hounds[done.i] = { r: done.toR, c: done.toC };
    afterHoundMove();
  }

  function render() {
    const legal = new Set(legalForSelected().map((m) => key(m.r, m.c)));
    boardEl.innerHTML = "";
    for (let r = 0; r < SIZE; r += 1) {
      for (let c = 0; c < SIZE; c += 1) {
        const cell = document.createElement("div");
        const dark = (r + c) % 2 === 1;
        cell.className = `cell${dark ? " playable" : ""}`;
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        cell.setAttribute("role", "button");
        cell.setAttribute("aria-label", `格子 ${r + 1} 行 ${c + 1} 列`);
        if (legal.has(key(r, c))) cell.classList.add("legal");
        cell.addEventListener("click", () => onCellClick(r, c));
        boardEl.appendChild(cell);
      }
    }
    paint();
  }

  noise = makeNoise();
  document.addEventListener("pointerdown", () => ensureAudio(), { once: false });
  restartBtn.addEventListener("click", reset);
  window.addEventListener("resize", fitCanvas);
  new ResizeObserver(fitCanvas).observe(stack);
  reset();
  fitCanvas();
})();
