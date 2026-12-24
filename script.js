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



// Photo puzzle: choose a favorite gallery photo, then assemble it.
(() => {
  const board = document.getElementById("puzzleBoard");
  if (!board || board.dataset.initialized === "1") return;
  board.dataset.initialized = "1";

  const picker = document.getElementById("puzzlePicker");
  const caption = document.getElementById("puzzleSelectedCaption");
  const movesLabel = document.getElementById("puzzleMoves");
  const status = document.getElementById("puzzleStatus");
  const win = document.getElementById("puzzleWin");
  const preview = document.getElementById("showPreview");
  const shuffleButton = document.getElementById("shufflePuzzle");
  const againButton = document.getElementById("playAgain");
  const photos = [
    { src: "images/photo-01.jpg", title: "Фото 01" },
    { src: "images/photo-02.jpg", title: "Фото 02" },
    { src: "images/photo-04.jpg", title: "Фото 03" },
    { src: "images/photo-05.jpg", title: "Фото 04" },
    { src: "images/photo-06.jpg", title: "Фото 05" },
    { src: "images/photo-07.jpg", title: "Фото 06" },
    { src: "images/photo-08.jpg", title: "Фото 07" },
    { src: "images/photo-09.jpg", title: "Фото 08" },
    { src: "images/photo-10.jpg", title: "Фото 09" },
    { src: "images/photo-11.jpg", title: "Фото 10" },
    { src: "images/photo-12.jpg", title: "Фото 11" }
  ];
  const size = 3;
  let activePhoto = 0;
  let order = Array.from({ length: size * size }, (_, i) => i);
  let selected = -1;
  let moves = 0;
  let previewOpen = false;
  const solved = () => order.every((piece, index) => piece === index);

  function renderPicker() {
    if (!picker) return;
    picker.replaceChildren();
    photos.forEach((photo, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "puzzle-photo-choice" + (index === activePhoto ? " is-active" : "");
      button.setAttribute("aria-label", "Выбрать " + photo.title);
      button.setAttribute("aria-pressed", index === activePhoto ? "true" : "false");
      const image = document.createElement("img");
      image.src = photo.src;
      image.alt = "";
      image.loading = "lazy";
      button.appendChild(image);
      button.addEventListener("click", () => {
        if (index === activePhoto) return;
        activePhoto = index;
        renderPicker();
        shuffle();
      });
      picker.appendChild(button);
    });
    if (caption) caption.textContent = "Выбрано: " + photos[activePhoto].title;
  }

  function render() {
    const imageUrl = photos[activePhoto].src;
    board.replaceChildren();
    order.forEach((piece, slot) => {
      const sourceX = piece % size;
      const sourceY = Math.floor(piece / size);
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "puzzle-piece" + (selected === slot ? " selected" : "");
      tile.setAttribute("aria-label", "Фрагмент " + (piece + 1) + (selected === slot ? ", выбран" : ""));
      tile.style.overflow = "hidden";
      tile.style.position = "relative";
      tile.style.padding = "0";
      tile.style.background = "#211923";
      tile.draggable = false;

      const image = document.createElement("img");
      image.src = imageUrl;
      image.alt = "";
      image.draggable = false;
      image.style.position = "absolute";
      image.style.maxWidth = "none";
      image.style.width = "300%";
      image.style.height = "300%";
      image.style.objectFit = "fill";
      image.style.left = (-sourceX * 100) + "%";
      image.style.top = (-sourceY * 100) + "%";
      image.style.pointerEvents = "none";
      image.style.visibility = previewOpen ? "hidden" : "visible";
      tile.appendChild(image);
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
    if (status) status.textContent = "Собери выбранную фотографию из 9 кусочков 💗";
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
  renderPicker();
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


// Catch the hug — a little five-step game made for Katya.
(() => {
  const startButton = document.getElementById("hugButton");
  const message = document.getElementById("hugMessage");
  const hearts = document.getElementById("hugHearts");
  const arena = document.getElementById("hugGameArena");
  const catcher = document.getElementById("hugCatcher");
  const score = document.getElementById("hugGameScore");
  const result = document.getElementById("hugGameResult");
  const progress = document.getElementById("hugProgress");
  const countdown = document.getElementById("hugCountdown");
  const hint = document.getElementById("hugArenaHint");
  if (!startButton || !message || !hearts || !arena || !catcher || !score || !result || !progress || !countdown || !hint) return;
  if (arena.dataset.ready === "1") return;
  arena.dataset.ready = "1";

  const goal = 5;
  const progressDots = [...progress.children];
  let caught = 0;
  let running = false;
  let starting = false;
  let moveTimer = 0;
  let countdownTimer = 0;
  let lastPosition = -1;
  let gameToken = 0;

  const positions = [
    [0.16,0.22],[0.50,0.20],[0.84,0.22],
    [0.20,0.73],[0.50,0.72],[0.80,0.72],
    [0.50,0.46],[0.16,0.48],[0.84,0.48],
    [0.34,0.30],[0.68,0.66]
  ];

  function updateProgress() {
    score.textContent = "ПОЙМАНО: " + caught + " / " + goal;
    progressDots.forEach((dot,index) => {
      dot.classList.toggle("is-caught", index < caught);
      dot.setAttribute("aria-label", index < caught ? "Поймано" : "Ещё не поймано");
    });
  }

  function moveHug() {
    const maxX = Math.max(0, arena.clientWidth - catcher.offsetWidth);
    const maxY = Math.max(0, arena.clientHeight - catcher.offsetHeight);
    let next = Math.floor(Math.random() * positions.length);
    if (next === lastPosition) next = (next + 4) % positions.length;
    lastPosition = next;
    const [px,py] = positions[next];
    const x = Math.max(6, Math.min(maxX - 6, arena.clientWidth * px - catcher.offsetWidth / 2));
    const y = Math.max(6, Math.min(maxY - 6, arena.clientHeight * py - catcher.offsetHeight / 2));
    catcher.style.left = x + "px";
    catcher.style.top = y + "px";
  }

  function sparkle(amount = 10) {
    hearts.replaceChildren();
    for (let i=0;i<amount;i++) {
      const heart=document.createElement("span");
      heart.className="hug-particle";
      heart.textContent=i%3===0?"♡":"♥";
      heart.style.left=(28+Math.random()*44)+"%";
      heart.style.setProperty("--drift",(Math.random()*190-95)+"px");
      heart.style.setProperty("--turn",(Math.random()*80-40)+"deg");
      heart.style.animationDelay=(Math.random()*.22)+"s";
      hearts.appendChild(heart);
    }
    window.setTimeout(()=>hearts.replaceChildren(),2300);
  }

  function stopTimers() {
    window.clearInterval(moveTimer);
    window.clearTimeout(countdownTimer);
  }

  function finish() {
    running=false;
    starting=false;
    stopTimers();
    catcher.hidden=true;
    hint.hidden=true;
    result.hidden=false;
    message.textContent="Это объятие теперь только твоё. ♥";
    startButton.disabled=false;
    startButton.innerHTML='<span aria-hidden="true">♥</span> Обнять ещё раз';
    sparkle(24);
  }

  function begin() {
    if (starting) return;
    stopTimers();
    gameToken++;
    const token=gameToken;
    caught=0;
    lastPosition=-1;
    running=false;
    starting=true;
    updateProgress();
    result.hidden=true;
    hint.hidden=true;
    catcher.hidden=true;
    countdown.hidden=false;
    startButton.disabled=true;
    startButton.innerHTML='<span aria-hidden="true">♥</span> Приготовься…';
    message.textContent="Сейчас начнётся — будь начеку ♥";

    let number=3;
    countdown.textContent=String(number);
    const tick=()=>{
      if(token!==gameToken)return;
      number--;
      if(number>0){
        countdown.textContent=String(number);
        countdownTimer=window.setTimeout(tick,650);
      } else {
        countdown.hidden=true;
        starting=false;
        running=true;
        catcher.hidden=false;
        moveHug();
        moveTimer=window.setInterval(()=>{
          if(!document.hidden && running) moveHug();
        },1450);
        startButton.disabled=false;
        startButton.innerHTML='<span aria-hidden="true">♥</span> Начать заново';
        message.textContent="Лови! Оно не будет ждать вечно ♥";
      }
    };
    countdownTimer=window.setTimeout(tick,650);
  }

  function catchHug(event) {
    event.preventDefault();
    if (!running) return;
    caught++;
    updateProgress();
    sparkle(caught===goal?22:9);
    if(caught>=goal){finish();return;}
    const messages=[
      "Есть! Но объятие снова ускользнуло ♥",
      "Второе поймано! Ты ловкая.",
      "Уже три! Ещё немного — и оно твоё.",
      "Почти! Осталось последнее объятие."
    ];
    message.textContent=messages[caught-1];
    catcher.classList.remove("is-caught");
    void catcher.offsetWidth;
    catcher.classList.add("is-caught");
    moveHug();
  }

  startButton.addEventListener("click",begin);
  catcher.addEventListener("click",catchHug);
  window.addEventListener("resize",()=>{if(running)moveHug();});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden && running) window.clearInterval(moveTimer);
    else if(!document.hidden && running){
      window.clearInterval(moveTimer);
      moveTimer=window.setInterval(()=>{if(running)moveHug();},1450);
    }
  });
  updateProgress();
  catcher.hidden=true;
  countdown.hidden=true;
})();


/* Heart Rain arcade — difficulty, levels, power hearts and pause. */
(() => {
  const stage=document.getElementById("rainStage"),canvas=document.getElementById("rainCanvas");
  const startButton=document.getElementById("rainStart"),overlay=document.getElementById("rainOverlay");
  const overlayTitle=document.getElementById("rainOverlayTitle"),overlayText=document.getElementById("rainOverlayText");
  const scoreNode=document.getElementById("rainScore"),bestNode=document.getElementById("rainBest"),livesNode=document.getElementById("rainLives");
  const levelNode=document.getElementById("rainLevel"),status=document.getElementById("rainStatus"),pauseButton=document.getElementById("rainPause");
  const modeButtons=[...document.querySelectorAll(".rain-mode")];
  if(!stage||!canvas||!startButton||!overlay||!scoreNode||!bestNode||!livesNode||!levelNode||!pauseButton||!modeButtons.length)return;
  if(stage.dataset.ready==="2")return;stage.dataset.ready="2";
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const modes={
    easy:{label:"Нежно",spawn:.92,speed:92,dark:.09,lives:5},
    normal:{label:"Ритм",spawn:.72,speed:125,dark:.15,lives:3},
    hard:{label:"Ураган",spawn:.53,speed:158,dark:.23,lives:3}
  };
  let mode="easy",width=0,height=0,dpr=1,raf=0,last=0,spawnClock=0,elapsed=0;
  let running=false,paused=false,score=0,lives=5,streak=0,level=1,best=0;
  let items=[],particles=[],basketX=0,targetX=0,shake=0;
  const keys={left:false,right:false},store="katya-heart-rain-v2-";
  const bestKey=()=>store+mode;
  function loadBest(){try{return Number(localStorage.getItem(bestKey()))||0;}catch(e){return 0;}}
  best=loadBest();bestNode.textContent=String(best);
  function setMode(next){
    if(running||paused)return;
    mode=modes[next]?next:"easy";best=loadBest();bestNode.textContent=String(best);
    modeButtons.forEach(b=>{const on=b.dataset.mode===mode;b.classList.toggle("is-active",on);b.setAttribute("aria-pressed",String(on));});
    lives=modes[mode].lives;updateHud();
    status.textContent=modes[mode].label+" — "+lives+" жизней. Рекорд отдельный для каждой сложности.";
    overlayText.textContent="Лови розовые сердечки, избегай тёмных и хватай золотые бонусы. "+modes[mode].label+" режим.";
  }
  function resize(){
    const r=stage.getBoundingClientRect();width=Math.max(280,r.width);height=Math.max(260,r.height);
    dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);basketX=Math.max(38,Math.min(width-38,basketX||width/2));targetX=basketX;draw();
  }
  function heartPath(x,y,s){
    ctx.beginPath();ctx.moveTo(x,y+s*.34);ctx.bezierCurveTo(x-s*1.25,y-s*.38,x-s*.58,y-s*1.12,x,y-s*.48);
    ctx.bezierCurveTo(x+s*.58,y-s*1.12,x+s*1.25,y-s*.38,x,y+s*.34);ctx.closePath();
  }
  function heart(x,y,s,type="pink",alpha=1){
    ctx.save();ctx.globalAlpha=alpha;
    const colors=type==="dark"?["#a18ba0","#3c3042"]:type==="gold"?["#fff3b0","#d39b43"]:["#ffe5ee","#b85c83"];
    const g=ctx.createRadialGradient(x-s*.25,y-s*.5,1,x,y,s*1.3);g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1]);
    heartPath(x,y,s);ctx.shadowColor=type==="dark"?"rgba(45,28,52,.3)":type==="gold"?"rgba(255,215,120,.8)":"rgba(244,161,193,.7)";
    ctx.shadowBlur=type==="dark"?3:15;ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1;ctx.strokeStyle="rgba(255,245,250,.55)";ctx.stroke();ctx.restore();
  }
  function drawBasket(){
    const y=height-34;ctx.save();ctx.translate(basketX,y);ctx.shadowColor="rgba(239,160,190,.65)";ctx.shadowBlur=17;
    ctx.beginPath();ctx.moveTo(-35,-13);ctx.quadraticCurveTo(-31,16,0,16);ctx.quadraticCurveTo(31,16,35,-13);
    ctx.strokeStyle="#f3bfd0";ctx.lineWidth=5;ctx.lineCap="round";ctx.stroke();
    ctx.beginPath();ctx.moveTo(-29,-9);ctx.quadraticCurveTo(0,-18,29,-9);ctx.strokeStyle="#fff0f6";ctx.lineWidth=2;ctx.stroke();ctx.restore();
  }
  function draw(){
    if(!ctx||!width)return;ctx.clearRect(0,0,width,height);
    const bg=ctx.createLinearGradient(0,0,0,height);bg.addColorStop(0,"rgba(57,37,57,.25)");bg.addColorStop(1,"rgba(15,10,19,.12)");
    ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
    for(let i=0;i<30;i++){const x=(i*83+19)%width,y=(i*47+13)%height;ctx.fillStyle="rgba(255,220,235,"+(.1+(i%3)*.06)+")";ctx.beginPath();ctx.arc(x,y,i%3===0?1.5:1,0,Math.PI*2);ctx.fill();}
    items.forEach(o=>heart(o.x,o.y,o.size,o.type));
    particles.forEach(p=>heart(p.x,p.y,p.size,p.type,Math.max(0,p.life)));
    drawBasket();
    if(running){ctx.fillStyle="rgba(255,226,237,.55)";ctx.font="10px sans-serif";ctx.textAlign="center";ctx.fillText("УРОВЕНЬ "+level,width/2,19);}
    if(shake>0){ctx.save();ctx.strokeStyle="rgba(255,190,210,.25)";ctx.lineWidth=2;ctx.strokeRect(4,4,width-8,height-8);ctx.restore();}
  }
  function updateHud(){
    scoreNode.textContent=String(score);livesNode.textContent="♥ ".repeat(lives).trim()||"—";
    livesNode.setAttribute("aria-label","Жизней: "+lives);levelNode.textContent=String(level);
  }
  function burst(x,y,type="pink",count=8){
    for(let i=0;i<count;i++){const a=Math.PI*2*i/count,v=35+Math.random()*65;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,size:3+Math.random()*4,life:.85,type});}
  }
  function setBest(){if(score>best){best=score;bestNode.textContent=String(best);try{localStorage.setItem(bestKey(),String(best));}catch(e){}}}
  function lose(reason){
    lives=Math.max(0,lives-1);streak=0;shake=.18;updateHud();status.textContent=reason;
    if(!lives)endGame();
  }
  function spawn(){
    const cfg=modes[mode],roll=Math.random(),type=roll<cfg.dark+Math.min(.08,level*.008)?"dark":roll>.94?"gold":"pink";
    items.push({x:25+Math.random()*(width-50),y:-26,size:type==="gold"?17:13+Math.random()*5,speed:cfg.speed+Math.random()*55+(level-1)*13, type,phase:Math.random()*6.28,drift:(Math.random()-.5)*25});
  }
  function frame(t){
    if(!running)return;const dt=Math.min(.035,(t-last)/1000||0);last=t;elapsed+=dt;spawnClock+=dt;shake=Math.max(0,shake-dt);
    const cfg=modes[mode],interval=Math.max(.29,cfg.spawn-(level-1)*.045);
    while(spawnClock>=interval){spawnClock-=interval;spawn();}
    if(keys.left)targetX-=340*dt;if(keys.right)targetX+=340*dt;
    targetX=Math.max(38,Math.min(width-38,targetX));basketX+=(targetX-basketX)*Math.min(1,dt*15);
    const by=height-34;
    for(let i=items.length-1;i>=0;i--){
      const o=items[i];o.y+=o.speed*dt;o.x+=Math.sin(elapsed*2+o.phase)*o.drift*dt;
      if(Math.abs(o.x-basketX)<39&&o.y>by-42&&o.y<by+7){
        items.splice(i,1);burst(o.x,o.y,o.type,o.type==="gold"?16:8);
        if(o.type==="dark")lose("Тёмное сердечко! Осторожнее ♥");
        else if(o.type==="gold"){
          score+=50;lives=Math.min(modes[mode].lives+2,lives+1);streak+=2;
          status.textContent="Золотое сердечко! +50 очков и дополнительная жизнь ✨";updateHud();setBest();
        }else{
          streak++;score+=10+Math.min(20,Math.floor(streak/3)*2);
          status.textContent=streak>=3?"Серия x"+streak+"! Так держать ♥":"Поймала! Ещё одно ♥";
          const nextLevel=Math.floor(score/100)+1;
          if(nextLevel>level){level=nextLevel;status.textContent="Уровень "+level+"! Дождь ускоряется ♥";}
          updateHud();setBest();
        }
      }else if(o.y>height+20){items.splice(i,1);if(o.type==="pink")lose("Сердечко улетело мимо. Ещё получится!");}
    }
    particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*1.65;});particles=particles.filter(p=>p.life>0);
    draw();if(running)raf=requestAnimationFrame(frame);
  }
  function pause(){
    if(!running)return;running=false;paused=true;cancelAnimationFrame(raf);pauseButton.textContent="▶ Продолжить";pauseButton.disabled=false;
    overlayTitle.textContent="Небольшая передышка";overlayText.textContent="Твой счёт — "+score+". Сердечки подождут ♥";
    startButton.textContent="Продолжить игру";overlay.hidden=false;draw();
  }
  function resume(){
    if(!paused)return;paused=false;running=true;overlay.hidden=true;pauseButton.textContent="Ⅱ Пауза";last=0;raf=requestAnimationFrame(frame);
  }
  function start(){
    if(paused){resume();return;}
    cancelAnimationFrame(raf);running=true;paused=false;score=0;lives=modes[mode].lives;streak=0;level=1;elapsed=0;spawnClock=0;items=[];particles=[];
    basketX=width/2;targetX=basketX;last=0;updateHud();status.textContent="Лови розовые, избегай тёмных и не пропускай золотые ♥";
    overlay.hidden=true;pauseButton.disabled=false;pauseButton.textContent="Ⅱ Пауза";raf=requestAnimationFrame(frame);
  }
  function endGame(){
    running=false;paused=false;cancelAnimationFrame(raf);pauseButton.disabled=true;pauseButton.textContent="Ⅱ Пауза";
    const newRecord=score>best;
    setBest();
    overlayTitle.textContent="Дождь закончился";
    overlayText.textContent="Ты набрала "+score+" очков и дошла до "+level+" уровня. "+(newRecord?"Новый рекорд! ":"")+"Попробуешь ещё раз?";
    startButton.textContent="Играть ещё ♥";overlay.hidden=false;draw();
  }
  function movePointer(e){const r=canvas.getBoundingClientRect();targetX=Math.max(38,Math.min(width-38,e.clientX-r.left));}
  canvas.addEventListener("pointerdown",e=>{if(!running)return;canvas.setPointerCapture?.(e.pointerId);movePointer(e);});
  canvas.addEventListener("pointermove",e=>{if(running&&(e.buttons>0||e.pointerType==="touch"))movePointer(e);});
  canvas.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();keys[e.key==="ArrowLeft"?"left":"right"]=true;}});
  canvas.addEventListener("keyup",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight")keys[e.key==="ArrowLeft"?"left":"right"]=false;});
  modeButtons.forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
  startButton.addEventListener("click",start);pauseButton.addEventListener("click",()=>paused?resume():pause());
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&running)pause();});
  window.addEventListener("resize",resize);canvas.setAttribute("tabindex","0");
  resize();setMode("easy");updateHud();
})();

