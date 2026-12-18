(() => {
  function initScratchCard() {
    const canvas = document.getElementById("scratchCanvas");
    const area = document.getElementById("scratchArea");
    const status = document.getElementById("scratchStatus");
    const reset = document.getElementById("scratchReset");
    if (!canvas || !area || !status || !reset || canvas.dataset.ready === "1") return;
    canvas.dataset.ready = "1";
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let drawing = false, revealed = false, lastCheck = 0;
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
      ctx.fillStyle = "rgba(255,255,255,.38)";
      for (let y=8; y<rect.height; y+=12) ctx.fillRect(0,y,rect.width,1);
      ctx.fillStyle = "rgba(63,70,80,.72)";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = "600 12px DM Sans, sans-serif";
      ctx.fillText("ПОТРИ ЗДЕСЬ", rect.width/2, rect.height/2-8);
      ctx.font = "24px Georgia, serif"; ctx.fillText("✧", rect.width/2, rect.height/2+22);
      ctx.globalCompositeOperation = "destination-out";
      revealed = false; status.textContent = "Сотри серебро, чтобы увидеть сюрприз";
    }
    function point(e) {
      const r = canvas.getBoundingClientRect();
      return {x:e.clientX-r.left,y:e.clientY-r.top};
    }
    function scratch(e) {
      const p=point(e); ctx.beginPath(); ctx.arc(p.x,p.y,25,0,Math.PI*2); ctx.fill();
      if (performance.now()-lastCheck>450) { lastCheck=performance.now(); checkProgress(); }
    }
    function checkProgress() {
      if (revealed) return;
      const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      let clear=0, total=0;
      for(let i=3;i<data.length;i+=4){total++;if(data[i]<80)clear++;}
      if(clear/total>.42){revealed=true;ctx.clearRect(0,0,canvas.width,canvas.height);status.textContent="Сюрприз открыт. Это послание только для тебя ♥";}
    }
    canvas.addEventListener("pointerdown",e=>{if(revealed)return;drawing=true;canvas.setPointerCapture(e.pointerId);scratch(e);e.preventDefault();});
    canvas.addEventListener("pointermove",e=>{if(!drawing)return;scratch(e);e.preventDefault();});
    ["pointerup","pointercancel","lostpointercapture"].forEach(n=>canvas.addEventListener(n,()=>drawing=false));
    reset.addEventListener("click",coat);
    if("ResizeObserver" in window){new ResizeObserver(coat).observe(area);}else window.addEventListener("resize",coat);
    coat();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initScratchCard,{once:true});else initScratchCard();
})();