(() => {
  const root=document.getElementById("trap-game");
  if(!root || root.dataset.ready==="1")return;
  root.dataset.ready="1";
  const $=id=>root.querySelector("#"+id);
  const pads=[...root.querySelectorAll(".trap-pad")];
  const players=["Даня","Катя"];
  const colors=["Розовый","Голубой","Жёлтый","Фиолетовый"];
  let player=0,round=1,scores=[0,0],roundScores=[0,0],wins=[0,0],lives=3,level=0,sequence=[],step=0,phase="idle",busy=false,timer=null,seconds=12,retry=false;
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const randomDifferent=last=>{let n=Math.floor(Math.random()*3);if(n>=last)n++;return n;};
  function stopTimer(){if(timer){clearTimeout(timer);timer=null;}}
  function status(s){$("trapStatus").textContent=s;}
  function showScores(){
    for(let i=0;i<2;i++){
      $("trapPlayerScore"+i).textContent=scores[i]+" очков";
      $("trapPlayerLives"+i).textContent=(i===player&&phase!=="idle"?"♥ ".repeat(lives):"♥ ♥ ♥").trim();
      $("trapPlayerCard"+i).classList.toggle("is-current",phase!=="finished"&&player===i);
    }
    $("trapRound").textContent="РАУНД "+round+" / 3";
    $("trapTurn").textContent="ХОД: "+players[player].toUpperCase();
  }
  function padsEnabled(on){pads.forEach(p=>p.disabled=!on);}
  function buttons({start=false,next=false,restart=false}={}){
    $("trapStart").hidden=!start;$("trapNext").hidden=!next;$("trapRestart").hidden=!restart;
  }
  async function flash(n){
    const p=pads[n];p.classList.add("is-lit");
    await wait(330);p.classList.remove("is-lit");await wait(150);
  }
  async function playSequence(){
    phase="show";busy=true;padsEnabled(false);buttons();
    $("trapSequence").textContent="Смотри внимательно…";
    status("Запомни цвета и их порядок. Сейчас будет показана комбинация.");
    await wait(500);
    for(const n of sequence){if(phase!=="show")return;await flash(n);}
    if(phase!=="show")return;
    phase="input";busy=false;step=0;seconds=12;padsEnabled(true);
    $("trapSequence").textContent="ТВОЙ ХОД · "+sequence.length+" СИГНАЛОВ";
    $("trapTimer").textContent="12";
    status("Повтори последовательность! На это есть 12 секунд.");
    tick();
  }
  function tick(){
    stopTimer();
    if(phase!=="input")return;
    timer=setTimeout(()=>{
      seconds--;
      $("trapTimer").textContent=String(seconds);
      if(seconds<=0){mistake("Время вышло!");}
      else tick();
    },1000);
  }
  function mistake(reason){
    stopTimer();phase="ready";retry=true;busy=false;padsEnabled(false);lives--;showScores();
    if(lives<=0){
      phase="turnover";
      $("trapSequence").textContent="ЛОВУШКА СРАБОТАЛА";
      status(reason+" Попытки закончились. Результат "+players[player]+": "+roundScores[player]+" очков.");
      buttons({next:true});$("trapNext").textContent=player===0?"Передать ход Кате ♥":"Завершить раунд ♥";
    }else{
      $("trapSequence").textContent="Попался! Осталось ♥ "+lives;
      status(reason+" Осталось "+lives+" попытки. Попробуй ещё раз — комбинация та же.");
      buttons({start:true});$("trapStart").textContent="Повторить комбинацию";
    }
  }
  function nextLevel(){
    level++;sequence.push(randomDifferent(sequence[sequence.length-1]));
    $("trapLevel").textContent="УРОВЕНЬ "+level;
    playSequence();
  }
  function startPlayer(){
    stopTimer();lives=3;level=0;sequence=[];retry=false;roundScores[player]=0;phase="ready";busy=false;
    $("trapTimer").textContent="—";$("trapLevel").textContent="УРОВЕНЬ 0";
    $("trapSequence").textContent="Ход "+players[player];
    status("Нажми «Начать уровень». Сначала запомни цвета, затем повтори их.");
    buttons({start:true});$("trapStart").textContent="Начать уровень";
    $("trapNext").hidden=true;showScores();
  }
  function finishRound(){
    const a=roundScores[0],b=roundScores[1];
    let message;
    if(a===b)message="Раунд вничью — "+a+":"+b;
    else {const w=a>b?0:1;wins[w]++;message="Раунд забирает "+players[w]+"! "+a+":"+b;}
    $("trapSequence").textContent=message;
    status("Счёт побед в матчах: Даня "+wins[0]+" — Катя "+wins[1]+".");
    if(round>=3||wins[0]===2||wins[1]===2){
      phase="finished";buttons({restart:true});$("trapTurn").textContent="МАТЧ ЗАВЕРШЁН";
      $("trapSequence").textContent=wins[0]===wins[1]?"НИЧЬЯ! ♥":"ПОБЕДА: "+players[wins[0]>wins[1]?0:1].toUpperCase()+" ♥";
      return;
    }
    round++;player=0;phase="between";buttons({next:true});$("trapNext").textContent="Начать следующий раунд →";
  }
  pads.forEach(p=>p.addEventListener("click",async()=>{
    if(phase!=="input"||busy)return;
    busy=true;const n=Number(p.dataset.pad);
    await flash(n);
    if(phase!=="input")return;
    if(n!==sequence[step]){mistake("Неверный цвет.");return;}
    step++;
    if(step===sequence.length){
      stopTimer();phase="ready";retry=false;busy=false;padsEnabled(false);
      roundScores[player]++;scores[player]++;showScores();
      $("trapSequence").textContent="ПРАВИЛЬНО! +1 ОЧКО ♥";
      status("Отлично! Следующий уровень будет сложнее — комбинация станет длиннее.");
      $("trapTimer").textContent="✓";buttons({start:true});$("trapStart").textContent="Следующий уровень";
    }else{
      busy=false;
      $("trapSequence").textContent="ПОВТОРЕНО: "+step+" / "+sequence.length;
      $("trapTimer").textContent=String(seconds);padsEnabled(true);
    }
  }));
  $("trapStart").addEventListener("click",()=>{
    if(phase==="idle"){scores=[0,0];roundScores=[0,0];wins=[0,0];round=1;player=0;phase="ready";startPlayer();}
    else if(phase==="ready"){
      if(retry){retry=false;playSequence();return;}
      if(level===0){sequence=[0,1,2,3].sort(()=>Math.random()-.5).slice(0,3);level=1;$("trapLevel").textContent="УРОВЕНЬ 1";playSequence();return;}
      nextLevel();
    }
  });
  $("trapNext").addEventListener("click",()=>{
    if(phase==="turnover"&&player===0){player=1;startPlayer();return;}
    if(phase==="turnover"&&player===1){finishRound();return;}
    if(phase==="between"){player=0;startPlayer();return;}
    if(phase==="finished")return;
  });
  $("trapRestart").addEventListener("click",()=>{
    stopTimer();phase="idle";player=0;round=1;scores=[0,0];roundScores=[0,0];wins=[0,0];lives=3;level=0;sequence=[];retry=false;padsEnabled(false);
    $("trapSequence").textContent="Готовы к дуэли?";
    $("trapTimer").textContent="—";$("trapLevel").textContent="УРОВЕНЬ 0";
    $("trapTurn").textContent="ХОД ДАНИ";$("trapRound").textContent="РАУНД 1 / 3";
    status("Два игрока, три раунда. Кто лучше запомнит комбинации?");
    buttons({start:true});$("trapStart").textContent="Начать матч ♥";showScores();
  });
  padsEnabled(false);buttons({start:true});$("trapStart").textContent="Начать матч ♥";showScores();
})();