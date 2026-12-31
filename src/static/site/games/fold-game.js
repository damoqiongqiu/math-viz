import {LABELS,TIERS,SOLIDS,MECHANIC_NAMES,mulberry32,makeMission,validateSelection,revealSelection} from "./fold-core.js";

const $=id=>document.getElementById(id);
const STORAGE_KEY="thinking-camp-solid-lab-v5";

function loadRecord(){
  try{
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}");
    return {solved:{1:0,2:0,3:0,4:0,5:0,...saved.solved},streak:{1:0,2:0,3:0,4:0,5:0,...saved.streak}};
  }catch(_){ return {solved:{1:0,2:0,3:0,4:0,5:0},streak:{1:0,2:0,3:0,4:0,5:0}}; }
}

const state={tier:1,mission:null,selected:new Set(),solved:false,revealed:false,mistakes:0,hintDepth:0,record:loadRecord()};
function saveRecord(){ try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state.record));}catch(_){} }
function isLocked(label){ return state.mission.target===label||state.solved; }
function pointKey(point){ return `${Number(point[0]).toFixed(4)},${Number(point[1]).toFixed(4)}`; }
function edgeKey(a,b){ const pair=[pointKey(a),pointKey(b)].sort();return `${pair[0]}|${pair[1]}`; }
function faceCenter(face){ return face.points.reduce((sum,p)=>[sum[0]+p[0]/face.points.length,sum[1]+p[1]/face.points.length],[0,0]); }

function flatAdjacency(mission){
  const edges=new Map(),adjacency=Object.fromEntries(mission.faces.map(face=>[face.label,new Set()]));
  for(const face of mission.faces){
    for(let i=0;i<face.points.length;i++){
      const key=edgeKey(face.points[i],face.points[(i+1)%face.points.length]);
      if(!edges.has(key)) edges.set(key,[]);edges.get(key).push(face.label);
    }
  }
  for(const labels of edges.values()) if(labels.length===2){adjacency[labels[0]].add(labels[1]);adjacency[labels[1]].add(labels[0]);}
  return Object.fromEntries(Object.entries(adjacency).map(([label,set])=>[label,[...set]]));
}

function analysisFor(mission){
  const flat=flatAdjacency(mission),labels=mission.faces.map(face=>face.label),answer=mission.displayAnswer||mission.answers[0];
  if(!mission.target) return {flat,answer,direct:[],closure:[],excluded:labels.filter(label=>!answer.includes(label))};
  if(mission.mechanic==="corner"){
    const direct=flat[mission.target].filter(label=>answer.includes(label));
    const closure=answer.filter(label=>label!==mission.target&&!direct.includes(label));
    return {flat,answer,direct,closure,excluded:labels.filter(label=>!answer.includes(label))};
  }
  const targetFace=mission.faces.find(face=>face.label===mission.target);
  const solidNeighbors=mission.solid.adjacency[targetFace.id].map(id=>mission.faces.find(face=>face.id===id).label);
  const direct=flat[mission.target].filter(label=>solidNeighbors.includes(label));
  const closure=solidNeighbors.filter(label=>!direct.includes(label));
  return {flat,answer,direct,closure,excluded:labels.filter(label=>label!==mission.target&&!solidNeighbors.includes(label)),solidNeighbors};
}

function renderLevels(){
  $("levels").innerHTML=TIERS.slice(1).map((tier,index)=>{
    const value=index+1,done=state.record.solved[value]>0;
    return `<button class="level ${state.tier===value?"on":""} ${done?"done":""}" data-tier="${value}" aria-pressed="${state.tier===value}"><span class="level-mark">${tier.mark}</span><span><strong>${tier.name}</strong><small>${tier.label}</small></span></button>`;
  }).join("");
  $("levels").querySelectorAll(".level").forEach(button=>button.addEventListener("click",()=>{state.tier=Number(button.dataset.tier);newMission();}));
}

function renderMission(){
  const tier=TIERS[state.tier];
  $("mission-code").textContent=`MISSION ${tier.mark}`;$("question").innerHTML=state.mission.question;
  $("mission-kind").textContent=`${state.mission.solidName} · ${MECHANIC_NAMES[state.mission.mechanic]} · ${state.mission.solidShort}`;
  $("progress-value").textContent=`${state.selected.size} / ${state.mission.required}`;$("streak-value").textContent=`连对 ${state.record.streak[state.tier]}`;
  $("net-index").textContent=state.mission.netName;$("total-solved").textContent=Object.values(state.record.solved).reduce((sum,value)=>sum+value,0);
}

