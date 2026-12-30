// ============================================================
//  方块计数 · 数学核心本体 + 断言电池   —— 玩法：鼠标检视后问"一共几块"
//  玩家可用鼠标检视每根柱子的真实高度，因此答案重新变成唯一总数 count。
//  命门断言：尺寸合法、高度合法、真实总数落在本档范围内、均值随档位递进。
//  运行：  node tests/games/verify_cubes.mjs
//  ★核心区(function mulberry32 .. 到 ===CORE-END=== 前)将【原样内联】进 block-counting.html
// ============================================================
"use strict";

// ---- 随机（与找规律一致）----
function mulberry32(seed){
  let a=seed>>>0;
  return function(){ a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296; };
}
function ri(rnd,lo,hi){ return lo+Math.floor(rnd()*(hi-lo+1)); }
function pick(rnd,arr){ return arr[Math.floor(rnd()*arr.length)]; }
function shuffle(arr,rnd){ for(let i=arr.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];} return arr; }

// ---- 投影几何常量（HTML 渲染与光栅判定共用同一份）----
//  视角右前上，屏幕 y 向下为正。某格(r,c)某层 z 的顶面菱形中心 = ((c-r)*DX, (c+r)*DY - z*HZ)
const GEO = { DX: 34, DY: 19, HZ: 38 };
const RSTEP = 2; // 稠密光栅步长(已验证 step1=step2=step3，取2更快)

// ---- 5 档参数表（lo/hi 约束"至少几块 min"）----
const TIERS = [
  null,
  { name:"入门", stars:1, R:2, C:2, maxH:2, lo:3,  hi:6  },
  { name:"上手", stars:2, R:2, C:3, maxH:3, lo:5,  hi:10 },
  { name:"进阶", stars:3, R:3, C:3, maxH:3, lo:7,  hi:15 },
  { name:"烧脑", stars:4, R:3, C:3, maxH:4, lo:12, hi:22 },
  { name:"挑战", stars:5, R:4, C:4, maxH:4, lo:18, hi:34 },
];

function cubeCount(H){ let s=0; for(const row of H) for(const v of row) s+=v; return s; }

// ---- 均匀随机生成高度矩阵（r:0=后 .. R-1=前 ; c:0=左 .. C-1=右）----
function genHeights(tier, rnd){
  const T=TIERS[tier];
  const H=Array.from({length:T.R},()=>Array(T.C).fill(0));
  for(let r=0;r<T.R;r++) for(let c=0;c<T.C;c++) H[r][c]=ri(rnd,0,T.maxH);
  if(cubeCount(H)===0){ H[T.R-1][0]=1; } // 保底非空
  return H;
}

// ---- 斜二测：顶面菱形中心 ----
function topCenter(r,c,z,geo){ return [ (c-r)*geo.DX, (c+r)*geo.DY - z*geo.HZ ]; }
// 画家序：后排(r 小)先画，同排左(c 小)先画；后画盖先画。
function drawOrder(R,C){
  const list=[]; for(let r=0;r<R;r++) for(let c=0;c<C;c++) list.push([r,c]);
  list.sort((a,b)=> (a[0]-b[0]) || (a[1]-b[1])); return list;
}
// ---- 单个立方体三面顶点(渲染 + 光栅共用)----
function cubeFaces(r,c,k,geo,R){
  const [cxT,cyT]=topCenter(r,c,k,geo);
  const [ , cyB ]=topCenter(r,c,k-1,geo);
  const top=[ [cxT,cyT-geo.DY], [cxT+geo.DX,cyT], [cxT,cyT+geo.DY], [cxT-geo.DX,cyT] ];
  const front=[ [cxT-geo.DX,cyT], [cxT,cyT+geo.DY], [cxT,cyB+geo.DY], [cxT-geo.DX,cyB] ];
  const right=[ [cxT,cyT+geo.DY], [cxT+geo.DX,cyT], [cxT+geo.DX,cyB], [cxT,cyB+geo.DY] ];
  return {top,front,right};
}
function pointInPoly(px,py,poly){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1];
    const hit=((yi>py)!==(yj>py)) && (px < (xj-xi)*(py-yi)/(yj-yi)+xi);
    if(hit) inside=!inside;
  }
  return inside;
}

