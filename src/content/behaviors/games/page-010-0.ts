// @ts-nocheck
// 页面行为模块：从 games/euler-path.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(() => {
  "use strict";
  const $=id=>document.getElementById(id);

  /* ============================================================
     ★★★ 数学核心 —— 与 游戏/verify_euler.mjs 核心区一致 ★★★
     ============================================================ */
  function mulberry32(seed){ let a=seed>>>0; return function(){ a|=0; a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
  function ri(rnd,lo,hi){ return lo+Math.floor(rnd()*(hi-lo+1)); }
  function shuffle(arr,rnd){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; }
  function edgeKey(a,b){ return a<b ? a+"-"+b : b+"-"+a; }
  const TIERS=[null,
    {name:"入门",stars:1,n:4,edges:3,canRate:1,label:"少量点和边，先感受一笔画"},
    {name:"上手",stars:2,n:5,edges:5,canRate:1,label:"边更多，试着换不同起点"},
    {name:"进阶",stars:3,n:6,edges:7,canRate:1,label:"路线会绕一点，但仍保证可画"},
    {name:"烧脑",stars:4,n:7,edges:8,canRate:.72,label:"有些题会卡住，要多试几条路"},
    {name:"挑战",stars:5,n:8,edges:10,canRate:.55,label:"混合题更多，先试走再找规律"},
  ];
  function makePositions(n,rnd){
    const cx=260, cy=210, rx=188, ry=144, out=[];
    const shift=rnd()*Math.PI*2;
    for(let i=0;i<n;i++){
      const a=shift+Math.PI*2*i/n, wob=(i%2===0?1:.88);
      out.push({id:i,x:Math.round(cx+Math.cos(a)*rx*wob),y:Math.round(cy+Math.sin(a)*ry*wob)});
    }
    return out;
  }
  function allPairs(n){ const pairs=[]; for(let a=0;a<n;a++) for(let b=a+1;b<n;b++) pairs.push([a,b]); return pairs; }
  function normalizeEdges(edges){ return edges.map((e,i)=>({id:i,a:e.a,b:e.b,key:edgeKey(e.a,e.b)})); }
  function degrees(vertices,edges){ const d=Array(vertices.length).fill(0); edges.forEach(e=>{ d[e.a]++; d[e.b]++; }); return d; }
  function isConnected(vertices,edges){
    const deg=degrees(vertices,edges), start=deg.findIndex(v=>v>0);
    if(start<0) return true;
    const adj=vertices.map(()=>[]); edges.forEach(e=>{ adj[e.a].push(e.b); adj[e.b].push(e.a); });
    const seen=new Set([start]), stack=[start];
    while(stack.length){ const v=stack.pop(); for(const to of adj[v]) if(!seen.has(to)){ seen.add(to); stack.push(to); } }
    return deg.every((v,i)=>v===0 || seen.has(i));
  }
  function eulerInfo(vertices,edges){
    const deg=degrees(vertices,edges), odd=deg.map((v,i)=>v%2?i:null).filter(v=>v!==null), connected=isConnected(vertices,edges);
    return {connected, degrees:deg, odd, canDraw:connected && (odd.length===0 || odd.length===2)};
  }
  function eulerPath(vertices,edges){
    const info=eulerInfo(vertices,edges);
    if(!info.canDraw) return null;
    const start=info.odd.length===2 ? info.odd[0] : info.degrees.findIndex(v=>v>0);
    const adj=vertices.map(()=>[]);
    edges.forEach(e=>{ adj[e.a].push({to:e.b,id:e.id}); adj[e.b].push({to:e.a,id:e.id}); });
    const used=new Set(), stack=[{v:start,inEdge:null}], outV=[], outE=[];
    while(stack.length){
      const top=stack[stack.length-1];
      const next=adj[top.v].find(e=>!used.has(e.id));
      if(next){ used.add(next.id); stack.push({v:next.to,inEdge:next.id}); }
      else{ const item=stack.pop(); outV.push(item.v); if(item.inEdge!==null) outE.push(item.inEdge); }
    }
    const verticesPath=outV.reverse(), edgeIds=outE.reverse();
    if(edgeIds.length!==edges.length) return null;
    return {vertices:verticesPath, edgeIds};
  }
  function validatePath(vertices,edges,path){
    if(!path || path.edgeIds.length!==edges.length || path.vertices.length!==edges.length+1) return false;
    const used=new Set();
    for(let i=0;i<path.edgeIds.length;i++){
      const e=edges[path.edgeIds[i]], a=path.vertices[i], b=path.vertices[i+1];
      if(!e || used.has(e.id)) return false;
      if(!((e.a===a&&e.b===b)||(e.a===b&&e.b===a))) return false;
      used.add(e.id);
    }
    return used.size===edges.length;
  }
  function trailGraph(n,target,rnd){
    const pairs=allPairs(n);
    for(let attempt=0;attempt<400;attempt++){
      let current=ri(rnd,0,n-1);
      const used=new Set(), edges=[], touched=new Set([current]);
      for(let step=0;step<target;step++){
        const cand=shuffle(pairs.filter(p=>(p[0]===current||p[1]===current) && !used.has(edgeKey(p[0],p[1]))),rnd);
        if(!cand.length) break;
        const [a,b]=cand[0], to=a===current?b:a;
        used.add(edgeKey(a,b)); edges.push({a,b}); current=to; touched.add(a); touched.add(b);
      }
      if(edges.length===target && touched.size===n) return normalizeEdges(edges);
    }
    return null;
  }
  function connectedNonEuler(n,target,rnd){
    const pairs=allPairs(n);
    for(let attempt=0;attempt<500;attempt++){
      const used=new Set(), raw=[];
      for(let v=1;v<n;v++){ const u=ri(rnd,0,v-1); used.add(edgeKey(u,v)); raw.push({a:u,b:v}); }
      const left=shuffle(pairs.filter(p=>!used.has(edgeKey(p[0],p[1]))),rnd);
      while(raw.length<target && left.length){ const [a,b]=left.pop(); raw.push({a,b}); used.add(edgeKey(a,b)); }
      const edges=normalizeEdges(raw), verts=Array.from({length:n},(_,i)=>({id:i}));
      const info=eulerInfo(verts,edges);
      if(info.connected && !info.canDraw && info.odd.length!==0 && info.odd.length!==2) return edges;
    }
    return null;
  }
  function makePuzzle(tier,rnd){
    const T=TIERS[tier], wantCan=rnd()<T.canRate;
    const vertices=makePositions(T.n,rnd);
    let edges=null, answer=true;
    if(wantCan){ edges=trailGraph(T.n,T.edges,rnd); answer=true; }
    if(!edges){ edges=connectedNonEuler(T.n,T.edges,rnd); answer=false; }
    if(!edges){ edges=trailGraph(T.n,T.edges,rnd); answer=true; }
    const info=eulerInfo(vertices,edges), path=eulerPath(vertices,edges);
    return {tier,vertices,edges,info,answer:info.canDraw,path};
  }

  /* ============================================================
     ★★★ 渲染层
     ============================================================ */
  const state={tier:1,p:null,judged:false,revealedFacts:false,drawMode:true,current:null,used:new Set(),walk:[ ],solved:false,shownPath:false,solvedCount:{1:0,2:0,3:0,4:0,5:0},streak:{1:0,2:0,3:0,4:0,5:0}};
  const cleared=new Set();
  function renderLevels(){ $("levels").innerHTML=TIERS.slice(1).map((T,i)=>{ const lv=i+1; return `<button class="${lv===state.tier?'on':''} ${cleared.has(lv)?'done-badge':''}" data-lv="${lv}">${T.name}<span class="lv-stars">${"★".repeat(T.stars)}</span></button>`; }).join(""); $("levels").querySelectorAll("button").forEach(b=>b.onclick=()=>{ state.tier=+b.dataset.lv; newPuzzle(); }); }
  function renderBar(){ const T=TIERS[state.tier]; $("lv-num").textContent=T.name; $("lv-name").innerHTML=`<span style="color:var(--gold);font-size:0.9375rem">${"★".repeat(T.stars)}</span>`; $("lv-desc").textContent=T.label; $("sc-solved").textContent=state.solvedCount[state.tier]; $("sc-streak").textContent=state.streak[state.tier]; }
  function renderFacts(){
    const info=state.p.info, oddText=info.odd.length ? info.odd.map(i=>String.fromCharCode(65+i)).join("、") : "没有";
    const progress=`点数 <b>${state.p.vertices.length}</b><br>边数 <b>${state.p.edges.length}</b><br>已走 <b>${state.used.size}</b> / <b>${state.p.edges.length}</b> 条边`;
    if(!state.revealedFacts){
      $("facts").innerHTML=`${progress}<br><span>先试着走一走，暂时不看结论。</span>`;
      return;
    }
    $("facts").innerHTML=`${progress}<br>容易卡住的点 <b class="${info.odd.length===0||info.odd.length===2?'ok':'odd'}">${info.odd.length}</b> 个：${oddText}`;
  }
  function renderGraph(){
    const p=state.p, pathSet=new Set(state.shownPath&&p.path?p.path.edgeIds:[]);
    const nextId=state.drawMode && state.current!==null && p.path ? p.path.edgeIds[state.used.size] : null;
    let html="";
    for(const e of p.edges){
      const a=p.vertices[e.a], b=p.vertices[e.b], cls=["edge"];
      if(state.used.has(e.id)) cls.push("used"); else if(pathSet.has(e.id)) cls.push("path");
      if(e.id===nextId) cls.push("next");
      html+=`<line class="${cls.join(" ")}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" data-e="${e.id}"></line>`;
    }
    for(const e of p.edges){ const a=p.vertices[e.a], b=p.vertices[e.b]; html+=`<line class="edge-hit" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" data-e="${e.id}"></line>`; }
    const oddSet=new Set(state.revealedFacts ? p.info.odd : []);
    for(const v of p.vertices){
      const cls=["vertex"]; if(v.id===state.current) cls.push("current"); if(state.walk[0]===v.id) cls.push("start"); if(oddSet.has(v.id)) cls.push("odd");
      html+=`<circle class="${cls.join(" ")}" cx="${v.x}" cy="${v.y}" r="18" data-v="${v.id}"></circle><text class="v-label" x="${v.x}" y="${v.y+1}" style="fill:#25324a">${String.fromCharCode(65+v.id)}</text>`;
    }
    $("graph").innerHTML=html;
    $("graph").querySelectorAll("[data-v]").forEach(el=>el.addEventListener("click",()=>clickVertex(+el.dataset.v)));
    $("graph").querySelectorAll("[data-e]").forEach(el=>el.addEventListener("click",()=>clickEdge(+el.dataset.e)));
  }
  function routeText(){
    if(!state.walk.length) return "点一个起点，或直接点一条边开始。";
    return state.walk.map(v=>String.fromCharCode(65+v)).join(" → ");
  }
  function refresh(){ renderFacts(); renderGraph(); $("route").innerHTML=routeText().replace(/([A-Z])/g,"<b>$1</b>"); }
  function setHint(html,tone){ const h=$("hint"); h.className="hint"+(tone?" "+tone:""); h.innerHTML=html; }
  function choose(can){
    if(state.solved) return;
    state.judged=true;
    state.revealedFacts=true;
    if(can===state.p.answer){
      if(!state.p.answer){ complete("你试得没错：这图走不通。", "有些点进出配不成对，所以不可能一次走完所有边。"); return; }
      state.drawMode=true; setHint("你的感觉是对的，这张图能画完。继续试，尽量从标出来的点出发。","good");
    }else{
      state.streak[state.tier]=0; renderBar();
      const msg=state.p.answer ? "这张图其实还能走通。换个起点，或者退回重试，看看哪里分叉没选好。" : "这张图确实容易卡住，因为有太多点需要一进一出却配不成对。";
      setHint(msg,"warn");
    }
    refresh();
  }
  function findEdge(a,b){ return state.p.edges.find(e=>!state.used.has(e.id) && ((e.a===a&&e.b===b)||(e.a===b&&e.b===a))); }
  function clickVertex(v){
    if(!state.drawMode || state.solved) return;
    if(state.current===null){ state.current=v; state.walk=[v]; setHint("起点定好了。继续点相邻的点，沿着没走过的边前进。","tip"); refresh(); return; }
    if(v===state.current) return;
    const e=findEdge(state.current,v);
    if(!e){ setHint("这一步走不了：两个点之间没有没走过的边。","warn"); return; }
    takeEdge(e,state.current===e.a?e.b:e.a);
  }
  function clickEdge(id){
    if(!state.drawMode || state.solved) return;
    const e=state.p.edges[id];
    if(state.used.has(id)){ setHint("这条边已经走过了，一笔画不能重复边。","warn"); return; }
    if(state.current===null){
      state.current=e.a; state.walk=[e.a]; takeEdge(e,e.b); return;
    }
    if(e.a!==state.current && e.b!==state.current){ setHint("要从当前点接着走，不能跳到另一条边上。","warn"); return; }
    takeEdge(e,e.a===state.current?e.b:e.a);
  }
  function takeEdge(e,to){
    state.used.add(e.id); state.current=to; state.walk.push(to); state.shownPath=false;
    if(state.used.size===state.p.edges.length) complete("画完啦！", "你把每条边都走了一次，而且没有重复。");
    else setHint("很好，继续沿着相邻的没走过的边走。","tip");
    refresh();
  }
  function complete(big,small){
    state.solved=true; state.drawMode=false; state.solvedCount[state.tier]++; state.streak[state.tier]++; cleared.add(state.tier);
    renderLevels(); renderBar(); $("banner-big").textContent=big; $("banner-text").textContent=small; $("banner").className="banner show"; setHint(small,"good"); refresh();
  }
  function resetWalk(){ state.drawMode=!state.solved; state.current=null; state.used=new Set(); state.walk=[]; state.shownPath=false; $("banner").className="banner"; setHint("已重置，换个起点再试。","tip"); refresh(); }
  function showPath(){
    if(!state.p.answer || !state.p.path){ setHint("这题没有一笔画路径，因为它不满足欧拉路径条件。","warn"); return; }
    state.shownPath=true; state.judged=true; state.revealedFacts=true; state.drawMode=true;
    const letters=state.p.path.vertices.map(v=>String.fromCharCode(65+v)).join(" → ");
    $("route").innerHTML=letters.replace(/([A-Z])/g,"<b>$1</b>");
    setHint(`一条正确路径：<b class="gold">${letters}</b>。你也可以按这条路自己点一遍。`,"tip");
    renderGraph();
  }
  function tip(){
    const info=state.p.info;
    state.revealedFacts=true;
    if(!info.connected){ setHint("提示：先看图是不是所有有边的点都连在同一块里。","tip"); return; }
    if(info.odd.length===0) setHint("提示：每个点都能一进一出，可以从任意点出发，最后回到起点。","tip");
    else if(info.odd.length===2) setHint(`提示：有两个点容易做起点或终点，试着从 <b class="acc">${String.fromCharCode(65+info.odd[0])}</b> 或 <b class="acc">${String.fromCharCode(65+info.odd[1])}</b> 出发。`,"tip");
    else setHint(`提示：有 <b class="acc">${info.odd.length}</b> 个点容易卡住。这样一进一出配不齐，通常走不完。`,"tip");
    refresh();
  }
  function newPuzzle(){
    state.p=makePuzzle(state.tier,mulberry32((Date.now()^Math.floor(Math.random()*1e9)^state.tier*2027)>>>0));
    state.judged=false; state.revealedFacts=false; state.drawMode=true; state.current=null; state.used=new Set(); state.walk=[]; state.solved=false; state.shownPath=false;
    $("banner").className="banner"; renderLevels(); renderBar(); setHint("先别急着判断，任选一个点或一条边，试着走完整张图。","tip"); refresh();
  }
  $("btn-yes").onclick=()=>choose(true); $("btn-no").onclick=()=>choose(false); $("btn-tip").onclick=tip; $("btn-path").onclick=showPath; $("btn-reset").onclick=resetWalk; $("btn-next").onclick=newPuzzle;
  window.__EULER__={makePuzzle,eulerInfo,eulerPath,validatePath,TIERS,mulberry32};
  newPuzzle();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