/* Love Dash — endless heart runner. */
(() => {
  const stage=document.getElementById("dashStage"),canvas=document.getElementById("dashCanvas");
  const startButton=document.getElementById("dashStart"),overlay=document.getElementById("dashOverlay");
  const title=document.getElementById("dashOverlayTitle"),copy=document.getElementById("dashOverlayText");
  const scoreNode=document.getElementById("dashScore"),bestNode=document.getElementById("dashBest"),starsNode=document.getElementById("dashStars");
  const pauseButton=document.getElementById("dashPause"),status=document.getElementById("dashStatus"),hint=document.getElementById("dashHint");
  if(!stage||!canvas||!startButton||!overlay||!scoreNode||!bestNode||!starsNode||!pauseButton)return;
  if(stage.dataset.ready==="1")return;stage.dataset.ready="1";
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const bestKey="katya-love-dash-best";
  let w=0,h=0,dpr=1,raf=0,last=0,elapsed=0,distance=0,score=0,stars=0,speed=255;
  let running=false,paused=false,ground=0,obstacles=[],tokens=[],particles=[],spawnAt=0,tokenAt=0;
  const player={x:65,y:0,vy:0,size:25,onGround:true,rotation:0};
  let best=0;try{best=Number(localStorage.getItem(bestKey))||0;}catch(e){}
  bestNode.textContent=String(best);
  function resize(){
    const r=stage.getBoundingClientRect();w=Math.max(280,r.width);h=Math.max(300,r.height);
    dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);ground=h-55;player.x=Math.max(48,Math.min(75,w*.16));if(player.onGround)player.y=ground-player.size;draw();
  }
  function heart(x,y,s){
    ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.moveTo(0,s*.38);
    ctx.bezierCurveTo(-s*1.25,-s*.35,-s*.58,-s*1.05,0,-s*.48);
    ctx.bezierCurveTo(s*.58,-s*1.05,s*1.25,-s*.35,0,s*.38);
    ctx.shadowColor="#f3a9c4";ctx.shadowBlur=15;const g=ctx.createLinearGradient(-s,-s,s,s);g.addColorStop(0,"#ffe9f1");g.addColorStop(1,"#d66f9b");ctx.fillStyle=g;ctx.fill();ctx.restore();
  }
  function drawGirl(x,feetY,tilt=0){
    const run=Math.sin(elapsed*13),air=!player.onGround;
    ctx.save();ctx.translate(x,feetY-27);ctx.rotate(tilt*.35);
    // Shadow
    ctx.fillStyle="rgba(8,5,12,.28)";ctx.beginPath();ctx.ellipse(0,29,17,4,0,0,Math.PI*2);ctx.fill();
    // Legs
    ctx.strokeStyle="#f1c2b5";ctx.lineWidth=5;ctx.lineCap="round";
    const stride=air?run*3:run*5;
    ctx.beginPath();ctx.moveTo(-3,12);ctx.lineTo(-7+stride,23);ctx.lineTo(-11+stride*1.3,27);ctx.stroke();
    ctx.beginPath();ctx.moveTo(5,12);ctx.lineTo(8-stride,23);ctx.lineTo(11-stride*1.3,27);ctx.stroke();
    ctx.fillStyle="#f5bfd0";
    ctx.beginPath();ctx.ellipse(-11+stride*1.3,28,5,2.7,-.15,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(11-stride*1.3,28,5,2.7,.15,0,Math.PI*2);ctx.fill();
    // Arms
    ctx.strokeStyle="#f4c8bd";ctx.lineWidth=4;ctx.beginPath();
    ctx.moveTo(-5,-5);ctx.lineTo(-12,1+run*3);ctx.lineTo(-10,7+run*3);
    ctx.moveTo(7,-5);ctx.lineTo(13,1-run*3);ctx.lineTo(11,7-run*3);ctx.stroke();
    // Dress, seen from the side
    ctx.fillStyle="#df91b0";ctx.strokeStyle="#f8cddd";ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(-5,-9);ctx.quadraticCurveTo(3,-12,8,-7);ctx.lineTo(12,12);ctx.quadraticCurveTo(1,16,-10,12);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle="#fff0f5";ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(5,-5);ctx.lineTo(7,-9);ctx.closePath();ctx.fill();
    // Neck and side-profile face, looking right
    ctx.fillStyle="#f5c9b9";ctx.fillRect(1,-17,5,8);
    ctx.fillStyle="#f7d1c4";ctx.beginPath();ctx.ellipse(3,-22,8,10,.08,0,Math.PI*2);ctx.fill();
    // Long hair flowing behind her
    ctx.fillStyle="#694052";ctx.beginPath();ctx.moveTo(-3,-31);ctx.quadraticCurveTo(-15,-35,-14,-21);ctx.lineTo(-17,-8);ctx.quadraticCurveTo(-9,-12,-7,-19);ctx.quadraticCurveTo(-3,-25,2,-27);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.arc(1,-25,10,Math.PI*.95,Math.PI*2.15);ctx.quadraticCurveTo(10,-22,7,-16);ctx.lineTo(3,-17);ctx.lineTo(5,-25);ctx.closePath();ctx.fill();
    // Profile fringe, nose, one visible eye and smile
    ctx.fillStyle="#694052";ctx.beginPath();ctx.moveTo(-7,-27);ctx.quadraticCurveTo(0,-37,8,-29);ctx.quadraticCurveTo(5,-27,4,-23);ctx.quadraticCurveTo(0,-25,-7,-22);ctx.closePath();ctx.fill();
    ctx.fillStyle="#503342";ctx.beginPath();ctx.arc(7,-22,1.15,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#b86e7d";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(9,-17);ctx.quadraticCurveTo(7,-15,5,-16);ctx.stroke();
    ctx.fillStyle="#f7c5d7";ctx.beginPath();ctx.moveTo(-3,-32);ctx.quadraticCurveTo(-9,-38,-11,-32);ctx.quadraticCurveTo(-10,-28,-4,-30);ctx.moveTo(-4,-32);ctx.quadraticCurveTo(1,-38,3,-33);ctx.quadraticCurveTo(2,-28,-4,-30);ctx.fill();
    ctx.restore();
  }
  function draw(){
    if(!w)return;ctx.clearRect(0,0,w,h);
    const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,"#39243b");bg.addColorStop(1,"#17101d");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    for(let i=0;i<34;i++){const x=(i*97-distance*.12)%(w+10),y=(i*53)%Math.max(1,ground-25);ctx.fillStyle="rgba(255,224,238,"+(.12+(i%3)*.06)+")";ctx.beginPath();ctx.arc((x+w+10)%(w+10),y,i%4===0?1.7:1,0,Math.PI*2);ctx.fill();}
    ctx.strokeStyle="rgba(244,180,205,.38)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,ground+3);ctx.lineTo(w,ground+3);ctx.stroke();
    ctx.fillStyle="rgba(233,163,192,.12)";ctx.fillRect(0,ground+5,w,h-ground);
    obstacles.forEach(o=>{ctx.save();ctx.translate(o.x,o.y);ctx.shadowColor="rgba(244,150,190,.35)";ctx.shadowBlur=12;ctx.fillStyle="#a65c83";ctx.strokeStyle="#f1bfd1";ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-o.width/2,-o.height,o.width,o.height,7);ctx.fill();ctx.stroke();ctx.restore();});
    tokens.forEach(t=>{ctx.save();ctx.translate(t.x,t.y);ctx.rotate(Math.sin(elapsed*5+t.phase)*.18);ctx.shadowColor="#ffe7a7";ctx.shadowBlur=18;ctx.fillStyle="#ffe7a7";ctx.font="22px serif";ctx.textAlign="center";ctx.fillText("✦",0,7);ctx.restore();});
    particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.font="15px serif";ctx.fillText(p.char,p.x,p.y);ctx.globalAlpha=1;});
    ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.rotation);heart(0,0,player.size);ctx.restore();

    if(running){ctx.fillStyle="rgba(255,226,237,.65)";ctx.font="10px 'DM Sans',sans-serif";ctx.textAlign="left";ctx.fillText("ДАЛЬШЕ — БОЛЬШЕ ♥",14,20);}
  }
  function hud(){scoreNode.textContent=String(score);starsNode.textContent=String(stars);}
  function burst(x,y,char="♥",color="#ffdce9"){for(let i=0;i<9;i++)particles.push({x,y,vx:(Math.random()-.5)*150,vy:(Math.random()-.8)*150,life:.8,char,color});}
  function jump(){
    if(!running)return;
    if(player.onGround){player.vy=-570;player.onGround=false;burst(player.x,player.y+10,"✦","#f5bfd2");}
  }
  function spawnObstacle(){const tall=Math.random()<.28?54:34+Math.random()*15;obstacles.push({x:w+30,y:ground,width:22+Math.random()*13,height:tall});}
  function spawnToken(){tokens.push({x:w+20,y:ground-65-Math.random()*75,phase:Math.random()*6});}
  function end(){
    running=false;paused=false;cancelAnimationFrame(raf);pauseButton.disabled=true;
    const record=score>best;if(record){best=score;bestNode.textContent=String(best);try{localStorage.setItem(bestKey,String(best));}catch(e){}}
    title.textContent=record?"Новый рекорд!":"Забег окончен";
    copy.textContent="Ты пробежала "+score+" метров и собрала "+stars+" звёздочек. "+(record?"Это твой лучший результат! ":"") +"Попробуешь ещё раз?";
    startButton.textContent="Ещё один забег ♥";overlay.hidden=false;hint.hidden=true;draw();
  }
  function frame(t){
    if(!running)return;const dt=Math.min(.035,(t-last)/1000||0);last=t;elapsed+=dt;distance+=speed*dt/10;score=Math.floor(distance);speed=Math.min(490,255+distance*.45);
    player.vy+=1450*dt;player.y+=player.vy*dt;
    if(player.y>=ground-player.size){player.y=ground-player.size;player.vy=0;player.onGround=true;player.rotation=0;}else player.rotation=Math.max(-.35,Math.min(.35,player.vy/1500));
    spawnAt-=dt;tokenAt-=dt;if(spawnAt<=0){spawnObstacle();spawnAt=Math.max(.72,1.35-distance/1400)+Math.random()*.42;}
    if(tokenAt<=0){spawnToken();tokenAt=1.1+Math.random()*1.25;}
    for(let i=obstacles.length-1;i>=0;i--){const o=obstacles[i];o.x-=speed*dt;
      if(Math.abs(o.x-player.x)<o.width/2+player.size*.62&&player.y+player.size*.65>o.y-o.height+5&&player.y-player.size*.65<o.y){burst(player.x,player.y,"♥","#ffb5ce");end();return;}
      if(o.x<-40)obstacles.splice(i,1);
    }
    for(let i=tokens.length-1;i>=0;i--){const q=tokens[i];q.x-=speed*dt;
      if(Math.hypot(q.x-player.x,q.y-player.y)<player.size+15){tokens.splice(i,1);stars++;distance+=12;burst(q.x,q.y,"✦","#ffe7a7");hud();}
      else if(q.x<-30)tokens.splice(i,1);
    }
    particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;});particles=particles.filter(p=>p.life>0);
    score=Math.floor(distance);scoreNode.textContent=String(score);draw();if(running)raf=requestAnimationFrame(frame);
  }
  function start(){
    cancelAnimationFrame(raf);running=true;paused=false;elapsed=0;distance=0;score=0;stars=0;speed=255;spawnAt=.8;tokenAt=.5;
    obstacles=[];tokens=[];particles=[];player.y=ground-player.size;player.vy=0;player.onGround=true;player.rotation=0;
    hud();overlay.hidden=true;hint.hidden=false;pauseButton.disabled=false;pauseButton.textContent="Ⅱ";status.textContent="Прыгай через препятствия и собирай звёздочки ♥";last=0;raf=requestAnimationFrame(frame);
  }
  function pause(){
    if(!running)return;running=false;paused=true;cancelAnimationFrame(raf);pauseButton.textContent="▶";title.textContent="Передохнём?";copy.textContent="Твой результат — "+Math.floor(distance)+". Когда будешь готова, продолжим ♥";startButton.textContent="Продолжить";overlay.hidden=false;
  }
  function resume(){if(!paused)return;paused=false;running=true;overlay.hidden=true;pauseButton.textContent="Ⅱ";last=0;raf=requestAnimationFrame(frame);}
  canvas.addEventListener("pointerdown",e=>{e.preventDefault();if(running)jump();});
  stage.addEventListener("keydown",e=>{if(e.code==="Space"||e.code==="ArrowUp"){e.preventDefault();jump();}});
  startButton.addEventListener("click",()=>paused?resume():start());
  pauseButton.addEventListener("click",()=>paused?resume():pause());
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&running)pause();});
  window.addEventListener("resize",resize);canvas.setAttribute("tabindex","0");
  resize();hud();
})();

