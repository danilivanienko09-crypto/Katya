(() => {
  const wheel=document.getElementById("adultWheel"),button=document.getElementById("adultSpin"),result=document.getElementById("adultResult");
  if(!wheel||!button||!result)return;
  const tasks=[
    "Устрой мне медленный приватный танец. Не отводи взгляд и не торопись.",
    "Шепни на ухо свою самую дерзкую фантазию о нашем вечере.",
    "Поцелуями осыпь шею и плечи — медленно, дразняще, без спешки.",
    "Выбери, что я сниму или оставлю на себе. Решение — только если мне тоже хочется.",
    "Завяжи мне глаза и устрой несколько минут поцелуев и нежных прикосновений.",
    "Скажи прямо, чего тебе хочется от меня этой ночью. Без стеснения, но с уважением к границам.",
    "Сделай чувственный массаж, постепенно превращая его в долгую прелюдию — только по взаимному желанию.",
    "По очереди назовите по три желания, которые давно хотелось попробовать вместе. Выберите одно, на которое оба согласны."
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