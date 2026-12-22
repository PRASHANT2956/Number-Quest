(() => {
"use strict";
const $=id=>document.getElementById(id), N=9;
let solution=[], puzzle=[], values=[], notes=[], selected=-1, difficulty="easy", mistakes=0, score=0, hints=3, seconds=0, noteMode=false, paused=false, finished=false, timer=null, hinted=-1;
const saveKey="numberQuestSudokuSave";
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function candidates(grid,r,c){const used=new Set();for(let i=0;i<9;i++){used.add(grid[r*9+i]);used.add(grid[i*9+c])}const br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;for(let y=0;y<3;y++)for(let x=0;x<3;x++)used.add(grid[(br+y)*9+bc+x]);const out=[];for(let n=1;n<=9;n++)if(!used.has(n))out.push(n);return shuffle(out)}
function fill(grid){let best=-1,bestOpts=null;for(let i=0;i<81;i++)if(!grid[i]){const opts=candidates(grid,Math.floor(i/9),i%9);if(!bestOpts||opts.length<bestOpts.length){best=i;bestOpts=opts;if(opts.length<=1)break}}if(best===-1)return true;if(!bestOpts.length)return false;for(const n of bestOpts){grid[best]=n;if(fill(grid))return true;grid[best]=0}return false}
function countSolutions(grid,limit=2){let best=-1,bestOpts=null;for(let i=0;i<81;i++)if(!grid[i]){const opts=candidates(grid,Math.floor(i/9),i%9);if(!bestOpts||opts.length<bestOpts.length){best=i;bestOpts=opts;if(opts.length<=1)break}}if(best===-1)return 1;if(!bestOpts.length)return 0;let total=0;for(const n of bestOpts){grid[best]=n;total+=countSolutions(grid,limit-total);grid[best]=0;if(total>=limit)return total}return total}
function makePuzzle(){
 solution=Array(81).fill(0);fill(solution);
 puzzle=[...solution];const targets={easy:38,medium:48,hard:55};let remove=targets[difficulty],spots=shuffle([...Array(81).keys()]);
 for(const idx of spots){if(remove<=0)break;const old=puzzle[idx];puzzle[idx]=0;const test=[...puzzle];if(countSolutions(test,2)!==1)puzzle[idx]=old;else remove--}
 values=[...puzzle];notes=Array.from({length:81},()=>new Set());selected=-1;mistakes=0;hints=3;seconds=0;hinted=-1;finished=false;save();render();updateStats();$("message").textContent="Select an empty cell, then choose a number.";$("message").className="message";
}
function formatTime(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function updateStats(){ $("difficultyLabel").textContent=difficulty[0].toUpperCase()+difficulty.slice(1);$("timer").textContent=formatTime(seconds);$("mistakes").textContent=mistakes+" / 3";$("score").textContent=score;$("hints").textContent=hints;let filled=values.filter(Boolean).length;$("progress").style.width=(filled/81*100)+"%";$("progressLabel").textContent=filled+" / 81 cells filled"}
function render(){
 const board=$("board");board.innerHTML="";
 for(let i=0;i<81;i++){const b=document.createElement("button");b.className="cell";b.type="button";b.setAttribute("role","gridcell");b.setAttribute("aria-label",`Row ${Math.floor(i/9)+1}, column ${i%9+1}, ${values[i]||"empty"}`);if(puzzle[i])b.classList.add("given");if(i===selected)b.classList.add("selected");if(selected>=0){const sr=Math.floor(selected/9),sc=selected%9,r=Math.floor(i/9),c=i%9;if(r===sr||c===sc||(Math.floor(r/3)===Math.floor(sr/3)&&Math.floor(c/3)===Math.floor(sc/3)))b.classList.add("related");if(values[selected]&&values[i]===values[selected])b.classList.add("same")}
 if(values[i]){b.textContent=values[i];if(!puzzle[i]&&values[i]!==solution[i])b.classList.add("conflict");if(i===hinted)b.classList.add("hinted")}else if(notes[i].size){b.classList.add("notes-cell");b.textContent=[...notes[i]].sort().join(" ")}
 b.addEventListener("click",()=>{if(paused||finished)return;selected=i;render()});board.appendChild(b)}
 for(const btn of $("numberPad").querySelectorAll("button")){const n=Number(btn.dataset.number);btn.disabled=finished||paused||selected<0||!!puzzle[selected];}
 updateStats();
}
function showMessage(msg,type=""){ $("message").textContent=msg;$("message").className="message "+type}
function place(n){
 if(paused||finished||selected<0||puzzle[selected])return showMessage("Choose an empty square first.");
 if(noteMode){if(values[selected])return;notes[selected].has(n)?notes[selected].delete(n):notes[selected].add(n);render();save();return}
 if(n===solution[selected]){values[selected]=n;notes[selected].clear();score+=10;showMessage("Correct number!", "good");const idx=selected;selected=-1;if(values.every((v,i)=>v===solution[i]))win();else{render();save()}}
 else{mistakes++;score=Math.max(0,score-3);showMessage("That number does not fit. Check its row, column and box.","bad");if(mistakes>=3){pauseWith("Three mistakes!","Try a fresh puzzle or resume and keep practising.")}render();save()}
 updateStats();
}
function erase(){if(selected<0||puzzle[selected]||paused||finished)return;values[selected]=0;notes[selected].clear();render();save()}
function useHint(){if(hints<=0||paused||finished)return showMessage("No hints remaining.");let idx=selected>=0&&!puzzle[selected]&&values[selected]!==solution[selected]?selected:values.findIndex((v,i)=>!puzzle[i]&&v!==solution[i]);if(idx<0)return showMessage("No empty cells left.");selected=idx;values[idx]=solution[idx];notes[idx].clear();hints--;hinted=idx;score=Math.max(0,score-5);showMessage("Hint used: the correct number is "+solution[idx]+".","good");if(values.every((v,i)=>v===solution[i]))win();render();save()}
function win(){finished=true;clearInterval(timer);const bonus=Math.max(0,Math.floor(300-seconds/2));score+=bonus;showMessage("Puzzle solved! Time bonus: "+bonus+" points.","good");$("modalTitle").textContent="Puzzle Solved! 🎉";$("modalText").textContent="Great work! Final score: "+score+". Start a new puzzle to play again.";$("resume").textContent="Play Again";$("overlay").classList.remove("hidden");save()}
function save(){try{localStorage.setItem(saveKey,JSON.stringify({solution,puzzle,values,notes:notes.map(s=>[...s]),difficulty,mistakes,score,hints,seconds}))}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem(saveKey)||"null");if(!s||!s.solution||s.solution.length!==81)return false;solution=s.solution;puzzle=s.puzzle;values=s.values;notes=s.notes.map(a=>new Set(a));difficulty=s.difficulty||"easy";mistakes=s.mistakes||0;score=s.score||0;hints=s.hints??3;seconds=s.seconds||0;return true}catch(e){return false}}
function pauseWith(title="Game Paused",text="Your progress is saved."){paused=true;$("modalTitle").textContent=title;$("modalText").textContent=text;$("resume").textContent="Resume";$("overlay").classList.remove("hidden");render()}
function resume(){if(finished){$("overlay").classList.add("hidden");makePuzzle();startTimer();return}paused=false;$("overlay").classList.add("hidden");render();save()}
function startTimer(){clearInterval(timer);timer=setInterval(()=>{if(!paused&&!finished){seconds++;$("timer").textContent=formatTime(seconds);if(seconds%5===0)save()}},1000)}
$("numberPad").addEventListener("click",e=>{const b=e.target.closest("button[data-number]");if(b)place(Number(b.dataset.number))});
$("erase").addEventListener("click",erase);
$("hint").addEventListener("click",useHint);
$("notes").addEventListener("click",()=>{noteMode=!noteMode;$("notes").textContent="✎ Notes: "+(noteMode?"On":"Off");$("notes").classList.toggle("active",noteMode)});
$("pause").addEventListener("click",()=>paused?resume():pauseWith());
$("resume").addEventListener("click",resume);
$("restart").addEventListener("click",()=>{ $("overlay").classList.add("hidden");paused=false;makePuzzle();startTimer()});
$("newGame").addEventListener("click",()=>{makePuzzle();startTimer()});
$("difficulty").addEventListener("change",e=>{difficulty=e.target.value;makePuzzle();startTimer()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){paused?resume():pauseWith()}else if(/^[1-9]$/.test(e.key))place(Number(e.key));else if(e.key==="Backspace"||e.key==="Delete")erase()});
$("difficulty").value=difficulty;
if(!load())makePuzzle();else{$("difficulty").value=difficulty;render();showMessage("Saved game restored. Continue playing.");}
startTimer();
})();