/* Memory pairs */
(() => {
  const grid=document.getElementById("memoryGrid"),reset=document.getElementById("memoryReset");
  if(!grid||!reset)return;
  const symbols=["💗","🌙","🌷","⭐","🧸","🍓"];
  let first=null,lock=false,moves=0,pairs=0;
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  function start(){
    first=null;lock=false;moves=0;pairs=0;
    document.getElementById("memoryMoves").textContent="0";
    document.getElementById("memoryPairs").textContent="0 / 6";
    document.getElementById("memoryStatus").textContent="Ищи одинаковые карточки ♥";
    grid.innerHTML="";
    shuffle([...symbols,...symbols]).forEach((symbol,index)=>{
      const b=document.createElement("button");b.type="button";b.className="memory-card";b.textContent="？";b.setAttribute("aria-label","Закрытая карточка "+(index+1));
      b.dataset.symbol=symbol;
      b.addEventListener("click",()=>{
        if(lock||b.classList.contains("is-open")||b.classList.contains("is-matched"))return;
        b.textContent=symbol;b.classList.add("is-open");b.setAttribute("aria-label",symbol);
        if(!first){first=b;return;}
        moves++;document.getElementById("memoryMoves").textContent=String(moves);
        if(first.dataset.symbol===b.dataset.symbol){
          first.classList.add("is-matched");b.classList.add("is-matched");first.disabled=true;b.disabled=true;first=null;pairs++;
          document.getElementById("memoryPairs").textContent=pairs+" / 6";
          if(pairs===6)document.getElementById("memoryStatus").textContent="Ура! Все пары найдены за "+moves+" ходов. Ты умница ♥";
        }else{
          lock=true;const previous=first;first=null;
          setTimeout(()=>{[previous,b].forEach(x=>{x.classList.remove("is-open");x.textContent="？";x.setAttribute("aria-label","Закрытая карточка");});lock=false;},700);
        }
      });
      grid.appendChild(b);
    });
  }
  reset.addEventListener("click",start);start();
})();

