// ============================================================
//  内容层一致性验证：确保“玩家看到的中文线索”与“抽象线索”语义一致。
//
//  风险：内容层把抽象 (p,i)/rel 翻译成中文句子时，若把人名/方向搞反，
//  会导致【屏幕上显示的题】和【底层验证过唯一解的题】不是同一道——
//  math 对了，展示却错，玩家照着做永远做不对。
//
//  做法：不解析中文（太脆），而是复刻内容层的“下标→序数/更少更前”约定，
//  用一个独立、朴素的语义函数，把每条 clue 按“物下标 = 有序域位置(0最小/最前)”
//  重新判定它对 solution 是否为真；并特别核对 rel 的方向：
//    cmp==="less"  ⟺  “前者(lo) 更靠前/更小”，lo=perm较小者。
//  再断言：按这套“阅读语义”回推，解仍唯一且等于构造解。
//
//  运行：  node tests/games/verify_content.mjs
// ============================================================
"use strict";
import { inlineScripts, readPageSource } from "../../scripts/lib/page-source.mjs";

const page = readPageSource("games/logic-reasoning.html");
const fullScript = inlineScripts(page)[0];
const core = fullScript.slice(
  fullScript.indexOf("// ---- 随机"),
  fullScript.indexOf("★★★ 内容层")
).replace(/\/\*[\s\S]*$/, "");
const M = new Function(core + `return {mulberry32,shuffle,randomSolution,checkClue,countSolutions,LEVELS,makePuzzle,eliminationSolve};`)();

function assert(c,m){ if(!c){ console.error("❌ "+m); process.exit(1); } }

// —— 内容层“阅读语义”的独立复刻（刻意不 import 页面的渲染，另写一遍来对照）——
// 约定：物下标 i 越小 ⇒ 在有序域里越“靠前/越小”（第1排、第1名、1楼、糖最少）。
// 一个玩家读到的三类句子，对某个候选排列 perm 是否成立：
function readerSaysTrue(clue, perm){
  switch(clue.type){
    case "pos": // “A 拿/坐/… B” ⇒ perm[A]===B下标
      return perm[clue.p] === clue.i;
    case "neg": // “A 不是 B”
      return perm[clue.p] !== clue.i;
    case "rel": {
      // 页面渲染：lo = cmp==="less"?p:q ; 句子恒为 “lo 比 hi 更靠前/更小”
      // 玩家理解“更靠前/更小” = lo 的物下标 < hi 的物下标
      const lo = clue.cmp==="less" ? clue.p : clue.q;
      const hi = clue.cmp==="less" ? clue.q : clue.p;
      return perm[lo] < perm[hi];
    }
    default: throw new Error("bad");
  }
}

// 枚举全排列，用“阅读语义”判定，数解
function countByReader(n, clues){
  const perm=new Array(n), used=new Array(n).fill(false);
  let count=0, first=null;
  (function rec(pos){
    if(count>=3) return;
    if(pos===n){ for(const c of clues) if(!readerSaysTrue(c,perm)) return; count++; if(!first)first=perm.slice(); return; }
    for(let i=0;i<n;i++){ if(used[i])continue; used[i]=true; perm[pos]=i; rec(pos+1); used[i]=false; }
  })(0);
  return {count, first};
}

function run(){
  const N=4000; let grand=0; const t0=Date.now();
  console.log("内容层语义一致性验证（阅读语义 vs 抽象语义）：");
  for(let level=1; level<=5; level++){
    for(let t=0;t<N;t++){
      const rnd=M.mulberry32((level*7919+t*131+555)>>>0);
      const pz=M.makePuzzle(level,rnd);

      // 1) 抽象语义与阅读语义必须对每条线索、对 solution 一致
      for(const c of pz.clues){
        assert(M.checkClue(pz.solution,c)===readerSaysTrue(c,pz.solution),
          `L${level}#${t} 线索 ${JSON.stringify(c)} 抽象/阅读语义对答案判定不一致`);
      }
      // 2) 用“玩家阅读语义”回推，解必须仍唯一且=构造解
      const r=countByReader(pz.n, pz.clues);
      assert(r.count===1, `L${level}#${t} 按阅读语义解数=${r.count}（玩家看到的题不是唯一解！）`);
      assert(r.first.every((v,k)=>v===pz.solution[k]), `L${level}#${t} 阅读语义唯一解≠构造解（人名/方向渲染反了）`);
      grand++;
    }
    console.log(`✅ L${level} ${N}题：屏幕上的题 = 验证过的题（语义一致、方向无翻转）`);
  }
  console.log(`\n🎉 内容层通过：${grand} 道题，玩家看到的线索与底层唯一解完全吻合。用时 ${((Date.now()-t0)/1000).toFixed(2)}s`);
}
run();
