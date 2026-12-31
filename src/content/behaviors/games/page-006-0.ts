// @ts-nocheck
// 页面行为模块：从 games/sudoku.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(() => {
  "use strict";
  const $ = id => document.getElementById(id);

  /* ============================================================
     ★★★ 数学核心 —— 与 游戏/verify_sudoku.mjs 核心区一致 ★★★
     ============================================================ */
  function mulberry32(seed){
    let a=seed>>>0;
    return function(){ a|=0; a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a);
      t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; };
  }
  function ri(rnd,lo,hi){ return lo+Math.floor(rnd()*(hi-lo+1)); }
  function shuffle(arr,rnd){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; }
  const TIERS = [
    null,
    {name:"入门", stars:1, size:4, boxR:2, boxC:2, blanks:6,  label:"4×4 少量挖空"},
    {name:"上手", stars:2, size:4, boxR:2, boxC:2, blanks:9,  label:"4×4 多一些空格"},
    {name:"进阶", stars:3, size:6, boxR:2, boxC:3, blanks:18, label:"6×6 小宫格"},
    {name:"烧脑", stars:4, size:9, boxR:3, boxC:3, blanks:42, label:"9×9 标准数独"},
    {name:"挑战", stars:5, size:9, boxR:3, boxC:3, blanks:52, label:"9×9 深度挖空"},
  ];
  function pattern(r,c,T){ return (T.boxC*(r%T.boxR)+Math.floor(r/T.boxR)+c)%T.size; }
  function bandRows(T,rnd){ const rows=[]; const bands=shuffle(Array.from({length:T.size/T.boxR},(_,i)=>i),rnd);
    for(const b of bands){ const inner=shuffle(Array.from({length:T.boxR},(_,i)=>i),rnd); for(const i of inner) rows.push(b*T.boxR+i); } return rows; }
  function stackCols(T,rnd){ const cols=[]; const stacks=shuffle(Array.from({length:T.size/T.boxC},(_,i)=>i),rnd);
    for(const s of stacks){ const inner=shuffle(Array.from({length:T.boxC},(_,i)=>i),rnd); for(const i of inner) cols.push(s*T.boxC+i); } return cols; }
  function makeSolution(T,rnd){ const nums=shuffle(Array.from({length:T.size},(_,i)=>i+1),rnd); const rows=bandRows(T,rnd), cols=stackCols(T,rnd); return rows.map(r=>cols.map(c=>nums[pattern(r,c,T)])); }
  function cloneGrid(g){ return g.map(row=>row.slice()); }
  function boxIndex(r,c,T){ return Math.floor(r/T.boxR)*(T.size/T.boxC)+Math.floor(c/T.boxC); }
  function candidates(grid,r,c,T){ const used=new Set();
    for(let i=0;i<T.size;i++){ if(grid[r][i]) used.add(grid[r][i]); if(grid[i][c]) used.add(grid[i][c]); }
    const br=Math.floor(r/T.boxR)*T.boxR, bc=Math.floor(c/T.boxC)*T.boxC;
    for(let rr=0;rr<T.boxR;rr++) for(let cc=0;cc<T.boxC;cc++){ const v=grid[br+rr][bc+cc]; if(v) used.add(v); }
    const out=[]; for(let n=1;n<=T.size;n++) if(!used.has(n)) out.push(n); return out; }
  function countSolutions(grid,T,limit=2){ const g=cloneGrid(grid); let count=0, first=null;
    function rec(){ if(count>=limit) return; let best=null, bestCand=null;
      for(let r=0;r<T.size;r++) for(let c=0;c<T.size;c++){ if(g[r][c]!==0) continue; const cand=candidates(g,r,c,T); if(cand.length===0) return; if(!bestCand || cand.length<bestCand.length){ best=[r,c]; bestCand=cand; if(cand.length===1) break; } }
      if(!best){ count++; if(!first) first=cloneGrid(g); return; }
      const [r,c]=best; for(const v of bestCand){ g[r][c]=v; rec(); g[r][c]=0; if(count>=limit) return; }
    } rec(); return {count, first}; }
  function validFull(grid,T){ const want=Array.from({length:T.size},(_,i)=>i+1).join(",");
    for(let r=0;r<T.size;r++) if(grid[r].slice().sort((a,b)=>a-b).join(",")!==want) return false;
    for(let c=0;c<T.size;c++){ const col=[]; for(let r=0;r<T.size;r++) col.push(grid[r][c]); if(col.sort((a,b)=>a-b).join(",")!==want) return false; }
    for(let b=0;b<T.size;b++){ const vals=[]; const br=Math.floor(b/(T.size/T.boxC))*T.boxR, bc=(b%(T.size/T.boxC))*T.boxC;
      for(let rr=0;rr<T.boxR;rr++) for(let cc=0;cc<T.boxC;cc++) vals.push(grid[br+rr][bc+cc]); if(vals.sort((a,b)=>a-b).join(",")!==want) return false; }
    return true; }
  function makePuzzle(tier,rnd){ const T=TIERS[tier];
    for(let attempt=0;attempt<80;attempt++){ const solution=makeSolution(T,rnd); const puzzle=cloneGrid(solution); const cells=shuffle(Array.from({length:T.size*T.size},(_,i)=>i),rnd); let blanks=0;
      for(const idx of cells){ if(blanks>=T.blanks) break; const r=Math.floor(idx/T.size), c=idx%T.size, old=puzzle[r][c]; puzzle[r][c]=0; const res=countSolutions(puzzle,T,2); if(res.count===1) blanks++; else puzzle[r][c]=old; }
      if(blanks===T.blanks) return {tier, puzzle, solution, blanks};
    } throw new Error(`T${tier} 出题失败`); }

  /* ============================================================
     ★★★ 渲染层
     ============================================================ */
  const state={tier:1,pz:null,grid:null,sel:null,solved:false,solvedCount:{1:0,2:0,3:0,4:0,5:0},streak:{1:0,2:0,3:0,4:0,5:0}};
  const cleared=new Set();
  function renderLevels(){
    $("levels").innerHTML=TIERS.slice(1).map((T,i)=>{ const lv=i+1; return `<button class="${lv===state.tier?'on':''} ${cleared.has(lv)?'done-badge':''}" data-lv="${lv}">${T.name}<span class="lv-stars">${"★".repeat(T.stars)}</span></button>`; }).join("");
    $("levels").querySelectorAll("button").forEach(b=>b.onclick=()=>{ state.tier=+b.dataset.lv; newPuzzle(); });
  }
  function renderBar(){
    const T=TIERS[state.tier]; $("lv-num").textContent=T.name; $("lv-name").innerHTML=`<span style="color:var(--gold);font-size:0.9375rem">${"★".repeat(T.stars)}</span>`;
    $("lv-desc").textContent=`${T.label} · 空格 ${T.blanks} 个 · 每题唯一解`;
    $("sc-solved").textContent=state.solvedCount[state.tier]; $("sc-streak").textContent=state.streak[state.tier];
  }
  function renderBoard(){
    const T=TIERS[state.tier], n=T.size; const board=$("board");
    board.style.gridTemplateColumns=`repeat(${n},1fr)`;
    let html="";
    for(let r=0;r<n;r++) for(let c=0;c<n;c++){
      const given=state.pz.puzzle[r][c]!==0, v=state.grid[r][c]||"";
      const br=(c+1)%T.boxC===0 && c<n-1 ? " box-r" : "";
      const bb=(r+1)%T.boxR===0 && r<n-1 ? " box-b" : "";
      html+=`<button class="cell ${given?'given':'user'}${br}${bb}" data-r="${r}" data-c="${c}" type="button">${v||""}</button>`;
    }
    board.innerHTML=html;
    board.querySelectorAll(".cell").forEach(el=>el.onclick=()=>selectCell(+el.dataset.r,+el.dataset.c));
    paintBoard();
  }
  function renderKeypad(){
    const T=TIERS[state.tier], keys=Array.from({length:T.size},(_,i)=>i+1);
    $("keypad").style.gridTemplateColumns=`repeat(${Math.min(T.size+1,10)},1fr)`;
    $("keypad").innerHTML=keys.map(k=>`<button data-k="${k}">${k}</button>`).join("")+`<button class="util" data-k="0">清除</button>`;
    $("keypad").querySelectorAll("button").forEach(b=>b.onclick=()=>putNumber(+b.dataset.k));
  }
  function selectCell(r,c){ state.sel={r,c}; paintBoard(); }
  function putNumber(v){
    if(state.solved || !state.sel) return;
    const {r,c}=state.sel;
    if(state.pz.puzzle[r][c]!==0) return;
    state.grid[r][c]=v;
    $("banner").className="banner";
    paintBoard();
  }
  function isPeer(a,b,T){ return a.r===b.r || a.c===b.c || boxIndex(a.r,a.c,T)===boxIndex(b.r,b.c,T); }
  function conflictAt(r,c){
    const T=TIERS[state.tier], v=state.grid[r][c]; if(!v) return false;
    for(let i=0;i<T.size;i++){ if(i!==c && state.grid[r][i]===v) return true; if(i!==r && state.grid[i][c]===v) return true; }
    const br=Math.floor(r/T.boxR)*T.boxR, bc=Math.floor(c/T.boxC)*T.boxC;
    for(let rr=0;rr<T.boxR;rr++) for(let cc=0;cc<T.boxC;cc++){ const R=br+rr,C=bc+cc; if((R!==r||C!==c)&&state.grid[R][C]===v) return true; }
    return false;
  }
  function paintBoard(){
    const T=TIERS[state.tier], sel=state.sel;
    $("board").querySelectorAll(".cell").forEach(el=>{
      const r=+el.dataset.r,c=+el.dataset.c,v=state.grid[r][c];
      el.textContent=v||"";
      el.classList.remove("sel","peer","same","bad","hint-cell");
      if(sel && r===sel.r && c===sel.c) el.classList.add("sel");
      else if(sel && isPeer(sel,{r,c},T)) el.classList.add("peer");
      if(sel && v && v===state.grid[sel.r][sel.c]) el.classList.add("same");
      if(conflictAt(r,c)) el.classList.add("bad");
    });
  }
  function setHint(html,tone){ const h=$("hint"); h.className="hint"+(tone?" "+tone:""); h.innerHTML=html; }
  function newPuzzle(){
    state.pz=makePuzzle(state.tier,mulberry32((Date.now() ^ Math.floor(Math.random()*1e9) ^ state.tier*1009)>>>0));
    state.grid=cloneGrid(state.pz.puzzle); state.sel=null; state.solved=false;
    $("banner").className="banner"; renderLevels(); renderBar(); renderKeypad(); renderBoard();
    setHint("先找某一行、某一列或某个小宫格里<b class=\"blue\">只能填一个数</b>的位置。");
  }
  function check(){
    const T=TIERS[state.tier];
    for(let r=0;r<T.size;r++) for(let c=0;c<T.size;c++){
      if(state.grid[r][c]===0){ selectCell(r,c); setHint("还有空格没填完。先把它补上，再检查。","warn"); return; }
      if(state.grid[r][c]!==state.pz.solution[r][c]){ selectCell(r,c); setHint("这里不对。它和这行、这列或这个小宫格里的数字冲突了，再推一推。","warn"); state.streak[state.tier]=0; renderBar(); return; }
    }
    state.solved=true; state.solvedCount[state.tier]++; state.streak[state.tier]++; cleared.add(state.tier);
    renderLevels(); renderBar(); setHint("完全正确！这盘数独被你推出来了。","good");
    $("banner-big").textContent="完成啦！🎉"; $("banner-text").textContent="这道题只有一个解，你填出的就是它。换一题继续练。"; $("banner").className="banner show";
  }
  function giveTip(){
    const T=TIERS[state.tier];
    let best=null, bestC=null;
    for(let r=0;r<T.size;r++) for(let c=0;c<T.size;c++){
      if(state.pz.puzzle[r][c]!==0 || state.grid[r][c]===state.pz.solution[r][c]) continue;
      const cand=candidates(state.grid,r,c,T).filter(v=>v===state.pz.solution[r][c]);
      if(!bestC || cand.length<bestC.length){ best={r,c}; bestC=cand; }
    }
    if(!best){ setHint("已经没有需要提示的格子啦，点检查看看。","tip"); return; }
    state.grid[best.r][best.c]=state.pz.solution[best.r][best.c]; state.sel=best; paintBoard();
    const el=$("board").querySelector(`.cell[data-r="${best.r}"][data-c="${best.c}"]`); if(el) el.classList.add("hint-cell");
    setHint(`提示填了一个格子：这里是 <b class="grn">${state.grid[best.r][best.c]}</b>。继续顺着它推。`,"tip");
  }
  function clearUser(){
    const T=TIERS[state.tier];
    for(let r=0;r<T.size;r++) for(let c=0;c<T.size;c++) if(state.pz.puzzle[r][c]===0) state.grid[r][c]=0;
    state.solved=false; $("banner").className="banner"; paintBoard(); setHint("已清空你填的数字，题目给出的数字保留。");
  }
  $("btn-check").onclick=check; $("btn-tip").onclick=giveTip; $("btn-clear").onclick=clearUser; $("btn-next").onclick=newPuzzle;
  document.addEventListener("keydown",e=>{
    const T=TIERS[state.tier];
    if(e.key>="1" && e.key<=String(T.size)) putNumber(+e.key);
    else if(e.key==="Backspace"||e.key==="Delete"){ e.preventDefault(); putNumber(0); }
    else if(e.key==="Enter") check();
  });
  window.__SUDOKU__={makePuzzle,countSolutions,validFull,TIERS};
  newPuzzle();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