/* 15 seconds of love */
(() => {
  const start=document.getElementById("clickStart"),heart=document.getElementById("clickHeart");
  if(!start||!heart)return;
  const timeNode=document.getElementById("clickTime"),scoreNode=document.getElementById("clickScore"),bestNode=document.getElementById("clickBest"),message=document.getElementById("clickMessage");
  let time=15,score=0,timer=null,active=false,best=0;
  try{best=Number(localStorage.getItem("katya-click-love-best"))||0;}catch(e){}
  bestNode.textContent=String(best);
  function finish(){
    active=false;clearInterval(timer);heart.disabled=true;start.disabled=false;start.textContent="Ещё раз ♥";
    if(score>best){best=score;bestNode.textContent=String(best);try{localStorage.setItem("katya-click-love-best",String(best));}catch(e){}}
    message.textContent="Время! Ты отправила "+score+" поцелуев. "+(score>=best?"Новый рекорд! ":"")+"♥";
  }
  start.addEventListener("click",()=>{
    if(active)return;time=15;score=0;active=true;heart.disabled=false;start.disabled=true;
    timeNode.textContent="15";scoreNode.textContent="0";message.textContent="Поехали! Быстрее, быстрее ♥";start.textContent="Игра идёт…";
    timer=setInterval(()=>{time--;timeNode.textContent=String(time);if(time<=0)finish();},1000);
  });
  heart.addEventListener("click",()=>{
    if(!active)return;score++;scoreNode.textContent=String(score);
    heart.style.transform="scale(.9)";setTimeout(()=>{heart.style.transform="";},80);
  });
})();

