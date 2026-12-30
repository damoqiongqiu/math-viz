// ============================================================
//  从 logic-reasoning.html 里【原样抽取】核心函数，再跑全套断言。
//  目的：证明页面内联的 makePuzzle/countSolutions/eliminationSolve
//  与 verify_logic.mjs 行为一致——不是“照抄了但改坏了”，而是真的一致。
//
//  做法：读取 HTML，截取 <script> 中「数学核心」到「内容层」之间的代码，
//  用 new Function 求值出这些函数，再对它们施加同一批断言。
//
//  运行：  node tests/games/verify_ported.mjs
// ============================================================
"use strict";
import { inlineScripts, readPageSource } from "../../scripts/lib/page-source.mjs";

const page = readPageSource("games/logic-reasoning.html");
const fullScript = inlineScripts(page)[0];

// 只取“数学核心”注释块 → “内容层”注释块 之前的纯逻辑部分
// （这段不依赖任何 DOM，可在 Node 里直接跑）
const startMark = "// ---- 随机";
const endMark = "★★★ 内容层";
const startIdx = fullScript.indexOf(startMark);
const endIdx = fullScript.indexOf(endMark);
if (startIdx < 0 || endIdx < 0) { console.error("❌ 定位核心代码段失败"); process.exit(1); }
const coreCode = fullScript.slice(startIdx, endIdx).replace(/\/\*[\s\S]*$/, ""); // 去掉尾部半个注释

// 把这些函数暴露出来
const factory = new Function(coreCode + `
  return { mulberry32, shuffle, randomSolution, checkClue, countSolutions,
           buildCluePool, LEVELS, isPos, isNegRel, eliminationSolve, makePuzzle };
`);
const M = factory();

// ---- 断言（与 verify_logic.mjs 同一套）----
function assert(cond, msg){ if(!cond){ console.error("❌ 断言失败："+msg); process.exit(1); } }

function run(){
  const N = 4000;
  let grand=0; const t0=Date.now();
  const avgRounds=[];
  console.log("从 logic-reasoning.html 抽取核心，验证内联逻辑：");

  for(let level=1; level<=5; level++){
    const cfg=M.LEVELS[level];
    let posC=0,negC=0,relC=0, fb=0, sumR=0, minCl=Infinity,maxCl=0,sumCl=0;
    for(let t=0;t<N;t++){
      const rnd=M.mulberry32((level*1000003+t*97+12345)>>>0);
      const pz=M.makePuzzle(level,rnd);
      if(pz._fallback) fb++;
      assert(pz.n===cfg.n, `L${level}#${t} n错`);

      let thisNR=0,thisP=0;
      for(const c of pz.clues){
        assert(M.checkClue(pz.solution,c), `L${level}#${t} 有对答案为假的线索`);
        if(c.type==="rel"){relC++;thisNR++;} else if(c.type==="neg"){negC++;thisNR++;} else {posC++;thisP++;}
      }
      const res=M.countSolutions(pz.n,pz.clues,3);
      assert(res.count===1, `L${level}#${t} 解数=${res.count}（必须1） clues=${JSON.stringify(pz.clues)}`);
      assert(res.first.every((v,k)=>v===pz.solution[k]), `L${level}#${t} 唯一解≠构造解`);
      assert(pz.clues.length>=2, `L${level}#${t} 线索太少`);
      if(!pz._fallback){
        assert(thisNR>=cfg.minNeg, `L${level}#${t} 排除线索<下限`);
        assert(thisP<=cfg.maxPos, `L${level}#${t} 肯定线索>上限`);
      }
      const el=M.eliminationSolve(pz.n,pz.clues);
      assert(el.solved, `L${level}#${t} 排除法解不出（需要猜）`);
      assert(el.sol.every((v,k)=>v===pz.solution[k]), `L${level}#${t} 排除法解≠唯一解`);
      sumR+=el.rounds;
      const c=pz.clues.length; minCl=Math.min(minCl,c);maxCl=Math.max(maxCl,c);sumCl+=c;
      grand++;
    }
    if(cfg.allowRel) assert(relC>0, `L${level} 该出 rel 却没有`); else assert(relC===0, `L${level} 不该有 rel`);
    assert(fb<=N*0.01, `L${level} 兜底过多 ${fb}`);
    const aR=sumR/N; avgRounds.push(aR);
    console.log(`✅ L${level} ${N}题全唯一解·全可排除法解出 | 线索${minCl}~${maxCl}(均${(sumCl/N).toFixed(1)}) | pos:${posC} neg:${negC} rel:${relC} | 轮数均${aR.toFixed(2)} | 兜底${fb}`);
  }
  assert(avgRounds[4]>avgRounds[0], `难度未递进 L5=${avgRounds[4].toFixed(2)} 不>L1=${avgRounds[0].toFixed(2)}`);
  console.log(`\n🎉 页面内联逻辑通过：5档 × ${N} = ${grand} 道题，均唯一解+可排除法推出+难度递进。用时 ${((Date.now()-t0)/1000).toFixed(2)}s`);
}
run();
