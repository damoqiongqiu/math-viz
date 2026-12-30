"use strict";
import { inlineScripts, readPageSource } from "../../scripts/lib/page-source.mjs";

const script = inlineScripts(readPageSource("games/make-24.html"))[0] || "";
const start = script.indexOf("function mulberry32");
const end = script.indexOf("★★★ 渲染层");
if(start<0 || end<0){ console.error("定位页面核心失败"); process.exit(1); }
const core = script.slice(start,end).replace(/\/\*[^]*$/,"");
const M = new Function(core + `return { mulberry32, TIERS, makePuzzle, solve };`)();

function assert(c,m){ if(!c){ console.error("断言失败："+m); process.exit(1); } }
const N=360;
console.log("从 make-24.html 抽取核心，验证可解性：");
for(let tier=1;tier<=5;tier++){
  const T=M.TIERS[tier];
  for(let i=0;i<N;i++){
    const p=M.makePuzzle(tier,M.mulberry32((tier*800011+i*89+31)>>>0));
    assert(p.nums.length===T.count, `T${tier} 个数错`);
    assert(M.solve(p.nums,p.target,p.ops,1).length>=1, `T${tier} 无解`);
  }
  console.log(`✅ T${tier} [${T.name}] ${N}题 | ${T.label} | 全部可解`);
}
console.log(`\n🎉 页面内联凑24点核心通过：5档 × ${N} = ${N*5} 题。`);
