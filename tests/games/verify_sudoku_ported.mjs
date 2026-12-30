"use strict";
import { inlineScripts, readPageSource } from "../../scripts/lib/page-source.mjs";

const script = inlineScripts(readPageSource("games/sudoku.html"))[0] || "";
const start = script.indexOf("function mulberry32");
const end = script.indexOf("★★★ 渲染层");
if(start<0 || end<0){ console.error("定位页面核心失败"); process.exit(1); }
const core = script.slice(start,end).replace(/\/\*[^]*$/,"");
const M = new Function(core + `
  return { mulberry32, TIERS, makePuzzle, countSolutions, validFull };
`)();

function assert(c,m){ if(!c){ console.error("断言失败："+m); process.exit(1); } }
const N=180;
console.log("从 sudoku.html 抽取核心，验证唯一解：");
for(let tier=1;tier<=5;tier++){
  const T=M.TIERS[tier]; let blanks=0;
  for(let i=0;i<N;i++){
    const p=M.makePuzzle(tier,M.mulberry32((tier*700001+i*131+29)>>>0));
    assert(M.validFull(p.solution,T), `T${tier} 完整盘非法`);
    const b=p.puzzle.flat().filter(v=>v===0).length;
    assert(b===T.blanks, `T${tier} 空格数错`);
    const res=M.countSolutions(p.puzzle,T,2);
    assert(res.count===1, `T${tier} 不是唯一解`);
    assert(JSON.stringify(res.first)===JSON.stringify(p.solution), `T${tier} 答案盘不一致`);
    blanks+=b;
  }
  console.log(`✅ T${tier} [${T.name}] ${N}题 | ${T.size}×${T.size} | 平均空格 ${(blanks/N).toFixed(0)} | 唯一解`);
}
console.log(`\n🎉 页面内联数独核心通过：5档 × ${N} = ${N*5} 题。`);
