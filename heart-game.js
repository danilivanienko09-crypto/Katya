(() => {
  function initHeartGame() {
    const stage = document.getElementById("heartGameStage");
    const layer = document.getElementById("catchHearts");
    const score = document.getElementById("heartGameScore");
    const win = document.getElementById("heartGameWin");
    const reset = document.getElementById("heartGameReset");
    if (!stage || !layer || !score || !win || !reset || stage.dataset.ready === "2") return;
    stage.dataset.ready = "2";

    // Three rounds, five hearts each. The hearts get faster and smaller each round.
    const goal = 15;
    const perRound = 5;
    const visibleCount = 6;
    let caught = 0;
    let hearts = [];
    let frame = 0;
    let previousTime = 0;
    let running = false;

    function round() { return Math.min(3, Math.floor(caught / perRound) + 1); }
    function heartSize() { return Math.max(48, 70 - (round() - 1) * 9); }
    function bounds(size) {
      return { w: Math.max(1, layer.clientWidth - size), h: Math.max(1, layer.clientHeight - size) };
    }
    function updateScore() {
      score.textContent = "ПОЙМАНО: " + caught + " / " + goal + "  ·  УРОВЕНЬ " + round() + " ИЗ 3";
    }
    function speedFactor() { return 1 + (round() - 1) * .48 + Math.min(.35, (caught % perRound) * .055); }

    function addHeart() {
      const size = heartSize();
      const area = bounds(size);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "catch-heart";
      button.textContent = "♥";
      button.setAttribute("aria-label", "Поймать сердечко");
      button.style.width = size + "px";
      button.style.height = size + "px";
      const speed = speedFactor();
      const item = {
        el: button, size,
        x: Math.random() * area.w,
        y: Math.random() * area.h,
        vx: (Math.random() < .5 ? -1 : 1) * (1.15 + Math.random() * 1.1) * speed,
        vy: (Math.random() < .5 ? -1 : 1) * (1.0 + Math.random() * 1.05) * speed
      };
      let alreadyCaught = false;
      function catchHeart(event) {
        if (event) { event.preventDefault(); event.stopPropagation(); }
        if (alreadyCaught || !running || caught >= goal) return;
        alreadyCaught = true;
        caught += 1;
        button.remove();
        hearts = hearts.filter(h => h !== item);
        updateScore();
        if (caught >= goal) { finish(); return; }
        // Refill immediately, keeping six moving targets on screen.
        addHeart();
        // Every five catches starts a faster, smaller round.
        if (caught % perRound === 0) {
          hearts.forEach(h => {
            const factor = 1.22;
            h.vx *= factor; h.vy *= factor;
            h.size = heartSize();
            h.el.style.width = h.size + "px";
            h.el.style.height = h.size + "px";
          });
        }
      }
      button.addEventListener("pointerdown", catchHeart, { passive: false });
      button.addEventListener("click", catchHeart);
      layer.appendChild(button);
      hearts.push(item);
      paint(item);
    }

    function paint(item) {
      item.el.style.transform = "translate3d(" + item.x + "px," + item.y + "px,0)";
    }

    function animate(time) {
      if (!running) return;
      if (previousTime) {
        const step = Math.min(2.2, (time - previousTime) / 16.67);
        hearts.forEach(item => {
          const area = bounds(item.size);
          item.x += item.vx * step;
          item.y += item.vy * step;
          if (item.x <= 0 || item.x >= area.w) item.vx *= -1;
          if (item.y <= 0 || item.y >= area.h) item.vy *= -1;
          item.x = Math.max(0, Math.min(area.w, item.x));
          item.y = Math.max(0, Math.min(area.h, item.y));
          paint(item);
        });
      }
      previousTime = time;
      frame = requestAnimationFrame(animate);
    }

    function finish() {
      running = false;
      cancelAnimationFrame(frame);
      win.style.display = "flex";
      win.setAttribute("aria-hidden", "false");
      layer.replaceChildren();
      hearts = [];
      score.textContent = "ВСЕ 15 СЕРДЕЧЕК ПОЙМАНЫ! ♥";
    }

    function restart() {
      cancelAnimationFrame(frame);
      running = false;
      caught = 0;
      previousTime = 0;
      score.textContent = "ПОЙМАНО: 0 / " + goal + "  ·  УРОВЕНЬ 1 ИЗ 3";
      win.style.display = "none";
      win.setAttribute("aria-hidden", "true");
      layer.replaceChildren();
      hearts = [];
      running = true;
      for (let i = 0; i < visibleCount; i++) addHeart();
      frame = requestAnimationFrame(animate);
    }

    reset.addEventListener("click", restart);
    restart();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeartGame, { once: true });
  } else initHeartGame();
})();