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
