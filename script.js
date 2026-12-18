const startDate = new Date("2026-06-14T00:00:00");
const ids = ["days", "hours", "minutes", "seconds"];

function updateCounter() {
  const now = new Date();
  const elapsed = Math.max(0, now - startDate);
  const values = [
    Math.floor(elapsed / 86400000),
    Math.floor(elapsed / 3600000) % 24,
    Math.floor(elapsed / 60000) % 60,
    Math.floor(elapsed / 1000) % 60
  ];
  ids.forEach((id, index) => {
    const node = document.getElementById(id);
    if (node) node.textContent = index === 0 ? values[index] : String(values[index]).padStart(2, "0");
  });
}

updateCounter();
setInterval(updateCounter, 1000);

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const closePhoto = document.getElementById("photoClose");
const photoButtons = Array.from(document.querySelectorAll(".gallery-photo"));
const photoPrev = document.getElementById("photoPrev");
const photoNext = document.getElementById("photoNext");
const photoCount = document.getElementById("photoCount");
let currentPhoto = 0;

function showPhotoAt(index) {
  if (!lightbox || !lightboxImage || !photoButtons.length) return;
  currentPhoto = (index + photoButtons.length) % photoButtons.length;
  const button = photoButtons[currentPhoto];
  const image = button.querySelector("img");
  lightboxImage.src = button.dataset.photo;
  lightboxImage.alt = image ? image.alt : "Наш момент с Катей";
  if (photoCount) photoCount.textContent = String(currentPhoto + 1).padStart(2,"0") + " / " + String(photoButtons.length).padStart(2,"0");
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
}
function hidePhoto() {
  if (!lightbox) return;
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden","true");
  document.body.style.overflow = "";
}
photoButtons.forEach((photo,index) => photo.addEventListener("click",() => showPhotoAt(index)));
if (photoPrev) photoPrev.addEventListener("click",() => showPhotoAt(currentPhoto-1));
if (photoNext) photoNext.addEventListener("click",() => showPhotoAt(currentPhoto+1));
if (closePhoto) closePhoto.addEventListener("click",hidePhoto);
if (lightbox) lightbox.addEventListener("click",(event) => { if(event.target===lightbox) hidePhoto(); });
document.addEventListener("keydown",(event) => {
 if(event.key==="Escape") hidePhoto();
 if(event.key==="ArrowLeft" && lightbox?.classList.contains("open")) showPhotoAt(currentPhoto-1);
 if(event.key==="ArrowRight" && lightbox?.classList.contains("open")) showPhotoAt(currentPhoto+1);
});
let touchStartX=0;
if(lightbox){
 lightbox.addEventListener("touchstart",(event)=>{touchStartX=event.changedTouches[0].screenX;},{passive:true});
 lightbox.addEventListener("touchend",(event)=>{
  const dx=event.changedTouches[0].screenX-touchStartX;
  if(Math.abs(dx)>45) showPhotoAt(currentPhoto+(dx<0?1:-1));
  },{passive:true});
}
const revealFrames = document.querySelectorAll(".cinema-wall .cinema-frame, .cinema-wall .cinema-quote");
if("IntersectionObserver" in window){
 const observer=new IntersectionObserver((entries)=>{
  entries.forEach((entry)=>{
   if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
  });
 },{threshold:.12});
 revealFrames.forEach((frame,index)=>{frame.style.setProperty("--delay",(Math.min(index,7)*85)+"ms");observer.observe(frame);});
}else{revealFrames.forEach(frame=>frame.classList.add("is-visible"));}

const atmosphere=document.querySelector(".memory-atmosphere");
if(atmosphere){
 for(let i=0;i<18;i++){
  const spark=document.createElement("span");
  spark.className="ambient-spark";
  spark.textContent=i%4===0?"♥":"✦";
  spark.style.setProperty("--x",(4+(i*37)%92)+"%");
  spark.style.setProperty("--y",(5+(i*53)%88)+"%");
  spark.style.setProperty("--duration",(7+(i%6)*2)+"s");
  spark.style.setProperty("--delay",(-i*.8)+"s");
  atmosphere.appendChild(spark);
 }
}



