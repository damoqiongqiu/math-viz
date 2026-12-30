"use strict";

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
function bandRows(T,rnd){
  const rows=[];
  const bands=shuffle(Array.from({length:T.size/T.boxR},(_,i)=>i),rnd);
  for(const b of bands){
    const inner=shuffle(Array.from({length:T.boxR},(_,i)=>i),rnd);
    for(const i of inner) rows.push(b*T.boxR+i);
  }
  return rows;
}
function stackCols(T,rnd){
  const cols=[];
  const stacks=shuffle(Array.from({length:T.size/T.boxC},(_,i)=>i),rnd);
  for(const s of stacks){
    const inner=shuffle(Array.from({length:T.boxC},(_,i)=>i),rnd);
    for(const i of inner) cols.push(s*T.boxC+i);
  }
  return cols;
}
function makeSolution(T,rnd){
  const nums=shuffle(Array.from({length:T.size},(_,i)=>i+1),rnd);
  const rows=bandRows(T,rnd), cols=stackCols(T,rnd);
  return rows.map(r=>cols.map(c=>nums[pattern(r,c,T)]));
}
function cloneGrid(g){ return g.map(row=>row.slice()); }
function boxIndex(r,c,T){ return Math.floor(r/T.boxR)*(T.size/T.boxC)+Math.floor(c/T.boxC); }
function candidates(grid,r,c,T){
  const used=new Set();
  for(let i=0;i<T.size;i++){ if(grid[r][i]) used.add(grid[r][i]); if(grid[i][c]) used.add(grid[i][c]); }
  const br=Math.floor(r/T.boxR)*T.boxR, bc=Math.floor(c/T.boxC)*T.boxC;
  for(let rr=0;rr<T.boxR;rr++) for(let cc=0;cc<T.boxC;cc++){ const v=grid[br+rr][bc+cc]; if(v) used.add(v); }
  const out=[]; for(let n=1;n<=T.size;n++) if(!used.has(n)) out.push(n);
  return out;
}
function countSolutions(grid,T,limit=2){
  const g=cloneGrid(grid);
  let count=0, first=null;
  function rec(){
    if(count>=limit) return;
    let best=null, bestCand=null;
    for(let r=0;r<T.size;r++) for(let c=0;c<T.size;c++){
      if(g[r][c]!==0) continue;
      const cand=candidates(g,r,c,T);
      if(cand.length===0) return;
      if(!bestCand || cand.length<bestCand.length){ best=[r,c]; bestCand=cand; if(cand.length===1) break; }
    }
    if(!best){ count++; if(!first) first=cloneGrid(g); return; }
    const [r,c]=best;
    for(const v of bestCand){ g[r][c]=v; rec(); g[r][c]=0; if(count>=limit) return; }
  }
  rec();
  return {count, first};
}
function validFull(grid,T){
  const want=Array.from({length:T.size},(_,i)=>i+1).join(",");
  for(let r=0;r<T.size;r++) if(grid[r].slice().sort((a,b)=>a-b).join(",")!==want) return false;
  for(let c=0;c<T.size;c++){ const col=[]; for(let r=0;r<T.size;r++) col.push(grid[r][c]); if(col.sort((a,b)=>a-b).join(",")!==want) return false; }
  for(let b=0;b<T.size;b++){
    const vals=[]; const br=Math.floor(b/(T.size/T.boxC))*T.boxR, bc=(b%(T.size/T.boxC))*T.boxC;
    for(let rr=0;rr<T.boxR;rr++) for(let cc=0;cc<T.boxC;cc++) vals.push(grid[br+rr][bc+cc]);
    if(vals.sort((a,b)=>a-b).join(",")!==want) return false;
  }
  return true;
}
function makePuzzle(tier,rnd){
  const T=TIERS[tier];
  for(let attempt=0;attempt<80;attempt++){
    const solution=makeSolution(T,rnd);
    const puzzle=cloneGrid(solution);
    const cells=shuffle(Array.from({length:T.size*T.size},(_,i)=>i),rnd);
    let blanks=0;
    for(const idx of cells){
      if(blanks>=T.blanks) break;
      const r=Math.floor(idx/T.size), c=idx%T.size, old=puzzle[r][c];
      puzzle[r][c]=0;
      const res=countSolutions(puzzle,T,2);
      if(res.count===1) blanks++;
      else puzzle[r][c]=old;
    }
    if(blanks===T.blanks) return {tier, puzzle, solution, blanks};
  }
  throw new Error(`T${tier} 出题失败`);
}

// ===CORE-END===

function assert(c,m){ if(!c){ console.error("断言失败："+m); process.exit(1); } }
function run(){
  const N=260, t0=Date.now();
  console.log("数独 · 唯一解断言：");
  for(let tier=1;tier<=5;tier++){
    const T=TIERS[tier]; let blanks=0;
    for(let i=0;i<N;i++){
      const p=makePuzzle(tier,mulberry32((tier*900001+i*97+13)>>>0));
      assert(p.puzzle.length===T.size && p.puzzle.every(row=>row.length===T.size), `T${tier} 尺寸错`);
      assert(validFull(p.solution,T), `T${tier} 完整盘非法`);
      const b=p.puzzle.flat().filter(v=>v===0).length;
      assert(b===T.blanks, `T${tier} 空格数 ${b} != ${T.blanks}`);
      const solved=countSolutions(p.puzzle,T,2);
      assert(solved.count===1, `T${tier} 不是唯一解`);
      assert(JSON.stringify(solved.first)===JSON.stringify(p.solution), `T${tier} 唯一解不等于答案盘`);
      blanks+=b;
    }
    console.log(`✅ T${tier} [${T.name}] ${N}题 | ${T.size}×${T.size} | 平均空格 ${(blanks/N).toFixed(0)} | 唯一解`);
  }
  console.log(`\n🎉 数独核心通过：5档 × ${N} = ${N*5} 题，全部合法且唯一解。用时 ${((Date.now()-t0)/1000).toFixed(2)}s`);
}
run();

export { mulberry32, ri, shuffle, TIERS, makeSolution, cloneGrid, candidates, countSolutions, validFull, makePuzzle };