/* Build a dream date */
(() => {
  const optionsNode=document.getElementById("dateOptions");
  if(!optionsNode)return;
  const questions=[
    {title:"Куда отправимся?",choices:["На вечернюю прогулку 🌙","В уютное кафе ☕","На маленькое приключение ✨"]},
    {title:"Что возьмём с собой?",choices:["Какао и что-нибудь сладкое 🍫","Кофе и долгие разговоры ☕","Фотоаппарат для общих снимков 📸"]},
    {title:"Чем закончим вечер?",choices:["Посмотрим на звёзды ⭐","Устроим кино вдвоём 🎬","Будем гулять, пока не надоест 💗"]}
  ];
  let step=0,answers=[];
  const stepBox=document.getElementById("dateStep"),result=document.getElementById("dateResult");
  const count=document.getElementById("dateStepCount"),question=document.getElementById("dateQuestion");
  function render(){
    result.hidden=true;stepBox.hidden=false;
    count.textContent="ШАГ "+(step+1)+" ИЗ 3";question.textContent=questions[step].title;
    optionsNode.replaceChildren();
    questions[step].choices.forEach(choice=>{
      const b=document.createElement("button");b.type="button";b.className="date-option";b.textContent=choice;
      b.addEventListener("click",()=>{answers[step]=choice;step++;if(step<3)render();else finish();});
      optionsNode.appendChild(b);
    });
  }
  function finish(){
    stepBox.hidden=true;result.hidden=false;
    document.getElementById("dateResultText").textContent=answers.join(" → ")+". Главное условие: держаться за руки и быть рядом ♥";
  }
  document.getElementById("dateAgain").addEventListener("click",()=>{step=0;answers=[];render();});
  render();
})();

