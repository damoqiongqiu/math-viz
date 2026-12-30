// ============================================================
//  找规律游戏 v2 · 出题器 + 交叉验证 + 难度打分 · Node 断言
// ============================================================
//  v2 重构：难度不按规律种类分档，改按"难度分"分档，每档混所有规律；
//  不剧透——出题只管难度落点，学生自己试。命门不变且更强：
//  多规则交叉验证（含线性递推/斐波那契/多项式），出歧义题就丢。
//
//  本脚本 = 出题器单元测试，先跑绿，pattern.html 再原样内联同一套。
//  运行：  node tests/games/verify_pattern.mjs
// ============================================================
"use strict";

// ---- 随机 ----
function mulberry32(seed){
  let a=seed>>>0;
  return function(){ a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296; };
}
function ri(rnd,lo,hi){ return lo+Math.floor(rnd()*(hi-lo+1)); }
function pick(rnd,arr){ return arr[Math.floor(rnd()*arr.length)]; }
function shuffle(arr,rnd){ for(let i=arr.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];} return arr; }

// ============================================================
//  A. 数列检测器库（拟合"已展示项"→ 预测下一项；不适用返回 null）
//     交叉验证：所有 fire 的检测器若预测不一致 ⇒ 歧义。
// ============================================================
const DETECTORS = {
  // 等差
  arith(t){
    if(t.length<3) return null;
    const d=t[1]-t[0];
    for(let i=1;i<t.length;i++) if(t[i]-t[i-1]!==d) return null;
    return t[t.length-1]+d;
  },
  // 等比（整数比、|r|>=2）
  geom(t){
    if(t.length<3||t[0]===0) return null;
    const r=t[1]/t[0];
    if(!Number.isInteger(r)||Math.abs(r)<2) return null;
    for(let i=1;i<t.length;i++){ if(t[i-1]===0) return null; if(t[i]/t[i-1]!==r) return null; }
    return t[t.length-1]*r;
  },
  // 二阶差（差的差恒定；dd≠0）
  second(t){
    if(t.length<4) return null;
    const d1=[]; for(let i=1;i<t.length;i++) d1.push(t[i]-t[i-1]);
    const dd=d1[1]-d1[0];
    for(let i=1;i<d1.length;i++) if(d1[i]-d1[i-1]!==dd) return null;
    if(dd===0) return null;
    return t[t.length-1]+(d1[d1.length-1]+dd);
  },
  // 隔项交织（奇/偶位各等差，≥3 项/串）
  interleave(t){
    if(t.length<6) return null;
    const odd=[],even=[];
    for(let i=0;i<t.length;i++)(i%2===0?odd:even).push(t[i]);
    if(odd.length<3||even.length<3) return null;
    const nx=(s)=>{ const d=s[1]-s[0]; for(let i=1;i<s.length;i++) if(s[i]-s[i-1]!==d) return null; return s[s.length-1]+d; };
    if(nx(odd)===null||nx(even)===null) return null;
    return (t.length%2===0) ? nx(odd) : nx(even);
  },
  // 线性递推 aₙ = k·aₙ₋₁ + b（k∈2..4, b∈-3..5），需 ≥4 项完全拟合
  linrec(t){
    if(t.length<4) return null;
    for(let k=2;k<=4;k++){
      for(let b=-3;b<=5;b++){
        let ok=true;
        for(let i=1;i<t.length;i++){ if(t[i]!==k*t[i-1]+b){ ok=false; break; } }
        // 排除退化：k=1 已由 arith 覆盖；b=0 且 |k|>=2 就是纯等比，交给 geom
        if(ok){
          if(b===0) continue;          // 纯等比不在此处 fire
          return k*t[t.length-1]+b;
        }
      }
    }
    return null;
  },
  // 斐波那契式 aₙ = aₙ₋₁ + aₙ₋₂，需 ≥5 项
  fib(t){
    if(t.length<5) return null;
    for(let i=2;i<t.length;i++) if(t[i]!==t[i-1]+t[i-2]) return null;
    return t[t.length-1]+t[t.length-2];
  },
  // 多项式 n²+c（平方式），需 ≥4 项：t[i] = (i+base)² + c 恒成立
  square(t){
    if(t.length<4) return null;
    // 猜 base：由首项反推若干候选
    for(let base=1;base<=9;base++){
      const c=t[0]-base*base;
      let ok=true;
      for(let i=0;i<t.length;i++){ if(t[i]!==(base+i)*(base+i)+c){ ok=false; break; } }
      if(ok){ const n=base+t.length; return n*n+c; }
    }
    return null;
  },
  // 立方数 n³（可加常数 c），需 ≥4 项：t[i] = (i+base)³ + c
  cube(t){
    if(t.length<4) return null;
    for(let base=1;base<=6;base++){
      const c=t[0]-base*base*base;
      let ok=true;
      for(let i=0;i<t.length;i++){ const n=base+i; if(t[i]!==n*n*n+c){ ok=false; break; } }
      if(ok){ const n=base+t.length; return n*n*n+c; }
    }
    return null;
  },
  // 类斐波那契 aₙ = aₙ₋₁ + aₙ₋₂ + c（c≠0，c=0 归 fib），需 ≥5 项
  nearfib(t){
    if(t.length<5) return null;
    const c=t[2]-t[1]-t[0];
    if(c===0) return null;                 // c=0 是纯斐波那契，交给 fib
    for(let i=2;i<t.length;i++) if(t[i]!==t[i-1]+t[i-2]+c) return null;
    return t[t.length-1]+t[t.length-2]+c;
  },
  // 交替加差：差按 period-2 循环 (+p,+q,+p,+q…，p≠q)，需 ≥5 项
  altdiff(t){
    if(t.length<5) return null;
    const p=t[1]-t[0], q=t[2]-t[1];
    if(p===q) return null;                 // p=q 退化成等差，交给 arith
    for(let i=1;i<t.length;i++){ const want=(i%2===1)?p:q; if(t[i]-t[i-1]!==want) return null; }
    const nextD=(t.length%2===1)?p:q;      // 下一步该加哪个
    return t[t.length-1]+nextD;
  },
  // 乘法递增：相邻比成等差 (×r0,×(r0+dr),…，dr≠0)，整数比，需 ≥4 项
  mulinc(t){
    if(t.length<4) return null;
    if(t.some(x=>x===0)) return null;
    const r0=t[1]/t[0], r1=t[2]/t[1];
    if(!Number.isInteger(r0)||!Number.isInteger(r1)) return null;
    const dr=r1-r0;
    if(dr===0) return null;                // dr=0 是纯等比，交给 geom
    let r=r0;
    for(let i=1;i<t.length;i++){ if(t[i]/t[i-1]!==r) return null; r+=dr; }
    return t[t.length-1]*r;
  },
  // 成对递增：每个数出现两次并递增 1,1,2,2,3,3…（差序列 0,+step,0,+step）
  // 需 ≥6 项（3 组）。下一项 = 看当前在组内位置。
  pairstep(t){
    if(t.length<6) return null;
    for(let i=0;i+1<t.length;i+=2){ if(t[i]!==t[i+1]) return null; }
    const step=t[2]-t[0];
    if(step<=0) return null;
    for(let i=0;i+2<t.length;i+=2){ if(t[i+2]-t[i]!==step) return null; }
    if(t.length%2===0) return t[t.length-1]+step;
    return t[t.length-1];
  },
  // 数字循环：值按周期 p 重复（p=2 或 3），需 ≥5 项且循环节内不全相同
  numcycle(t){
    if(t.length<5) return null;
    for(const p of [2,3]){
      if(t.length<p+2) continue;
      let ok=true;
      for(let i=p;i<t.length;i++) if(t[i]!==t[i-p]){ ok=false; break; }
      // 循环节内需有变化（否则是常数列，无意义）；且 p 为真正最小周期里最小的成立值
      const seg=t.slice(0,p);
      if(ok && new Set(seg).size>1) return t[t.length-p];
    }
    return null;
  },
};
const DET_KEYS = Object.keys(DETECTORS);

