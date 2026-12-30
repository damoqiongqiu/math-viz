"use strict";

function mulberry32(seed){ let a=seed>>>0; return function(){ a|=0; a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
function ri(rnd,lo,hi){ return lo+Math.floor(rnd()*(hi-lo+1)); }
function shuffle(arr,rnd){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; }
function gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ const t=a%b; a=b; b=t; } return a||1; }
function frac(n,d=1){ if(d<0){ n=-n; d=-d; } const g=gcd(n,d); return {n:n/g,d:d/g}; }
function fkey(x){ return x.n+"/"+x.d; }
function feq(a,b){ return a.n===b.n && a.d===b.d; }
function fval(a){ return a.n/a.d; }
function add(a,b){ return frac(a.n*b.d+b.n*a.d,a.d*b.d); }
function sub(a,b){ return frac(a.n*b.d-b.n*a.d,a.d*b.d); }
function mul(a,b){ return frac(a.n*b.n,a.d*b.d); }
function div(a,b){ return b.n===0 ? null : frac(a.n*b.d,a.d*b.n); }

const TIERS=[
  null,
  {name:"入门", stars:1, count:3, max:9, target:10, ops:["+" ,"-"], label:"3个数，只用加减，凑10"},
  {name:"上手", stars:2, count:3, max:12, target:20, ops:["+" ,"-","*"], label:"3个数，加入乘法，凑20"},
  {name:"进阶", stars:3, count:4, max:12, target:24, ops:["+" ,"-","*"], label:"4个数，不用除法，凑24"},
  {name:"烧脑", stars:4, count:4, max:12, target:24, ops:["+" ,"-","*","/"], label:"4个数，可用除法，凑24"},
  {name:"挑战", stars:5, count:4, max:13, target:24, ops:["+" ,"-","*","/"], label:"4个数，数字更散，凑24"},
];

function solve(nums,target,ops,limit=1){
  const targetF=frac(target);
  const start=nums.map((v,i)=>({v:frac(v), expr:String(v), id:String(i)}));
  const out=[];
  function rec(items){
    if(out.length>=limit) return;
    if(items.length===1){ if(feq(items[0].v,targetF)) out.push(items[0].expr); return; }
    const seen=new Set();
    for(let i=0;i<items.length;i++) for(let j=i+1;j<items.length;j++){
      const a=items[i], b=items[j];
      const rest=items.filter((_,k)=>k!==i&&k!==j);
      const combos=[];
      if(ops.includes("+")) combos.push({v:add(a.v,b.v), e:`(${a.expr}+${b.expr})`});
      if(ops.includes("*")) combos.push({v:mul(a.v,b.v), e:`(${a.expr}×${b.expr})`});
      if(ops.includes("-")){ combos.push({v:sub(a.v,b.v), e:`(${a.expr}-${b.expr})`}); combos.push({v:sub(b.v,a.v), e:`(${b.expr}-${a.expr})`}); }
      if(ops.includes("/")){
        const ab=div(a.v,b.v), ba=div(b.v,a.v);
        if(ab) combos.push({v:ab, e:`(${a.expr}÷${b.expr})`});
        if(ba) combos.push({v:ba, e:`(${b.expr}÷${a.expr})`});
      }
      for(const c of combos){
        if(Math.abs(fval(c.v))>1000) continue;
        const key=[...rest.map(x=>fkey(x.v)),fkey(c.v)].sort().join("|");
        if(seen.has(key)) continue; seen.add(key);
        rec(rest.concat([{v:c.v,expr:c.e,id:a.id+","+b.id}]));
      }
    }
  }
  rec(start);
  return out;
}

function makePuzzle(tier,rnd){
  const T=TIERS[tier];
  for(let attempt=0;attempt<1200;attempt++){
    const nums=Array.from({length:T.count},()=>ri(rnd,1,T.max));
    const sols=solve(nums,T.target,T.ops,3);
    if(sols.length>0) return {tier, nums:shuffle(nums,rnd), target:T.target, ops:T.ops.slice(), solution:sols[0]};
  }
  throw new Error(`T${tier} 出题失败`);
}

// ===CORE-END===

function assert(c,m){ if(!c){ console.error("断言失败："+m); process.exit(1); } }
function run(){
  const N=500, t0=Date.now();
  console.log("凑24点 · 可解性断言：");
  for(let tier=1;tier<=5;tier++){
    const T=TIERS[tier]; let min=99,max=0;
    for(let i=0;i<N;i++){
      const p=makePuzzle(tier,mulberry32((tier*500003+i*71+19)>>>0));
      assert(p.nums.length===T.count, `T${tier} 数字个数错`);
      assert(p.nums.every(v=>v>=1&&v<=T.max), `T${tier} 数字越界`);
      assert(solve(p.nums,p.target,p.ops,1).length>=1, `T${tier} 无解`);
      min=Math.min(min,...p.nums); max=Math.max(max,...p.nums);
    }
    console.log(`✅ T${tier} [${T.name}] ${N}题 | ${T.label} | 范围${min}-${max} | 全部可解`);
  }
  console.log(`\n🎉 凑24点核心通过：5档 × ${N} = ${N*5} 题，全部至少一解。用时 ${((Date.now()-t0)/1000).toFixed(2)}s`);
}
run();

export { mulberry32, ri, shuffle, TIERS, frac, solve, makePuzzle };