// Stable 3x3 photo puzzle: tap one piece, then another to swap them.
(() => {
  const board = document.getElementById("puzzleBoard");
  if (!board || board.dataset.initialized === "1") return;
  board.dataset.initialized = "1";
  const movesLabel = document.getElementById("puzzleMoves");
  const status = document.getElementById("puzzleStatus");
  const win = document.getElementById("puzzleWin");
  const preview = document.getElementById("showPreview");
  const shuffleButton = document.getElementById("shufflePuzzle");
  const againButton = document.getElementById("playAgain");
  const size = 3;
  const imageUrl = "images/photo-01.jpg";
  let order = Array.from({ length: size * size }, (_, i) => i);
  let selected = -1;
  let moves = 0;
  let previewOpen = false;
  const solved = () => order.every((piece, index) => piece === index);

  function render() {
    board.replaceChildren();
    order.forEach((piece, slot) => {
      const tile = document.createElement("button");
      const sourceX = piece % size;
      const sourceY = Math.floor(piece / size);
      tile.type = "button";
      tile.className = "puzzle-piece" + (selected === slot ? " selected" : "");
      tile.setAttribute("aria-label", "Фрагмент " + (piece + 1) + (selected === slot ? ", выбран" : ""));
      tile.style.backgroundImage = 'url("' + imageUrl + '")';
      tile.style.backgroundSize = "300% 300%";
      tile.style.backgroundPosition = (sourceX * 50) + "% " + (sourceY * 50) + "%";
      tile.style.setProperty("--piece-x", (sourceX * 50) + "%");
      tile.style.setProperty("--piece-y", (sourceY * 50) + "%");
      tile.style.backgroundRepeat = "no-repeat";
      tile.style.visibility = previewOpen ? "hidden" : "visible";
      tile.draggable = false;
      tile.addEventListener("click", () => choose(slot));
      board.appendChild(tile);
    });
    if (movesLabel) movesLabel.textContent = "ХОДЫ: " + moves;
    board.style.backgroundImage = previewOpen ? 'url("' + imageUrl + '")' : "none";
    board.style.backgroundSize = previewOpen ? "100% 100%" : "";
  }

  function choose(slot) {
    if (previewOpen) return;
    if (selected < 0) {
      selected = slot;
      render();
      return;
    }
    if (selected === slot) {
      selected = -1;
      render();
      return;
    }
    [order[selected], order[slot]] = [order[slot], order[selected]];
    selected = -1;
    moves++;
    render();
    if (solved()) {
      if (status) status.textContent = "Фотография снова целая! 💗";
      if (win) {
        win.hidden = false;
        win.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    } else if (status) status.textContent = "Уже получается! Продолжай собирать ♥";
  }

  function shuffle() {
    // Start from the solved state and perform valid swaps so every layout is solvable.
    order = Array.from({ length: size * size }, (_, i) => i);
    for (let i = 0; i < 36; i++) {
      const a = Math.floor(Math.random() * order.length);
      let b = Math.floor(Math.random() * order.length);
      if (a === b) b = (b + 1) % order.length;
      [order[a], order[b]] = [order[b], order[a]];
    }
    if (solved()) [order[0], order[1]] = [order[1], order[0]];
    selected = -1;
    moves = 0;
    previewOpen = false;
    if (win) win.hidden = true;
    if (status) status.textContent = "Собери наше фото из 9 крупных кусочков 💗";
    if (preview) {
      preview.dataset.open = "0";
      preview.textContent = "Посмотреть фото";
    }
    render();
  }

  if (shuffleButton) shuffleButton.addEventListener("click", shuffle);
  if (againButton) againButton.addEventListener("click", shuffle);
  if (preview) preview.addEventListener("click", () => {
    previewOpen = !previewOpen;
    preview.dataset.open = previewOpen ? "1" : "0";
    preview.textContent = previewOpen ? "Скрыть фото" : "Посмотреть фото";
    render();
  });
  shuffle();
})();

// Interactive starry sky: every star reveals a small message.
(() => {
  const sky = document.querySelector(".star-sky");
  const output = document.getElementById("starMessage");
  if (!sky || !output) return;
  sky.addEventListener("click", (event) => {
    const star = event.target.closest(".sky-star");
    if (!star) return;
    output.textContent = star.dataset.message;
    sky.querySelectorAll(".sky-star").forEach(item => item.classList.remove("chosen"));
    star.classList.add("chosen");
  });
})();




// Tap the envelope to open; use the fold control to close it again.
(() => {
 const wrap=document.getElementById('letterWrap');
 const envelope=document.getElementById('loveEnvelope');
 const fold=document.getElementById('letterFold');
 if(!wrap||!envelope||!fold)return;
 const open=()=>{
   if(wrap.classList.contains('is-open'))return;
   wrap.classList.remove('is-closing');
   wrap.classList.add('is-open');
   envelope.setAttribute('aria-expanded','true');
   envelope.setAttribute('aria-label','Письмо открыто');
   fold.hidden=false;
 };
 const close=()=>{
   if(!wrap.classList.contains('is-open'))return;
   wrap.classList.remove('is-open');
   wrap.classList.add('is-closing');
   envelope.setAttribute('aria-expanded','false');
   envelope.setAttribute('aria-label','Открыть письмо для Кати');
   fold.hidden=true;
   window.setTimeout(()=>wrap.classList.remove('is-closing'),1200);
 };
 envelope.addEventListener('click',open);
 envelope.addEventListener('keydown',event=>{
   if(event.key==='Enter'||event.key===' '){event.preventDefault();open();}
 });
 fold.addEventListener('click',close);
})();


// Catch the hug — five gentle taps to win.
(() => {
  const startButton = document.getElementById("hugButton");
  const message = document.getElementById("hugMessage");
  const hearts = document.getElementById("hugHearts");
  const arena = document.getElementById("hugGameArena");
  const catcher = document.getElementById("hugCatcher");
  const score = document.getElementById("hugGameScore");
  const result = document.getElementById("hugGameResult");
  if (!startButton || !message || !hearts || !arena || !catcher || !score || !result) return;

  const goal = 5;
  let caught = 0;
  let running = false;
  let moveTimer = 0;
  let lastPosition = -1;

  function moveHug() {
    const maxX = Math.max(0, arena.clientWidth - catcher.offsetWidth);
    const maxY = Math.max(0, arena.clientHeight - catcher.offsetHeight);
    const positions = [
      [0.18,0.22],[0.50,0.20],[0.82,0.24],
      [0.22,0.72],[0.52,0.68],[0.80,0.72],
      [0.50,0.45],[0.15,0.48],[0.85,0.48]
    ];
    let next = Math.floor(Math.random() * positions.length);
    if (positions.length > 1 && next === lastPosition) next = (next + 3) % positions.length;
    lastPosition = next;
    const [px,py] = positions[next];
    const x = Math.max(0, Math.min(maxX, arena.clientWidth * px - catcher.offsetWidth / 2));
    const y = Math.max(0, Math.min(maxY, arena.clientHeight * py - catcher.offsetHeight / 2));
    catcher.style.left = x + "px";
    catcher.style.top = y + "px";
    catcher.style.transform = "none";
  }

  function sparkle() {
    hearts.replaceChildren();
    for (let i=0;i<12;i++) {
      const heart=document.createElement("span");
      heart.className="hug-particle";
      heart.textContent=i%3===0?"♡":"♥";
      heart.style.left=(35+Math.random()*30)+"%";
      heart.style.setProperty("--drift",(Math.random()*180-90)+"px");
      heart.style.setProperty("--turn",(Math.random()*70-35)+"deg");
      heart.style.animationDelay=(Math.random()*.25)+"s";
      hearts.appendChild(heart);
    }
    window.setTimeout(()=>hearts.replaceChildren(),2100);
  }

  function finish() {
    running=false;
    window.clearInterval(moveTimer);
    catcher.hidden=true;
    result.hidden=false;
    message.textContent="Это объятие никуда больше не убежит ♥";
    sparkle();
    startButton.innerHTML='<span aria-hidden="true">♥</span> Обнять ещё раз';
  }

  function begin() {
    window.clearInterval(moveTimer);
    caught=0;
    lastPosition=-1;
    running=true;
    result.hidden=true;
    catcher.hidden=false;
    score.textContent="ПОЙМАНО: 0 / "+goal;
    message.textContent="Есть! Лови его, пока не убежало ♥";
    startButton.innerHTML='<span aria-hidden="true">♥</span> Игра началась';
    moveHug();
    moveTimer=window.setInterval(moveHug,1150);
  }

  function catchHug(event) {
    event.preventDefault();
    if (!running) return;
    caught++;
    score.textContent="ПОЙМАНО: "+caught+" / "+goal;
    sparkle();
    if(caught>=goal){finish();return;}
    message.textContent=["Поймала! Но оно снова убегает ♥","Ещё одно! Ты почти у цели.","Вот так! Осталось совсем чуть-чуть.","Уже близко — лови последнее!"][Math.min(caught-1,3)];
    moveHug();
  }

  startButton.addEventListener("click",begin);
  catcher.addEventListener("click",catchHug);
  catcher.addEventListener("pointerdown",event=>event.preventDefault());
  window.addEventListener("resize",()=>{if(running)moveHug();});
  catcher.hidden=true;
})();;

