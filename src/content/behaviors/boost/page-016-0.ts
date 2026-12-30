// @ts-nocheck
// 页面行为模块：从 boost/square-formation-problems.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

    (()=>{
      "use strict";
      const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
      const state={side:5,mode:"solid",addedFrom:null};

      function renderHero(){
        $("#heroGrid").innerHTML=Array.from({length:25},(_,i)=>{const r=Math.floor(i/5),c=i%5,edge=r===0||r===4||c===0||c===4;return `<span class="hero-dot ${edge?"edge":""}" style="animation-delay:${i*18}ms"></span>`}).join("");
      }
      function isEdge(row,col,n){return row===0||col===0||row===n-1||col===n-1}
      function totalFor(n,mode){return mode==="solid"?n*n:4*n-4}
      function renderArray(){
        const n=state.side, total=totalFor(n,state.mode), dot=Math.max(12,Math.min(23,145/n));
        const grid=$("#arrayGrid");grid.style.setProperty("--n",n);grid.style.setProperty("--dot",dot+"px");
        grid.innerHTML=Array.from({length:n*n},(_,i)=>{const row=Math.floor(i/n),col=i%n,edge=isEdge(row,col,n),corner=(row===0||row===n-1)&&(col===0||col===n-1),hidden=state.mode==="hollow"&&!edge,newRing=state.addedFrom!==null&&edge;return `<span class="array-dot ${corner?"corner":""} ${hidden?"inner hidden":""} ${newRing?"new-ring":""}" style="animation-delay:${i*8}ms"></span>`}).join("");
        grid.setAttribute("aria-label",`${n} 行 ${n} 列的${state.mode==="solid"?"实心":"空心"}方阵，共 ${total} 人`);
        $("#arrayWrap").dataset.top=`每行 ${n} 人`;$("#arrayWrap").dataset.side=`每列 ${n} 人`;
        $("#sideOutput").textContent=n;$("#dimensionStat").textContent=`${n} × ${n}`;$("#totalStat").textContent=`${total} 人`;
        if(state.mode==="solid"){
          $("#formulaCard").innerHTML=`<strong class="formula">${n} × ${n} = ${total}</strong>${n} 行，每行 ${n} 人；也可以看成 ${n} 列，每列 ${n} 人。`;
        }else{
          $("#formulaCard").innerHTML=`<strong class="formula">${n} × 4 − 4 = ${total}</strong>四条边相加后，四个角各重复 1 次，所以一共减去 4。`;
        }
        const canAdd=state.mode==="solid"&&n<=7;$("#addRing").disabled=!canAdd;
        if(state.mode==="hollow")$("#ringHint").textContent="切回实心方阵，才能观察向外增加一圈。";
        else if(state.addedFrom!==null){const old=state.addedFrom,added=n*n-old*old;$("#ringHint").textContent=`从 ${old}×${old} 变成 ${n}×${n}，黄色外圈增加 ${added} 人。`;}
        else if(n>7)$("#ringHint").textContent="当前已达到演示范围的最大边长。";
        else $("#ringHint").textContent="边长会增加 2，新增加的人会用黄色标出。";
      }
      function setupLab(){
        const range=$("#sideRange");range.addEventListener("input",()=>{state.side=Number(range.value);state.addedFrom=null;renderArray()});
        $$(".mode-btn").forEach(btn=>btn.addEventListener("click",()=>{state.mode=btn.dataset.mode;state.addedFrom=null;$$(".mode-btn").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));renderArray()}));
        $("#addRing").addEventListener("click",()=>{if(state.side>7||state.mode!=="solid")return;state.addedFrom=state.side;state.side+=2;range.value=state.side;renderArray()});renderArray();
      }
      function renderQuizGrid(id,n,hollow){$(id).innerHTML=Array.from({length:n*n},(_,i)=>{const r=Math.floor(i/n),c=i%n,hole=hollow&&!isEdge(r,c,n);return `<span class="quiz-dot ${hole?"hole":""}"></span>`}).join("")}
      const practice={score:0,solved:new Set()};
      function updateScore(){$("#scoreValue").textContent=practice.score;[0,1,2].forEach(i=>$("#progress"+i).classList.toggle("done",practice.solved.has(i)))}
      function solve(index,text,next){if(!practice.solved.has(index)){practice.solved.add(index);practice.score++;updateScore()}const f=$("#feedback"+index);f.textContent=text;f.className="feedback success";next.classList.add("show")}
      function setupChoices(){
        $$(".choices").forEach(group=>{const q=group.closest(".question"),index=Number(q.dataset.question),answer=group.dataset.answer;
          $$(".choice",group).forEach(choice=>choice.addEventListener("click",()=>{if(practice.solved.has(index))return;if(choice.dataset.value===answer){choice.classList.add("correct");$$(".choice",group).forEach(b=>b.disabled=true);const messages=["答对了：4 行，每行 4 人，4 × 4 = 16。","答对了：6 × 4 − 4 = 20，减去的是四个重复计算的角。","答对了：7² − 5² = 49 − 25 = 24。"];solve(index,messages[index],$(".next-btn",q));}else{choice.classList.add("wrong");choice.disabled=true;const hints=["实心方阵要把 4 行全部算进去。","如果选 24，说明四个角被重复算了。","49 是新方阵的总数，题目问的是增加了多少。"],f=$("#feedback"+index);f.textContent=hints[index];f.className="feedback error";}}));
        });
      }
      function showQuestion(target){$$(".question").forEach(q=>q.classList.remove("active"));if(target==="done"){$("#completion").classList.add("active");return}$("#completion").classList.remove("active");$(`.question[data-question="${target}"]`).classList.add("active")}
      function resetPractice(){practice.score=0;practice.solved.clear();$$(".choice").forEach(c=>{c.disabled=false;c.classList.remove("correct","wrong")});$$(".feedback").forEach(f=>{f.textContent="";f.className="feedback"});$$(".next-btn").forEach(b=>b.classList.remove("show"));updateScore();showQuestion(0)}
      function setupPractice(){renderQuizGrid("#quizGrid0",4,false);renderQuizGrid("#quizGrid1",6,true);setupChoices();$$(".next-btn").forEach(b=>b.addEventListener("click",()=>showQuestion(b.dataset.next)));$("#resetPractice").addEventListener("click",resetPractice);updateScore()}
      renderHero();setupLab();setupPractice();
    })();
  
// <<<PAGE_BEHAVIOR_END>>>
}
