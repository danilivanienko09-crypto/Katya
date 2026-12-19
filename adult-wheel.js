(() => {
  const wheel=document.getElementById("adultWheel"),button=document.getElementById("adultSpin"),result=document.getElementById("adultResult");
  if(!wheel||!button||!result)return;
  const tasks=[
    "Поцелуй меня так, будто мы не виделись целую вечность.",
    "Прошепчи мне на ушко самое нескромное, что сейчас приходит в голову.",
    "Поцелуй меня в шею — медленно и нежно.",
    "Скажи, какой мой образ кажется тебе самым соблазнительным.",
    "Устрой мне минуту поцелуев: выбирай место сам(а), но без спешки.",
    "Подойди вплотную и скажи, чего тебе сейчас хочется — только если обоим комфортно.",
    "Выключите свет, включите музыку и устройте долгие объятия с поцелуями.",
    "Загадай одно дерзкое, но приятное желание на этот вечер — вместе решим, исполнять ли его."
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