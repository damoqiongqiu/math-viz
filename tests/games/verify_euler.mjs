import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { inlineScripts, readPageSource } from "../../scripts/lib/page-source.mjs";

/* ============================================================
   ★★★ 数学核心 —— 与 games/euler-path.html 核心区一致 ★★★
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
  let edges=null;
  if(wantCan){ edges=trailGraph(T.n,T.edges,rnd); }
  if(!edges){ edges=connectedNonEuler(T.n,T.edges,rnd); }
  if(!edges){ edges=trailGraph(T.n,T.edges,rnd); }
  const info=eulerInfo(vertices,edges), path=eulerPath(vertices,edges);
  return {tier,vertices,edges,info,answer:info.canDraw,path};
}

function assert(cond,msg){ if(!cond) throw new Error(msg); }
function bruteInfo(vertices,edges){
  const deg=Array(vertices.length).fill(0);
  const adj=vertices.map(()=>[]);
  const seenEdges=new Set();
  for(const e of edges){
    assert(e.a!==e.b, "self loop found");
    const key=edgeKey(e.a,e.b);
    assert(!seenEdges.has(key), "duplicate edge found");
    seenEdges.add(key);
    deg[e.a]++; deg[e.b]++;
    adj[e.a].push(e.b); adj[e.b].push(e.a);
  }
  const active=deg.map((d,i)=>d>0?i:null).filter(v=>v!==null);
  let connected=true;
  if(active.length){
    const seen=new Set([active[0]]), stack=[active[0]];
    while(stack.length){ const v=stack.pop(); for(const to of adj[v]) if(!seen.has(to)){ seen.add(to); stack.push(to); } }
    connected=active.every(v=>seen.has(v));
  }
  const odd=deg.map((d,i)=>d%2?i:null).filter(v=>v!==null);
  return {connected, odd, canDraw:connected && (odd.length===0 || odd.length===2)};
}

const stats={};
for(let tier=1;tier<=5;tier++){
  stats[tier]={can:0,cannot:0,oddCounts:new Map()};
  for(let i=0;i<1200;i++){
    const rnd=mulberry32((tier*1000003+i*9176+77)>>>0);
    const p=makePuzzle(tier,rnd);
    assert(p.vertices.length===TIERS[tier].n, `tier ${tier}: wrong vertex count`);
    assert(p.edges.length===TIERS[tier].edges, `tier ${tier}: wrong edge count`);
    const brute=bruteInfo(p.vertices,p.edges);
    assert(p.info.connected===brute.connected, `tier ${tier}: connected mismatch`);
    assert(p.info.odd.length===brute.odd.length, `tier ${tier}: odd count mismatch`);
    assert(p.info.canDraw===brute.canDraw, `tier ${tier}: euler decision mismatch`);
    stats[tier].oddCounts.set(p.info.odd.length,(stats[tier].oddCounts.get(p.info.odd.length)||0)+1);
    if(p.info.canDraw){
      stats[tier].can++;
      assert(p.path, `tier ${tier}: drawable puzzle has no path`);
      assert(validatePath(p.vertices,p.edges,p.path), `tier ${tier}: invalid euler path`);
    }else{
      stats[tier].cannot++;
      assert(!p.info.connected || (p.info.odd.length!==0 && p.info.odd.length!==2), `tier ${tier}: bad impossible reason`);
      assert(p.path===null, `tier ${tier}: impossible puzzle produced path`);
    }
  }
  assert(stats[tier].can>0, `tier ${tier}: generated no drawable puzzles`);
}
assert(stats[4].cannot>0, "tier 4 should mix impossible puzzles");
assert(stats[5].cannot>0, "tier 5 should mix impossible puzzles");

const page=readPageSource("games/euler-path.html");
const scripts=inlineScripts(page);
const source=page.bodyHtml+page.headHtml+scripts.join("");
assert(page.scripts.every(script=>"code" in script), "external script is not allowed");
assert(!/<link\b/i.test(page.headHtml), "external link is not allowed");
assert(!/\bfetch\s*\(/.test(source), "fetch is not allowed");
assert(!/https?:\/\//i.test(source), "CDN/external URL is not allowed");
assert(scripts.length===1, "expected exactly one inline script");
new vm.Script(scripts[0],{filename:"一笔画.inline.js"});

console.log("verify_euler passed");
for(let tier=1;tier<=5;tier++){
  const oddSummary=[...stats[tier].oddCounts.entries()].sort((a,b)=>a[0]-b[0]).map(([k,v])=>`${k}:${v}`).join(", ");
  console.log(`T${tier} ${TIERS[tier].name}: 1200 puzzles, drawable=${stats[tier].can}, impossible=${stats[tier].cannot}, oddCounts={${oddSummary}}`);
}
console.log("Migrated page inline script compiled; no external link/script/fetch/CDN detected.");
