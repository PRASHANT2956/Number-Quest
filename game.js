(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const patterns = [
    {seq:[2,4,6,null,10],answer:8,opts:[7,8,9,12],why:"Add 2 each time."},
    {seq:[3,6,12,null,48],answer:24,opts:[18,20,24,36],why:"Multiply by 2 each time."},
    {seq:[1,4,9,null,25],answer:16,opts:[12,15,16,18],why:"These are square numbers."},
    {seq:[20,18,16,null,12],answer:14,opts:[13,14,15,16],why:"Subtract 2 each time."},
    {seq:[1,1,2,3,null,8],answer:5,opts:[4,5,6,7],why:"Each number is the sum of the previous two."},
    {seq:[5,10,20,null,80],answer:40,opts:[30,35,40,45],why:"Multiply by 2 each time."},
    {seq:[100,90,80,null,60],answer:70,opts:[65,70,75,72],why:"Subtract 10 each time."},
    {seq:[2,3,5,8,null,21],answer:13,opts:[11,12,13,14],why:"Add the previous two numbers."},
    {seq:[4,9,16,null,36],answer:25,opts:[20,24,25,28],why:"These are square numbers."},
    {seq:[81,27,9,null,1],answer:3,opts:[2,3,4,6],why:"Divide by 3 each time."}
  ];
  let level=1, score=0, mistakes=0, combo=0, hints=3, seconds=0, current=null, locked=false, paused=false, timer=null, flawless=true;
  const saved = (()=>{try{return JSON.parse(localStorage.getItem("numberQuestSave")||"null")}catch{return null}})();
  function shuffle(a){return [...a].sort(()=>Math.random()-.5)}
  function fmt(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
  function save(){localStorage.setItem("numberQuestSave",JSON.stringify({level,score,mistakes,combo,hints,seconds,flawless}))}
  function update(){
    $("level").textContent=level;$("score").textContent=score;$("timer").textContent=fmt(seconds);
    $("combo").textContent="×"+combo;$("mistakes").textContent=mistakes;$("hintsLeft").textContent="("+hints+")";
  }
  function startTimer(){clearInterval(timer);timer=setInterval(()=>{if(!paused){seconds++;$("timer").textContent=fmt(seconds);save()}},1000)}
  function getPattern(){const p=patterns[(level-1)%patterns.length];const scale=Math.floor((level-1)/patterns.length);return {...p,seq:p.seq.map(n=>n===null?null:n*(scale+1)),answer:p.answer*(scale+1),opts:p.opts.map(n=>n*(scale+1))}}
  function render(){
    current=getPattern();locked=false;$("nextBtn").disabled=true;$("feedback").textContent="Choose the missing number.";$("feedback").className="feedback";
    $("question").innerHTML=current.seq.map(n=>n===null?'<span class="number missing">?</span>':`<span class="number">${n}</span>`).join('<span class="operator">→</span>');
    $("answers").innerHTML="";
    shuffle(current.opts).forEach(n=>{const b=document.createElement("button");b.className="answer";b.textContent=n;b.addEventListener("click",()=>answer(n,b));$("answers").appendChild(b)});
    update();save();
  }
  function achievement(){
    const a=[];
    if(score>=100)a.push("🏆 Century Club — unlocked");
    if(combo>=3)a.push("🔥 On Fire — unlocked");
    if(level>=10)a.push("🧭 Puzzle Explorer — unlocked");
    if(!flawless && mistakes===0)a.push("✨ Flawless — unlocked");
    $("achievements").innerHTML=(a.length?a.map(x=>`<li>${x}</li>`):["🔒 Century Club — score 100","🔒 On Fire — 3 correct in a row","🔒 Puzzle Explorer — reach level 10","🔒 Flawless — no mistakes"]).join("");
  }
  function answer(n,btn){
    if(locked||paused)return;locked=true;
    if(n===current.answer){
      combo++;score+=10+Math.max(0,combo-1)*2;btn.classList.add("correct");
      $("feedback").textContent="Correct! "+current.why;$("feedback").className="feedback good";
      $("nextBtn").disabled=false;achievement();
    }else{
      mistakes++;flawless=false;combo=0;btn.classList.add("wrong");
      $("feedback").textContent="Not quite. The correct answer is "+current.answer+". "+current.why;$("feedback").className="feedback bad";
      [...$("answers").children].forEach(b=>{if(Number(b.textContent)===current.answer)b.classList.add("correct")});
      $("nextBtn").disabled=false;achievement();
    }
    update();save();
  }
  $("nextBtn").addEventListener("click",()=>{level++;render()});
  $("hintBtn").addEventListener("click",()=>{if(hints<=0){toast("No hints left!");return}hints--;$("feedback").textContent="Hint: "+current.why;$("feedback").className="feedback";update();save()});
  function pause(){paused=true;$("overlayTitle").textContent="Game Paused";$("overlayText").textContent="Your progress is saved. Take a break!";$("overlay").classList.remove("hidden")}
  function resume(){$("overlay").classList.add("hidden");paused=false}
  $("pauseBtn").addEventListener("click",()=>paused?resume():pause());
  $("resumeBtn").addEventListener("click",resume);
  $("restartBtn").addEventListener("click",()=>{level=1;score=0;mistakes=0;combo=0;hints=3;seconds=0;flawless=true;resume();render()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")paused?resume():pause()});
  function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1800)}
  if(saved){level=saved.level||1;score=saved.score||0;mistakes=saved.mistakes||0;combo=saved.combo||0;hints=saved.hints??3;seconds=saved.seconds||0;flawless=saved.flawless??true}
  render();startTimer();achievement();
})();