// ---- ★稠密光栅指纹：把每块三面(画家序、后画盖先画)按 step 铺进 map，
//       key=像素格 "x,y"，value=当前压在最上面的那个面的编号。
//       两堆此 map 完全相同 ⟺ 画出来一模一样。这是"同图"的唯一真相。----
function rasterFingerprint(H,geo,step){
  step=step||RSTEP;
  const R=H.length,C=H[0].length; const ord=drawOrder(R,C); const cells=new Map();
  for(const [r,c] of ord){ const h=H[r][c];
    for(let k=1;k<=h;k++){ const f=cubeFaces(r,c,k,geo,R);
      const faces=[f.top,f.front,f.right];
      for(let wi=0;wi<3;wi++){ const poly=faces[wi];
        let a=1e9,b=1e9,mx=-1e9,my=-1e9;
        for(const p of poly){ if(p[0]<a)a=p[0]; if(p[1]<b)b=p[1]; if(p[0]>mx)mx=p[0]; if(p[1]>my)my=p[1]; }
        const x0=Math.floor(a/step)*step, y0=Math.floor(b/step)*step;
        const id=((r*97+c)*997+k*7+wi);
        for(let y=y0;y<=my;y+=step) for(let x=x0;x<=mx;x+=step)
          if(pointInPoly(x+0.37,y+0.19,poly)) cells.set(x+","+y, id);
      }
    }
  }
  return cells;
}
function rasterEqual(a,b){ if(a.size!==b.size) return false; for(const [k,v] of a){ if(b.get(k)!==v) return false; } return true; }

// ---- 至少几块：贪心逐格下降，只要光栅(画面)不变就降到底 → 最少摆法 minHeights ----
//  已用暴力枚举证明：此贪心结果 == 全局最小，且与格子遍历顺序无关。
function minHeights(H,geo){
  const target=rasterFingerprint(H,geo);
  const M=H.map(row=>row.slice());
  let changed=true;
  while(changed){ changed=false;
    for(let r=0;r<M.length;r++) for(let c=0;c<M[0].length;c++){
      while(M[r][c]>0){
        M[r][c]--;
        if(rasterEqual(rasterFingerprint(M,geo),target)) changed=true;
        else { M[r][c]++; break; }
      }
    }
  }
  return M;
}

// ---- 最多几块：在本关 maxH 限制内，只要光栅(画面)不变就往里藏 ----
function maxHeights(H,geo,cap){
  const target=rasterFingerprint(H,geo);
  const M=H.map(row=>row.slice());
  let changed=true;
  while(changed){ changed=false;
    for(let r=0;r<M.length;r++) for(let c=0;c<M[0].length;c++){
      while(M[r][c]<cap){
        M[r][c]++;
        if(rasterEqual(rasterFingerprint(M,geo),target)) changed=true;
        else { M[r][c]--; break; }
      }
    }
  }
  return M;
}

// ---- 人眼能直接看到的方块数：某块任意一个面出现在最终画面里，就算看得见 ----
function visibleCubeCount(H,geo){
  const shown=new Set(rasterFingerprint(H,geo).values());
  let vis=0;
  for(let r=0;r<H.length;r++) for(let c=0;c<H[0].length;c++) for(let k=1;k<=H[r][c];k++){
    const base=(r*97+c)*997+k*7;
    if(shown.has(base) || shown.has(base+1) || shown.has(base+2)) vis++;
  }
  return vis;
}
function humanReadableRange(tier,minH,min,max){
  const requiredHidden=min-visibleCubeCount(minH,GEO);
  if(tier===1) return requiredHidden===0 && max-min<=2;
  if(tier===2) return requiredHidden<=1 && max-min<=4;
  return true;
}

// ---- 组装一道题：真堆 H(渲染用) + 唯一答案 count；count 落档范围 ----
function makePuzzle(tier, rnd, geo=GEO){
  const T=TIERS[tier];
  for(let tries=0; tries<800; tries++){
    const H=genHeights(tier,rnd);
    const count=cubeCount(H);
    if(count<T.lo || count>T.hi) continue;
    return { H, count, tier };
  }
  // 兜底：平铺一个必然全露的堆(min=总数)
  const H=Array.from({length:T.R},()=>Array(T.C).fill(0));
  let need=T.lo, r=T.R-1, c=0;
  while(need>0 && r>=0){ H[r][c]=Math.min(T.maxH, need); need-=H[r][c]; c++; if(c>=T.C){c=0;r--;} }
  return { H, count:cubeCount(H), tier, _fallback:true };
}

// ===CORE-END===   （以上为【可原样内联进 HTML】的核心；以下 assert/暴力/runAsserts 仅本文件用）

// ============================================================
//  断言电池（本文件专用，不进 HTML）
// ============================================================
function assert(c,m){ if(!c){ console.error("❌ 断言失败："+m); process.exit(1); } }