function nextPredictions(terms){
  const preds=[];
  for(const k of DET_KEYS){ const v=DETECTORS[k](terms); if(v!==null && Number.isFinite(v)) preds.push({rule:k,val:v}); }
  return preds;
}
function isUniqueNext(terms){
  const preds=nextPredictions(terms);
  if(preds.length===0) return {unique:false, reason:"no-rule"};
  const vals=new Set(preds.map(p=>p.val));
  if(vals.size>1) return {unique:false, reason:"ambiguous", preds};
  return {unique:true, val:preds[0].val, rules:preds.map(p=>p.rule)};
}

// ============================================================
//  A2. 中间/末尾"挖空"——枚举填入值，验证空格全局唯一可填
//     复用同一套 11 检测器：完整序列 s[0..m] "端到端符合规则 R"
//     ⟺ R(s[0..m-1]) 预测出 s[m]（整条链一路成立）。
//     一个候选值 v 使【填入后的完整序列端到端符合某规律】则算"可填"。
//     只有可填值恰好 = {full[blankIdx]} 时，这个洞才唯一、可出题。
// ============================================================
function seqConforms(full){
  // 完整序列是否符合至少一条规律：用前缀预测末项，命中即符合。
  if(full.length<2) return false;
  const prefix=full.slice(0,full.length-1), last=full[full.length-1];
  for(const k of DET_KEYS){ const v=DETECTORS[k](prefix); if(v!==null && v===last) return true; }
  return false;
}
// 枚举该位置所有候选值，返回"可填值"集合（去重）
function fillsForHole(full, blankIdx, lo, hi){
  const fills=new Set();
  for(let v=lo; v<=hi; v++){
    const trial=full.slice(); trial[blankIdx]=v;
    if(seqConforms(trial)) fills.add(v);
  }
  return fills;
}
// 给完整序列挖一个唯一可填的洞。随机试若干位置，返回 {blankIdx} 或 null。
// range 决定枚举范围（含答案且给足余量）。
function punchHole(full, rnd){
  const ans=Math.max(...full.map(Math.abs));
  const lo=Math.max(-50, -ans-20), hi=ans+50;   // 枚举范围：覆盖合理候选
  const positions=shuffle(full.map((_,i)=>i), rnd);
  for(const blankIdx of positions){
    // 该洞必须唯一可填，且唯一那个值就是原值
    const fills=fillsForHole(full, blankIdx, lo, hi);
    if(fills.size===1 && fills.has(full[blankIdx])) return {blankIdx};
  }
  return null;   // 没有任何位置能唯一挖（极少）——调用方重出
}

