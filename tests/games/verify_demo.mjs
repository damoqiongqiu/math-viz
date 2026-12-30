// ============================================================
//  验证“分步演示”记录器 recordElimination 与已验证的 eliminationSolve
//  最终结论一致——演示动画走完后落到的解，必须就是唯一正确解。
//  （recordElimination 为了做动画单独写了一遍推理，必须防止它和主求解器跑偏）
//
//  运行：  node tests/games/verify_demo.mjs
// ============================================================
"use strict";
import { inlineScripts, readPageSource } from "../../scripts/lib/page-source.mjs";

const page = readPageSource("games/logic-reasoning.html");
const fullScript = inlineScripts(page)[0];

// 抽取核心逻辑（数学核心段）
const core = fullScript.slice(
  fullScript.indexOf("// ---- 随机"),
  fullScript.indexOf("★★★ 内容层")
).replace(/\/\*[\s\S]*$/, "");

// 抽取 recordElimination——它依赖 puzzle.names/items/verb 做文案，
// 我们注入一个最小 puzzle 桩，只关心它推出的最终 sol。
// 取从 "function recordElimination" 到该函数结束（下一处 "function nextLogicalStep"）。
const recStart = fullScript.indexOf("function recordElimination");
const recEnd = fullScript.indexOf("function nextLogicalStep");
const recCode = fullScript.slice(recStart, recEnd);

// 用一个闭包提供 puzzle 变量给 recordElimination
const factory = new Function(core + `
  let puzzle = null;
  ${recCode}
  return {
    setPuzzle:(p)=>{puzzle=p;},
    recordElimination,
    eliminationSolve, makePuzzle, mulberry32, countSolutions,
    // 造文案桩：名字/物名给占位即可，演示落点只看下标
    stub:(n)=>({ names:Array.from({length:n},(_,i)=>"P"+i),
                 items:Array.from({length:n},(_,i)=>"I"+i), verb:"是" })
  };
`);
const M = factory();

function assert(c,m){ if(!c){ console.error("❌ "+m); process.exit(1); } }

function run(){
  const N=4000; let grand=0, maxSteps=0; const t0=Date.now();
  console.log("验证分步演示落点 = 唯一解：");
  for(let level=1; level<=5; level++){
    for(let t=0;t<N;t++){
      const rnd=M.mulberry32((level*99991+t*17+3)>>>0);
      const pz=M.makePuzzle(level,rnd);

      // 注入桩 puzzle（含 clues/solution/n + 文案占位）
      M.setPuzzle(Object.assign({}, pz, M.stub(pz.n)));
      const rec=M.recordElimination();

      // 演示落点必须 = 构造解（也就是唯一解）
      assert(rec.sol.every((v,k)=>v===pz.solution[k]),
        `L${level}#${t} 演示落点≠唯一解 演示=${rec.sol} 解=${pz.solution}`);
      // 且演示确实走了若干步（不能空演示）
      assert(rec.steps.length>0, `L${level}#${t} 演示零步`);
      // 每一步都合法（下标在范围内、val 是布尔）
      for(const st of rec.steps){
        assert(st.p>=0&&st.p<pz.n&&st.i>=0&&st.i<pz.n&&typeof st.val==="boolean",
          `L${level}#${t} 非法演示步 ${JSON.stringify(st)}`);
      }
      maxSteps=Math.max(maxSteps, rec.steps.length);
      grand++;
    }
    console.log(`✅ L${level} ${N}题：分步演示走完必落在唯一正确解上`);
  }
  console.log(`\n🎉 演示器通过：${grand} 道题，动画结束点 100% = 唯一解（最长演示 ${maxSteps} 步）。用时 ${((Date.now()-t0)/1000).toFixed(2)}s`);
}
run();
