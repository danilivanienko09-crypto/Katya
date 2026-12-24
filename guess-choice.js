(() => {
  const $ = id => document.getElementById(id);
  const root = $("guess-choice");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "1";
  const questions = [
    {q:"Как я предпочту провести свободный вечер с тобой?",a:["Сходить в шумное место","Неважно, главное быть вместе","Провести вечер отдельно за своими делами","Посмотреть что-нибудь с друзьями"],c:1},
    {q:"Какой подарок обрадует меня больше всего?",a:["Дорогой гаджет","Что-то сделанное своими руками","Одежда известного бренда","Деньги на покупку"],c:1},
    {q:"Что больше всего может расстроить меня в отношениях?",a:["Когда не хватает внимания","Когда планы меняются","Когда мы выбираем разные фильмы","Когда спорим о мелочах"],c:0},
    {q:"Какое свидание для меня идеальное?",a:["Поездка в красивое место","Ужин в дорогом ресторане","Поход на концерт","Вечер в торговом центре"],c:0},
    {q:"Что я больше всего ценю в тебе?",a:["Твой стиль","То, как я чувствую себя рядом с тобой","Твои подарки","Твои увлечения"],c:1},
    {q:"Чего мне хочется от тебя после тяжёлого дня?",a:["Чтобы мы пошли гулять","Чтобы обняла и просто побыла рядом","Чтобы устроила сюрприз","Чтобы оставила меня одного"],c:1},
    {q:"Куда я бы хотел уехать с тобой на выходные?",a:["К морю","В большой город","В горы и красивые пейзажи","В шумный парк развлечений"],c:2},
    {q:"Что я выберу: один дорогой подарок или много маленьких сюрпризов?",a:["Один дорогой подарок","Много маленьких сюрпризов","Мне важнее внимание, чем сам подарок","Лучше вообще без подарков"],c:2},
    {q:"Если ты предложишь сорваться куда-нибудь прямо сейчас, что я сделаю?",a:["Сразу соглашусь и поеду","Предложу заранее всё спланировать","Откажусь от поездки","Скажу выбрать место тебе"],c:1},
    {q:"Как я чаще всего показываю тебе любовь?",a:["Только словами","Подарками","Всеми способами понемногу","Редко говорю и показываю"],c:2},
    {q:"Какое качество в людях я ценю больше всего?",a:["Юмор","Амбициозность","Верность и преданность","Общительность"],c:2},
    {q:"Как я предпочту отдохнуть после тяжёлой рабочей недели?",a:["Встретиться с большой компанией","Провести спокойный вечер с тобой","Уехать куда-нибудь одному","Посвятить всё время играм"],c:1},
    {q:"Какой комплимент от тебя мне особенно приятен?",a:["«Ты сегодня красиво одет»","«Ты самый сильный»","«Я скучаю по тебе, даже когда мы недавно виделись»","«Ты всё умеешь»"],c:2},
    {q:"Что для меня самое важное в нашем совместном будущем?",a:["Часто путешествовать","Создать уютный дом и жить вместе","Покупать дорогие вещи","Всегда быть занятыми делами"],c:1},
    {q:"Если ты захочешь сделать мне сюрприз, что мне понравится больше?",a:["Чтобы я сам выбрал, что получить","Чтобы ты сама всё придумала и организовала","Чтобы ты спросила заранее","Чтобы сюрприза не было"],c:1},
    {q:"Что мне больше всего нравится делать вместе с тобой?",a:["Разговаривать обо всём на свете","Обниматься и нежиться","Гулять и исследовать новые места","Дурачиться и смеяться","Смотреть фильмы и отдыхать","Просто лежать рядом и ничего не делать","Мне всё нравится"],c:6},
    {q:"Что для меня важнее всего в отношениях?",a:["Только романтика","Доверие и честность","Только общие интересы","Чтобы всегда соглашались друг с другом","Всё перечисленное"],c:4},
    {q:"Что я выберу для идеального вечера вдвоём?",a:["Ужин при свечах","Прогулку под вечерним небом","Обниматься и смотреть фильм","Поехать куда-нибудь без плана"],c:2},
    {q:"Что я сделаю, если ты загрустишь?",a:["Попытаюсь отвлечься","Спрошу, что случилось и чем помочь","Оставлю тебя одну","Сразу начну давать советы"],c:1},
    {q:"Что бы я хотел, чтобы ты поняла о моих чувствах?",a:["Ты — самый дорогой мне человек","Я всегда выбираю тебя","Рядом с тобой я по-настоящему счастлив","Всё перечисленное"],c:[0,2]}
  ];
  let index=0,score=0,locked=false;
  const question=$("guessQuestion"),options=$("guessOptions"),feedback=$("guessFeedback"),next=$("guessNext");
  const answerHint=document.createElement("p");
  answerHint.className="guess-answer-hint";
  answerHint.setAttribute("aria-live","polite");
  options.parentNode.insertBefore(answerHint,options);
  function render(){
    locked=false;
    $("guessQuestionArea").hidden=false;$("guessResult").hidden=true;
    question.textContent=questions[index].q;
    $("guessProgressText").textContent="ВОПРОС "+(index+1)+" ИЗ "+questions.length;
    const percent=Math.round((index+1)/questions.length*100);
    $("guessProgressPercent").textContent=percent+"%";
    $("guessProgressBar").style.width=(index/questions.length*100)+"%";
    feedback.hidden=true;next.hidden=true;options.innerHTML="";
    answerHint.textContent=Array.isArray(questions[index].c)
      ?"В этом вопросе два подходящих ответа — выбери только один."
      :"Один правильный ответ.";
    questions[index].a.forEach((answer,i)=>{
      const button=document.createElement("button");
      button.type="button";button.className="guess-option";button.textContent=answer;
      button.addEventListener("click",()=>choose(i));
      options.appendChild(button);
    });
  }
  function choose(choice){
    if(locked)return;locked=true;
    const q=questions[index],correct=Array.isArray(q.c)?q.c.includes(choice):choice===q.c;
    if(correct)score++;
    [...options.children].forEach((button,i)=>{
      button.disabled=true;
      if(i===choice&&correct)button.classList.add("is-correct");
      if(i===choice&&!correct)button.classList.add("is-wrong");
    });
    feedback.hidden=false;
    feedback.textContent=correct?"Угадала! Ты хорошо меня знаешь ♥":"Не совсем! Я бы выбрал: "+(Array.isArray(q.c)?q.c.map(i=>q.a[i]).join(" и "):q.a[q.c])+".";
    next.hidden=false;
    next.textContent=index===questions.length-1?"Узнать результат ♥":"Следующий вопрос →";
  }
  function finish(){
    $("guessQuestionArea").hidden=true;$("guessResult").hidden=false;
    $("guessProgressBar").style.width="100%";$("guessProgressPercent").textContent="100%";
    $("guessScore").textContent=score+" / "+questions.length;
    const title=$("guessResultTitle"),copy=$("guessResultText");
    if(score>=18){title.textContent="Ты знаешь меня почти без слов!";copy.textContent="Ты угадала почти всё. Мне очень приятно, что ты так хорошо меня чувствуешь ♥";}
    else if(score>=14){title.textContent="Ты очень хорошо меня знаешь!";copy.textContent="Столько правильных ответов! Похоже, ты замечаешь во мне даже то, что я не всегда говорю вслух ♥";}
    else if(score>=9){title.textContent="У нас много общего, и ещё есть открытия";copy.textContent="Некоторые ответы оказались неожиданными. Теперь ты знаешь обо мне чуточку больше ♥";}
    else{title.textContent="Это только начало нашей игры";copy.textContent="Главное не количество баллов, а то, что мы продолжаем узнавать друг друга. Впереди ещё много общего ♥";}
  }
  next.addEventListener("click",()=>{if(index===questions.length-1)finish();else{index++;render();}});
  $("guessAgain").addEventListener("click",()=>{index=0;score=0;render();});
  render();
})();