// ============================================================
//  B. 难度打分：规则权重 + 数量级 + 推理步数
//     用于把生成的题分到 5 档；越高越难。
// ============================================================
const RULE_WEIGHT = {
  // 图形/入门类
  repeat:1, grow:1, growdesc:1, size:1, colorshape:2, rotate:2,
  // 数列
  numcycle:2, arith:2, arithdesc:2, pairstep:3, altdiff:4, geom:4, interleave:5, second:5, mulinc:6, linrec:7, fib:8, square:8, cube:8, nearfib:8,
};
// 推理步数：多数简单规则=1步；递推/斐波那契/多项式要试形态=更多
const RULE_STEPS = {
  repeat:1, grow:1, growdesc:1, size:1, colorshape:1, rotate:1,
  numcycle:2, arith:1, arithdesc:1, pairstep:2, altdiff:3, geom:2, interleave:3, second:3, mulinc:3, linrec:4, fib:4, square:4, cube:4, nearfib:4,
};

function magnitudeScore(maxAbs){
  if(maxAbs<=20) return 0;
  if(maxAbs<=99) return 2;
  if(maxAbs<=999) return 4;
  return 6;
}

// 给一道"已确定规律与展示项"的题打分
function scorePuzzle(family, terms, answer){
  const w = RULE_WEIGHT[family] ?? 3;
  const steps = RULE_STEPS[family] ?? 2;
  const nums = (terms||[]).concat(answer!=null?[answer]:[]).filter(x=>typeof x==="number");
  const maxAbs = nums.length ? Math.max(...nums.map(Math.abs)) : 0;
  return w*2 + steps + magnitudeScore(maxAbs);
}

// 5 档分数区间（左闭右闭）——已由生成器实际打分分布校准（见 verify 输出）
// 实测：repeat/grow=3 rotate=5 arith=5~7 arith大/减=7~9 geom=10~14
//       geom大=12~14 隔项/二阶差=13~15 二阶差快=15~17 递推/斐波/平方=18~24
const TIER_RANGE = {
  1:[3,7],     // 入门：短循环/逐增/逐减/旋转/大小/双重/小等差/数字循环
  2:[7,13],    // 上手：数字循环/成对递增/大公差·递减等差/简单等比/交替加差(低端)
  3:[13,16],   // 进阶：等比大数/隔项/二阶差/交替加差
  4:[16,20],   // 烧脑：二阶差快/线性递推/隔项/乘法递增/类斐波(低端)
  5:[21,40],   // 挑战：斐波那契/平方/立方/类斐波/递推(高端)
};

// ============================================================
//  C. 规律生成器们（返回 {family, mode, ...}；数列题带 terms/answer）
//     注意：生成后统一走 isUniqueNext 交叉验证 + 打分分档。
// ============================================================