function faceClass(label,analysis){
  const classes=["net-face"];
  if(label===state.mission.target) classes.push("target");
  if(state.selected.has(label)&&label!==state.mission.target) classes.push("selected");
  if(state.hintDepth>=1&&analysis.direct.includes(label)) classes.push("direct");
  if((state.hintDepth>=2||state.solved)&&analysis.closure.includes(label)) classes.push("closure");
  if(state.solved&&analysis.answer.includes(label)) classes.push("answer");
  if(isLocked(label)) classes.push("locked");
  return classes.join(" ");
}

function connectorPath(from,to,index){
  const dx=to[0]-from[0],dy=to[1]-from[1],length=Math.hypot(dx,dy)||1,offset=(index%2?1:-1)*Math.min(36,length*.18);
  const mx=(from[0]+to[0])/2-dy/length*offset,my=(from[1]+to[1])/2+dx/length*offset;
  return `M ${from[0]} ${from[1]} Q ${mx} ${my} ${to[0]} ${to[1]}`;
}

function renderConnectors(analysis,centers){
  if(!(state.hintDepth>=2||state.solved)) return "";
  let pairs=[];
  if(state.mission.mechanic==="neighbors"||state.mission.mechanic==="opposite") pairs=analysis.closure.map(label=>[state.mission.target,label]);
  if(state.mission.mechanic==="bases") pairs=[[analysis.answer[0],analysis.answer[1]]];
  if(state.mission.mechanic==="corner") pairs=analysis.answer.filter(label=>label!==state.mission.target).map(label=>[state.mission.target,label]);
  return `<g class="connectors">${pairs.map((pair,index)=>`<path d="${connectorPath(centers[pair[0]],centers[pair[1]],index)}"></path>`).join("")}</g>`;
}

function renderNet(){
  const analysis=analysisFor(state.mission),all=state.mission.faces.flatMap(face=>face.points),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),pad=30;
  const minX=Math.min(...xs)-pad,maxX=Math.max(...xs)+pad,minY=Math.min(...ys)-pad,maxY=Math.max(...ys)+pad,centers=Object.fromEntries(state.mission.faces.map(face=>[face.label,faceCenter(face)]));
  const svg=$("net");svg.setAttribute("viewBox",`${minX} ${minY} ${maxX-minX} ${maxY-minY}`);svg.setAttribute("aria-label",`${state.mission.solidName}可选择面的展开图`);
  svg.innerHTML=`<defs><filter id="soft-shadow"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity=".16"/></filter></defs>${renderConnectors(analysis,centers)}${state.mission.faces.map(face=>{
    const center=centers[face.label];
    return `<g class="${faceClass(face.label,analysis)}" data-label="${face.label}" role="button" tabindex="${state.solved?"-1":"0"}" aria-label="选择${face.label}面"><polygon points="${face.points.map(p=>p.join(",")).join(" ")}"></polygon><text x="${center[0]}" y="${center[1]+2}" style="fill:#1d304b">${face.label}</text></g>`;
  }).join("")}`;
  svg.querySelectorAll(".net-face").forEach(face=>{face.addEventListener("click",()=>toggleFace(face.dataset.label));face.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();toggleFace(face.dataset.label);}});});
}

function slots(labels,visible=true,kind=""){
  return labels.length?labels.map(label=>`<span class="relation-slot ${kind}">${visible?label:"?"}</span>`).join(""):`<span class="none">无</span>`;
}

