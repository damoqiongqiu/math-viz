// @ts-nocheck
// 页面行为模块：从 games/guess-number.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const TIERS=[null,
    {name:"入门",stars:1,min:1,max:20,limit:6,label:"1 到 20，先感受大了小了"},
    {name:"上手",stars:2,min:1,max:50,limit:7,label:"范围变大，试着猜中间"},
    {name:"进阶",stars:3,min:1,max:100,limit:8,label:"用每次提示缩小一半"},
    {name:"烧脑",stars:4,min:1,max:200,limit:9,label:"数字更多，别乱猜"},
    {name:"挑战",stars:5,min:1,max:500,limit:10,label:"大范围里练二分策略"},
  ];
  const state={tier:1,answer:0,lo:1,hi:20,guesses:[],solved:false,solvedCount:{1:0,2:0,3:0,4:0,5:0},streak:{1:0,2:0,3:0,4:0,5:0}};
  const cleared=new Set();
  function randInt(lo,hi){ return lo+Math.floor(Math.random()*(hi-lo+1)); }
  function renderLevels(){ $("levels").innerHTML=TIERS.slice(1).map((T,i)=>{ const lv=i+1; return `<button class="${lv===state.tier?'on':''} ${cleared.has(lv)?'done-badge':''}" data-lv="${lv}">${T.name}<span class="lv-stars">${"★".repeat(T.stars)}</span></button>`; }).join(""); $("levels").querySelectorAll("button").forEach(b=>b.onclick=()=>{ state.tier=+b.dataset.lv; newPuzzle(); }); }
  function renderBar(){ const T=TIERS[state.tier]; $("lv-num").textContent=T.name; $("lv-name").innerHTML=`<span style="color:var(--gold);font-size:0.9375rem">${"★".repeat(T.stars)}</span>`; $("lv-desc").textContent=T.label; $("sc-solved").textContent=state.solvedCount[state.tier]; $("sc-streak").textContent=state.streak[state.tier]; }
  function renderFacts(){ const T=TIERS[state.tier], left=Math.max(0,T.limit-state.guesses.length); $("facts").innerHTML=`原始范围 <b>${T.min}</b> 到 <b>${T.max}</b><br>剩余可能 <b>${state.lo}</b> 到 <b>${state.hi}</b><br>已猜 <b>${state.guesses.length}</b> 次，还可猜 <b class="${left<=2?'warn':'ok'}">${left}</b> 次`; }
  function pct(n,T){ return ((n-T.min)/(T.max-T.min))*100; }
  function renderRuler(){
    const T=TIERS[state.tier], left=Math.max(0,Math.min(100,pct(state.lo,T))), right=Math.max(left,Math.min(100,pct(state.hi,T)));
    const marks=[T.min,Math.floor((T.min+T.max)/2),T.max];
    $("ruler").innerHTML=`<div class="active" style="left:${left}%;width:${Math.max(2,right-left)}%"></div>`+marks.map(n=>`<span class="tick" style="left:${pct(n,T)}%"></span><span class="tick-label" style="left:${pct(n,T)}%">${n}</span>`).join("");
  }
  function renderHistory(){
    if(!state.guesses.length){ $("history").innerHTML='<span class="empty">这里会记录每一次猜测。</span>'; return; }
    $("history").innerHTML=state.guesses.slice().reverse().map(g=>`<div class="item"><span>猜 <b>${g.n}</b></span><span class="${g.tone}">${g.text}</span></div>`).join("");
  }
  function refresh(){ $("lo").textContent=state.lo; $("hi").textContent=state.hi; renderFacts(); renderRuler(); renderHistory(); $("guess").min=state.lo; $("guess").max=state.hi; $("guess").placeholder=`${state.lo} 到 ${state.hi}`; }
  function setHint(html,tone){ const h=$("hint"); h.className="hint"+(tone?" "+tone:""); h.innerHTML=html; }
  function complete(big,small){
    state.solved=true; state.solvedCount[state.tier]++; state.streak[state.tier]++; cleared.add(state.tier);
    renderLevels(); renderBar(); $("banner-big").textContent=big; $("banner-text").textContent=small; $("banner").className="banner show"; setHint(small,"good"); refresh();
  }
  function miss(){
    state.solved=true; state.streak[state.tier]=0; renderBar(); $("banner-big").textContent="这题先到这里"; $("banner-text").textContent=`答案是 ${state.answer}。下一题试着每次猜当前范围的中间。`; $("banner").className="banner show"; setHint(`答案是 <b class="acc">${state.answer}</b>，换一题继续练。`,"warn"); refresh();
  }
  function submitGuess(n){
    if(state.solved) return;
    if(!Number.isInteger(n)){ setHint("请输入一个整数。","warn"); return; }
    if(n<state.lo || n>state.hi){ setHint(`这个数已经不在可能范围里了。现在只可能是 <b class="blue">${state.lo}</b> 到 <b class="blue">${state.hi}</b>。`,"warn"); return; }
    if(state.guesses.some(g=>g.n===n)){ setHint("这个数字已经猜过了，换一个还可能的数。","warn"); return; }
    if(n===state.answer){
      state.guesses.push({n,text:"猜中",tone:"hit"});
      complete("猜中啦！", `你用了 ${state.guesses.length} 次，把答案 ${state.answer} 找出来了。`);
      return;
    }
    if(n>state.answer){ state.hi=n-1; state.guesses.push({n,text:"大了",tone:"high"}); setHint(`大了，所以 <b class="acc">${n}</b> 和它右边的数都可以排除。`,"tip"); }
    else{ state.lo=n+1; state.guesses.push({n,text:"小了",tone:"low"}); setHint(`小了，所以 <b class="acc">${n}</b> 和它左边的数都可以排除。`,"tip"); }
    if(state.guesses.length>=TIERS[state.tier].limit) miss();
    else refresh();
  }
  function tip(){
    if(state.solved) return;
    const mid=Math.floor((state.lo+state.hi)/2);
    setHint(`可以试试当前范围中间附近的数，比如 <b class="blue">${mid}</b>。这样“大了”或“小了”都能排除很多数。`,"tip");
  }
  function newPuzzle(){
    const T=TIERS[state.tier]; state.answer=randInt(T.min,T.max); state.lo=T.min; state.hi=T.max; state.guesses=[]; state.solved=false;
    $("banner").className="banner"; renderLevels(); renderBar(); setHint(`我想好了一个 <b class="blue">${T.min}</b> 到 <b class="blue">${T.max}</b> 之间的整数。先猜一个。`,"tip"); refresh(); $("guess").value=""; $("guess").focus();
  }
  $("form").addEventListener("submit",e=>{ e.preventDefault(); const n=Number($("guess").value); $("guess").value=""; submitGuess(n); });
  $("btn-tip").onclick=tip; $("btn-giveup").onclick=()=>{ if(!state.solved) miss(); }; $("btn-next").onclick=newPuzzle;
  window.__GUESS__={TIERS,randInt};
  newPuzzle();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