// —— 数列类 ——
function gArith(rnd,{big=false,dec=false}={}){
  const len=ri(rnd,4,5);
  const d = big ? pick(rnd,[6,7,8,9,11,12,13,15]) : pick(rnd,[2,3,4,5]);
  const dd = dec ? -d : d;
  const start = big ? ri(rnd,10,60) : ri(rnd,1,9);
  const s = dec ? ri(rnd,60,120) : start;
  const full=Array.from({length:len+1},(_,i)=>s+dd*i);
  // 递减(倒着数)与递增手感不同，标为不同家族增加变化
  return {family: dec?"arithdesc":"arith", mode:"number", terms:full.slice(0,len), answer:full[len]};
}
function gGeom(rnd,{big=false}={}){
  const len=4; const r=pick(rnd,[2,3]); const start = big ? ri(rnd,3,6) : ri(rnd,1,3);
  const full=Array.from({length:len+1},(_,i)=>start*Math.pow(r,i));
  return {family:"geom", mode:"number", terms:full.slice(0,len), answer:full[len]};
}
function gInterleave(rnd){
  const len=6; const a0=ri(rnd,1,6), da=pick(rnd,[2,3,4]); const b0=pick(rnd,[10,20,30,15]), db=pick(rnd,[5,10,15,20]);
  const seq=[]; for(let i=0;i<len+1;i++){ if(i%2===0) seq.push(a0+da*(i/2)); else seq.push(b0+db*((i-1)/2)); }
  return {family:"interleave", mode:"number", terms:seq.slice(0,len), answer:seq[len]};
}
function gSecond(rnd,{fast=false}={}){
  const len=ri(rnd,5,6); const dd=fast?pick(rnd,[3,4,5]):pick(rnd,[1,2]); const d0=ri(rnd,1,4); const start=ri(rnd,1,6);
  const seq=[start]; let d=d0; for(let i=1;i<len+1;i++){ seq.push(seq[i-1]+d); d+=dd; }
  return {family:"second", mode:"number", terms:seq.slice(0,len), answer:seq[len]};
}
function gLinrec(rnd){
  const len=ri(rnd,5,6); const k=pick(rnd,[2,3]); const b=pick(rnd,[1,2,3,-1,4]); const start=ri(rnd,1,4);
  const seq=[start]; for(let i=1;i<len+1;i++) seq.push(k*seq[i-1]+b);
  return {family:"linrec", mode:"number", terms:seq.slice(0,len), answer:seq[len]};
}
function gFib(rnd){
  const len=ri(rnd,6,7); const a=ri(rnd,1,4), b=ri(rnd,a+1,a+4);
  const seq=[a,b]; for(let i=2;i<len+1;i++) seq.push(seq[i-1]+seq[i-2]);
  return {family:"fib", mode:"number", terms:seq.slice(0,len), answer:seq[len]};
}
function gSquare(rnd){
  const len=ri(rnd,4,5); const base=ri(rnd,1,5); const c=pick(rnd,[0,1,-1,2]);
  const seq=Array.from({length:len+1},(_,i)=>(base+i)*(base+i)+c);
  return {family:"square", mode:"number", terms:seq.slice(0,len), answer:seq[len]};
}
// 立方数 n³+c
function gCube(rnd){
  const len=ri(rnd,4,4); const base=ri(rnd,1,3); const c=pick(rnd,[0,1,-1]);
  const seq=Array.from({length:len+1},(_,i)=>{const n=base+i;return n*n*n+c;});
  return {family:"cube", mode:"number", terms:seq.slice(0,len), answer:seq[len]};
}
// 类斐波那契 aₙ=aₙ₋₁+aₙ₋₂+c（c≠0）
function gNearfib(rnd){
  const len=ri(rnd,6,7); const c=pick(rnd,[1,2,-1]); const a=ri(rnd,1,3), b=ri(rnd,2,4);
  const seq=[a,b]; for(let i=2;i<len+1;i++) seq.push(seq[i-1]+seq[i-2]+c);
  return {family:"nearfib", mode:"number", terms:seq.slice(0,len), answer:seq[len]};
}
// 交替加差 +p,+q,+p,+q…（p≠q）
function gAltdiff(rnd){
  const len=ri(rnd,5,6); let p=pick(rnd,[2,3,4]), q=pick(rnd,[5,6,7]); const start=ri(rnd,1,8);
  const seq=[start]; for(let i=1;i<len+1;i++) seq.push(seq[i-1]+((i%2===1)?p:q));
  return {family:"altdiff", mode:"number", terms:seq.slice(0,len), answer:seq[len]};
}
// 乘法递增 ×r0,×(r0+dr),…（dr≠0）
function gMulinc(rnd){
  const len=ri(rnd,4,4); const r0=pick(rnd,[2,3]); const dr=1; const start=ri(rnd,1,2);
  const seq=[start]; let r=r0; for(let i=1;i<len+1;i++){ seq.push(seq[i-1]*r); r+=dr; }
  return {family:"mulinc", mode:"number", terms:seq.slice(0,len), answer:seq[len]};
}
// 成对递增 1,1,2,2,3,3…（每个数出现两次，组间等差）。big=大数版(落进阶)
function gPairstep(rnd,{big=false}={}){
  const len=6; const step=big?pick(rnd,[10,15,20,25]):pick(rnd,[1,2,3]); const start=big?ri(rnd,20,50):ri(rnd,1,5);
  const groups=Array.from({length:4},(_,i)=>start+step*i);
  const seq=[]; for(const g of groups){ seq.push(g,g); }
  return {family:"pairstep", mode:"number", terms:seq.slice(0,len), answer:seq[len]};
}
// 数字循环 3,7,3,7…（period-2 数值重复，末位空）——数列版"重复"，落上手
function gNumCycle(rnd){
  const per=pick(rnd,[2,3]); const vals=shuffle([ri(rnd,2,9),ri(rnd,11,29),ri(rnd,31,49)].slice(0,per),rnd);
  const len=ri(rnd,5,6); const seq=[]; for(let i=0;i<len+1;i++) seq.push(vals[i%per]);
  return {family:"numcycle", mode:"number", terms:seq.slice(0,len), answer:seq[len]};
}

