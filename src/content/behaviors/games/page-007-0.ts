// @ts-nocheck
// 页面行为模块：从 games/kenken.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  function mulberry32(seed){ let a=seed>>>0; return function(){ a|=0; a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
  function ri(rnd,lo,hi){ return lo+Math.floor(rnd()*(hi-lo+1)); }
  function shuffle(arr,rnd){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; }
  const TIERS=[null,
    {name:"入门",stars:1,n:3,maxCage:2,label:"3×3，只用小笼子"},
    {name:"上手",stars:2,n:4,maxCage:2,label:"4×4，加减乘除都出现"},
    {name:"进阶",stars:3,n:4,maxCage:3,label:"4×4，出现三格连算"},
    {name:"烧脑",stars:4,n:5,maxCage:3,label:"5×5，行列选择更多"},
    {name:"挑战",stars:5,n:6,maxCage:3,label:"6×6，大盘面综合推理"},
  ];
  function clone(g){ return g.map(r=>r.slice()); }
  function makeSolution(n,rnd){ const nums=shuffle(Array.from({length:n},(_,i)=>i+1),rnd), rows=shuffle(Array.from({length:n},(_,i)=>i),rnd), cols=shuffle(Array.from({length:n},(_,i)=>i),rnd); return rows.map(r=>cols.map(c=>nums[(r+c)%n])); }
  function cellId(r,c,n){ return r*n+c; }
  function rc(id,n){ return {r:Math.floor(id/n),c:id%n}; }
  function neighbors(id,n){ const {r,c}=rc(id,n), out=[]; if(r>0) out.push(cellId(r-1,c,n)); if(r<n-1) out.push(cellId(r+1,c,n)); if(c>0) out.push(cellId(r,c-1,n)); if(c<n-1) out.push(cellId(r,c+1,n)); return out; }
  function cageText(c){ return c.op ? `${c.target}${c.op}` : String(c.target); }
  function makeOp(vals,rnd){
    if(vals.length===1) return {target:vals[0],op:""};
    if(vals.length===2){
      const [a,b]=vals, ops=[{target:a+b,op:"+"},{target:Math.abs(a-b),op:"-"},
        {target:a*b,op:"*"}];
      const hi=Math.max(a,b), lo=Math.min(a,b); if(lo!==0 && hi%lo===0) ops.push({target:hi/lo,op:"÷"});
      return shuffle(ops,rnd)[0];
    }
    const sum=vals.reduce((a,b)=>a+b,0), prod=vals.reduce((a,b)=>a*b,1);
    return rnd()<.58 ? {target:sum,op:"+"} : {target:prod,op:"*"};
  }
  function partition(n,T,rnd){
    const open=new Set(Array.from({length:n*n},(_,i)=>i)), cages=[];
    while(open.size){
      const start=shuffle([...open],rnd)[0], cells=[start]; open.delete(start);
      const target=T.maxCage===2 ? (rnd()<.25?1:2) : (rnd()<.14?1:(rnd()<.62?2:3));
      while(cells.length<target){
        const frontier=shuffle([...new Set(cells.flatMap(id=>neighbors(id,n)).filter(id=>open.has(id)))],rnd);
        if(!frontier.length) break;
        const next=frontier[0]; cells.push(next); open.delete(next);
      }
      cages.push({id:cages.length,cells});
    }
    return cages;
  }
  function makeCages(solution,T,rnd){
    const n=T.n, cages=partition(n,T,rnd);
    for(const cage of cages){
      const vals=cage.cells.map(id=>{ const p=rc(id,n); return solution[p.r][p.c]; });
      Object.assign(cage,makeOp(vals,rnd));
    }
    return cages;
  }
  function cageMap(cages,n){ const map=Array(n*n); cages.forEach(c=>c.cells.forEach(id=>map[id]=c.id)); return map; }
  function checkCage(cage,grid,n,partial){
    const vals=[];
    for(const id of cage.cells){ const p=rc(id,n), v=grid[p.r][p.c]; if(!v){ if(partial) continue; return false; } vals.push(v); }
    if(vals.length<cage.cells.length && partial){
      if(cage.op==="+") return vals.reduce((a,b)=>a+b,0)<=cage.target;
      if(cage.op==="*"){ const p=vals.reduce((a,b)=>a*b,1); return p<=cage.target && cage.target%p===0; }
      return true;
    }
    if(cage.op==="") return vals[0]===cage.target;
    if(cage.op==="+") return vals.reduce((a,b)=>a+b,0)===cage.target;
    if(cage.op==="*") return vals.reduce((a,b)=>a*b,1)===cage.target;
    if(cage.op==="-") return Math.abs(vals[0]-vals[1])===cage.target;
    if(cage.op==="÷"){ const a=Math.max(vals[0],vals[1]), b=Math.min(vals[0],vals[1]); return b!==0 && a/b===cage.target; }
    return false;
  }
  function countSolutions(pz,limit=2){
    const n=pz.n, g=Array.from({length:n},()=>Array(n).fill(0)), row=Array.from({length:n},()=>new Set()), col=Array.from({length:n},()=>new Set());
    let count=0, first=null;
    function cand(r,c){
      const out=[]; for(let v=1;v<=n;v++){ if(row[r].has(v)||col[c].has(v)) continue; g[r][c]=v; const cage=pz.cages[pz.map[cellId(r,c,n)]], ok=checkCage(cage,g,n,true); g[r][c]=0; if(ok) out.push(v); } return out;
    }
    function rec(){
      if(count>=limit) return;
      let best=null,bestCand=null;
      for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(!g[r][c]){ const cs=cand(r,c); if(!cs.length) return; if(!bestCand||cs.length<bestCand.length){ best={r,c}; bestCand=cs; } }
      if(!best){ count++; if(!first) first=clone(g); return; }
      for(const v of bestCand){ g[best.r][best.c]=v; row[best.r].add(v); col[best.c].add(v); if(checkCage(pz.cages[pz.map[cellId(best.r,best.c,n)]],g,n,true)) rec(); row[best.r].delete(v); col[best.c].delete(v); g[best.r][best.c]=0; if(count>=limit) return; }
    }
    rec(); return {count,first};
  }
  function makePuzzle(tier,rnd){
    const T=TIERS[tier], n=T.n;
    for(let a=0;a<260;a++){
      const solution=makeSolution(n,rnd), cages=makeCages(solution,T,rnd), pz={tier,n,solution,cages,map:cageMap(cages,n)};
      const res=countSolutions(pz,2);
      if(res.count===1 && JSON.stringify(res.first)===JSON.stringify(solution)) return pz;
    }
    throw new Error("出题失败");
  }
  function fullValid(grid,pz){
    const n=pz.n, want=Array.from({length:n},(_,i)=>i+1).join(",");
    for(let r=0;r<n;r++) if(grid[r].slice().sort((a,b)=>a-b).join(",")!==want) return false;
    for(let c=0;c<n;c++){ const vals=[]; for(let r=0;r<n;r++) vals.push(grid[r][c]); if(vals.sort((a,b)=>a-b).join(",")!==want) return false; }
    return pz.cages.every(c=>checkCage(c,grid,n,false));
  }
  const state={tier:1,pz:null,grid:null,sel:null,next:null,solved:false,solvedCount:{1:0,2:0,3:0,4:0,5:0},streak:{1:0,2:0,3:0,4:0,5:0}};
  const cleared=new Set();
  function renderLevels(){ $("levels").innerHTML=TIERS.slice(1).map((T,i)=>{ const lv=i+1; return `<button class="${lv===state.tier?'on':''} ${cleared.has(lv)?'done-badge':''}" data-lv="${lv}">${T.name}<span class="lv-stars">${"★".repeat(T.stars)}</span></button>`; }).join(""); $("levels").querySelectorAll("button").forEach(b=>b.onclick=()=>{ state.tier=+b.dataset.lv; newPuzzle(); }); }
  function renderBar(){ const T=TIERS[state.tier]; $("lv-num").textContent=T.name; $("lv-name").innerHTML=`<span style="color:var(--gold);font-size:0.9375rem">${"★".repeat(T.stars)}</span>`; $("lv-desc").textContent=`${T.label} · 每题唯一解`; $("sc-solved").textContent=state.solvedCount[state.tier]; $("sc-streak").textContent=state.streak[state.tier]; }
  function renderFacts(){ const n=state.pz.n, filled=state.grid.flat().filter(Boolean).length; $("facts").innerHTML=`盘面 <b>${n}×${n}</b><br>数字范围 <b>1</b> 到 <b>${n}</b><br>笼子 <b>${state.pz.cages.length}</b> 个<br>已填 <b>${filled}</b> / <b>${n*n}</b> 格`; }
  function renderKeypad(){ const n=state.pz.n; $("keypad").style.gridTemplateColumns=`repeat(${n+1},1fr)`; $("keypad").innerHTML=Array.from({length:n},(_,i)=>`<button data-k="${i+1}">${i+1}</button>`).join("")+`<button class="util" data-k="0">清除</button>`; $("keypad").querySelectorAll("button").forEach(b=>b.onclick=()=>putNumber(+b.dataset.k)); }
  function renderKeypadState(){
    const sel=state.sel, allowed=sel ? new Set(candidatesFor(sel.r,sel.c)) : null;
    $("keypad").querySelectorAll("button").forEach(b=>{
      const v=+b.dataset.k; b.classList.remove("off","good");
      if(!v || !allowed || state.grid[sel.r][sel.c]) return;
      b.classList.add(allowed.has(v) ? "good" : "off");
    });
  }
  function cageBorders(r,c){
    const n=state.pz.n, id=state.pz.map[cellId(r,c,n)], s=["1px solid var(--paper-line)","1px solid var(--paper-line)","1px solid var(--paper-line)","1px solid var(--paper-line)"];
    if(r===0 || state.pz.map[cellId(r-1,c,n)]!==id) s[0]="4px solid var(--ink)";
    if(c===n-1 || state.pz.map[cellId(r,c+1,n)]!==id) s[1]="4px solid var(--ink)";
    if(r===n-1 || state.pz.map[cellId(r+1,c,n)]!==id) s[2]="4px solid var(--ink)";
    if(c===0 || state.pz.map[cellId(r,c-1,n)]!==id) s[3]="4px solid var(--ink)";
    return `border-top:${s[0]};border-right:${s[1]};border-bottom:${s[2]};border-left:${s[3]};`;
  }
  function renderBoard(){
    const n=state.pz.n; $("board").style.gridTemplateColumns=`repeat(${n},1fr)`;
    let html="";
    for(let r=0;r<n;r++) for(let c=0;c<n;c++){ const id=cellId(r,c,n), cage=state.pz.cages[state.pz.map[id]], first=Math.min(...cage.cells)===id; html+=`<button class="cell" style="${cageBorders(r,c)}" data-r="${r}" data-c="${c}" type="button">${first?`<span class="label">${cageText(cage)}</span>`:""}<span class="val"></span></button>`; }
    $("board").innerHTML=html; $("board").querySelectorAll(".cell").forEach(el=>el.onclick=()=>selectCell(+el.dataset.r,+el.dataset.c)); paint();
  }
  function setHint(html,tone){ const h=$("hint"); h.className="hint"+(tone?" "+tone:""); h.innerHTML=html; }
  function coord(r,c){ return `${String.fromCharCode(65+r)}${c+1}`; }
  function selectCell(r,c){ state.sel={r,c}; paint(); setHint(explainCell(r,c),"tip"); }
  function isPeer(a,b){ return a.r===b.r || a.c===b.c || state.pz.map[cellId(a.r,a.c,state.pz.n)]===state.pz.map[cellId(b.r,b.c,state.pz.n)]; }
  function conflictAt(r,c){
    const n=state.pz.n, v=state.grid[r][c]; if(!v) return false;
    for(let i=0;i<n;i++){ if(i!==c&&state.grid[r][i]===v) return true; if(i!==r&&state.grid[i][c]===v) return true; }
    const cage=state.pz.cages[state.pz.map[cellId(r,c,n)]];
    return !checkCage(cage,state.grid,n,true);
  }
  function missingInRow(r){ const n=state.pz.n, used=new Set(state.grid[r].filter(Boolean)); return Array.from({length:n},(_,i)=>i+1).filter(v=>!used.has(v)); }
  function missingInCol(c){ const n=state.pz.n, used=new Set(Array.from({length:n},(_,r)=>state.grid[r][c]).filter(Boolean)); return Array.from({length:n},(_,i)=>i+1).filter(v=>!used.has(v)); }
  function cageCandidatesFor(cage,targetId){
    const n=state.pz.n, cageSet=new Set(cage.cells), out=new Set(), assigned=new Map();
    function lineOK(id,v){
      const p=rc(id,n);
      for(let i=0;i<n;i++){
        const rowId=cellId(p.r,i,n), colId=cellId(i,p.c,n);
        if(rowId!==id && (!cageSet.has(rowId) ? state.grid[p.r][i]===v : assigned.get(rowId)===v)) return false;
        if(colId!==id && (!cageSet.has(colId) ? state.grid[i][p.c]===v : assigned.get(colId)===v)) return false;
      }
      return true;
    }
    function recPick(i){
      if(i===cage.cells.length){
        const test=clone(state.grid);
        for(const [id,v] of assigned){ const p=rc(id,n); test[p.r][p.c]=v; }
        if(checkCage(cage,test,n,false)) out.add(assigned.get(targetId));
        return;
      }
      const id=cage.cells[i], p=rc(id,n), fixed=state.grid[p.r][p.c];
      const vals=fixed ? [fixed] : Array.from({length:n},(_,j)=>j+1);
      for(const v of vals){ if(lineOK(id,v)){ assigned.set(id,v); recPick(i+1); assigned.delete(id); } }
    }
    recPick(0);
    return [...out].sort((a,b)=>a-b);
  }
  function candidatesFor(r,c){
    const n=state.pz.n, id=cellId(r,c,n), cage=state.pz.cages[state.pz.map[id]];
    if(state.grid[r][c]) return cageCandidatesFor(cage,id).filter(v=>v===state.grid[r][c]);
    return cageCandidatesFor(cage,id);
  }
  function findNextMove(){
    const n=state.pz.n, moves=[];
    for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(!state.grid[r][c]){
      const cs=candidatesFor(r,c), cage=state.pz.cages[state.pz.map[cellId(r,c,n)]];
      if(cs.length) moves.push({r,c,candidates:cs,cage});
    }
    moves.sort((a,b)=>a.candidates.length-b.candidates.length || a.cage.cells.length-b.cage.cells.length || a.r-b.r || a.c-b.c);
    return moves[0]||null;
  }
  function explainCell(r,c){
    const n=state.pz.n, id=cellId(r,c,n), cage=state.pz.cages[state.pz.map[id]], cs=candidatesFor(r,c);
    const row=missingInRow(r).join("、") || "无", col=missingInCol(c).join("、") || "无";
    if(state.grid[r][c]) return `<b class="blue">${coord(r,c)}</b> 已填 <b class="acc">${state.grid[r][c]}</b>。如果变红，就说明它和行、列或笼子算式冲突。`;
    if(!cs.length) return `<b class="blue">${coord(r,c)}</b> 现在没有合法数字，前面某一步大概率填错了。`;
    const lead=cs.length===1 ? `这格现在只能填 <b class="grn">${cs[0]}</b>` : `这格目前可填 <b class="grn">${cs.join("、")}</b>`;
    return `${lead}。行里还缺 ${row}，列里还缺 ${col}，同时要满足笼子 <b class="acc">${cageText(cage)}</b>。`;
  }
  function renderGuideBox(){
    const move=findNextMove(); state.next=move ? {r:move.r,c:move.c} : null;
    const target=state.sel || state.next;
    if(!target){ $("guidebox").innerHTML='<div class="title">下一步</div><span class="quiet">盘面已经填满，点“检查”看结果。</span>'; return; }
    const cs=candidatesFor(target.r,target.c), chosen=state.sel ? "当前格" : "建议先看";
    const title=`<div class="title"><span>${chosen}</span><span class="coord">${coord(target.r,target.c)}</span></div>`;
    const pills=cs.length ? `<div class="nums">${cs.map(v=>`<span class="num-pill">${v}</span>`).join("")}</div>` : "";
    const action=cs.length===1 ? `<span class="reason">这一步是确定的。</span>` : `<span class="reason">先从这些数里排除。</span>`;
    $("guidebox").innerHTML=`${title}${pills}${action}<br>${explainCell(target.r,target.c)}`;
  }
  function renderCageBox(){
    if(!state.sel){ $("cagebox").innerHTML='<span class="quiet">点一个格子，就能看到它所在笼子的任务。</span>'; return; }
    const n=state.pz.n, cage=state.pz.cages[state.pz.map[cellId(state.sel.r,state.sel.c,n)]], cells=cage.cells.map(id=>{ const p=rc(id,n); return coord(p.r,p.c); }).join("、");
    const vals=cage.cells.map(id=>{ const p=rc(id,n); return state.grid[p.r][p.c]||"?"; }).join("，");
    $("cagebox").innerHTML=`笼子任务：<b>${cageText(cage)}</b><br><span class="cells">${cells}</span><br>当前填写：${vals}`;
  }
  function paint(){
    renderFacts(); renderGuideBox(); renderCageBox(); renderKeypadState(); const sel=state.sel, next=state.next;
    $("board").querySelectorAll(".cell").forEach(el=>{ const r=+el.dataset.r,c=+el.dataset.c,v=state.grid[r][c]; el.querySelector(".val").textContent=v||""; el.classList.remove("sel","peer","same","bad","hint-cell"); if(sel&&r===sel.r&&c===sel.c) el.classList.add("sel"); else if(sel&&isPeer(sel,{r,c})) el.classList.add("peer"); if(sel&&v&&v===state.grid[sel.r][sel.c]) el.classList.add("same"); if(conflictAt(r,c)) el.classList.add("bad"); });
    $("board").querySelectorAll(".cell").forEach(el=>{ const r=+el.dataset.r,c=+el.dataset.c; el.classList.toggle("next-cell",!!next && !sel && next.r===r && next.c===c); });
  }
  function putNumber(v){
    if(state.solved) return;
    if(!state.sel){ const move=findNextMove(); if(move) state.sel={r:move.r,c:move.c}; else return; }
    const {r,c}=state.sel;
    if(v && !candidatesFor(r,c).includes(v)){ setHint(`<b class="blue">${coord(r,c)}</b> 不能填 ${v}，它会违反行列不重复或笼子算式。`,"warn"); return; }
    state.grid[r][c]=v; $("banner").className="banner"; paint();
    setHint(v ? `已填 <b class="acc">${coord(r,c)} = ${v}</b>。下一步看右侧绿色提示。` : `已清除 <b class="blue">${coord(r,c)}</b>。`,"tip");
  }
  function check(){
    const n=state.pz.n;
    for(let r=0;r<n;r++) for(let c=0;c<n;c++){ if(!state.grid[r][c]){ selectCell(r,c); setHint("还有空格没填完。","warn"); return; } if(state.grid[r][c]!==state.pz.solution[r][c]){ selectCell(r,c); state.streak[state.tier]=0; renderBar(); setHint("这里不对。检查这一行、这一列，或者这个笼子的算式。","warn"); return; } }
    if(!fullValid(state.grid,state.pz)){ setHint("还有笼子的算式没对上。","warn"); return; }
    state.solved=true; state.solvedCount[state.tier]++; state.streak[state.tier]++; cleared.add(state.tier); renderLevels(); renderBar(); $("banner-big").textContent="完成啦！"; $("banner-text").textContent="行列没有重复，每个笼子的算式也对上了。"; $("banner").className="banner show"; setHint("完全正确，这道数学数独被你解开了。","good");
  }
  function giveTip(){
    const move=findNextMove();
    if(!move){ setHint("没有空格了，点“检查”看结果。","good"); return; }
    state.sel={r:move.r,c:move.c}; paint();
    $("board").querySelector(`[data-r="${move.r}"][data-c="${move.c}"]`)?.classList.add("hint-cell");
    setHint(explainCell(move.r,move.c),"tip");
  }
  function clearMine(){ const n=state.pz.n; state.grid=Array.from({length:n},()=>Array(n).fill(0)); state.sel=null; $("banner").className="banner"; setHint("已清空，重新从最容易的单格笼或两格笼开始。","tip"); paint(); }
  function newPuzzle(){
    state.pz=makePuzzle(state.tier,mulberry32((Date.now()^Math.floor(Math.random()*1e9)^state.tier*7331)>>>0)); state.grid=Array.from({length:state.pz.n},()=>Array(state.pz.n).fill(0)); state.sel=null; state.next=null; state.solved=false;
    $("banner").className="banner"; renderLevels(); renderBar(); renderKeypad(); renderBoard(); const move=findNextMove(); setHint(move ? `先看右侧推荐的 <b class="blue">${coord(move.r,move.c)}</b>，绿色数字就是目前能填的选择。` : "先找单格笼，或者目标很小的加法笼。每行每列都不能重复。","tip");
  }
  document.addEventListener("keydown",e=>{ if(!state.pz) return; if(/^[1-9]$/.test(e.key)) putNumber(+e.key); if(e.key==="Backspace"||e.key==="Delete") putNumber(0); });
  $("btn-check").onclick=check; $("btn-tip").onclick=giveTip; $("btn-clear").onclick=clearMine; $("btn-next").onclick=newPuzzle;
  window.__KENKEN__={TIERS,makeSolution,makeCages,makePuzzle,countSolutions,fullValid,checkCage,mulberry32};
  newPuzzle();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