function renderReasonBoard(){
  const mission=state.mission,analysis=analysisFor(mission),revealDirect=state.hintDepth>=1||state.solved,revealClosure=state.hintDepth>=2||state.solved;
  let title="",visual="",conclusion="";
  if(mission.mechanic==="neighbors"){
    title=`${mission.target} 面的共棱账本`;
    visual=`<div class="ledger-row"><span class="ledger-label blue">平面已共边</span><div>${slots(analysis.direct,revealDirect,"blue")}</div></div><div class="ledger-plus">+</div><div class="ledger-row"><span class="ledger-label coral">折起补成棱</span><div>${slots(analysis.closure,revealClosure,"coral")}</div></div>`;
    conclusion=state.solved?`两组相加，正好得到与 ${mission.target} 共棱的全部 ${mission.required} 个面。`:`先找展开图中已经接在 ${mission.target} 边上的面。`;
  }else if(mission.mechanic==="opposite"){
    title=`排除 ${mission.target} 的全部邻面`;
    const neighborCount=analysis.direct.length+analysis.closure.length;
    visual=`<div class="ledger-row"><span class="ledger-label blue">平面已共边</span><div>${slots(analysis.direct,revealDirect,"blue")}</div></div><div class="ledger-row"><span class="ledger-label coral">折起补成棱</span><div>${slots(analysis.closure,revealClosure,"coral")}</div></div><div class="remaining"><span>排除 ${neighborCount} 个邻面后</span><strong>${state.solved?analysis.answer[0]:"?"}</strong></div>`;
    conclusion=state.solved?`剩下的 ${analysis.answer[0]} 不与 ${mission.target} 共棱，因此位于另一侧。`:`对面不能与目标面共享任何一条棱。`;
  }else if(mission.mechanic==="bases"){
    title=`${mission.solidName}的两块底面`;
    const chosen=[...state.selected],shown=state.solved?analysis.answer:chosen;
    visual=`<div class="base-pair"><div class="base-slot"><span>${shown[0]||"?"}</span><small>底面 A</small></div><i>∥</i><div class="base-slot"><span>${shown[1]||"?"}</span><small>底面 B</small></div></div>`;
    conclusion=state.solved?`${analysis.answer.join("、")} 形状相同且互相平行，三块矩形侧面连接在它们之间。`:`柱体的两块底面形状相同，并且不会共用一条棱。`;
  }else{
    title=`围住同一个顶点`;
    const selected=[...state.selected],display=state.solved?analysis.answer:selected;
    visual=`<div class="vertex-map"><div class="vertex-core">顶点</div>${Array.from({length:mission.required},(_,index)=>`<span class="vertex-face v${index+1}">${display[index]||"?"}</span>`).join("")}</div>`;
    conclusion=state.solved?`${analysis.answer.join("、")} 会在同一个顶点相遇。注意：共顶点不等于每一对都共棱。`:`选择会在折起后落到同一个角上的面。`;
  }
  $("reason-title").textContent=title;$("reason-visual").innerHTML=visual;$("reason-conclusion").textContent=conclusion;
  const stepText=mission.mechanic==="bases"?[["01","比较形状"],["02","确认底面"],["03","完成判断"]]:mission.mechanic==="corner"?[["01","固定一个面"],["02","追踪同一角"],["03","完成判断"]]:[["01","找平面共边"],["02","补折起关系"],["03","完成判断"]];
  stepText.forEach((item,index)=>{$(`reason-step-${index+1}`).innerHTML=`<b>${item[0]}</b>${item[1]}`;});
  $("reason-step-1").classList.toggle("on",state.hintDepth>=1||state.solved);$("reason-step-2").classList.toggle("on",state.hintDepth>=2||state.solved);$("reason-step-3").classList.toggle("on",state.solved);
}

function renderTray(){
  const labels=state.mission.faces.map(face=>face.label).sort((a,b)=>LABELS.indexOf(a)-LABELS.indexOf(b));
  $("face-tray").innerHTML=labels.map(label=>`<button class="face-button ${label===state.mission.target?"target":""} ${state.selected.has(label)&&label!==state.mission.target?"selected":""}" data-label="${label}" ${isLocked(label)?"disabled":""} aria-pressed="${state.selected.has(label)}">${label}</button>`).join("");
  $("face-tray").querySelectorAll(".face-button").forEach(button=>button.addEventListener("click",()=>toggleFace(button.dataset.label)));
}

function renderSubmit(){ $("submit").disabled=state.solved||state.selected.size!==state.mission.required; }
function renderAll(){renderLevels();renderMission();renderNet();renderReasonBoard();renderTray();renderSubmit();}
function setFeedback(message,tone=""){const node=$("feedback");node.className=`feedback${tone?` ${tone}`:""}`;node.innerHTML=message;}
function selectionMessage(){
  const chosen=[...state.selected].filter(label=>label!==state.mission.target);
  if(state.mission.mechanic==="corner") return chosen.length?`当前顶点组合：<b>${[state.mission.target,...chosen].join("、")}</b>`:`目标面 ${state.mission.target} 已保留，再选择 ${state.mission.required-1} 个面。`;
  return chosen.length?`已选择：<b>${chosen.join("、")}</b>`:`从展开图或下方面按钮中选择。`;
}