/* Personal quiz: how well Katya knows him */
(() => {
  const root=document.getElementById("about-me-quiz");
  if(!root)return;
  const questions=[
    {q:"Какая моя любимая еда?",a:["Пицца","Пельмени","Суши","Бургеры"],c:1},
    {q:"Какой напиток я люблю больше всего?",a:["Кофе","Кола","Red Bull","Чай"],c:2},
    {q:"Какой мой любимый цвет?",a:["Чёрный","Белый","Красный","Синий"],c:0},
    {q:"Чем я люблю заниматься в свободное время?",a:["Играть в футбол","Смотреть TikTok","Читать книги","Готовить"],c:1},
    {q:"Какая моя любимая музыкальная группа?",a:["Король и Шут","The Matrixx","Linkin Park","Кино"],c:1},
    {q:"Чего я больше всего боюсь?",a:["Высоты","Темноты","Потерять тебя","Пауков"],c:2},
    {q:"В какой город я хочу поехать вместе с тобой?",a:["Москва","Санкт-Петербург","Сочи","Казань"],c:1},
    {q:"Что делает меня по-настоящему счастливым?",a:["Новая покупка","Выходной","Ты","Победа в игре"],c:2},
    {q:"Где познакомились Даня и Катя?",a:["В школе","На Дайвинчике","На прогулке","Через общих друзей"],c:1},
    {q:"Кто первым проявил инициативу — Даня или Катя?",a:["Катя","Даня","Оба одновременно","Никто не помнит"],c:1},
    {q:"Кто первым признался в любви — Даня или Катя?",a:["Катя","Даня","Оба одновременно","Пока никто"],c:1},
    {q:"Как Даня чаще всего называет Катю?",a:["Любимая","Катюша","Катя","Котёнок"],c:2},
    {q:"Что Дане больше всего нравится во внешности Кати?",a:["Глаза","Улыбка","Волосы","Всё"],c:3},
    {q:"Что Даня больше всего любит делать, когда они с Катей вместе?",a:["Гулять","Смотреть фильмы","Целовать Катю","Играть"],c:2},
    {q:"Какой подарок Кати особенно запомнился Дане?",a:["Часы","Арома-диффузор в машину","Кошелёк","Наушники"],c:1},
    {q:"Что делает Даня, когда начинает скучать по Кате?",a:["Пересматривает фото","Звонит друзьям","Пишет Кате","Ждёт встречи молча"],c:2},
    {q:"Что делает Даня, когда нервничает или переживает?",a:["Идёт гулять","Слушает музыку","Написывает или звонит Кате","Старается отвлечься игрой"],c:2},
    {q:"Что Даня больше всего ценит в отношениях с Катей?",a:["Подарки и сюрпризы","Совместное время, близость, заботу и внимание","Красивые фотографии вместе","Совпадение во всех интересах"],c:1},
    {q:"Какое совместное воспоминание Даня считает самым дорогим?",a:["Первое свидание","Первый поцелуй","Первый подарок","Первый разговор"],c:1},
    {q:"Что Даня больше всего любит в обычных встречах с Катей?",a:["Ходить по магазинам","Смотреть фильмы","Возможность просто побыть рядом","Пробовать новую еду"],c:2},
    {q:"Что чувствует Даня, когда Катя его обнимает?",a:["Спокойствие","Смущение","Счастье","Волнение"],c:2},
    {q:"Чего Даня больше всего ждёт перед встречей с Катей?",a:["Подарка","Поцелуя и возможности провести время вместе","Совместной прогулки с друзьями","Похода в кафе"],c:1},
    {q:"Какой момент с Катей Даня хотел бы пережить ещё раз?",a:["Первую прогулку","Первый Новый год","Первый подарок","Первую переписку"],c:0},
    {q:"Что чувствует Даня, когда приходится прощаться с Катей после встречи?",a:["Облегчение","Злость","Становится грустно, не хочется расставаться","Ничего особенного"],c:2},
    {q:"Что Даня хотел бы услышать от Кати в самый трудный день?",a:["«Ты у меня самый лучший»","«Пойдём гулять»","«Я приготовила сюрприз»","«Давай посмотрим фильм»"],c:0},
    {q:"Что для Дани важнее всего в отношениях с Катей?",a:["Подарки","Общие увлечения","Только романтика","Доверие, верность, любовь, нежность и возможность быть рядом"],c:3},
    {q:"О чём Даня чаще всего думает, когда остаётся один и скучает по Кате?",a:["О работе и учёбе","О следующей встрече, общих моментах и своей любви к ней","О покупках","Об играх"],c:1},
    {q:"Как Даня хотел бы провести идеальный вечер с Катей?",a:["На шумной вечеринке","В одиночестве за фильмом","Просто быть рядом, неважно чем заниматься","За компьютерной игрой"],c:2},
    {q:"Что для Дани самое сложное во время разлуки с Катей?",a:["Не иметь возможности обнять её, видеть улыбку и проводить время вместе","Не ходить в кафе","Не получать подарки","Не смотреть фильмы"],c:0},
    {q:"Что Даня хотел бы сделать в первую очередь, если бы Катя сейчас оказалась рядом?",a:["Предложить поесть","Пойти гулять","Подарить цветы","Поцеловать её"],c:3},
    {q:"Какое слово лучше всего описывает чувства Дани к Кате?",a:["Дружба","Симпатия","Привычка","Любовь"],c:3},
    {q:"Что Даня хотел бы сохранить в отношениях с Катей на долгие годы?",a:["Только совместные фотографии","Нежность, заботу, внимание и умение радоваться мелочам","Только традицию дарить подарки","Общие музыкальные вкусы"],c:1},
    {q:"Как Даня понимает, что рядом с ним именно тот человек, с которым он хочет быть?",a:["У них одинаковые хобби","Они никогда не спорят","Ему спокойно и хорошо рядом, он хочет её видеть и может быть собой","Они любят одинаковую еду"],c:2},
    {q:"Какой самый главный подарок Даня хотел бы получить от Кати?",a:["Новые часы","Что-нибудь, сделанное своими руками","Дорогой телефон","Путешествие"],c:1},
    {q:"Что Даня хотел бы чаще всего говорить Кате?",a:["Что пора домой","Что нужно купить продукты","Что он хочет посмотреть фильм","Как сильно любит её, как она ему нужна и как много значит для него"],c:3},
  ];
  const questionNode=document.getElementById("quizQuestion"),options=document.getElementById("quizOptions");
  const progress=document.getElementById("quizProgressText"),bar=document.getElementById("quizProgressBar");
  const questionArea=document.getElementById("quizQuestionArea"),result=document.getElementById("quizResult");
  let index=0,score=0,locked=false;
  function render(){
    locked=false;result.hidden=true;questionArea.hidden=false;
    const item=questions[index];
    progress.textContent="ВОПРОС "+(index+1)+" ИЗ "+questions.length;
    bar.style.width=((index/questions.length)*100)+"%";
    questionNode.textContent=item.q;options.replaceChildren();
    item.a.forEach((answer,i)=>{
      const button=document.createElement("button");button.type="button";button.className="quiz-option";button.textContent=answer;
      button.addEventListener("click",()=>{
        if(locked)return;locked=true;
        const correct=i===item.c;if(correct)score++;
        button.classList.add(correct?"is-correct":"is-wrong");
        Array.from(options.children).forEach((el,n)=>{el.disabled=true;if(n===item.c)el.classList.add("is-correct");});
        window.setTimeout(()=>{index++;if(index<questions.length)render();else finish();},650);
      });
      options.appendChild(button);
    });
  }
  function finish(){
    questionArea.hidden=true;result.hidden=false;bar.style.width="100%";
    document.getElementById("quizScore").textContent=score+" / "+questions.length;
    const title=document.getElementById("quizResultTitle"),copy=document.getElementById("quizResultText");
    if(score===questions.length){title.textContent="Ты знаешь меня на все 100%!";copy.textContent="Вот это да! Ты замечаешь даже маленькие детали обо мне. Люблю тебя ♥";}
    else if(score>=5){title.textContent="Ты очень хорошо меня знаешь!";copy.textContent="Почти всё правильно! Но у меня ещё остались секреты, которые тебе предстоит узнать ♥";}
    else if(score>=3){title.textContent="Нам есть что вспомнить!";copy.textContent="Некоторые ответы оказались непростыми. Зато теперь ты знаешь обо мне чуточку больше ♥";}
    else{title.textContent="Это только начало!";copy.textContent="Не расстраивайся. Впереди ещё много моментов, чтобы узнать друг друга лучше ♥";}
  }
  document.getElementById("quizAgain").addEventListener("click",()=>{index=0;score=0;render();});
  render();
})();

