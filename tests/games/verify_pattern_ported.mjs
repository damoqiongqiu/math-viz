// ============================================================
//  v4：从 pattern.html 【原样抽取】核心，跑全套断言 + 内容层 + 挖空不变量。
//  证明页面内联的 makePuzzleTier/punchHole/fillsForHole 与
//  verify_pattern.mjs 一致（没抄坏），且：
//    · 数列题空格【枚举唯一可填】（末尾或中间）
//    · 图形题选项恰含空格正确值 + 3 干扰、互不相同
//    · full/blankIdx 自洽、answer=full[blankIdx]、中间空与末尾空都出现
//    · 每档无家族霸屏(≤35%)、连题去重、均分严格递进
//
//  运行：  node tests/games/verify_pattern_ported.mjs
// ============================================================
"use strict";
import { inlineScripts, readPageSource } from "../../scripts/lib/page-source.mjs";

const page = readPageSource("games/pattern.html");
const fullScript = inlineScripts(page)[0];

const startIdx = fullScript.indexOf("function mulberry32");
const endIdx   = fullScript.indexOf("★★★ 渲染层");
if(startIdx<0||endIdx<0){ console.error("❌ 定位核心代码段失败"); process.exit(1); }
let core = fullScript.slice(startIdx, endIdx).replace(/\/\*[^]*$/, "");

const M = new Function(core + `
  return { mulberry32, ri, pick, shuffle, DETECTORS, DET_KEYS, nextPredictions, isUniqueNext,
           seqConforms, fillsForHole, punchHole, scorePuzzle, TIER_RANGE,
           makePuzzleTier, makePuzzleTierDedup, SIZES, ARROWS };
`)();

function assert(c,m){ if(!c){ console.error("❌ 断言失败："+m); process.exit(1); } }
function optKey(o){ return (o && typeof o==="object") ? (o.color+"|"+o.form) : String(o); }
function optEq(a,b){ return optKey(a)===optKey(b); }

function run(){
  const N=4000; let grand=0; const t0=Date.now();
  const avgByTier=[]; const NAMES=["","入门","上手","进阶","烧脑","挑战"];
  const MIN_FAMILIES={1:6, 2:6, 3:4, 4:4, 5:5}; const MAX_SHARE=0.35;
  let midTot=0, endTot=0;
  console.log("从 pattern.html 抽取核心(v4)，验证内联逻辑 + 内容层 + 挖空：");

  for(let tier=1;tier<=5;tier++){
    const [lo,hi]=M.TIER_RANGE[tier];
    let numC=0, shapeC=0, loose=0, sumScore=0, mid=0, end=0; const famCount={};
    for(let t=0;t<N;t++){
      const rnd=M.mulberry32((tier*3000017+t*131+77)>>>0);
      const pz=M.makePuzzleTier(tier,rnd);
      assert(pz, `T${tier}#${t} 出题失败`);
      if(pz._looseTier) loose++;
      famCount[pz.family]=(famCount[pz.family]||0)+1; sumScore+=pz.score;

      // 挖空通用不变量
      assert(Array.isArray(pz.full)&&pz.full.length>=4, `T${tier}#${t} full 缺失/太短`);
      assert(Number.isInteger(pz.blankIdx)&&pz.blankIdx>=0&&pz.blankIdx<pz.full.length, `T${tier}#${t} blankIdx 非法`);
      assert(optEq(pz.answer, pz.full[pz.blankIdx]), `T${tier}#${t} answer≠full[blankIdx]`);
      const isEnd=(pz.blankIdx===pz.full.length-1);
      if(isEnd){ end++; endTot++; } else { mid++; midTot++; }

      if(pz.mode==="number"){
        numC++;
        assert(pz.full.every(Number.isInteger), `T${tier}#${t} full 非整数`);
        // ★命门：空格枚举唯一可填
        const ansAbs=Math.max(...pz.full.map(Math.abs));
        const flo=Math.max(-50,-ansAbs-20), fhi=ansAbs+50;
        const fills=M.fillsForHole(pz.full, pz.blankIdx, flo, fhi);
        assert(fills.size===1 && fills.has(pz.full[pz.blankIdx]),
          `T${tier}#${t} 空格非唯一可填 fills={${[...fills]}} full=${pz.full} idx=${pz.blankIdx}`);
        assert(M.seqConforms(pz.full), `T${tier}#${t} 完整序列不符合任何规律 ${pz.full}`);
      } else {
        shapeC++;
        assert(Array.isArray(pz.options)&&pz.options.length===4, `T${tier}#${t} 选项≠4`);
        assert(new Set(pz.options.map(optKey)).size===4, `T${tier}#${t} 选项重复`);
        const right=pz.full[pz.blankIdx];
        assert(pz.options.filter(o=>optEq(o,right)).length===1, `T${tier}#${t} 正确项(空格值)不在选项或重复`);
        if(pz.render==="count") assert(pz.options.every(o=>o>=1), `T${tier}#${t} 非正个数`);
      }
      if(!pz._looseTier) assert(pz.score>=lo&&pz.score<=hi, `T${tier}#${t} 打分${pz.score}未落[${lo},${hi}]`);
      grand++;
    }
    assert(mid>0, `T${tier} 一道中间空都没有`);
    assert(end>0, `T${tier} 一道末尾空都没有`);
    const avg=sumScore/N; avgByTier.push(avg);
    assert(loose<=N*0.06, `T${tier} 兜底过多 ${loose}`);
    const fams=Object.keys(famCount);
    assert(fams.length>=MIN_FAMILIES[tier], `T${tier} 家族数 ${fams.length} < ${MIN_FAMILIES[tier]}（${fams.join(",")}）`);
    for(const f of fams){ const share=famCount[f]/N; assert(share<=MAX_SHARE, `T${tier} 家族 ${f} 占比 ${(share*100).toFixed(0)}% > ${MAX_SHARE*100}%`); }
    console.log(`✅ T${tier} [${NAMES[tier]}] ${N}题 | 数列${numC} 图形${shapeC} | 空格 中间${mid}/末尾${end} | ${fams.length}家族 | 均分${avg.toFixed(1)}[${lo},${hi}] | 兜底${loose}`);
  }
  for(let i=1;i<avgByTier.length;i++) assert(avgByTier[i]>avgByTier[i-1], `档${i+1}均分未高于档${i}`);

  // 连题去重
  for(let tier=1;tier<=5;tier++){
    let last=null, v=0;
    for(let t=0;t<500;t++){ const rnd=M.mulberry32((tier*555+t*29+9)>>>0); const pz=M.makePuzzleTierDedup(tier,rnd,last); if(pz.family===last) v++; last=pz.family; }
    assert(v===0, `T${tier} 连题去重失效 ${v}`);
  }
  console.log(`✅ 连题去重：5档各连出500题，相邻两题均不同家族`);
  console.log(`✅ 挖空分布：中间空 ${midTot} / 末尾空 ${endTot}（两种都有）`);

  console.log(`\n🎉 页面内联逻辑 + 内容层 + 挖空通过：5档 × ${N} = ${grand} 题。空格随机挖(末尾+中间)、数列空格枚举唯一可填、图形4选1唯一正确、11检测器守唯一、无霸屏、连题不重、均分递进。用时 ${((Date.now()-t0)/1000).toFixed(2)}s`);
}
run();
