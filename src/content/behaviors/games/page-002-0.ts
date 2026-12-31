// @ts-nocheck
// 页面行为模块：从 games/make-24.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  /* ============================================================
     ★★★ 数学核心 —— 与 游戏/verify_target24.mjs 核心区一致 ★★★
     ============================================================ */
  function mulberry32(seed){ let a=seed>>>0; return function(){ a|=0; a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
  function ri(rnd,lo,hi){ return lo+Math.floor(rnd()*(hi-lo+1)); }
  function shuffle(arr,rnd){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; }
  function gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ const t=a%b; a=b; b=t; } return a||1; }
  function frac(n,d=1){ if(d<0){ n=-n; d=-d; } const g=gcd(n,d); return {n:n/g,d:d/g}; }
  function fkey(x){ return x.n+"/"+x.d; } function feq(a,b){ return a.n===b.n && a.d===b.d; } function fval(a){ return a.n/a.d; }
  function add(a,b){ return frac(a.n*b.d+b.n*a.d,a.d*b.d); } function sub(a,b){ return frac(a.n*b.d-b.n*a.d,a.d*b.d); } function mul(a,b){ return frac(a.n*b.n,a.d*b.d); } function div(a,b){ return b.n===0 ? null : frac(a.n*b.d,a.d*b.n); }
  const TIERS=[null,{name:"入门",stars:1,count:3,max:9,target:10,ops:["+" ,"-"],label:"3个数，只用加减，凑10"},{name:"上手",stars:2,count:3,max:12,target:20,ops:["+" ,"-","*"],label:"3个数，加入乘法，凑20"},{name:"进阶",stars:3,count:4,max:12,target:24,ops:["+" ,"-","*"],label:"4个数，不用除法，凑24"},{name:"烧脑",stars:4,count:4,max:12,target:24,ops:["+" ,"-","*","/"],label:"4个数，可用除法，凑24"},{name:"挑战",stars:5,count:4,max:13,target:24,ops:["+" ,"-","*","/"],label:"4个数，数字更散，凑24"}];
  function solve(nums,target,ops,limit=1){ const targetF=frac(target); const start=nums.map((v,i)=>({v:frac(v),expr:String(v),id:String(i)})); const out=[];
    function rec(items){ if(out.length>=limit) return; if(items.length===1){ if(feq(items[0].v,targetF)) out.push(items[0].expr); return; } const seen=new Set();
      for(let i=0;i<items.length;i++) for(let j=i+1;j<items.length;j++){ const a=items[i],b=items[j],rest=items.filter((_,k)=>k!==i&&k!==j); const combos=[];
        if(ops.includes("+")) combos.push({v:add(a.v,b.v),e:`(${a.expr}+${b.expr})`}); if(ops.includes("*")) combos.push({v:mul(a.v,b.v),e:`(${a.expr}×${b.expr})`});
        if(ops.includes("-")){ combos.push({v:sub(a.v,b.v),e:`(${a.expr}-${b.expr})`}); combos.push({v:sub(b.v,a.v),e:`(${b.expr}-${a.expr})`}); }
        if(ops.includes("/")){ const ab=div(a.v,b.v),ba=div(b.v,a.v); if(ab) combos.push({v:ab,e:`(${a.expr}÷${b.expr})`}); if(ba) combos.push({v:ba,e:`(${b.expr}÷${a.expr})`}); }
        for(const c of combos){ if(Math.abs(fval(c.v))>1000) continue; const key=[...rest.map(x=>fkey(x.v)),fkey(c.v)].sort().join("|"); if(seen.has(key)) continue; seen.add(key); rec(rest.concat([{v:c.v,expr:c.e,id:a.id+","+b.id}])); }
      }
    } rec(start); return out; }
  function makePuzzle(tier,rnd){ const T=TIERS[tier]; for(let attempt=0;attempt<1200;attempt++){ const nums=Array.from({length:T.count},()=>ri(rnd,1,T.max)); const sols=solve(nums,T.target,T.ops,3); if(sols.length>0) return {tier,nums:shuffle(nums,rnd),target:T.target,ops:T.ops.slice(),solution:sols[0]}; } throw new Error(`T${tier} 出题失败`); }
  /* ============================================================
     ★★★ 渲染层
     ============================================================ */
  const state={tier:1,p:null,solved:false,solvedCount:{1:0,2:0,3:0,4:0,5:0},streak:{1:0,2:0,3:0,4:0,5:0}}; const cleared=new Set();
  function renderLevels(){ $("levels").innerHTML=TIERS.slice(1).map((T,i)=>{ const lv=i+1; return `<button class="${lv===state.tier?'on':''} ${cleared.has(lv)?'done-badge':''}" data-lv="${lv}">${T.name}<span class="lv-stars">${"★".repeat(T.stars)}</span></button>`; }).join(""); $("levels").querySelectorAll("button").forEach(b=>b.onclick=()=>{state.tier=+b.dataset.lv;newPuzzle();}); }
  function renderBar(){ const T=TIERS[state.tier]; $("lv-num").textContent=T.name; $("lv-name").innerHTML=`<span style="color:var(--gold);font-size:0.9375rem">${"★".repeat(T.stars)}</span>`; $("lv-desc").textContent=T.label; $("sc-solved").textContent=state.solvedCount[state.tier]; $("sc-streak").textContent=state.streak[state.tier]; }
  function newPuzzle(){ state.p=makePuzzle(state.tier,mulberry32((Date.now()^Math.floor(Math.random()*1e9)^state.tier*1777)>>>0)); state.solved=false; $("target").textContent=state.p.target; $("cards").innerHTML=state.p.nums.map(n=>`<div class="card">${n}</div>`).join(""); $("expr").value=""; $("banner").className="banner"; renderLevels(); renderBar(); renderPads(); setHint("试着先凑出接近目标的数，再用剩下的数调整。"); }
  function renderPads(){ const ops=state.p.ops.map(o=>o==="*"?"×":o==="/"? "÷":o); const keys=[...state.p.nums,"+","-"].concat(ops.includes("×")?["×"]:[],ops.includes("÷")?["÷"]:[],"(",")"); $("pads").innerHTML=keys.map(k=>`<button data-k="${k}">${k}</button>`).join(""); $("pads").querySelectorAll("button").forEach(b=>b.onclick=()=>{$("expr").value+=b.dataset.k; $("expr").focus();}); }
  function numsInExpression(s){ const ms=s.match(/\d+/g)||[]; return ms.map(Number).sort((a,b)=>a-b); }
  function sameNums(a,b){ a=a.slice().sort((x,y)=>x-y); b=b.slice().sort((x,y)=>x-y); return a.length===b.length && a.every((v,i)=>v===b[i]); }
  function safeEval(s){ const clean=s.replace(/×/g,"*").replace(/÷/g,"/"); if(!/^[\d+\-*/().\s]+$/.test(clean)) throw new Error("只能用数字、四则运算和括号"); return Function(`"use strict"; return (${clean});`)(); }
  function check(){ const s=$("expr").value.trim(); if(!s){ setHint("先写一个算式。","warn"); return; } if(!sameNums(numsInExpression(s),state.p.nums)){ setHint("数字要和牌面完全一样：每个数字用一次，不能多用也不能漏用。","warn"); return; }
    let v; try{ v=safeEval(s); }catch(e){ setHint("算式格式不对，检查一下括号和符号。","warn"); return; }
    if(Math.abs(v-state.p.target)<1e-9){ state.solved=true; state.solvedCount[state.tier]++; state.streak[state.tier]++; cleared.add(state.tier); renderLevels(); renderBar(); setHint("对了！数字都用完，也凑到了目标数。","good"); $("banner-text").textContent=`你的算式：${s}`; $("banner").className="banner show"; }
    else{ state.streak[state.tier]=0; renderBar(); setHint(`这条算式等于 ${Number.isInteger(v)?v:v.toFixed(3)}，还没到 ${state.p.target}。`,"warn"); }
  }
  function setHint(html,tone){ const h=$("hint"); h.className="hint"+(tone?" "+tone:""); h.innerHTML=html; }
  $("btn-go").onclick=check; $("btn-clear").onclick=()=>{$("expr").value="";setHint("已清空，换个组合试试。");}; $("btn-next").onclick=newPuzzle; $("btn-tip").onclick=()=>{ $("expr").value=state.p.solution; setHint(`给你一条可行路：<b class="grn">${state.p.solution}</b>。可以直接检查，也可以研究它怎么拆数。`,"tip"); };
  $("expr").addEventListener("keydown",e=>{ if(e.key==="Enter") check(); });
  window.__TARGET24__={makePuzzle,solve,TIERS};
  newPuzzle();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
