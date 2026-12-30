"use strict";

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
function makeOp(vals,rnd){
  if(vals.length===1) return {target:vals[0],op:""};
  if(vals.length===2){
    const [a,b]=vals, ops=[{target:a+b,op:"+"},{target:Math.abs(a-b),op:"-"},{target:a*b,op:"*"}];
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
function assert(c,m){ if(!c){ console.error("断言失败："+m); process.exit(1); } }

const t0=Date.now(), N=80;
console.log("KenKen 数学数独 · 唯一解断言：");
for(let tier=1;tier<=5;tier++){
  const T=TIERS[tier]; let cages=0, ops=new Map();
  for(let i=0;i<N;i++){
    const p=makePuzzle(tier,mulberry32((tier*170003+i*811+29)>>>0));
    assert(p.n===T.n, `T${tier} 尺寸错`);
    assert(fullValid(p.solution,p), `T${tier} 答案不满足笼子或行列`);
    const ids=new Set(p.cages.flatMap(c=>c.cells));
    assert(ids.size===T.n*T.n, `T${tier} 笼子没有覆盖全盘`);
    for(const c of p.cages){ assert(c.cells.length<=T.maxCage, `T${tier} 笼子过大`); assert(checkCage(c,p.solution,p.n,false), `T${tier} 笼子算式不成立`); ops.set(c.op||"单格",(ops.get(c.op||"单格")||0)+1); }
    const solved=countSolutions(p,2);
    assert(solved.count===1, `T${tier} 不是唯一解`);
    assert(JSON.stringify(solved.first)===JSON.stringify(p.solution), `T${tier} 唯一解不等于答案`);
    cages+=p.cages.length;
  }
  const opText=[...ops.entries()].map(([k,v])=>`${k}:${v}`).join(", ");
  console.log(`T${tier} ${T.name}: ${N}题 | ${T.n}×${T.n} | 平均笼子 ${(cages/N).toFixed(1)} | ${opText}`);
}
console.log(`通过：5档 × ${N} = ${N*5} 题，用时 ${((Date.now()-t0)/1000).toFixed(2)}s`);

export { TIERS, makePuzzle, countSolutions, fullValid, checkCage };
