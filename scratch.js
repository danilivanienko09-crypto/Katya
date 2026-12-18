(() => {
  function initScratchCard() {
    const canvas = document.getElementById("scratchCanvas");
    const area = document.getElementById("scratchArea");
    const status = document.getElementById("scratchStatus");
    const reset = document.getElementById("scratchReset");
    if (!canvas || !area || !status || !reset || canvas.dataset.ready === "1") return;
    canvas.dataset.ready = "1";
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const revealed = [false, false, false];
    let drawing = false, lastCheck = 0;
    function coat() {
      const rect = area.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      g.addColorStop(0, "#f7f8fa"); g.addColorStop(.22, "#aeb4bd");
      g.addColorStop(.48, "#e5e8ec"); g.addColorStop(.72, "#969da8");
      g.addColorStop(1, "#f4f5f7");
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = g; ctx.fillRect(0, 0, rect.width, rect.height);
      ctx.fillStyle = "rgba(255,255,255,.18)";
      ctx.fillRect(0, 0, rect.width, 3);
      ctx.fillStyle = "rgba(63,70,80,.72)";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "600 12px DM Sans, sans-serif";
      ctx.fillText("СОТРИ, ЧТОБЫ УЗНАТЬ", rect.width/2, rect.height/2);
      ctx.globalCompositeOperation = "destination-out";
      revealed.fill(false);
      status.textContent = "Сотри серебро в каждом месте — здесь спрятаны три фразы ♥";
    }
    function point(e) {
      const r = canvas.getBoundingClientRect();
      return {x:e.clientX-r.left,y:e.clientY-r.top};
    }
    function scratch(e) {
      const p=point(e);
      ctx.beginPath(); ctx.arc(p.x,p.y,25,0,Math.PI*2); ctx.fill();
      if (performance.now()-lastCheck>220) { lastCheck=performance.now(); checkProgress(); }
    }
    function checkProgress() {
      const w=canvas.width, h=canvas.height, data=ctx.getImageData(0,0,w,h).data;
      const bandH=Math.floor(h/3);
      let newly=0;
      for(let band=0;band<3;band++){
        if(revealed[band]) continue;
        let clear=0,total=0;
        const y0=band*bandH, y1=band===2?h:(band+1)*bandH;
        for(let y=y0;y<y1;y+=2) for(let x=0;x<w;x+=2){
          const alpha=data[(y*w+x)*4+3]; total++; if(alpha<80) clear++;
        }
        if(total && clear/total>.62){revealed[band]=true;newly++;}
      }
      const count=revealed.filter(Boolean).length;
      if(count===3) status.textContent="Все три послания открыты. И каждое — для тебя ♥";
      else if(newly) status.textContent=count===1?"Первое послание открыто. Ищи следующее ♥": "Ещё одно послание открыто. Осталось совсем немного ♥";
      else if(count===0) status.textContent="Сотри серебро в каждом месте — здесь спрятаны три фразы ♥";
    }
    canvas.addEventListener("pointerdown",e=>{drawing=true;canvas.setPointerCapture(e.pointerId);scratch(e);e.preventDefault();});
    canvas.addEventListener("pointermove",e=>{if(!drawing)return;scratch(e);e.preventDefault();});
    ["pointerup","pointercancel","lostpointercapture"].forEach(n=>canvas.addEventListener(n,()=>drawing=false));
    reset.addEventListener("click",coat);
    if("ResizeObserver" in window){new ResizeObserver(()=>{if(!drawing)coat();}).observe(area);}else window.addEventListener("resize",()=>{if(!drawing)coat();});
    coat();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initScratchCard,{once:true});else initScratchCard();
})();