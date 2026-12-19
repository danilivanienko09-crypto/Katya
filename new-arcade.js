(() => {
 const $=id=>document.getElementById(id);
 const stage=$("pongStage"),canvas=$("pongCanvas");
 if(stage&&canvas&&!stage.dataset.ready){
  stage.dataset.ready="1";const ctx=canvas.getContext("2d");
  let W=800,H=420,raf=0,running=false,score=[0,0],target=7;
  const paddle={w:12,h:92,left:H/2-46,right:H/2-46},ball={x:W/2,y:H/2,vx:5,vy:2.8,r:10};
  const overlay=$("pongOverlay"),start=$("pongStart"),status=$("pongStatus");
  const fullscreenGlyph='<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="display:block;width:22px;height:22px;min-width:22px;min-height:22px;overflow:visible"><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M3 16v3a2 2 0 0 0 2 2h3" fill="none" stroke="#e8a9bc" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  $("pongFullscreen").innerHTML=fullscreenGlyph;
  $("pongExit").innerHTML=fullscreenGlyph;
  $("pongFullscreen").setAttribute("aria-label","Развернуть игру");
  $("pongExit").setAttribute("aria-label","Свернуть игру");
  function resize(){const full=stage.classList.contains("is-fullscreen");W=Math.max(300,stage.clientWidth);H=Math.max(220,stage.clientHeight);canvas.width=Math.round(W*devicePixelRatio);canvas.height=Math.round(H*devicePixelRatio);ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);paddle.h=Math.max(64,Math.min(110,H*.23));paddle.w=12;paddle.left=Math.min(H-paddle.h,Math.max(0,paddle.left));paddle.right=Math.min(H-paddle.h,Math.max(0,paddle.right));draw();}
  function resetBall(dir){ball.x=W/2;ball.y=H/2;ball.vx=dir*(4.4+Math.random()*1.3);ball.vy=(Math.random()-.5)*5;}
  function draw(){if(!ctx)return;ctx.clearRect(0,0,W,H);ctx.strokeStyle="rgba(232,169,188,.22)";ctx.setLineDash([7,10]);ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle="#e8a9bc";ctx.shadowColor="#e8a9bc";ctx.shadowBlur=18;ctx.fillRect(22,paddle.left,paddle.w,paddle.h);ctx.fillRect(W-22-paddle.w,paddle.right,paddle.w,paddle.h);
   ctx.font="24px Georgia";ctx.textAlign="center";ctx.fillText("♥",ball.x,ball.y+8);ctx.shadowBlur=0;
  }
  function frame(){if(!running)return;ball.x+=ball.vx;ball.y+=ball.vy;if(ball.y<ball.r||ball.y>H-ball.r)ball.vy*=-1;
   if(ball.vx<0&&ball.x<43&&ball.y>paddle.left&&ball.y<paddle.left+paddle.h){ball.x=44;ball.vx=Math.abs(ball.vx)*1.045;ball.vy+=(ball.y-(paddle.left+paddle.h/2))*.075;}
   if(ball.vx>0&&ball.x>W-43&&ball.y>paddle.right&&ball.y<paddle.right+paddle.h){ball.x=W-44;ball.vx=-Math.abs(ball.vx)*1.045;ball.vy+=(ball.y-(paddle.right+paddle.h/2))*.075;}
   if(ball.x<0||ball.x>W){const winner=ball.x<0?1:0;score[winner]++;$("pongScore"+winner).textContent=score[winner];if(score[winner]>=target){running=false;cancelAnimationFrame(raf);overlay.hidden=false;$("pongOverlayTitle").textContent=winner===0?"Победил Даня! ♥":"Победила Катя! ♥";$("pongOverlayText").textContent="Счёт "+score[0]+" : "+score[1]+". Сыграем ещё?";start.textContent="Реванш ♥";status.textContent="Матч завершён.";return;}resetBall(winner===0?1:-1);}
   draw();raf=requestAnimationFrame(frame);
  }
  function setPaddle(side,centerY){paddle[side]=Math.max(0,Math.min(H-paddle.h,centerY-paddle.h/2));draw();}
  const activePointers=new Map();
  function pointerPoint(e){
    const r=canvas.getBoundingClientRect();
    let fieldX,fieldY;
    if(stage.classList.contains("is-rotated")){
      fieldX=(e.clientY-r.top)/Math.max(1,r.height)*W;
      fieldY=(r.right-e.clientX)/Math.max(1,r.width)*H;
    }else{
      fieldX=(e.clientX-r.left)/Math.max(1,r.width)*W;
      fieldY=(e.clientY-r.top)/Math.max(1,r.height)*H;
    }
    return {side:fieldX<W/2?"left":"right",y:Math.max(0,Math.min(H,fieldY))};
  }
  canvas.style.touchAction="none";
  canvas.addEventListener("pointerdown",e=>{
    e.preventDefault();const p=pointerPoint(e);activePointers.set(e.pointerId,p.side);
    try{canvas.setPointerCapture(e.pointerId);}catch(_){}
    setPaddle(p.side,p.y);
  },{passive:false});
  canvas.addEventListener("pointermove",e=>{
    if(!activePointers.has(e.pointerId))return;
    e.preventDefault();const p=pointerPoint(e);setPaddle(activePointers.get(e.pointerId),p.y);
  },{passive:false});
  function releasePointer(e){activePointers.delete(e.pointerId);}
  canvas.addEventListener("pointerup",releasePointer);
  canvas.addEventListener("pointercancel",releasePointer);
  canvas.addEventListener("lostpointercapture",releasePointer);
  document.addEventListener("keydown",e=>{if(!running)return;const step=24;if(e.key==="w"||e.key==="W")paddle.left=Math.max(0,paddle.left-step);if(e.key==="s"||e.key==="S")paddle.left=Math.min(H-paddle.h,paddle.left+step);if(e.key==="ArrowUp")paddle.right=Math.max(0,paddle.right-step);if(e.key==="ArrowDown")paddle.right=Math.min(H-paddle.h,paddle.right+step);draw();});
  function begin(){score=[0,0];$("pongScore0").textContent="0";$("pongScore1").textContent="0";target=Number($("pongTarget").value);resetBall(Math.random()>.5?1:-1);overlay.hidden=true;running=true;status.textContent="Игра идёт!";cancelAnimationFrame(raf);resize();raf=requestAnimationFrame(frame);}
  start.addEventListener("click",begin);$("pongTarget").addEventListener("change",()=>target=Number($("pongTarget").value));
  let fullscreenHost=null, originalParent=null, originalNext=null, savedScrollY=0;
  function enterFull(e){
    e?.preventDefault?.();e?.stopPropagation?.();
    if(stage.classList.contains("is-fullscreen"))return;
    originalParent=stage.parentNode;originalNext=stage.nextSibling;savedScrollY=window.scrollY||window.pageYOffset||0;
    fullscreenHost=document.createElement("div");fullscreenHost.className="pong-fullscreen-host";
    document.body.appendChild(fullscreenHost);fullscreenHost.appendChild(stage);
    stage.classList.add("is-fullscreen");
    stage.classList.toggle("is-rotated",window.innerHeight>window.innerWidth);
    $("pongExit").hidden=false;
    document.documentElement.classList.add("pong-lock");
    document.body.classList.add("pong-lock");
    requestAnimationFrame(()=>{resize();draw();});
    setTimeout(()=>{resize();draw();},180);
    setTimeout(()=>{resize();draw();},500);
  }
  function exitFull(e){
    e?.preventDefault?.();e?.stopPropagation?.();
    if(!stage.classList.contains("is-fullscreen"))return;
    stage.classList.remove("is-fullscreen","is-rotated");
    if(originalParent){
      if(originalNext&&originalNext.parentNode===originalParent)originalParent.insertBefore(stage,originalNext);
      else originalParent.appendChild(stage);
    }
    fullscreenHost?.remove();fullscreenHost=null;
    $("pongExit").hidden=true;
    document.documentElement.classList.remove("pong-lock");
    document.body.classList.remove("pong-lock");
    requestAnimationFrame(()=>{window.scrollTo(0,savedScrollY);resize();draw();});
  }
  $("pongFullscreen").addEventListener("click",enterFull);
  $("pongExit").addEventListener("click",exitFull);
  window.addEventListener("resize",()=>{if(stage.classList.contains("is-fullscreen"))stage.classList.toggle("is-rotated",window.innerHeight>window.innerWidth);requestAnimationFrame(()=>{resize();draw();});});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&stage.classList.contains("is-fullscreen"))exitFull(e);});
  const refreshWhenVisible=()=>{if(stage.getBoundingClientRect().width>0){resize();draw();}};
  if("ResizeObserver" in window){const ro=new ResizeObserver(()=>refreshWhenVisible());ro.observe(stage);}
  document.addEventListener("visibilitychange",refreshWhenVisible);
  window.addEventListener("orientationchange",()=>{if(stage.classList.contains("is-fullscreen"))stage.classList.toggle("is-rotated",window.innerHeight>window.innerWidth);setTimeout(refreshWhenVisible,250);});
  window.addEventListener("pageshow",()=>setTimeout(refreshWhenVisible,80));
  resize();setTimeout(refreshWhenVisible,250);setTimeout(refreshWhenVisible,900);
 }
 const board=$("tttBoard");
 if(board&&!board.dataset.ready){
  board.dataset.ready="1";let cells=Array(9).fill(""),turn=0,scores=[0,0],done=false,winningLine=[];
  const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const buttons=[...board.querySelectorAll(".ttt-cell")];
  function render(){buttons.forEach((b,i)=>{b.textContent=cells[i]==="X"?"♥":cells[i]==="O"?"✦":"";b.disabled=!!cells[i]||done;b.classList.toggle("is-winner",winningLine.includes(i));});$("tttScore0").textContent=scores[0];$("tttScore1").textContent=scores[1];$("tttTurn").textContent=done?"РАУНД ЗАВЕРШЁН":(turn===0?"ХОД ДАНИ · ♥":"ХОД КАТИ · ✦");}
  function reset(){cells=Array(9).fill("");turn=0;done=false;winningLine=[];$("tttStatus").textContent="Первый ход за Даней ♥";render();}
  buttons.forEach((b,i)=>b.addEventListener("click",()=>{if(done||cells[i])return;cells[i]=turn===0?"X":"O";const line=wins.find(row=>cells[row[0]]&&row.every(n=>cells[n]===cells[row[0]]));if(line){done=true;winningLine=line;scores[turn]++;$("tttStatus").textContent=(turn===0?"Даня":"Катя")+" победил(а)! ♥";}else if(cells.every(Boolean)){done=true;$("tttStatus").textContent="Ничья! Отличная партия ♥";}else turn=1-turn;render();}));
  $("tttAgain").addEventListener("click",reset);$("tttReset").addEventListener("click",()=>{scores=[0,0];reset();$("tttStatus").textContent="Счёт сброшен. Начинаем заново ♥";});
  render();
 }
})();