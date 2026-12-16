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
    dpr: 1,
    elapsed: 0,
    lastTimestamp: 0,
    particles: createParticles(28),
  };

  function createParticles(count) {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        x: Math.random() * LOGICAL_WIDTH,
        y: Math.random() * LOGICAL_HEIGHT,
        r: 1 + Math.random() * 2.1,
        vy: -6 - Math.random() * 10,
        vx: (Math.random() - 0.5) * 6,
        alpha: 0.18 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return list;
  }

  function resizeCanvas() {
    const stage = canvas.parentElement;
    const availWidth = stage ? stage.clientWidth - 20 : window.innerWidth;
    const availHeight = stage ? stage.clientHeight - 20 : window.innerHeight;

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
    for (const p of state.particles) {
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(state.elapsed * 0.8 + p.phase) * 3) * dt;
      if (p.y < -10) {
        p.y = LOGICAL_HEIGHT + 10;
        p.x = Math.random() * LOGICAL_WIDTH;
      }
      if (p.x < -10) p.x = LOGICAL_WIDTH + 10;
      if (p.x > LOGICAL_WIDTH + 10) p.x = -10;
    }
  }

  function drawCavernBackdrop() {
    const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    bg.addColorStop(0, "#191009");
    bg.addColorStop(0.5, "#120b06");
    bg.addColorStop(1, "#090503");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Subtle central workbench illumination
    const pulse = 0.92 + Math.sin(state.elapsed * 1.1) * 0.08;
    const centerGlow = ctx.createRadialGradient(
      LOGICAL_WIDTH * 0.5,
      LOGICAL_HEIGHT * 0.52,
      40,
      LOGICAL_WIDTH * 0.5,
      LOGICAL_HEIGHT * 0.52,
      540
    );
    centerGlow.addColorStop(0, `rgba(219, 132, 38, ${0.14 * pulse})`);
    centerGlow.addColorStop(0.55, `rgba(148, 76, 18, ${0.06 * pulse})`);
    centerGlow.addColorStop(1, "rgba(12, 7, 4, 0)");
    ctx.fillStyle = centerGlow;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  }

  function drawRockFormations() {
    // Distant rock silhouette
    ctx.fillStyle = "#160e08";
    ctx.beginPath();
    ctx.moveTo(0, 120);
    ctx.lineTo(180, 75);
    ctx.lineTo(360, 105);
    ctx.lineTo(580, 62);
    ctx.lineTo(840, 96);
    ctx.lineTo(1060, 68);
    ctx.lineTo(1280, 110);
    ctx.lineTo(1280, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    // Left and right cavern wall framing
    ctx.fillStyle = "#120b06";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(145, 0);
    ctx.lineTo(110, 210);
    ctx.lineTo(132, 460);
    ctx.lineTo(95, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(LOGICAL_WIDTH, 0);
    ctx.lineTo(LOGICAL_WIDTH - 145, 0);
    ctx.lineTo(LOGICAL_WIDTH - 110, 220);
    ctx.lineTo(LOGICAL_WIDTH - 135, 470);
    ctx.lineTo(LOGICAL_WIDTH - 95, 720);
    ctx.lineTo(LOGICAL_WIDTH, 720);
    ctx.closePath();
    ctx.fill();
  }

  function drawAmberVeinsAndFossils() {
    // Translucent amber resin veins embedded in left/right walls
    const veins = [
      { x1: 28, y1: 95, x2: 112, y2: 260, w: 14 },
      { x1: 42, y1: 360, x2: 118, y2: 530, w: 10 },
      { x1: LOGICAL_WIDTH - 34, y1: 120, x2: LOGICAL_WIDTH - 114, y2: 300, w: 13 },
      { x1: LOGICAL_WIDTH - 48, y1: 410, x2: LOGICAL_WIDTH - 116, y2: 590, w: 11 },
    ];

    for (const v of veins) {
      const grad = ctx.createLinearGradient(v.x1, v.y1, v.x2, v.y2);
      grad.addColorStop(0, "rgba(232, 140, 36, 0.35)");
      grad.addColorStop(0.5, "rgba(247, 178, 72, 0.52)");
      grad.addColorStop(1, "rgba(180, 92, 20, 0.18)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = v.w;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(v.x1, v.y1);
      ctx.quadraticCurveTo((v.x1 + v.x2) * 0.5 + 12, (v.y1 + v.y2) * 0.5, v.x2, v.y2);
      ctx.stroke();
    }

    // Fossil spiral inclusions suspended in amber pockets
    drawFossilSpiral(74, 185, 22);
    drawFossilSpiral(LOGICAL_WIDTH - 76, 215, 20);
  }

  function drawFossilSpiral(cx, cy, radius) {
    ctx.save();
    ctx.fillStyle = "rgba(224, 136, 36, 0.16)";
    ctx.strokeStyle = "rgba(245, 182, 86, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(72, 36, 10, 0.7)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 4.5; a += 0.25) {
      const r = (a / (Math.PI * 4.5)) * (radius * 0.72);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawMechanicalWorkbench() {
    // Central recessed ancient-mechanical plate for future potentiometer & gears
    const plateX = 180;
    const plateY = 90;
    const plateW = LOGICAL_WIDTH - 360;
    const plateH = LOGICAL_HEIGHT - 180;

    ctx.save();
    ctx.fillStyle = "rgba(24, 16, 10, 0.86)";
    ctx.strokeStyle = "rgba(204, 128, 44, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(plateX, plateY, plateW, plateH, 12);
    ctx.fill();
    ctx.stroke();

    // Subtle conduit guide lines
    ctx.strokeStyle = "rgba(224, 145, 50, 0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plateX + 40, LOGICAL_HEIGHT * 0.68);
    ctx.lineTo(plateX + plateW - 40, LOGICAL_HEIGHT * 0.68);
    ctx.stroke();

    // Corner rivets
    const rivets = [
      [plateX + 18, plateY + 18],
      [plateX + plateW - 18, plateY + 18],
      [plateX + 18, plateY + plateH - 18],
      [plateX + plateW - 18, plateY + plateH - 18],
    ];
    for (const [rx, ry] of rivets) {
      ctx.fillStyle = "#5c3b1e";
      ctx.beginPath();
      ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const p of state.particles) {
      ctx.fillStyle = `rgba(246, 185, 92, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderScene() {
    ctx.save();
    ctx.scale(state.dpr, state.dpr);

    drawCavernBackdrop();
    drawRockFormations();
    drawAmberVeinsAndFossils();
    drawMechanicalWorkbench();
    drawParticles();

    ctx.restore();
  }

  function frame(timestamp) {
    if (!state.lastTimestamp) {
      state.lastTimestamp = timestamp;
    }
    const dt = Math.min((timestamp - state.lastTimestamp) / 1000, 0.1);
    state.lastTimestamp = timestamp;

    update(dt);
    renderScene();

    window.requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  window.requestAnimationFrame(frame);
})();
