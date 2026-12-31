// @ts-nocheck
// 页面行为模块：从 games/pattern.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(() => {
  "use strict";
  const $ = id => document.getElementById(id);

  /* ============================================================
     ★★★ 数学核心 —— 与 游戏/verify_pattern.mjs (v2) 完全一致 ★★★
     （检测器/交叉验证/难度打分/各生成器/makePuzzleTier 原样搬来，
      已被 Node 断言 5 万题验证：下一项唯一(7检测器交叉验证)、
      图形4选1唯一正确、每档混多种规律、均分严格递进）
     ============================================================ */
  // ---- 随机 ----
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

  /* ============================================================
     ★★★ 渲染层 —— 符号画成内联 SVG（零外部图片）★★★
     ============================================================ */
  const COLORVAR={ red:"--s-red", blue:"--s-blue", green:"--s-green", yellow:"--s-yellow", purple:"--s-purple", orange:"--s-orange" };
  function colorOf(id){ return `var(${COLORVAR[id]||"--ink"})`; }
  function dotSVG(colorId){ return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="${colorOf(colorId)}"/></svg>`; }
  function arrowSVG(dir){ const deg={up:0,right:90,down:180,left:270}[dir]||0;
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(${deg} 20 20)"><path d="M20 7 L31 22 L23 22 L23 33 L17 33 L17 22 L9 22 Z" fill="var(--blue)"/></g></svg>`; }
  function countCellHTML(n, colorId){ let d=""; for(let k=0;k<n;k++) d+=`<span class="dot" style="background:${colorOf(colorId)}"></span>`; return d; }
  // 形状（颜色+形状双重规律用）：circle/square/triangle/diamond
  function formSVG(form, colorId){
    const c=colorOf(colorId);
    if(form==="circle")   return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="${c}"/></svg>`;
    if(form==="square")   return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="7" width="26" height="26" rx="4" fill="${c}"/></svg>`;
    if(form==="triangle") return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6 L34 33 L6 33 Z" fill="${c}"/></svg>`;
    if(form==="diamond")  return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 L35 20 L20 35 L5 20 Z" fill="${c}"/></svg>`;
    return dotSVG(colorId);
  }
  // 大小（尺寸规律用）：s/m/l/xl → 半径
  function sizeSVG(sz, colorId){
    const r={s:7,m:11,l:15,xl:19}[sz]||12;
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="${r}" fill="${colorOf(colorId)}"/></svg>`;
  }

  /* ============================================================
     ★★★ 提示层 —— 逐级透露，不一上来就剧透 ★★★
     每个规律家族给 2~3 级提示：从"往哪个方向想"到"接近答案"。
     ============================================================ */
  const TIPS = {
    repeat:["图形像在<b>不停重复</b>——找出重复的那一小段。","数一数重复的一组有几个，看空格该轮到第几个。"],
    grow:["每一格的<b>数量在变</b>，前后数数看。","看它每次<b>多几个</b>，下一个就照着多。"],
    growdesc:["每一格的<b>数量在变</b>，是变多还是变少？","它每次<b>少几个</b>，下一个接着少。"],
    rotate:["箭头的<b>方向在转</b>，盯住它怎么转。","它是<b>一格一格转圈</b>，顺着再转一下。"],
    size:["图形有什么在变？看看<b>大小</b>。","它<b>越来越大</b>（或越来越小），下一个接着变。"],
    colorshape:["这里有<b>两样东西</b>同时在变，别只盯一个。","<b>颜色</b>按一个循环、<b>形状</b>按另一个循环，分开看。"],
    arith:["看看<b>相邻两个数差多少</b>。","它每次都<b>加同一个数</b>（也可能是减）。"],
    arithdesc:["数在变小——看看<b>每次少多少</b>。","它每次都<b>减同一个数</b>（倒着数）。"],
    numcycle:["这些数是不是<b>转着圈重复</b>？","几个数<b>循环出现</b>，看空格轮到哪个。"],
    pairstep:["每个数是不是<b>出现了两次</b>？","它<b>成对</b>出现、每对递增：1,1,2,2,3,3…"],
    altdiff:["差好像<b>不固定</b>——但会不会是<b>两个差轮流</b>？","它<b>一次加这个、一次加那个</b>（比如 +2、+5 交替）。"],
    geom:["差不是固定的——试试<b>后一个是前一个的几倍</b>。","它每次<b>乘同一个数</b>。"],
    mulinc:["每次的<b>倍数</b>是不是也在变？","它<b>×2、×3、×4…</b>倍数一次比一次大。"],
    second:["差不固定，但看看<b>差本身怎么变</b>。","算相邻的差，你会发现<b>差每次多一点点</b>（差的差不变）。"],
    interleave:["单看不顺？试试<b>隔一个看一个</b>。","其实是<b>两串数交替</b>排——奇数位一串、偶数位一串，各自有规律。"],
    linrec:["光加或光乘都不对，试试<b>又乘又加</b>。","它是<b>前一个 ×几 再 +几</b>（比如 ×2 再 +1）。"],
    fib:["试试把<b>前面两个加起来</b>。","它是<b>前两个数相加</b>得到下一个（斐波那契那种）。"],
    nearfib:["和<b>前两个数相加</b>有点像，但差一点点。","它是<b>前两个数相加，再 +（或 −）一个固定数</b>。"],
    square:["数长得快——想想<b>平方数</b>（1,4,9,16…）。","它跟<b>1×1、2×2、3×3…</b>有关，可能再加个固定数。"],
    cube:["数长得更快——想想<b>立方数</b>（1,8,27,64…）。","它跟<b>1×1×1、2×2×2、3×3×3…</b>有关。"],
  };

  /* ============================================================
     档位（按推理难度，不剧透规律）
     ============================================================ */
  const TIER_META = {
    1:{name:"入门", stars:"★☆☆☆☆", desc:"规律比较直白，试一两下就能发现。"},
    2:{name:"上手", stars:"★★☆☆☆", desc:"数变大了或换了花样，多想一步。"},
    3:{name:"进阶", stars:"★★★☆☆", desc:"要试几种想法才找得到规律。"},
    4:{name:"烧脑", stars:"★★★★☆", desc:"规律更绕，得猜它是什么形态。"},
    5:{name:"挑战", stars:"★★★★★", desc:"很隐蔽——也许要往前看两项、或联想平方。"},
  };
  const NOTE_NUMBER = "怎么玩：这排数藏着规律（不告诉你是什么），空格<b>可能在末尾、也可能在中间</b>。看懂规律，用数字键盘敲出空格该填的数，按 ✓ 提交。想不出，点“给点提示”。";
  const NOTE_SHAPE  = "怎么玩：这排图形藏着规律（不告诉你是什么），空格<b>可能在末尾、也可能在中间</b>。看懂规律，从下面 4 个里点出空格该是哪一个。想不出，点“给点提示”。";

  const NUMBER_LENSES = [
    {id:"diff", label:"相邻作差"},
    {id:"transform", label:"前项变换"},
    {id:"split", label:"隔项拆分"},
    {id:"recur", label:"前两项关系"},
    {id:"cycle", label:"寻找周期"},
  ];
  const SHAPE_LENSES = [
    {id:"cycle", label:"寻找周期"},
    {id:"diff", label:"数量变化"},
    {id:"split", label:"隔项拆分"},
    {id:"attribute", label:"拆开属性"},
  ];
  const FAMILY_LENSES = {
    arith:["diff"], arithdesc:["diff"], altdiff:["diff"], second:["diff"],
    square:["diff"], cube:["diff"], grow:["diff"], growdesc:["diff"],
    geom:["transform"], mulinc:["transform"], linrec:["transform"],
    interleave:["split"], pairstep:["split","cycle"],
    fib:["recur"], nearfib:["recur"], numcycle:["cycle"], repeat:["cycle"],
    rotate:["attribute","cycle"], size:["attribute"], colorshape:["attribute"],
  };

  /* ============================================================
     状态
     ============================================================ */
  let tier=1, puzzle=null, solved=false, typed="", tipStep=0, activeLens=null;
  const scoreByTier={1:{solved:0,streak:0},2:{solved:0,streak:0},3:{solved:0,streak:0},4:{solved:0,streak:0},5:{solved:0,streak:0}};
  const clearedTiers=new Set();
  const triedLenses=new Set();
  const lastFamilyByTier={};   // 连题去重：记住每档上一题的 family

  /* ============================================================
     出题 & 渲染
     ============================================================ */
  function newPuzzle(){
    const rnd=mulberry32((Math.random()*4294967296)>>>0);
    puzzle=makePuzzleTierDedup(tier,rnd,lastFamilyByTier[tier]);   // 连题不同家族
    lastFamilyByTier[tier]=puzzle.family;
    solved=false; typed=""; tipStep=0; activeLens=null; triedLenses.clear();
    $("btn-tip").disabled=false; $("btn-tip").textContent="?"; $("btn-tip").title="下一条提示";
    $("banner").classList.remove("show");
    renderSeq(); renderAnswerArea(); renderLensTools(); renderEvidence();
    $("note").innerHTML = puzzle.mode==="number" ? NOTE_NUMBER : NOTE_SHAPE;
    $("blank-position").textContent=puzzle.blankIdx < puzzle.full.length-1 ? `空格在第 ${puzzle.blankIdx+1} 项 · 前后都可作证` : "空格在末项 · 用前面多处作证";
    $("answer-caption").textContent=puzzle.mode==="number" ? "输入数值后按 ✓ 提交" : "选择一个候选图形作为你的答案";
    setHint(`先选一种观察工具。好的规律应该能让<b class="blue">多处变化同时成立</b>。`);
  }

  // 把 full[i] 这个"值"渲染成一个 term 格（v4：full 是同质值数组）
  //   number → 数字；count → 个数(数字)映射成一排点；dot/arrow/size → id；colorshape → {color,form}
  function cellHTMLForValue(val){
    if(puzzle.mode==="number") return `<div class="term num">${val}</div>`;
    if(puzzle.render==="count") return `<div class="term count-cell">${countCellHTML(val, puzzle.color)}</div>`;
    if(puzzle.render==="dot") return `<div class="term">${dotSVG(val)}</div>`;
    if(puzzle.render==="arrow") return `<div class="term">${arrowSVG(val)}</div>`;
    if(puzzle.render==="size") return `<div class="term">${sizeSVG(val, puzzle.color)}</div>`;
    if(puzzle.render==="colorshape") return `<div class="term">${formSVG(val.form, val.color)}</div>`;
    return `<div class="term">?</div>`;
  }
  // 把一个"选项/答案值"渲染成 SVG（按当前 render 类型）
  function optionSVG(val){
    if(puzzle.render==="dot") return dotSVG(val);
    if(puzzle.render==="arrow") return arrowSVG(val);
    if(puzzle.render==="count") return countCellHTML(val, puzzle.color);
    if(puzzle.render==="size") return sizeSVG(val, puzzle.color);
    if(puzzle.render==="colorshape") return formSVG(val.form, val.color);
    return "";
  }

  function lensPool(){ return puzzle.mode==="number" ? NUMBER_LENSES : SHAPE_LENSES; }
  function recommendedLenses(){ return FAMILY_LENSES[puzzle.family]||[]; }
  function lensFits(id){ return recommendedLenses().includes(id); }
  function visibleSeries(){
    return puzzle.full.map((v,i)=>(!solved && i===puzzle.blankIdx) ? null : v);
  }
  function evidenceChip(value, steady=false){
    const missing=value==null;
    return `<span class="e-chip${missing?' unknown':''}${steady?' steady':''}">${missing?'?':value}</span>`;
  }
  function miniTerm(value, index){
    if(!solved && index===puzzle.blankIdx) return `<span class="mini-term unknown">?</span>`;
    if(puzzle.mode==="number") return `<span class="mini-term">${value}</span>`;
    return `<span class="mini-term">${optionSVG(value)}</span>`;
  }
  function evidenceRow(label, values, steady=false){
    return `<div class="evidence-row"><span class="evidence-label">${label}</span><div class="evidence-values">${values.map(v=>evidenceChip(v,steady && v!=null)).join("")}</div></div>`;
  }
  function trackRow(label, indices){
    return `<div class="evidence-row"><span class="evidence-label">${label}</span><div class="evidence-track">${indices.map(i=>miniTerm(puzzle.full[i],i)).join("")}</div></div>`;
  }
  function isConstant(values){
    const known=values.filter(v=>v!=null);
    return known.length>=2 && known.every(v=>v===known[0]);
  }
  function renderLensTools(){
    const wrap=$("lens-tools"); wrap.innerHTML="";
    lensPool().forEach(lens=>{
      const button=document.createElement("button");
      button.type="button"; button.className="lens-tool"; button.textContent=lens.label;
      if(activeLens===lens.id) button.classList.add("on");
      if(triedLenses.has(lens.id)) button.classList.add("tried");
      button.addEventListener("click",()=>{
        if(solved) return;
        activeLens=lens.id; triedLenses.add(lens.id);
        renderLensTools(); renderEvidence();
      });
      wrap.appendChild(button);
    });
  }

  function differenceEvidence(){
    if(puzzle.mode!=="number" && puzzle.render!=="count"){
      return `<div class="evidence-empty">这些图形没有可直接比较的数量。<br>可以试试周期或属性。</div>`;
    }
    let row=visibleSeries(); let html="";
    for(let depth=1;depth<=3 && row.length>2;depth++){
      row=row.slice(1).map((v,i)=>(v==null || row[i]==null) ? null : v-row[i]);
      html+=evidenceRow(`第 ${depth} 层差`,row,isConstant(row));
    }
    return html;
  }

  function inferLinearTransform(full){
    for(let k=-4;k<=5;k++){
      if(k===0 || k===1) continue;
      const b=full[1]-k*full[0];
      if(full.slice(1).every((v,i)=>v===full[i]*k+b)) return {k,b};
    }
    return null;
  }
  function transformEvidence(){
    if(puzzle.mode!=="number") return `<div class="evidence-empty">图形不适合做乘除变换。<br>换一种观察方式试试。</div>`;
    const t=puzzle.full, linear=inferLinearTransform(t); let values=[];
    for(let i=1;i<t.length;i++){
      if(!solved && (i===puzzle.blankIdx || i-1===puzzle.blankIdx)){ values.push(null); continue; }
      if(linear){
        const sign=linear.b>0?` + ${linear.b}`:linear.b<0?` − ${Math.abs(linear.b)}`:"";
        values.push(`×${linear.k}${sign}`);
      }else if(t[i-1]!==0 && Number.isInteger(t[i]/t[i-1])) values.push(`×${t[i]/t[i-1]}`);
      else values.push(`${t[i-1]}→${t[i]}`);
    }
    return evidenceRow("逐项变换",values,isConstant(values));
  }

  function splitEvidence(){
    const odd=[], even=[];
    puzzle.full.forEach((_,i)=>(i%2===0?odd:even).push(i));
    return trackRow("奇数位置",odd)+trackRow("偶数位置",even);
  }
  function recurEvidence(){
    if(puzzle.mode!=="number") return `<div class="evidence-empty">这个工具需要数字序列。<br>试试周期或属性。</div>`;
    const t=visibleSeries(), residual=[];
    for(let i=2;i<t.length;i++) residual.push(t[i]==null||t[i-1]==null||t[i-2]==null ? null : t[i]-t[i-1]-t[i-2]);
    return evidenceRow("本项−前两项和",residual,isConstant(residual));
  }
  function cycleEvidence(){
    let html="";
    for(let size=2;size<=4;size++){
      const groups=[];
      for(let start=0;start<puzzle.full.length;start+=size){
        const cells=[];
        for(let i=start;i<Math.min(start+size,puzzle.full.length);i++) cells.push(miniTerm(puzzle.full[i],i));
        groups.push(`<span class="mini-group">${cells.join("")}</span>`);
      }
      html+=`<div class="evidence-row"><span class="evidence-label">${size} 项一组</span><div class="evidence-track">${groups.join("")}</div></div>`;
    }
    return html;
  }
  function attributeEvidence(){
    const t=visibleSeries();
    if(puzzle.render==="colorshape"){
      const colors=t.map(v=>v==null?null:({red:"红",blue:"蓝",green:"绿",yellow:"黄",purple:"紫",orange:"橙"}[v.color]||v.color));
      const forms=t.map(v=>v==null?null:({circle:"圆",square:"方",triangle:"三角",diamond:"菱形"}[v.form]||v.form));
      return evidenceRow("只看颜色",colors)+evidenceRow("只看形状",forms);
    }
    if(puzzle.render==="arrow"){
      const names={up:"上",right:"右",down:"下",left:"左"};
      return evidenceRow("箭头方向",t.map(v=>v==null?null:names[v]));
    }
    if(puzzle.render==="size"){
      const names={s:"小",m:"中",l:"大",xl:"特大"};
      return evidenceRow("图形大小",t.map(v=>v==null?null:names[v]));
    }
    if(puzzle.render==="dot") return evidenceRow("颜色",t);
    return `<div class="evidence-empty">这组图形只有数量在变化。<br>用“数量变化”会更清楚。</div>`;
  }
  function renderEvidence(){
    const board=$("evidence-board");
    if(!activeLens){
      board.innerHTML=`<div class="evidence-empty">先提出一个观察假设。<br>工具只整理已知信息，不会直接填出答案。</div>`;
      return;
    }
    const lens=lensPool().find(item=>item.id===activeLens);
    let content="";
    if(activeLens==="diff") content=differenceEvidence();
    else if(activeLens==="transform") content=transformEvidence();
    else if(activeLens==="split") content=splitEvidence();
    else if(activeLens==="recur") content=recurEvidence();
    else if(activeLens==="cycle") content=cycleEvidence();
    else if(activeLens==="attribute") content=attributeEvidence();
    const fit=lensFits(activeLens);
    const status=fit
      ? "这条证据开始变整齐了。沿着它检查每一处变化，再填写答案。"
      : "暂时没有形成稳定关系。这个假设可以放下，换一种观察工具。";
    board.innerHTML=`<div class="evidence-title">${lens.label} · 证据轨道</div>${content}<div class="evidence-status ${fit?'fit':'miss'}">${status}</div>`;
  }
  // 选项相等（colorshape 是对象，用键比较）
  function optKey(o){ return (o && typeof o==="object") ? (o.color+"|"+o.form) : String(o); }
  function optEq(a,b){ return optKey(a)===optKey(b); }
  // 渲染整条序列：full 逐项画，blankIdx 处画成空格 ?（可能在中间）
  function renderSeq(){
    const wrap=$("seq"); let html=""; const n=puzzle.full.length;
    const useComma = (puzzle.mode==="number");
    for(let i=0;i<n;i++){
      html += (i===puzzle.blankIdx) ? blankHTML() : cellHTMLForValue(puzzle.full[i]);
      if(useComma && i<n-1) html += comma();
    }
    wrap.innerHTML=html;
  }
  function comma(){ return `<span class="comma">,</span>`; }
  function blankHTML(){ return `<div class="term blank" id="blank">?</div>`; }

  function renderAnswerArea(){
    if(puzzle.mode==="number"){ $("answer-number").style.display=""; $("answer-shape").style.display="none"; buildKeypad(); }
    else { $("answer-number").style.display="none"; $("answer-shape").style.display=""; buildOptions(); }
  }

  function buildKeypad(){
    const kp=$("keypad"); kp.innerHTML="";
    ["1","2","3","4","5","6","7","8","9","←","0","✓"].forEach(k=>{
      const b=document.createElement("button"); b.textContent=k; b.type="button";
      if(k==="←"){ b.className="util"; b.addEventListener("click",onBackspace); }
      else if(k==="✓"){ b.className="util ok"; b.addEventListener("click",submitNumber); }
      else b.addEventListener("click",()=>onDigit(k));
      kp.appendChild(b);
    });
  }
  function onDigit(d){ if(solved||typed.length>=6) return; typed+=d; updateBlank(); }
  function onBackspace(){ if(solved) return; typed=typed.slice(0,-1); updateBlank(); }
  function updateBlank(){ const b=$("blank"); if(!b) return;
    if(typed===""){ b.textContent="?"; b.classList.remove("filled"); } else { b.textContent=typed; b.classList.add("filled"); } }
  function submitNumber(){
    if(solved) return;
    if(typed===""){ setHint(`先敲一个数，再按 ✓。`, "warn"); return; }
    if(parseInt(typed,10)===puzzle.answer) onCorrect();
    else { const sc=scoreByTier[tier]; sc.streak=0; renderScore();
      setHint(`还不对哦——再看看这几个数<b class="acc">是怎么变过来的</b>，换个想法试试。`, "warn");
      const b=$("blank"); if(b){ b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); } }
  }

  function buildOptions(){
    const wrap=$("options"); wrap.innerHTML="";
    puzzle.options.forEach(opt=>{
      const div=document.createElement("div");
      div.className="opt";
      div.innerHTML=optionSVG(opt);
      div.addEventListener("click",()=>onPickOption(opt,div));
      wrap.appendChild(div);
    });
  }
  function correctOptVal(){ return puzzle.answer; }   // v4：空格值就是 full[blankIdx]
  function onPickOption(opt, el){
    if(solved) return;
    if(optEq(opt,correctOptVal())){ el.classList.add("correct"); fillBlankWithOption(opt); onCorrect();
      $("options").querySelectorAll(".opt").forEach(o=>{ if(o!==el) o.classList.add("dim"); }); }
    else { el.classList.add("wrong"); const sc=scoreByTier[tier]; sc.streak=0; renderScore();
      setHint(`这个不对——再看看图形<b class="acc">是怎么变的</b>，换一个试试。`, "warn");
      setTimeout(()=>el.classList.remove("wrong"), 700); }
  }
  function fillBlankWithOption(val){
    const b=$("blank"); if(!b) return; b.classList.remove("blank"); b.classList.add("solved","pop");
    if(puzzle.render==="count") b.classList.add("count-cell");
    b.innerHTML=optionSVG(val);
  }

  /* ============================================================
     提示：逐级
     ============================================================ */
  function giveTip(){
    if(solved) return;
    const tips=TIPS[puzzle.family]||["再仔细看看前后是怎么变的。"];
    if(tipStep>=tips.length){ setHint(`提示已经用完，可以根据证据提交一个假设。`, "tip"); return; }
    setHint(tips[tipStep], "tip");
    tipStep++;
    if(tipStep>=tips.length){ $("btn-tip").disabled=true; $("btn-tip").title="提示已用完"; }
    else { $("btn-tip").title=`下一条提示（${tipStep+1}/${tips.length}）`; }
  }

  /* ============================================================
     做对
     ============================================================ */
  function onCorrect(){
    solved=true; $("btn-tip").disabled=true;
    const b=$("blank");
    if(b && puzzle.mode==="number"){ b.classList.remove("blank"); b.classList.add("solved","pop"); b.textContent=puzzle.answer; }
    const sc=scoreByTier[tier]; sc.solved+=1; sc.streak+=1; clearedTiers.add(tier);
    activeLens=recommendedLenses()[0]||activeLens; if(activeLens) triedLenses.add(activeLens);
    renderScore(); renderLevels(); renderLensTools(); renderEvidence(); showBanner();
    const streakMsg = sc.streak>=2 ? `连对 <b class="grn">${sc.streak}</b> 题！` : ``;
    setHint(`答案成立。${streakMsg}对照左侧证据轨道，复盘它为什么成立。`, "good");
  }
  function showBanner(){ $("banner-big").textContent="推理成立"; $("banner-text").innerHTML=explainRule(); $("banner").classList.add("show"); }

  // 做对后才揭晓这题的规律（复盘"原来如此"）。规律参数从 full(完整序列)算，
  // 空格在中间也不受影响；答案统一说"空格是 X"。
  function explainRule(){
    const f=puzzle.family, t=puzzle.full, a=puzzle.answer;
    // —— 图形类 ——
    if(f==="repeat") return `原来如此：图形<b class="blue">按固定的一小段不停重复</b>，数到空格正好轮到它。`;
    if(f==="rotate") return `原来如此：箭头<b class="blue">${puzzle.dir===1?'顺':'逆'}时针一格格转圈</b>。`;
    if(f==="grow") return `原来如此：数量<b class="blue">每次固定多几个</b>。`;
    if(f==="growdesc") return `原来如此：数量<b class="blue">每次固定少几个</b>。`;
    if(f==="size") return `原来如此：图形<b class="blue">越来越${puzzle.dir===1?'大':'小'}</b>。`;
    if(f==="colorshape") return `原来如此：<b class="blue">颜色和形状各按自己的循环</b>在变——得同时盯住两样。`;
    // —— 数列类（用 full 的前几项算规律参数）——
    if(f==="arith"){ const d=t[1]-t[0]; return `原来如此：<b class="blue">每次加 ${d}</b>（等差），空格是 <b class="gold">${a}</b>。`; }
    if(f==="arithdesc"){ const d=t[0]-t[1]; return `原来如此：<b class="blue">每次减 ${d}</b>（倒着数），空格是 <b class="gold">${a}</b>。`; }
    if(f==="numcycle") return `原来如此：几个数<b class="blue">转着圈重复</b>，空格是 <b class="gold">${a}</b>。`;
    if(f==="pairstep"){ const step=t[2]-t[0]; return `原来如此：每个数<b class="blue">出现两次、每对加 ${step}</b>。空格是 <b class="gold">${a}</b>。`; }
    if(f==="altdiff"){ const p=t[1]-t[0],q=t[2]-t[1]; return `原来如此：<b class="blue">一次加 ${p}、一次加 ${q}，轮流来</b>。空格是 <b class="gold">${a}</b>。`; }
    if(f==="geom"){ const r=t[1]/t[0]; return `原来如此：<b class="blue">每次乘 ${r}</b>（等比），空格是 <b class="gold">${a}</b>。`; }
    if(f==="mulinc"){ const r0=t[1]/t[0]; return `原来如此：<b class="blue">倍数一次比一次大</b>（×${r0}、×${r0+1}…）。空格是 <b class="gold">${a}</b>。`; }
    if(f==="second") return `原来如此：<b class="blue">差在一点点变大，但“差的差”不变</b>（二阶差）。空格是 <b class="gold">${a}</b>。`;
    if(f==="interleave") return `原来如此：其实是<b class="blue">两串数在交替</b>——单数位一串、双数位一串，各自有规律。空格是 <b class="gold">${a}</b>。`;
    if(f==="linrec") return `原来如此：<b class="blue">前一个数 ×几 再 +几</b>（又乘又加）。空格是 <b class="gold">${a}</b>。`;
    if(f==="fib") return `原来如此：<b class="blue">前两个数相加</b>得到下一个（斐波那契那种）。空格是 <b class="gold">${a}</b>。`;
    if(f==="nearfib") return `原来如此：<b class="blue">前两个数相加，再加/减一个固定数</b>。空格是 <b class="gold">${a}</b>。`;
    if(f==="square") return `原来如此：这些是<b class="blue">平方数</b>（可能再加个固定数）。空格是 <b class="gold">${a}</b>。`;
    if(f==="cube") return `原来如此：这些是<b class="blue">立方数</b>（1×1×1、2×2×2…）。空格是 <b class="gold">${a}</b>。`;
    return `空格是 <b class="gold">${a!=null?a:''}</b>。`;
  }

  /* ============================================================
     档位 & 计分
     ============================================================ */
  function renderLevels(){
    const wrap=$("levels"); wrap.innerHTML="";
    for(let tv=1;tv<=5;tv++){
      const m=TIER_META[tv];
      const btn=document.createElement("button"); btn.type="button";
      btn.innerHTML=`<span>${m.name}</span><span class="lv-stars">${m.stars}</span>`;
      if(tv===tier) btn.classList.add("on");
      if(clearedTiers.has(tv)) btn.classList.add("done-badge");
      btn.addEventListener("click",()=>switchTier(tv));
      wrap.appendChild(btn);
    }
  }
  function renderScore(){
    const sc=scoreByTier[tier]; $("sc-solved").textContent=sc.solved; $("sc-streak").textContent=sc.streak;
    $("all-solved").textContent=Object.values(scoreByTier).reduce((sum,item)=>sum+item.solved,0);
  }
  function renderLevelBar(){ const m=TIER_META[tier]; $("lv-num").textContent=m.name; $("lv-name").innerHTML=`<span style="color:var(--gold);font-size:0.875rem">${m.stars}</span> · `; $("lv-desc").textContent=m.desc; }
  function switchTier(tv){ if(tv===tier && puzzle) return; tier=tv; renderLevels(); renderLevelBar(); renderScore(); newPuzzle(); }

  function setHint(html,tone){ const h=$("hint"); h.className="hint"+(tone?" "+tone:""); h.innerHTML=html; }

  /* ============================================================
     绑定 & 初始化
     ============================================================ */
  $("btn-next").addEventListener("click",()=>newPuzzle());
  $("btn-tip").addEventListener("click",giveTip);
  document.addEventListener("keydown",(e)=>{
    if(!puzzle||puzzle.mode!=="number"||solved) return;
    if(e.key>="0"&&e.key<="9") onDigit(e.key);
    else if(e.key==="Backspace"){ e.preventDefault(); onBackspace(); }
    else if(e.key==="Enter") submitNumber();
  });

  window.__pattern__ = { makePuzzleTier, isUniqueNext, nextPredictions, scorePuzzle, TIER_RANGE, TIER_GENERATORS };

  renderLevels(); renderLevelBar(); renderScore(); newPuzzle();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
