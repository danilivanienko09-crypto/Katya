(() => {
  function initHeartGame() {
    const stage = document.getElementById("heartGameStage");
    const layer = document.getElementById("catchHearts");
    const score = document.getElementById("heartGameScore");
    const win = document.getElementById("heartGameWin");
    const reset = document.getElementById("heartGameReset");
    if (!stage || !layer || !score || !win || !reset || stage.dataset.ready === "1") return;
    stage.dataset.ready = "1";

    const goal = 5;
    const count = 5;
    const size = 88;
    let caught = 0;
    let hearts = [];
    let frame = 0;
    let previousTime = 0;

    function bounds() {
      return { w: Math.max(1, layer.clientWidth - size), h: Math.max(1, layer.clientHeight - size) };
    }

    function addHeart() {
      const area = bounds();
      const button = document.createElement("button");
      button.type = "button";
      button.className = "catch-heart";
      button.textContent = "♥";
      button.setAttribute("aria-label", "Поймать сердечко");
      const item = {
        el: button,
        x: Math.random() * area.w,
        y: Math.random() * area.h,
        vx: (Math.random() < .5 ? -1 : 1) * (0.9 + Math.random() * 0.8),
        vy: (Math.random() < .5 ? -1 : 1) * (0.8 + Math.random() * 0.8)
      };
      let alreadyCaught = false;
      function catchHeart(event) {
        if (event) event.preventDefault();
        if (alreadyCaught || caught >= goal) return;
        alreadyCaught = true;
        caught += 1;
        score.textContent = "ПОЙМАНО: " + caught + " / " + goal;
        button.remove();
        hearts = hearts.filter(h => h !== item);
        if (caught >= goal) finish();
      }
      button.addEventListener("pointerdown", catchHeart, { passive: false });
      button.addEventListener("touchstart", catchHeart, { passive: false });
      button.addEventListener("click", catchHeart);
      layer.appendChild(button);
      hearts.push(item);
      paint(item);
    }

    function paint(item) {
      item.el.style.transform = "translate3d(" + item.x + "px," + item.y + "px,0)";
    }

    function animate(time) {
      if (previousTime) {
        const step = Math.min(2, (time - previousTime) / 16.67);
        const area = bounds();
        hearts.forEach(item => {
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
      cancelAnimationFrame(frame);
      win.style.display = "flex";
      win.setAttribute("aria-hidden", "false");
      layer.replaceChildren();
      hearts = [];
    }

    function restart() {
      cancelAnimationFrame(frame);
      caught = 0;
      previousTime = 0;
      score.textContent = "ПОЙМАНО: 0 / " + goal;
      win.style.display = "none";
      win.setAttribute("aria-hidden", "true");
      layer.replaceChildren();
      hearts = [];
      for (let i = 0; i < count; i++) addHeart();
      frame = requestAnimationFrame(animate);
    }

    reset.addEventListener("click", restart);
    restart();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeartGame, { once: true });
  } else initHeartGame();
})();
