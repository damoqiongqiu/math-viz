// ============================================================
//  从 block-counting.html 【原样抽取】数学核心(function mulberry32 .. 到 ★★★ 渲染层 前)，
//  跑与 verify_cubes.mjs 同一批断言，证明页面内联逻辑没抄坏：
//    · 答案 count 落各档范围
//    · count 与高度矩阵求和一致
//    · 各档"总数均值"严格递进
//  运行：  node tests/games/verify_cubes_ported.mjs
// ============================================================
"use strict";
import { inlineScripts, readPageSource } from "../../scripts/lib/page-source.mjs";

const page = readPageSource("games/block-counting.html");
const fullScript = inlineScripts(page)[0];

const startIdx = fullScript.indexOf("function mulberry32");
const endIdx   = fullScript.indexOf("★★★ 3D 检视层");
if(startIdx<0||endIdx<0){ console.error("❌ 定位核心代码段失败（缺 function mulberry32 或 ★★★ 3D 检视层 锚点）"); process.exit(1); }
let core = fullScript.slice(startIdx, endIdx).replace(/\/\*[^]*$/, "");

const M = new Function(core + `
  return { mulberry32, TIERS, cubeCount, genHeights, makePuzzle };
`)();

function assert(c,m){ if(!c){ console.error("❌ 断言失败："+m); process.exit(1); } }
function run(){
  const N=500, t0=Date.now(); let grand=0;
  const avgCount=[]; const NAMES=["","入门","上手","进阶","烧脑","挑战"];
  console.log("从 block-counting.html 抽取核心，验证内联逻辑（玩法=鼠标检视唯一总数）：");
  for(let tier=1;tier<=5;tier++){
    const T=M.TIERS[tier]; let sCount=0, fb=0;
    for(let t=0;t<N;t++){
      const rnd=M.mulberry32((tier*2600011+t*137+41)>>>0);
      const pz=M.makePuzzle(tier,rnd);
      assert(pz&&pz.H, `T${tier}#${t} 出题失败`);
      if(pz._fallback) fb++;
      assert(pz.H.length===T.R && pz.H.every(row=>row.length===T.C), `T${tier}#${t} 尺寸错`);
      assert(pz.H.every(row=>row.every(v=>v>=0 && v<=T.maxH && Number.isInteger(v))), `T${tier}#${t} 高度越界`);
      assert(pz.count===M.cubeCount(pz.H), `T${tier}#${t} count 与高度矩阵不一致`);
      if(!pz._fallback) assert(pz.count>=T.lo&&pz.count<=T.hi, `T${tier}#${t} 总数${pz.count}未落[${T.lo},${T.hi}]`);
      sCount+=pz.count; grand++;
    }
    assert(fb<=N*0.03, `T${tier} 兜底过多 ${fb}`);
    avgCount.push(sCount/N);
    console.log(`✅ T${tier} [${NAMES[tier]}] ${N}题 | 总数均${(sCount/N).toFixed(1)}[${T.lo},${T.hi}] | 兜底${fb}`);
  }
  for(let i=1;i<avgCount.length;i++) assert(avgCount[i]>avgCount[i-1], `档${i+1}总数均值未高于档${i}`);
  console.log(`\n🎉 页面内联逻辑通过：5档 × ${N} = ${grand} 题，答案=鼠标检视后的唯一总数。用时 ${((Date.now()-t0)/1000).toFixed(2)}s`);
}
run();
