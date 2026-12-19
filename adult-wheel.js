(() => {
  const wheel=document.getElementById("adultWheel"),button=document.getElementById("adultSpin"),result=document.getElementById("adultResult");
  if(!wheel||!button||!result)return;
  const tasks=[
    "Снимайте друг с друга одежду по одной вещи — медленно, по очереди.",
    "Посади меня к себе на колени лицом к себе и не отпускай, пока мы целуемся.",
    "Прижми меня к стене, обними за талию и целуй шею.",
    "Завяжи мне глаза: я буду угадывать, куда ты меня целуешь.",
    "Медленно расстёгивай на мне одежду, останавливаясь по моему желанию.",
    "Сделай мне чувственный массаж, а продолжение выберем вместе."
  ];
  let rotation=0,spinning=false;
  button.addEventListener("click",()=>{
    if(spinning)return;
    spinning=true;button.disabled=true;result.textContent="Выбираем настроение вечера… ♥";
    const index=Math.floor(Math.random()*tasks.length),target=(360-index*60+360)%360,current=((rotation%360)+360)%360;
    rotation+=1800+((target-current+360)%360);
    wheel.style.transform="rotate("+rotation+"deg)";
    window.setTimeout(()=>{result.textContent=tasks[index];button.disabled=false;button.textContent="Крутить ещё раз ♥";spinning=false;},4600);
  });
})();