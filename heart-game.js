(() => {
  function initHeartGame() {
    const stage = document.getElementById("heartGameStage");
    const heart = document.getElementById("catchHeart");
    const score = document.getElementById("heartGameScore");
    const win = document.getElementById("heartGameWin");
    const reset = document.getElementById("heartGameReset");
    if (!stage || !heart || !score || !win || !reset) return;

    let caught = 0;
    const target = 5;

    function placeHeart() {
      const maxX = Math.max(70, stage.clientWidth - heart.offsetWidth - 24);
      const maxY = Math.max(70, stage.clientHeight - heart.offsetHeight - 24);
      const x = 12 + Math.random() * Math.max(1, maxX - 24);
      const y = 12 + Math.random() * Math.max(1, maxY - 24);
      heart.style.left = x + "px";
      heart.style.top = y + "px";
      heart.style.transform = "none";
    }

    function restart() {
      caught = 0;
      score.textContent = "ПОЙМАНО: 0 / " + target;
      win.style.display = "none";
      win.setAttribute("aria-hidden", "true");
      heart.style.display = "block";
      heart.style.left = "50%";
      heart.style.top = "50%";
      heart.style.transform = "translate(-50%, -50%)";
      heart.disabled = false;
    }

    heart.addEventListener("click", (event) => {
      event.preventDefault();
      if (caught >= target) return;
      caught += 1;
      score.textContent = "ПОЙМАНО: " + caught + " / " + target;
      if (caught === target) {
        heart.style.display = "none";
        win.style.display = "grid";
        win.setAttribute("aria-hidden", "false");
      } else {
        placeHeart();
      }
    });

    reset.addEventListener("click", restart);
    restart();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeartGame, { once: true });
  } else {
    initHeartGame();
  }
})();
