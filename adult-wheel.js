(() => {
  const wheel=document.getElementById("adultWheel"),button=document.getElementById("adultSpin"),result=document.getElementById("adultResult");
  if(!wheel||!button||!result)return;
  const tasks=[
    "Начните с долгого поцелуя — без спешки и без отвлечений.",
    "Устройте друг другу расслабляющий массаж плеч и спины.",
    "По очереди прошепчите друг другу на ухо что-нибудь особенно приятное.",
    "Медленно потанцуйте вдвоём под одну вашу любимую песню.",
    "Устройте раунд флирта: каждый говорит, что его особенно привлекает в другом.",
    "Придумайте маленький романтический сюрприз друг для друга прямо сейчас.",
    "Погасите яркий свет, включите спокойную музыку и уделите время нежным объятиям.",
    "Каждый загадывает одно желание для вашего вечера — и вы вместе решаете, какое исполнить."
  ];
  let rotation=0,spinning=false;
  button.addEventListener("click",()=>{
    if(spinning)return;
    spinning=true;button.disabled=true;result.textContent="Выбираем настроение вечера… ♥";
    const index=Math.floor(Math.random()*tasks.length),target=(360-index*45+360)%360,current=((rotation%360)+360)%360;
    rotation+=1800+((target-current+360)%360);
    wheel.style.transform="rotate("+rotation+"deg)";
    window.setTimeout(()=>{result.textContent=tasks[index];button.disabled=false;button.textContent="Крутить ещё раз ♥";spinning=false;},4600);
  });
})();