// —— 图形类（选项题；抽象 id，页面映射 SVG）——
const SHAPES=["red","blue","green","yellow","purple","orange"];
const ARROWS=["up","right","down","left"];
function gRepeat(rnd){
  const period=ri(rnd,2,4); const palette=shuffle(SHAPES.slice(),rnd).slice(0,period); const reps=ri(rnd,2,3);
  const full=[]; for(let r=0;r<reps;r++) for(let k=0;k<period;k++) full.push(palette[k]);
  const extra=ri(rnd,0,period-1); for(let k=0;k<extra;k++) full.push(palette[k]);
  const shown=full.slice(); const answer=palette[shown.length%period];
  return {family:"repeat", mode:"shape", render:"dot", shown, answer, pool:SHAPES};
}
function gGrow(rnd){
  const start=ri(rnd,1,3); const step=pick(rnd,[1,2]); const len=ri(rnd,3,4); const color=pick(rnd,SHAPES);
  const counts=Array.from({length:len+1},(_,i)=>start+step*i);
  return {family:"grow", mode:"shape", render:"count", shown:counts.slice(0,len).map(c=>({count:c,color})), answerCount:counts[len], color};
}
function gRotate(rnd){
  const dir=pick(rnd,[1,-1]); const startIdx=ri(rnd,0,3); const len=ri(rnd,4,5); const seq=[];
  for(let i=0;i<len+1;i++) seq.push(ARROWS[((startIdx+dir*i)%4+4)%4]);
  return {family:"rotate", mode:"shape", render:"arrow", shown:seq.slice(0,len), answer:seq[len], pool:ARROWS, dir};
}
// 图形逐减：个数递减（末项仍≥1）
function gGrowDesc(rnd){
  const len=ri(rnd,3,4); const step=pick(rnd,[1,2]); const color=pick(rnd,SHAPES);
  const end=ri(rnd,1,2); const start=end+step*len;      // 保证递减到末项≥1
  const counts=Array.from({length:len+1},(_,i)=>start-step*i);
  return {family:"growdesc", mode:"shape", render:"count", shown:counts.slice(0,len).map(c=>({count:c,color})), answerCount:counts[len], color};
}
// 大小变化：同一个圆，尺寸按档递增/递减（离散 4 档尺寸）
const SIZES=["s","m","l","xl"];          // 4 个离散尺寸，页面映射半径
function gSize(rnd){
  const dir=pick(rnd,[1,-1]); const color=pick(rnd,SHAPES);
  const len=3;   // 展示 3 个 → 第 4 个是答案（尺寸池 4 档正好一趟，无环歧义）
  const startIdx = dir===1 ? 0 : 3;
  const seq=[]; for(let i=0;i<len+1;i++) seq.push(SIZES[startIdx+dir*i]);
  return {family:"size", mode:"shape", render:"size", shown:seq.slice(0,len), answer:seq[len], color, pool:SIZES, dir};
}
// 颜色+形状双重循环：颜色一条循环、形状另一条循环，周期可不同
const FORMS=["circle","square","triangle","diamond"];
function gColorShape(rnd){
  const cPer=ri(rnd,2,3), fPer=ri(rnd,2,3);
  const cPal=shuffle(SHAPES.slice(),rnd).slice(0,cPer);
  const fPal=shuffle(FORMS.slice(),rnd).slice(0,fPer);
  const len=ri(rnd,4,5);
  const cell=(i)=>({color:cPal[i%cPer], form:fPal[i%fPer]});
  const shown=Array.from({length:len},(_,i)=>cell(i));
  const ans=cell(len);
  // 选项池：正确 + 3 个 (颜色,形状) 组合干扰（保证互不相同、且≠正确）
  return {family:"colorshape", mode:"shape", render:"colorshape", shown, answer:ans, cPal, fPal, cPer, fPer};
}

