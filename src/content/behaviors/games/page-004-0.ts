// @ts-nocheck
// 页面行为模块：从 games/block-counting.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(() => {
  "use strict";
  const $ = id => document.getElementById(id);

  /* ============================================================
     ★★★ 数学核心 —— 与 游戏/verify_cubes.mjs 核心区(到 ===CORE-END===)完全一致 ★★★
     （随机/TIERS/genHeights/makePuzzle 原样搬来。）
     ============================================================ */
  // ---- 随机（与找规律一致）----
  function mulberry32(seed){
    let a=seed>>>0;
    return function(){ a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);
      t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296; };
  }
  function ri(rnd,lo,hi){ return lo+Math.floor(rnd()*(hi-lo+1)); }
  function pick(rnd,arr){ return arr[Math.floor(rnd()*arr.length)]; }
  function shuffle(arr,rnd){ for(let i=arr.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];} return arr; }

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

  // ---- 组装一道题：真堆 H(渲染用) + 唯一答案 count；count 落档范围 ----
  function makePuzzle(tier, rnd){
    const T=TIERS[tier];
    for(let tries=0; tries<800; tries++){
      const H=genHeights(tier,rnd);
      const count=cubeCount(H);
      if(count<T.lo || count>T.hi) continue;
      return { H, count, tier };
    }
    const H=Array.from({length:T.R},()=>Array(T.C).fill(0));
    let need=T.lo, r=T.R-1, c=0;
    while(need>0 && r>=0){ H[r][c]=Math.min(T.maxH, need); need-=H[r][c]; c++; if(c>=T.C){c=0;r--;} }
    return { H, count:cubeCount(H), tier, _fallback:true };
  }

  /* ============================================================
     ★★★ 3D 检视层（Canvas 正交投影；拖拽旋转 / 滚轮缩放）★★★
     ============================================================ */
  function hasCube(H,r,c,k){ return r>=0 && r<H.length && c>=0 && c<H[0].length && k>=0 && k<H[r][c]; }
  function transformPoint(p,view,H){
    const R=H.length, C=H[0].length, maxH=Math.max(1,...H.flat());
    const x=p.x-C/2, y=p.y-R/2, z=p.z-maxH/2;
    const cy=Math.cos(view.yaw), sy=Math.sin(view.yaw);
    const cp=Math.cos(view.pitch), sp=Math.sin(view.pitch);
    const x1=x*cy-y*sy, y1=x*sy+y*cy, z1=z;
    const y2=y1*cp-z1*sp, z2=y1*sp+z1*cp;
    return {x:x1, y:y2, z:z2};
  }
  function shade(hex, amt){
    const n=parseInt(hex.slice(1),16), r=(n>>16)&255, g=(n>>8)&255, b=n&255;
    const mix=v=>Math.max(0,Math.min(255,Math.round(v+(amt>0?(255-v)*amt:v*amt))));
    return `rgb(${mix(r)},${mix(g)},${mix(b)})`;
  }
  function cubeFaces3D(r,c,k,H){
    const x=c, y=r, z=k;
    const v={
      A:{x,y,z}, B:{x:x+1,y,z}, C:{x:x+1,y:y+1,z}, D:{x,y:y+1,z},
      E:{x,y,z:z+1}, F:{x:x+1,y,z:z+1}, G:{x:x+1,y:y+1,z:z+1}, H:{x,y:y+1,z:z+1}
    };
    const faces=[];
    if(!hasCube(H,r,c,k+1)) faces.push({kind:"top", pts:[v.E,v.F,v.G,v.H], base:"#eaf1f8"});
    if(!hasCube(H,r-1,c,k)) faces.push({kind:"back", pts:[v.A,v.B,v.F,v.E], base:"#cdddec"});
    if(!hasCube(H,r+1,c,k)) faces.push({kind:"front", pts:[v.D,v.C,v.G,v.H], base:"#bed2e5"});
    if(!hasCube(H,r,c-1,k)) faces.push({kind:"left", pts:[v.A,v.D,v.H,v.E], base:"#c8d8e7"});
    if(!hasCube(H,r,c+1,k)) faces.push({kind:"right", pts:[v.B,v.C,v.G,v.F], base:"#aec6dc"});
    return faces;
  }
  function renderScene(baseH){
    const canvas=$("cubeCanvas"), ctx=canvas.getContext("2d");
    const dpr=window.devicePixelRatio||1;
    const cssW=canvas.clientWidth||520, cssH=canvas.clientHeight||430;
    const needW=Math.round(cssW*dpr), needH=Math.round(cssH*dpr);
    if(canvas.width!==needW || canvas.height!==needH){ canvas.width=needW; canvas.height=needH; }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,cssW,cssH);

    const R=baseH.length, C=baseH[0].length, maxH=Math.max(1,...baseH.flat());
    const scale=Math.min(cssW/(C+R+2), cssH/(maxH+R*.45+2))*state.view.zoom;
    const faces=[];
    for(let r=0;r<R;r++) for(let c=0;c<C;c++) for(let k=0;k<baseH[r][c];k++){
      for(const face of cubeFaces3D(r,c,k,baseH)){
        const pts3=face.pts.map(p=>transformPoint(p,state.view,baseH));
        const pts2=pts3.map(p=>({x:cssW/2+p.x*scale, y:cssH/2-p.z*scale}));
        const depth=pts3.reduce((s,p)=>s+p.y,0)/pts3.length;
        faces.push({...face, pts2, depth});
      }
    }
    faces.sort((a,b)=>b.depth-a.depth);

    ctx.save();
    ctx.fillStyle="#efe7d6";
    ctx.strokeStyle="#e1d5bd";
    ctx.lineWidth=1;
    const ground=[{x:0,y:0,z:0},{x:C,y:0,z:0},{x:C,y:R,z:0},{x:0,y:R,z:0}]
      .map(p=>transformPoint(p,state.view,baseH))
      .map(p=>({x:cssW/2+p.x*scale,y:cssH/2-p.z*scale}));
    ctx.beginPath(); ground.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)); ctx.closePath(); ctx.fill(); ctx.stroke();

    for(const face of faces){
      const light = face.kind==="top" ? .06 : face.kind==="right" ? -.12 : face.kind==="front" ? -.06 : -.02;
      ctx.beginPath();
      face.pts2.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
      ctx.closePath();
      ctx.fillStyle=shade(face.base,light);
      ctx.strokeStyle="#2b3a55";
      ctx.lineWidth=1.6;
      ctx.lineJoin="round";
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  /* ============================================================
     ★★★ 交互壳（关卡切换 / 数字键盘 / 判分 / 逐级提示 / 复盘）★★★
     ============================================================ */
  const state={ tier:1, pz:null, entry:"", solved:false, tipLevel:0,
    view:{yaw:-0.72,pitch:0.72,zoom:1,dragging:false,lastX:0,lastY:0},
    solvedCount:{1:0,2:0,3:0,4:0,5:0}, streak:{1:0,2:0,3:0,4:0,5:0} };
  const LVDESC={1:"两两一堆，先练拖动旋转。",2:"堆稍大，换角度再数。",
    3:"开始有前面挡后面——转到侧面确认。",4:"高低错落，别漏掉底层。",5:"大堆遮挡，靠 3D 检视慢慢数。"};

  function renderLevels(){
    $("levels").innerHTML = TIERS.slice(1).map((T,i)=>{
      const lv=i+1, on=lv===state.tier?"on":"", done=state.solvedCount[lv]>0?"done-badge":"";
      return `<button class="${on} ${done}" data-lv="${lv}">${T.name}<span class="lv-stars">${"★".repeat(T.stars)}</span></button>`;
    }).join("");
    $("levels").querySelectorAll("button").forEach(b=>b.onclick=()=>{ state.tier=+b.dataset.lv; newPuzzle(); });
  }
  function renderKeypad(){
    const keys=["1","2","3","4","5","6","7","8","9","⌫","0","✓"];
    $("keypad").innerHTML=keys.map(k=>{
      const util=(k==="⌫"||k==="✓")?"util":""; const ok=k==="✓"?"ok":"";
      return `<button class="${util} ${ok}" data-k="${k}">${k}</button>`;
    }).join("");
    $("keypad").querySelectorAll("button").forEach(b=>b.onclick=()=>onKey(b.dataset.k));
  }
  function onKey(k){
    if(state.solved) return;
    if(k==="⌫") state.entry=state.entry.slice(0,-1);
    else if(k==="✓"){ submit(); return; }
    else if(state.entry.length<3) state.entry+=k;
    updateAns();
  }
  function updateAns(){
    const b=$("ansbox");
    b.textContent=state.entry===""?"?":state.entry;
    b.className="ans-box active"+(state.entry?" filled":"")+(state.solved?" good":"");
  }
  function flash(html,kind){ const h=$("hint"); h.innerHTML=html; h.className="hint"+(kind?" "+kind:""); }

  function newPuzzle(){
    state.solved=false; state.entry=""; state.tipLevel=0;
    const seed=((Date.now()>>>0) ^ (state.tier*2654435761)) >>> 0; // 会话内随机
    state.pz=makePuzzle(state.tier, mulberry32(seed));
    const T=TIERS[state.tier];
    $("lv-num").textContent=T.name; $("lv-name").textContent="";
    $("lv-desc").textContent=LVDESC[state.tier];
    $("sc-solved").textContent=state.solvedCount[state.tier];
    $("sc-streak").textContent=state.streak[state.tier];
    flash("按住图形拖动旋转，从不同角度检视后，把总块数填进去。","");
    $("banner").className="banner"; $("btn-tip").disabled=false;
    renderLevels(); updateAns(); renderScene(state.pz.H);
  }
  function submit(){
    if(state.entry===""){ flash("先在键盘上输入你检视后算出的总数～","warn"); return; }
    const val=+state.entry, ans=state.pz.count;
    if(val===ans){
      state.solved=true; updateAns(); $("ansbox").classList.add("pop");
      state.solvedCount[state.tier]++; state.streak[state.tier]++;
      $("sc-solved").textContent=state.solvedCount[state.tier];
      $("sc-streak").textContent=state.streak[state.tier];
      flash(`对了！这堆一共 <b class="grn">${ans}</b> 块 🎉`,"good");
      $("banner-big").textContent="答对啦！🎉";
      $("banner-text").innerHTML=`你通过检视每根柱子的高度，算出了唯一总数 <b class="grn">${ans}</b>。`;
      $("banner").className="banner show"; renderLevels();
    }else{
      state.streak[state.tier]=0; $("sc-streak").textContent=0;
      const msg=val<ans
        ? `少了点——可能漏了被挡住的方块。拖到侧面或背面再数一遍。`
        : `多了点——再检查一次每根柱子的高度，只把真实存在的块加起来。`;
      flash(msg,"warn");
    }
  }

  // ---- 逐级提示 + 复盘 ----
  function nonEmptyCellsOf(H){ const cs=[]; for(const [r,c] of drawOrder(H.length,H[0].length)) if(H[r][c]>0) cs.push([r,c]); return cs; }
  function onTip(){
    const pz=state.pz; state.tipLevel++;
    if(state.tipLevel===1){
      flash("按住立体图左右拖，可以转到侧面；上下轻拖，可以看到顶面或底层关系。","tip");
      renderScene(pz.H);
    }else if(state.tipLevel===2){
      const cs=nonEmptyCellsOf(pz.H);
      let best=cs[0], bh=pz.H[best[0]][best[1]];
      for(const [r,c] of cs){ if(pz.H[r][c]>bh){ bh=pz.H[r][c]; best=[r,c]; } }
      flash(`先找最高的柱子：这题最高柱有 <b class="gold">${bh}</b> 块。转动视角，逐柱确认高度后相加。`,"tip");
      renderScene(pz.H);
    }else{
      const rows=pz.H.map(row=>row.filter(v=>v>0).join("+")).filter(Boolean).join("；");
      flash(`这题可以按柱子加：${rows}，一共 <b class="grn">${pz.count}</b> 块。`,"good");
      renderScene(pz.H);
      $("btn-tip").disabled=true;
    }
  }

  // ---- 启动 ----
  window.__CUBES__ = { makePuzzle, TIERS, cubeCount };
  renderKeypad();
  const canvas=$("cubeCanvas");
  const activePointers=new Map(); let pinch=null;
  const pinchDistance=()=>{const pts=[...activePointers.values()];return pts.length<2?0:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)||1;};
  canvas.addEventListener("pointerdown",e=>{
    activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    canvas.setPointerCapture(e.pointerId);
    if(activePointers.size===2){ pinch={dist:pinchDistance(),zoom:state.view.zoom}; state.view.dragging=false; return; }
    state.view.dragging=true; state.view.lastX=e.clientX; state.view.lastY=e.clientY;
  });
  canvas.addEventListener("pointermove",e=>{
    if(activePointers.has(e.pointerId)) activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch && activePointers.size>=2){ state.view.zoom=Math.max(0.72,Math.min(1.55,pinch.zoom*pinchDistance()/pinch.dist)); renderScene(state.pz.H); return; }
    if(!state.view.dragging) return;
    const dx=e.clientX-state.view.lastX, dy=e.clientY-state.view.lastY;
    state.view.lastX=e.clientX; state.view.lastY=e.clientY;
    state.view.yaw+=dx*0.012;
    state.view.pitch=Math.max(0.12,Math.min(1.28,state.view.pitch+dy*0.008));
    renderScene(state.pz.H);
  });
  function endViewPointer(e){ activePointers.delete(e.pointerId); if(activePointers.size<2) pinch=null; state.view.dragging=false; try{canvas.releasePointerCapture(e.pointerId);}catch(_){} }
  canvas.addEventListener("pointerup",endViewPointer);
  canvas.addEventListener("pointercancel",endViewPointer);
  canvas.addEventListener("wheel",e=>{
    e.preventDefault();
    state.view.zoom=Math.max(.72,Math.min(1.55,state.view.zoom+(e.deltaY<0 ? .08 : -.08)));
    renderScene(state.pz.H);
  },{passive:false});
  $("btn-reset-view").onclick=()=>{ state.view.yaw=-0.72; state.view.pitch=0.72; state.view.zoom=1; renderScene(state.pz.H); };
  window.addEventListener("resize",()=>{ if(state.pz) renderScene(state.pz.H); });
  $("btn-next").onclick=newPuzzle;
  $("btn-tip").onclick=onTip;
  document.addEventListener("keydown",e=>{
    if(e.key>="0"&&e.key<="9") onKey(e.key);
    else if(e.key==="Backspace"){ e.preventDefault(); onKey("⌫"); }
    else if(e.key==="Enter") onKey("✓");
  });
  newPuzzle();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
