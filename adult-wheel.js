(() => {
  const wheel=document.getElementById("adultWheel"),button=document.getElementById("adultSpin"),result=document.getElementById("adultResult");
  if(!wheel||!button||!result)return;
  const tasks=[
    "Поцелуй меня в губы, шею и ключицы, не останавливаясь, пока я сам(а) не попрошу.",
    "Сними с меня одну вещь медленно, глядя мне в глаза. Потом поменяемся ролями.",
    "Посади меня к себе на колени лицом к себе и целуй так, будто мы одни во всём мире.",
    "Прижми меня к стене, держи за талию и целуй шею. Сначала спроси, нравится ли мне так.",
    "Завяжи мне глаза. В течение минуты удивляй меня поцелуями в разные места, а я буду угадывать.",
    "Расстегни на мне несколько пуговиц или молнию медленно и остановись там, где я скажу.",
    "Устрой массаж спины и плеч, затем переходи к поцелуям и объятиям — темп выбираем вместе.",
    "Назови вслух одно конкретное желание на эту ночь. Если оба согласны — воплотите его; если нет, придумайте дерзкую замену."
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