/* Games hub tab switching — one source of truth for every browser */
(() => {
  const ids=["heart-rain","love-dash","love-memory","heart-click","puzzle","heart-game","date-game","about-me-quiz","guess-choice","tender-wheel","trap-game","heart-pong","tic-tac-toe","adult-wheel"];
  const tabIds=["tabRain","tabDash","tabMemory","tabClick","tabPuzzle","tabCatch","tabDate","tabQuiz","tabGuess","tabWheel","tabTrap","tabPong","tabTtt","tabAdultWheel"];
  const tabs=tabIds.map(id=>document.getElementById(id));
  const panels=ids.map(id=>document.getElementById(id));
  function show(index){
    if(index<0||index>=panels.length||!panels[index])return;
    panels.forEach((panel,i)=>{
      if(!panel)return;
      const active=i===index;
      panel.hidden=!active;
      panel.setAttribute("aria-hidden",String(!active));
      panel.style.setProperty("display",active?"block":"none","important");
    });
    tabs.forEach((tab,i)=>{
      if(!tab)return;
      const active=i===index;
      tab.classList.toggle("is-active",active);
      tab.setAttribute("aria-selected",String(active));
    });
    window.dispatchEvent(new Event("resize"));
  }
  tabs.forEach((tab,i)=>{
    if(tab)tab.addEventListener("click",event=>{event.preventDefault();show(i);});
  });
  show(0);
})();
