(() => {
  "use strict";

  const LOGICAL_WIDTH = 1280;
  const LOGICAL_HEIGHT = 720;

  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    throw new Error("Missing #game-canvas element.");
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D rendering context unavailable.");
  }

  const state = {
    width: LOGICAL_WIDTH,
    height: LOGICAL_HEIGHT,
    dpr: 1,
    elapsed: 0,
    lastTimestamp: 0,
  };

  function resizeCanvas() {
    const shell = canvas.parentElement;
    const availWidth = shell ? shell.clientWidth - 32 : window.innerWidth;
    const availHeight = shell ? shell.clientHeight - 32 : window.innerHeight;

    const targetAspect = LOGICAL_WIDTH / LOGICAL_HEIGHT;
    let cssWidth = Math.max(320, availWidth);
    let cssHeight = cssWidth / targetAspect;

    if (cssHeight > availHeight) {
      cssHeight = Math.max(180, availHeight);
      cssWidth = cssHeight * targetAspect;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.dpr = dpr;

    canvas.style.width = `${Math.floor(cssWidth)}px`;
    canvas.style.height = `${Math.floor(cssHeight)}px`;
    canvas.width = Math.floor(LOGICAL_WIDTH * dpr);
    canvas.height = Math.floor(LOGICAL_HEIGHT * dpr);
  }

  function update(dt) {
    state.elapsed += dt;
  }

  function renderPlaceholderScene() {
    ctx.save();
    ctx.scale(state.dpr, state.dpr);

    // Dark fossilized cavern base
    const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    bgGrad.addColorStop(0, "#1c1209");
    bgGrad.addColorStop(0.55, "#140d07");
    bgGrad.addColorStop(1, "#0b0704");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Subtle pulsing amber cavern glow
    const pulse = 0.85 + Math.sin(state.elapsed * 1.4) * 0.15;
    const glow = ctx.createRadialGradient(
      LOGICAL_WIDTH * 0.5,
      LOGICAL_HEIGHT * 0.48,
      20,
      LOGICAL_WIDTH * 0.5,
      LOGICAL_HEIGHT * 0.48,
      460
    );
    glow.addColorStop(0, `rgba(235, 148, 48, ${0.18 * pulse})`);
    glow.addColorStop(0.45, `rgba(176, 94, 24, ${0.08 * pulse})`);
    glow.addColorStop(1, "rgba(18, 12, 7, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Subtle title watermark for bootstrap verification
    ctx.fillStyle = "rgba(243, 213, 165, 0.72)";
    ctx.font = "600 28px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("AMBER POTENTIOMETER", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 14);

    ctx.fillStyle = "rgba(224, 145, 50, 0.55)";
    ctx.font = "400 14px system-ui, -apple-system, sans-serif";
    ctx.fillText("G1195 • Cavern Foundation Ready", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 18);

    ctx.restore();
  }

  function frame(timestamp) {
    if (!state.lastTimestamp) {
      state.lastTimestamp = timestamp;
    }
    const dt = Math.min((timestamp - state.lastTimestamp) / 1000, 0.1);
    state.lastTimestamp = timestamp;

    update(dt);
    renderPlaceholderScene();

    window.requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  window.requestAnimationFrame(frame);
})();