function toggleFace(label){
  if(isLocked(label)) return;
  if(state.selected.has(label)) state.selected.delete(label);
  else{if(state.selected.size>=state.mission.required){setFeedback(`这题只需要选择 ${state.mission.required} 个面，先取消一个已选面。`,"warn");return;}state.selected.add(label);}
  setFeedback(selectionMessage());renderNet();renderReasonBoard();renderTray();renderMission();renderSubmit();
}

function wrongAnswer(){
  state.mistakes++;state.record.streak[state.tier]=0;saveRecord();
  const lab=$("lab");lab.classList.remove("shake");void lab.offsetWidth;lab.classList.add("shake");setTimeout(()=>lab.classList.remove("shake"),400);
  const text={opposite:"还有一个邻面没有排除，或者所选面仍会与目标面共棱。",neighbors:"有共棱面遗漏了，或选入了只共顶点的面。",bases:"这两个面不是柱体中平行且全等的底面。",corner:"这些面没有共同经过同一个顶点。"}[state.mission.mechanic];
  setFeedback(`${text} 可以使用第一步提示标出平面共边。`,"warn");renderMission();
}

function successDetail(){
  const labels=[...state.selected].join("、"),m=state.mission.mechanic;
  if(m==="opposite") return `${state.mission.target} 的共棱面全部排除后，只剩 ${labels}。`;
  if(m==="neighbors") return `${labels} 包含平面已共边和折起后补边的全部面。`;
  if(m==="bases") return `${labels} 是互相平行且形状相同的两块底面。`;
  return `${labels} 共同经过同一个顶点。`;
}

function finishMission(){
  state.mission.displayAnswer=[...state.selected];state.solved=true;state.hintDepth=2;state.record.solved[state.tier]++;state.record.streak[state.tier]++;saveRecord();
  $("success-title").textContent="推演成立";$("success-detail").textContent=successDetail();$("success").classList.add("show");
  setFeedback("蓝色是展开图上已有的共边，橙色虚线是折起后补成的关系。","good");renderAll();
}
function submitSelection(){if(!state.solved){validateSelection(state.mission,[...state.selected])?finishMission():wrongAnswer();}}

function showAnswer(){
  if(state.solved)return;state.solved=true;state.revealed=true;state.hintDepth=2;state.record.streak[state.tier]=0;saveRecord();state.selected=new Set(revealSelection(state.mission));state.mission.displayAnswer=[...state.selected];
  $("success-title").textContent="已展开关系";$("success-detail").textContent="对照蓝色共边和橙色补边，重新走一遍排除过程。";$("success").classList.add("show");
  setFeedback("答案不是从立体图里直接看出来的，而是由展开图上的边关系一步步推出。","good");renderAll();
}

function showHint(){
  if(state.solved)return;
  state.hintDepth=Math.min(2,state.hintDepth+1);
  if(state.hintDepth===1){setFeedback("蓝色面与目标面在展开图上已经共边；折起后这条邻接关系不会消失。");}
  else{setFeedback("橙色虚线表示目前分开的边折起后会相接。把蓝色和橙色关系合在一起再判断。");}
  renderNet();renderReasonBoard();
}

function seededRandom(){return mulberry32((Date.now()^Math.floor(Math.random()*0xffffffff)^state.tier*8191)>>>0);}
function newMission(){
  state.mission=makeMission(state.tier,seededRandom());state.selected=new Set();state.solved=false;state.revealed=false;state.mistakes=0;state.hintDepth=0;
  if(state.mission.mechanic==="corner")state.selected.add(state.mission.target);
  $("success").classList.remove("show");setFeedback(selectionMessage());renderAll();
}

$("submit").addEventListener("click",submitSelection);$("hint").addEventListener("click",showHint);$("reveal").addEventListener("click",showAnswer);$("next").addEventListener("click",newMission);
window.__FOLD_GAME__={state,SOLIDS,newMission,flatAdjacency,analysisFor,lastError:null};
try{newMission();}catch(error){console.error(error);window.__FOLD_GAME__.lastError=String(error?.stack||error);setFeedback("题目生成失败，请刷新页面重试。","warn");}
