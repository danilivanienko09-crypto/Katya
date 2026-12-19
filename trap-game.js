(() => {
  const root=document.getElementById("trap-game");
  if(!root)return;
  const $=id=>document.getElementById(id);
  const pads=[...root.querySelectorAll(".trap-pad")];
  const names=["Даня","Катя"];
  let scores=[0,0],round=1,player=0,lives=3,sequence=[],inputIndex=0,locked=true,phase="idle",wins=[0,0],timer=null,retry=false;
  const wait=ms=>new Promise(resolve=>{timer=setTimeout(resolve,ms);});
  function clearTimer(){if(timer)clearTimeout(timer);timer=null;}
  function paint(){
    for(let i=0;i<2;i++){
      $("trapPlayerCard"+i).classList.toggle("is-current",phase!=="finished"&&player===i);
      $("trapPlayerScore"+i).textContent=scores[i]+" очков";
      $("trapPlayerLives"+i).textContent="♥ ".repeat(Math.max(0,livesFor(i))).trim()||"—";
    }
    $("trapRound").textContent="МАТЧ: "+round+" ИЗ 3";
    $("trapTurn").textContent="ХОД "+names[player].toUpperCase();
  }
  function livesFor(i){return phase==="idle"?3:(i===player?lives:3);}
  function setStatus(s){$("trapStatus").textContent=s;}
  function enablePads(on){pads.forEach(b=>b.disabled=!on);}
  async function flash(index){
    const b=pads[index];b.classList.add("is-lit");await wait(420);b.classList.remove("is-lit");await wait(180);
  }
  async function showSequence(){
    locked=true;enablePads(false);phase="show";
    $("trapSequence").textContent="Запоминай последовательность…";
    await wait(550);
    for(const n of sequence){if(phase!=="show")return;await flash(n);}
    if(phase!=="show")return;
    phase="input";locked=false;inputIndex=0;enablePads(true);
    $("trapSequence").textContent="Повтори: "+sequence.length+" сигналов";
    setStatus("Твой ход, "+names[player]+"! Нажимай цвета в том же порядке.");
  }
  function beginTurn(){
    clearTimer();lives=3;sequence=[];inputIndex=0;phase="ready";locked=true;enablePads(false);
    paint();
    $("trapStart").hidden=true;$("trapNext").hidden=true;$("trapRestart").hidden=true;
    $("trapSequence").textContent="Ход "+names[player];
    setStatus("Нажми «Показать комбинацию», запомни цвета и повтори их.");
    $("trapStart").hidden=false;$("trapStart").textContent="Показать комбинацию";
  }
  function nextLevel(){
    sequence.push(Math.floor(Math.random()*4));
    showSequence();
  }
  function wrong(){
    lives--;paint();locked=true;enablePads(false);
    if(lives<=0){
      phase="turnover";
      $("trapSequence").textContent="Ловушка сработала!";
      setStatus(names[player]+" ошиб"+(player===0?"ся":"лась")+" и теряет ход. Очки: "+scores[player]+".");
      $("trapStart").hidden=true;$("trapNext").hidden=false;$("trapNext").textContent=player===0?"Передать ход Кате ♥":"Подвести итог раунда ♥";
    }else{
      phase="ready";retry=true;
      $("trapSequence").textContent="Не получилось!";
      setStatus("Осталось попыток: "+lives+". Попробуй ещё раз — комбинация начинается заново.");
      $("trapStart").hidden=false;$("trapStart").textContent="Повторить комбинацию";
    }
  }
  function startSequence(){
    if(phase==="ready"){if(sequence.length===0)sequence=[Math.floor(Math.random()*4),Math.floor(Math.random()*4),Math.floor(Math.random()*4)];}
    showSequence();
  }
  pads.forEach((b)=>b.addEventListener("click",async()=>{
    if(locked||phase!=="input")return;
    locked=true;const chosen=Number(b.dataset.pad);
    await flash(chosen);
    if(chosen!==sequence[inputIndex]){wrong();return;}
    inputIndex++;
    if(inputIndex===sequence.length){
      scores[player]++;paint();phase="ready";retry=false;enablePads(false);
      $("trapSequence").textContent="Верно! +1 очко ♥";
      setStatus("Отлично! Следующая комбинация будет длиннее.");
      $("trapStart").hidden=false;$("trapStart").textContent="Следующий уровень";
    }else{
      locked=false;
      $("trapSequence").textContent="Верно: "+inputIndex+" / "+sequence.length;
      enablePads(true);
    }
  }));
  $("trapStart").addEventListener("click",()=>{
    if(phase==="idle"){scores=[0,0];wins=[0,0];round=1;player=0;beginTurn();}
    else if(phase==="ready"){if(retry)showSequence();else if(sequence.length===0)startSequence();else nextLevel();}
  });
  $("trapNext").addEventListener("click",()=>{
    if(player===0){player=1;beginTurn();return;}
    const winner=scores[0]===scores[1]?-1:(scores[0]>scores[1]?0:1);
    if(winner>=0)wins[winner]++;
    if(winner<0)setStatus("Раунд закончился вничью!");
    else setStatus("Раунд забирает "+names[winner]+"! Счёт побед: "+wins[0]+" : "+wins[1]+".");
    if(round>=3||wins[0]>=2||wins[1]>=2){
      phase="finished";locked=true;enablePads(false);
      $("trapSequence").textContent=wins[0]===wins[1]?"Ничья!":"Победитель — "+names[wins[0]>wins[1]?0:1]+" ♥";
      $("trapTurn").textContent="МАТЧ ЗАВЕРШЁН";
      $("trapNext").hidden=true;$("trapRestart").hidden=false;
      return;
    }
    round++;player=0;beginTurn();
  });
  $("trapRestart").addEventListener("click",()=>{
    phase="idle";scores=[0,0];wins=[0,0];round=1;player=0;lives=3;sequence=[];retry=false;paint();
    $("trapStart").hidden=false;$("trapStart").textContent="Начать матч ♥";
    $("trapNext").hidden=true;$("trapRestart").hidden=true;
    $("trapSequence").textContent="Готовы проверить память?";
    setStatus("Каждый игрок играет по очереди. Побеждает тот, кто наберёт больше очков за свой ход.");
  });
  enablePads(false);paint();
})();