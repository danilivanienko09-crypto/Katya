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



// Interactive 4x4 photo puzzle: tap two pieces or drag one onto another.
(() => {
  const board = document.getElementById("puzzleBoard");
  if (!board) return;
  const movesLabel = document.getElementById("puzzleMoves");
  const status = document.getElementById("puzzleStatus");
  const win = document.getElementById("puzzleWin");
  const preview = document.getElementById("showPreview");
  const size = 4;
  let order = Array.from({length:size*size}, (_,i)=>i);
  let selected = null, moves = 0, dragFrom = null;
  const solved = () => order.every((value,index)=>value===index);
  const position = index => ({x:index%size,y:Math.floor(index/size)});
  function render() {
    board.innerHTML = "";
    order.forEach((piece,index) => {
      const p=position(piece), tile=document.createElement("button");
      tile.type="button";
      tile.className="puzzle-piece"+(selected===index?" selected":"");
      tile.setAttribute("aria-label","Кусочек "+(piece+1));
      tile.style.backgroundPosition=(p.x/(size-1)*100)+"% "+(p.y/(size-1)*100)+"%";
      tile.draggable=true;
      tile.addEventListener("click",()=>choose(index));
      tile.addEventListener("dragstart",e=>{dragFrom=index;e.dataTransfer.setData("text/plain",String(index));});
      tile.addEventListener("dragover",e=>{e.preventDefault();tile.classList.add("drag-over");});
      tile.addEventListener("dragleave",()=>tile.classList.remove("drag-over"));
      tile.addEventListener("drop",e=>{e.preventDefault();tile.classList.remove("drag-over");swap(dragFrom,index);dragFrom=null;});
      board.appendChild(tile);
    });
    movesLabel.textContent="ХОДЫ: "+moves;
  }
  function choose(index) {
    if(selected===null){selected=index;render();return;}
    if(selected===index){selected=null;render();return;}
    swap(selected,index);
  }
  function swap(a,b) {
    if(a===null||a===undefined||b===null||b===undefined||a===b)return;
    [order[a],order[b]]=[order[b],order[a]];
    selected=null;moves++;render();
    if(solved()){
      status.textContent="Фотография снова целая! 💗";
      win.hidden=false;
      win.scrollIntoView({behavior:"smooth",block:"center"});
    } else status.textContent="Уже получается! Продолжай собирать ♥";
  }
  function shuffle() {
    do {
      for(let i=order.length-1;i>0;i--){
        const k=Math.floor(Math.random()*(i+1));
        [order[i],order[k]]=[order[k],order[i]];
      }
    } while(solved());
    selected=null;moves=0;win.hidden=true;
    status.textContent="Собери фотографию из 16 кусочков 💗";
    board.style.backgroundImage="";
    board.style.backgroundSize="";
    board.querySelectorAll(".puzzle-piece").forEach(tile=>tile.style.visibility="visible");
    preview.dataset.open="0";preview.textContent="Посмотреть фото";
    render();
  }
  document.getElementById("shufflePuzzle").addEventListener("click",shuffle);
  document.getElementById("playAgain").addEventListener("click",shuffle);
  preview.addEventListener("click",()=>{
    const opened=preview.dataset.open==="1";
    preview.dataset.open=opened?"0":"1";
    preview.textContent=opened?"Посмотреть фото":"Скрыть фото";
    board.style.backgroundImage=opened?"":"url('images/photo-01.jpg')";
    board.style.backgroundSize=opened?"":"100% 100%";
    board.querySelectorAll(".puzzle-piece").forEach(tile=>tile.style.visibility=opened?"visible":"hidden");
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


// A small virtual hug for Katya.
(() => {
  const button = document.getElementById("hugButton");
  const message = document.getElementById("hugMessage");
  const hearts = document.getElementById("hugHearts");
  if (!button || !message || !hearts) return;
  const notes = [
    "Обнимаю крепко-крепко. И ещё чуточку крепче. ♥",
    "Представь, что я рядом и целую тебя в макушку.",
    "Пусть это объятие напомнит: ты мне очень дорога.",
    "Одно большое объятие уже летит к тебе. Лови! ♡",
    "Если бы мог, сейчас ни за что не отпускал бы тебя."
  ];
  let last = -1;
  button.addEventListener("click", () => {
    let next;
    do { next = Math.floor(Math.random() * notes.length); } while (next === last);
    last = next;
    message.textContent = notes[next];
    hearts.replaceChildren();
    for (let i = 0; i < 13; i++) {
      const heart = document.createElement("span");
      heart.className = "hug-particle";
      heart.textContent = i % 3 === 0 ? "♡" : "♥";
      heart.style.left = (35 + Math.random() * 30) + "%";
      heart.style.setProperty("--drift", (Math.random() * 180 - 90) + "px");
      heart.style.setProperty("--turn", (Math.random() * 70 - 35) + "deg");
      heart.style.animationDelay = (Math.random() * .35) + "s";
      hearts.appendChild(heart);
    }
    window.setTimeout(() => hearts.replaceChildren(), 2300);
  });
})();


// Draw a random little date ticket.
(() => {
  const button = document.getElementById("dateIdeaButton");
  const ticket = document.getElementById("dateTicket");
  const output = document.getElementById("dateIdea");
  if (!button || !ticket || !output) return;
  const ideas = [
    "Устроить вечернюю прогулку и купить что-нибудь вкусное по дороге.",
    "Найти новое уютное место и долго разговаривать обо всём.",
    "Устроить домашний киносеанс с пледом и любимыми вкусностями.",
    "Сфотографировать друг друга и сохранить новый общий кадр.",
    "Съездить туда, где мы ещё ни разу не были.",
    "Встретить закат вместе и никуда не торопиться.",
    "Приготовить что-нибудь вместе, даже если получится немного смешно.",
    "Устроить день без планов: просто быть рядом и делать, что захочется."
  ];
  let previous = -1;
  button.addEventListener("click", () => {
    let index;
    do { index = Math.floor(Math.random() * ideas.length); } while (index === previous);
    previous = index;
    output.textContent = ideas[index];
    ticket.classList.remove("is-new");
    void ticket.offsetWidth;
    ticket.classList.add("is-new");
  });
})();