// 暴力全局最小(只用于小图交叉验证)：DFS 试每格 0..H，取光栅相同里总数最小
function bruteMin(H,geo){
  const R=H.length,C=H[0].length, target=rasterFingerprint(H,geo);
  const cells=[]; for(let r=0;r<R;r++)for(let c=0;c<C;c++)cells.push([r,c]);
  let best=cubeCount(H); const G=H.map(r=>r.slice());
  (function dfs(i){
    if(i===cells.length){ if(rasterEqual(rasterFingerprint(G,geo),target)){ const t=cubeCount(G); if(t<best)best=t; } return; }
    const [r,c]=cells[i]; const o=G[r][c];
    for(let v=0;v<=o;v++){ G[r][c]=v; dfs(i+1); } G[r][c]=o;
  })(0);
  return best;
}
// 暴力全局最大(只用于小图交叉验证)：DFS 试每格 0..cap，取光栅相同里总数最大
function bruteMax(H,geo,cap){
  const R=H.length,C=H[0].length, target=rasterFingerprint(H,geo);
  const cells=[]; for(let r=0;r<R;r++)for(let c=0;c<C;c++)cells.push([r,c]);
  let best=cubeCount(H); const G=H.map(r=>r.slice());
  (function dfs(i){
    if(i===cells.length){ if(rasterEqual(rasterFingerprint(G,geo),target)){ const t=cubeCount(G); if(t>best)best=t; } return; }
    const [r,c]=cells[i]; const o=G[r][c];
    for(let v=0;v<=cap;v++){ G[r][c]=v; dfs(i+1); } G[r][c]=o;
  })(0);
  return best;
}
// 枚举给定尺寸/maxH 的所有堆
function enumerateAll(R,C,maxH){
  const cells=R*C,total=Math.pow(maxH+1,cells),out=[];
  for(let n=0;n<total;n++){ let x=n; const H=Array.from({length:R},()=>Array(C).fill(0));
    for(let i=0;i<cells;i++){ H[(i/C)|0][i%C]=x%(maxH+1); x=(x/(maxH+1))|0; } out.push(H); }
  return out;
}

function runAsserts(){
  const t0=Date.now();
  console.log("方块计数 · 数学核心断言（玩法=鼠标检视唯一总数）：");
  const N=500; let grand=0;
  const avgCount=[]; const NAMES=["","入门","上手","进阶","烧脑","挑战"];
  for(let tier=1;tier<=5;tier++){
    const T=TIERS[tier]; let sCount=0, fb=0;
    for(let t=0;t<N;t++){
      const rnd=mulberry32((tier*2600011+t*137+41)>>>0);
      const pz=makePuzzle(tier,rnd);
      assert(pz && pz.H, `T${tier}#${t} 出题失败`);
      if(pz._fallback) fb++;
      assert(pz.H.length===T.R && pz.H.every(row=>row.length===T.C), `T${tier}#${t} 尺寸错`);
      assert(pz.H.every(row=>row.every(v=>v>=0 && v<=T.maxH && Number.isInteger(v))), `T${tier}#${t} 高度越界`);
      assert(pz.count===cubeCount(pz.H), `T${tier}#${t} count 与高度矩阵不一致`);
      if(!pz._fallback) assert(pz.count>=T.lo && pz.count<=T.hi, `T${tier}#${t} 总数${pz.count}未落[${T.lo},${T.hi}]`);
      sCount+=pz.count; grand++;
    }
    avgCount.push(sCount/N);
    assert(fb<=N*0.03, `T${tier} 兜底过多 ${fb}`);
    console.log(`✅ T${tier} [${NAMES[tier]}] ${N}题 | 总数均${(sCount/N).toFixed(1)}[${T.lo},${T.hi}] | 兜底${fb}`);
  }
  for(let i=1;i<avgCount.length;i++) assert(avgCount[i]>avgCount[i-1], `档${i+1}总数均值未高于档${i}`);
  console.log(`\n🎉 方块计数核心通过：5档 × ${N} = ${grand} 题，答案=鼠标检视后的唯一总数，尺寸/高度/总数范围/难度递进全部通过。用时 ${((Date.now()-t0)/1000).toFixed(2)}s`);
}
runAsserts();

export { mulberry32, ri, pick, shuffle, GEO, RSTEP, TIERS, cubeCount, genHeights,
         topCenter, drawOrder, cubeFaces, pointInPoly, rasterFingerprint, rasterEqual,
         minHeights, maxHeights, visibleCubeCount, makePuzzle };
