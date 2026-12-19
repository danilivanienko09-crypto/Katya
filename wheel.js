(() => {
  const wheel=document.getElementById("tenderWheel"),button=document.getElementById("tenderSpin"),result=document.getElementById("tenderResult");
  if(!wheel||!button||!result)return;
  const tasks=[
    "Обними меня крепко-крепко и задержись в объятиях чуть дольше обычного.",
    "Подарим друг другу поцелуй — просто потому, что можем.",
    "Скажи мне один комплимент, который давно хотелось произнести.",
    "Возьмёмся за руки и немного побудем так, не торопясь.",
    "Включим любимую песню и устроим маленький танец.",
    "Скажи, за что ты особенно ценишь наши отношения.",
    "Улыбнись мне — а я постараюсь запомнить эту улыбку.",
    "Загадай одно маленькое желание для нашей следующей встречи."
  ];
  let rotation=0,spinning=false;
  button.addEventListener("click",()=>{
    if(spinning)return;
    spinning=true;button.disabled=true;result.textContent="Колесо выбирает… ♥";
    const index=Math.floor(Math.random()*tasks.length),target=(360-index*45+360)%360,current=((rotation%360)+360)%360;
    rotation+=1800+((target-current+360)%360);
    wheel.style.transform="rotate("+rotation+"deg)";
    window.setTimeout(()=>{result.textContent=tasks[index];button.disabled=false;button.textContent="Крутить ещё раз ♥";spinning=false;},4600);
  });
})();