// 图形选项装配（正确 + 3 干扰）。options 元素类型随 render 而定：
//   count → 数字(个数)；dot/arrow/size → 字符串 id；colorshape → {color,form}
// target = 空格处该填的正确值（v4：挖空后按 full[blankIdx] 装选项，不再固定用末项）。
function finishShape(pz, rnd, target){
  if(pz.render==="count"){
    const ans = typeof target==="number" ? target : pz.answerCount;
    const wrongs=new Set(); let g=0;
    while(wrongs.size<3&&g++<50){ const w=ans+pick(rnd,[-2,-1,1,2,3]); if(w>=1&&w!==ans) wrongs.add(w); }
    if(wrongs.size<3) return null;
    return {...pz, type:"shape-pick", options:shuffle([ans,...wrongs],rnd)};
  }
  if(pz.render==="colorshape"){
    const key=o=>o.color+"|"+o.form;
    const ans = target || pz.answer; const seen=new Set([key(ans)]); const wrongs=[];
    let g=0;
    while(wrongs.length<3 && g++<80){ const o={color:pick(rnd,pz.cPal),form:pick(rnd,pz.fPal)}; if(!seen.has(key(o))){ seen.add(key(o)); wrongs.push(o); } }
    let g2=0;
    while(wrongs.length<3 && g2++<80){ const o={color:pick(rnd,SHAPES),form:pick(rnd,FORMS)}; if(!seen.has(key(o))){ seen.add(key(o)); wrongs.push(o); } }
    if(wrongs.length<3) return null;
    return {...pz, type:"shape-pick", options:shuffle([ans,...wrongs],rnd)};
  }
  // dot / arrow / size：从 pool 取 3 个 ≠ 正确
  const ans = target!==undefined ? target : pz.answer;
  const d=shuffle(pz.pool.filter(x=>x!==ans),rnd).slice(0,3);
  if(d.length<3) return null;
  return {...pz, type:"shape-pick", options:shuffle([ans,...d],rnd)};
}

// ============================================================
//  D. 每档的候选生成器（都可能出，靠打分兜住落点）
//     生成 → 交叉验证唯一 → 打分落在目标档 → 收；否则重出。
// ============================================================
// 每档配一组生成器，其打分覆盖该档区间且混 ≥2 家族。
// 有的生成器打分跨档（如 linrec 18~24 会同时落进 4 和 5），靠 score 过滤器分流。
// 每档配一组生成器（≥6 家族），打分覆盖该档区间。有的生成器跨档（靠 score 过滤分流）。
const TIER_GENERATORS = {
  // 入门：短循环/逐增/逐减/旋转/小等差/大小/双重/数字循环（8 家族）
  1:[ r=>gRepeat(r), r=>gGrow(r), r=>gGrowDesc(r), r=>gRotate(r), r=>gArith(r,{}), r=>gSize(r), r=>gColorShape(r), r=>gNumCycle(r) ],
  // 上手：数字循环/成对递增/大公差等差/递减等差/简单等比/交替加差（6 家族）
  2:[ r=>gNumCycle(r), r=>gPairstep(r), r=>gArith(r,{big:true}), r=>gArith(r,{dec:true}), r=>gGeom(r,{}), r=>gAltdiff(r) ],
  // 进阶：等比大数/隔项/二阶差/交替加差（4 家族——此难度带"规则类型"本就少，≤35%封顶已防连撞）
  3:[ r=>gGeom(r,{big:true}), r=>gInterleave(r), r=>gSecond(r,{}), r=>gAltdiff(r) ],
  // 烧脑：二阶差快/线性递推/隔项/乘法递增/类斐波(低端)（5 家族）
  4:[ r=>gSecond(r,{fast:true}), r=>gLinrec(r), r=>gInterleave(r), r=>gMulinc(r), r=>gNearfib(r) ],
  // 挑战：斐波那契/平方/立方/类斐波/线性递推(高端)（5 家族）
  5:[ r=>gFib(r), r=>gSquare(r), r=>gCube(r), r=>gNearfib(r), r=>gLinrec(r) ],
};

// verifyAndScore 现在负责：唯一性校验 + 打分 + 【挖空】(v4)。
// 挖空后统一产出：full(完整序列)、blankIdx(空格位置)、answer(空格该填的值)。
//   数列题：full=[...terms, answer]，用 punchHole 找"枚举唯一可填"的位置。
//   图形题：full=[...shownVals, answerVal]，规律在每个位置都确定，
//           任挑一个位置当空（正确项=full[blankIdx]，选项不变）。
function verifyAndScore(pz, rnd){
  if(pz.mode==="number"){
    if(!pz.terms.every(Number.isInteger)||!Number.isInteger(pz.answer)) return null;
    if(pz.answer<0||pz.answer>100000) return null;
    if(pz.terms.length<3) return null;
    // 末尾唯一（原命门，保留）
    const chk=isUniqueNext(pz.terms);
    if(!chk.unique||chk.val!==pz.answer) return null;
    // 挖空（末尾或中间，枚举唯一才收）
    const full=[...pz.terms, pz.answer];
    const hole=punchHole(full, rnd);
    if(!hole) return null;                       // 没有唯一可挖的位置——重出
    const score=scorePuzzle(pz.family, pz.terms, pz.answer);
    return {...pz, full, blankIdx:hole.blankIdx, answer:full[hole.blankIdx], score};
  }
  // 图形题：先挖空(任意位置)，再按空格值装 4 选 1 选项。
  // full 用【同质的“值”】表示：count→个数(数字)，其余→id/对象。
  const shownVals = pz.render==="count" ? pz.shown.map(s=>s.count) : pz.shown.slice();
  const answerVal = pz.render==="count" ? pz.answerCount : pz.answer;
  const full=[...shownVals, answerVal];
  const blankIdx = ri(rnd, 0, full.length-1);
  const target = full[blankIdx];                 // 空格该填的正确值
  const withOpts = finishShape(pz, rnd, target); // 干扰项围绕 target 生成
  if(!withOpts) return null;
  const nums = pz.render==="count" ? withOpts.options.concat([target]) : [];
  const score=scorePuzzle(pz.family, nums, null);
  return {...withOpts, full, blankIdx, answer:target, score};
}

