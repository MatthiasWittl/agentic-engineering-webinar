"use strict";

const FINALE_PALETTES = [
  ["#ffd98a", "#ffc857", "#fff3c4"],
  ["#ff8c42", "#ff6b6b", "#ffd166"],
  ["#8ef0c0", "#4fd1a5", "#d9ffe9"],
  ["#e8ecf5", "#c9d3e8", "#ffffff"],
];

const FINALE_COUNTDOWN_MS = 3000;
const FINALE_END_MS = 12000;

const finaleElements = {
  dialog: document.getElementById("finale"),
  canvas: document.getElementById("finale-canvas"),
  countdown: document.getElementById("finale-countdown"),
  title: document.getElementById("finale-title"),
  subtitle: document.getElementById("finale-subtitle"),
  actions: document.getElementById("finale-actions"),
  skip: document.getElementById("finale-skip"),
};

let finaleState = null;

function showFinale() {
  if (!finaleElements.dialog || finaleElements.dialog.open) {
    return;
  }

  if (
    gameState.stages.length === 0 ||
    gameState.solvedStages.size !== gameState.stages.length
  ) {
    return;
  }

  finaleElements.dialog.showModal();
  finaleElements.countdown.hidden = false;
  finaleElements.countdown.textContent = "3";
  finaleElements.title.hidden = true;
  finaleElements.title.classList.remove("finale__title--growing");
  finaleElements.subtitle.hidden = true;
  finaleElements.actions.hidden = true;
  finaleElements.skip.hidden = false;

  if (prefersReducedMotion()) {
    showFinaleResult();
    return;
  }

  startFinaleAnimation();
}

function hideFinale() {
  stopFinaleAnimation();

  if (finaleElements.dialog.open) {
    finaleElements.dialog.close();
  }
}

function showFinaleResult() {
  stopFinaleAnimation();
  revealFinaleContent();
}

function startFinaleTitleGrowth() {
  finaleElements.title.hidden = false;
  finaleElements.title.classList.remove("finale__title--growing");
  void finaleElements.title.offsetWidth;
  finaleElements.title.classList.add("finale__title--growing");
}

function finalizeFinaleTitle() {
  finaleElements.title.hidden = false;
  finaleElements.title.classList.remove("finale__title--growing");
}

function revealFinaleContent() {
  finalizeFinaleTitle();
  finaleElements.countdown.hidden = true;
  finaleElements.subtitle.hidden = false;
  finaleElements.actions.hidden = false;
  finaleElements.skip.hidden = true;

  const primaryAction = finaleElements.actions.querySelector("button");
  if (primaryAction) {
    primaryAction.focus({ preventScroll: true });
  }
}

function startFinaleAnimation() {
  const canvas = finaleElements.canvas;
  const context = canvas.getContext ? canvas.getContext("2d") : null;

  if (!context) {
    showFinaleResult();
    return;
  }

  const state = {
    canvas,
    context,
    rafId: null,
    particles: [],
    startedAt: performance.now(),
    lastFrame: performance.now(),
    lastBurstAt: 0,
    burstIndex: 0,
    width: 0,
    height: 0,
    running: true,
  };

  finaleState = state;
  resizeFinaleCanvas(state);
  context.fillStyle = "#03050d";
  context.fillRect(0, 0, state.width, state.height);

  state.rafId = window.requestAnimationFrame((time) =>
    finaleLoop(state, time)
  );
}

function stopFinaleAnimation() {
  if (!finaleState) {
    return;
  }

  finaleState.running = false;

  if (finaleState.rafId !== null) {
    window.cancelAnimationFrame(finaleState.rafId);
  }

  finaleState = null;
}

function resizeFinaleCanvas(state) {
  const rect = state.canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  state.width = Math.max(
    320,
    Math.floor(rect.width || window.innerWidth || 320)
  );
  state.height = Math.max(
    320,
    Math.floor(rect.height || window.innerHeight || 320)
  );

  state.canvas.width = Math.floor(state.width * dpr);
  state.canvas.height = Math.floor(state.height * dpr);
  state.context.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function finaleLoop(state, time) {
  if (!finaleState || finaleState !== state || !state.running) {
    return;
  }

  const deltaSeconds = Math.min(0.05, (time - state.lastFrame) / 1000) || 0.016;
  state.lastFrame = time;
  const elapsed = time - state.startedAt;

  state.context.fillStyle = "rgba(3, 5, 13, 0.22)";
  state.context.fillRect(0, 0, state.width, state.height);

  updateCountdown(elapsed);

  if (elapsed >= FINALE_COUNTDOWN_MS && finaleElements.title.hidden) {
    startFinaleTitleGrowth();
  }

  const lastBurstAt = FINALE_END_MS - 1500;
  if (
    elapsed >= FINALE_COUNTDOWN_MS &&
    elapsed < lastBurstAt &&
    time - state.lastBurstAt > 380
  ) {
    spawnBurst(state);
    if (Math.random() > 0.55) {
      spawnBurst(state);
    }
    state.lastBurstAt = time;
  }

  updateParticles(state, deltaSeconds);

  if (elapsed >= FINALE_END_MS) {
    revealFinaleContent();
    state.running = false;
    finaleState = null;
    return;
  }

  state.rafId = window.requestAnimationFrame((nextTime) =>
    finaleLoop(state, nextTime)
  );
}

function updateCountdown(elapsed) {
  if (elapsed >= 3000) {
    if (!finaleElements.countdown.hidden) {
      finaleElements.countdown.hidden = true;
    }
    return;
  }

  const remaining = Math.max(1, Math.ceil((3000 - elapsed) / 1000));
  const text = String(remaining);

  if (finaleElements.countdown.textContent !== text) {
    finaleElements.countdown.textContent = text;
  }
}

function spawnBurst(state) {
  const palette = FINALE_PALETTES[state.burstIndex % FINALE_PALETTES.length];
  state.burstIndex += 1;

  const originX = state.width * (0.15 + Math.random() * 0.7);
  const originY = state.height * (0.15 + Math.random() * 0.4);
  const particleCount = 52 + Math.floor(Math.random() * 24);

  for (let index = 0; index < particleCount; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 190;
    const life = 1.0 + Math.random() * 0.4;

    state.particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      color: palette[Math.floor(Math.random() * palette.length)],
      size: 1.4 + Math.random() * 1.9,
    });
  }
}

function updateParticles(state, deltaSeconds) {
  const { context } = state;

  state.particles = state.particles.filter((particle) => particle.life > 0);

  context.globalCompositeOperation = "lighter";

  for (const particle of state.particles) {
    particle.vx *= 0.985;
    particle.vy = particle.vy * 0.985 + 120 * deltaSeconds;
    particle.x += particle.vx * deltaSeconds;
    particle.y += particle.vy * deltaSeconds;
    particle.life -= deltaSeconds;

    if (particle.life <= 0) {
      continue;
    }

    const alpha = Math.min(1, particle.life / particle.maxLife);
    context.globalAlpha = alpha;
    context.fillStyle = particle.color;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fill();
  }

  context.globalAlpha = 1;
  context.globalCompositeOperation = "source-over";
}