// 先【均匀选一个生成器(家族)】，再让它重试直到落进本档区间——
// 这样各家族出现率大致均匀，避免某个"正好落区间"的家族霸屏。
function makePuzzleTier(tier, rnd){
  const gens=TIER_GENERATORS[tier]; const [lo,hi]=TIER_RANGE[tier];
  // 打乱生成器顺序，逐个尝试；每个给若干次机会落进区间
  // verifyAndScore 内部已处理图形装选项 + 挖空，这里直接调用即可
  const order=shuffle(gens.slice(), rnd);
  for(const gen of order){
    for(let att=0;att<40;att++){
      const v=verifyAndScore(gen(rnd), rnd);
      if(!v) continue;
      if(v.score>=lo && v.score<=hi) return {...v, tier};
    }
  }
  // 兜底：任一能过唯一性/合法性的题（放宽落点），仍死守正确性
  for(let att=0;att<400;att++){
    const v=verifyAndScore(pick(rnd,gens)(rnd), rnd);
    if(v) return {...v, tier, _looseTier:true};
  }
  return null;
}

// 连题去重：新题的 family 不等于上一题（连着两题必不同家族）。
// 有限重试；实在凑不出不同家族（极端小档）就放行，避免死循环。
function makePuzzleTierDedup(tier, rnd, lastFamily){
  for(let att=0;att<25;att++){
    const pz=makePuzzleTier(tier,rnd);
    if(!pz) continue;
    if(pz.family!==lastFamily) return pz;
  }
  return makePuzzleTier(tier,rnd);   // 兜底放行
}

// ============================================================
//  E. 断言
// ============================================================
function assert(c,m){ if(!c){ console.error("❌ 断言失败："+m); process.exit(1); } }

function detectPeriod(shown){
  for(let p=1;p<=Math.floor(shown.length/2);p++){
    let ok=true; for(let i=p;i<shown.length;i++) if(shown[i]!==shown[i-p]){ok=false;break;}
    if(ok) return p;
  } return shown.length;
}

// 选项键（标量直接用；colorshape 的 {color,form} 拼串）
function optKey(o){ return (o && typeof o==="object") ? (o.color+"|"+o.form) : String(o); }
function optEq(a,b){ return optKey(a)===optKey(b); }

function run(){
  const N=4000; let grand=0; const t0=Date.now();
  const avgScoreByTier=[]; const TIER_NAMES=["","入门","上手","进阶","烧脑","挑战"];
  // 每档最少家族数：入门/上手题材多；进阶以上"规则类型"本就少（递推级），
  // 4~5 种 + ≤35% 封顶已彻底防"连撞同一种"（真正解决用户诉求的是 MAX_SHARE）。
  const MIN_FAMILIES={1:6, 2:6, 3:4, 4:4, 5:5};
  const MAX_SHARE=0.35;   // 任一家族出现率上限——真正防"连撞同一种"的关键

  let midHoleTotal=0, endHoleTotal=0;   // 统计中间空/末尾空各出现多少（证明两种都有）

  for(let tier=1;tier<=5;tier++){
    const [lo,hi]=TIER_RANGE[tier];
    let numC=0, shapeC=0, loose=0, sumScore=0, midHole=0, endHole=0;
    const famCount={};

    for(let t=0;t<N;t++){
      const rnd=mulberry32((tier*3000017+t*131+77)>>>0);
      const pz=makePuzzleTier(tier,rnd);
      assert(pz, `T${tier}#${t} 出题失败(null)`);
      if(pz._looseTier) loose++;
      famCount[pz.family]=(famCount[pz.family]||0)+1; sumScore+=pz.score;

      // —— v4 挖空通用不变量 ——
      assert(Array.isArray(pz.full)&&pz.full.length>=4, `T${tier}#${t} full 缺失/太短`);
      assert(Number.isInteger(pz.blankIdx)&&pz.blankIdx>=0&&pz.blankIdx<pz.full.length, `T${tier}#${t} blankIdx 非法 ${pz.blankIdx}`);
      assert(optEq(pz.answer, pz.full[pz.blankIdx]), `T${tier}#${t} answer≠full[blankIdx]`);
      const isEnd = (pz.blankIdx===pz.full.length-1);
      if(isEnd){ endHole++; endHoleTotal++; } else { midHole++; midHoleTotal++; }

      if(pz.mode==="number"){
        numC++;
        assert(pz.full.every(Number.isInteger), `T${tier}#${t} full 非整数`);
        assert(pz.answer>=-50&&pz.answer<=100000, `T${tier}#${t} 答案越界 ${pz.answer}`);
        // ★命门：该空【枚举唯一可填】——把 blankIdx 处所有候选值试一遍，恰好只有原值使整条序列符合规律
        const ansAbs=Math.max(...pz.full.map(Math.abs));
        const flo=Math.max(-50,-ansAbs-20), fhi=ansAbs+50;
        const fills=fillsForHole(pz.full, pz.blankIdx, flo, fhi);
        assert(fills.size===1 && fills.has(pz.full[pz.blankIdx]),
          `T${tier}#${t} 空格非唯一可填 fills={${[...fills]}} full=${pz.full} idx=${pz.blankIdx}`);
        // 完整序列本身必须端到端符合某规律
        assert(seqConforms(pz.full), `T${tier}#${t} 完整序列不符合任何规律 ${pz.full}`);
      } else {
        shapeC++;
        assert(Array.isArray(pz.options)&&pz.options.length===4, `T${tier}#${t} 选项≠4`);
        assert(new Set(pz.options.map(optKey)).size===4, `T${tier}#${t} 选项重复 ${JSON.stringify(pz.options)}`);
        const right = pz.full[pz.blankIdx];
        assert(pz.options.filter(o=>optEq(o,right)).length===1, `T${tier}#${t} 正确项(空格值)不在选项里或重复`);
        if(pz.render==="count"){ assert(pz.options.every(o=>o>=1), `T${tier}#${t} 非正个数`); }
      }
      if(!pz._looseTier) assert(pz.score>=lo&&pz.score<=hi, `T${tier}#${t} 打分${pz.score}未落[${lo},${hi}]`);
      grand++;
    }
    // 该档必须【中间空和末尾空都出现】（否则退化回纯续写）
    assert(midHole>0, `T${tier} 一道中间空都没有，退化成续写了`);
    assert(endHole>0, `T${tier} 一道末尾空都没有`);
    const avg=sumScore/N; avgScoreByTier.push(avg);
    assert(loose<=N*0.06, `T${tier} 兜底过多 ${loose}/${N}`);

    // v3：每档家族数达标
    const fams=Object.keys(famCount);
    assert(fams.length>=MIN_FAMILIES[tier], `T${tier} 家族数 ${fams.length} < ${MIN_FAMILIES[tier]}（${fams.join(",")}）`);
    // v3：任一家族出现率 ≤35%（不霸屏）
    for(const f of fams){ const share=famCount[f]/N; assert(share<=MAX_SHARE, `T${tier} 家族 ${f} 占比 ${(share*100).toFixed(0)}% > ${MAX_SHARE*100}%`); }

    const dist=fams.sort((a,b)=>famCount[b]-famCount[a]).map(f=>`${f}:${(famCount[f]/N*100).toFixed(0)}%`).join(" ");
    console.log(`✅ T${tier} [${TIER_NAMES[tier]}] ${N}题 | 数列${numC} 图形${shapeC} | 空格 中间${midHole}/末尾${endHole} | ${fams.length}家族 | 均分${avg.toFixed(1)}[${lo},${hi}] | 兜底${loose}`);
  }

  // 真递进：均分严格单调升
  for(let i=1;i<avgScoreByTier.length;i++)
    assert(avgScoreByTier[i]>avgScoreByTier[i-1], `档${i+1}均分${avgScoreByTier[i].toFixed(1)} 未高于档${i}的${avgScoreByTier[i-1].toFixed(1)}，难度没递进`);

  // v3：连题去重 —— 模拟每档连续出 500 题，相邻两题 family 必不同
  for(let tier=1;tier<=5;tier++){
    let last=null, violations=0;
    for(let t=0;t<500;t++){
      const rnd=mulberry32((tier*555+t*29+9)>>>0);
      const pz=makePuzzleTierDedup(tier,rnd,last);
      if(pz.family===last) violations++;
      last=pz.family;
    }
    assert(violations===0, `T${tier} 连题去重失效：有 ${violations} 处相邻同家族`);
  }
  console.log(`✅ 连题去重：5档各连出500题，相邻两题均不同家族`);

  console.log(`✅ 挖空分布：中间空 ${midHoleTotal} / 末尾空 ${endHoleTotal}（两种都有，数列题中间空均枚举唯一可填）`);
  console.log(`\n🎉 全部通过：5档 × ${N} = ${grand} 题。空格随机挖(末尾+中间)、数列题空格【枚举唯一可填】、图形4选1唯一正确、11检测器守唯一、每档无霸屏、连题不重、均分严格递进。用时 ${((Date.now()-t0)/1000).toFixed(2)}s`);
}

run();
