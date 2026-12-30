// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-observe-3.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{
"use strict";
const $=id=>document.getElementById(id);
const canvas=$("sujiaoCubeCanvas"),ctx=canvas.getContext("2d");
let heights=[1,3,2,0,1,0],shownLayer=0;
const camera={yaw:-.72,pitch:.62,zoom:1,dragging:false,x:0,y:0};
const viewAngles={corner:[-.72,.62],front:[0,.001],side:[Math.PI/2,.001],top:[0,1.569]};

function project(point,width,height,scale){
  const cosY=Math.cos(camera.yaw),sinY=Math.sin(camera.yaw),cosP=Math.cos(camera.pitch),sinP=Math.sin(camera.pitch);
  const x=point[0]*cosY-point[1]*sinY;
  const y=point[0]*sinY+point[1]*cosY;
  return {x:width/2+x*scale,y:height*.61-(point[2]*cosP-y*sinP)*scale,depth:y*cosP+point[2]*sinP};
}

function cubeFaces(x,y,z,width,height,scale){
  const p=[[x,y,z],[x+1,y,z],[x+1,y+1,z],[x,y+1,z],[x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1]].map(point=>project(point,width,height,scale));
  return [
    {points:[p[0],p[3],p[2],p[1]],tone:"bottom"},
    {points:[p[4],p[5],p[6],p[7]],tone:"top"},
    {points:[p[0],p[1],p[5],p[4]],tone:"front"},
    {points:[p[3],p[7],p[6],p[2]],tone:"back"},
    {points:[p[0],p[4],p[7],p[3]],tone:"left"},
    {points:[p[1],p[2],p[6],p[5]],tone:"right"}
  ].map(face=>({...face,depth:face.points.reduce((sum,point)=>sum+point.depth,0)/4,layer:z}));
}

function faceColour(layer,tone){
  const palettes=[{top:"#d8e9ef",front:"#a9c8d5",back:"#91b3c2",left:"#b9d4df",right:"#86aebe",bottom:"#91b3c2"},{top:"#b9d9c4",front:"#79aa8d",back:"#639378",left:"#91bea0",right:"#5d8b73",bottom:"#639378"},{top:"#f1cf88",front:"#d9ad5d",back:"#be9145",left:"#e4bd70",right:"#b8843a",bottom:"#be9145"}];
  return palettes[Math.min(layer,2)][tone];
}

function renderCubeScene(){
  const rect=canvas.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,2),width=Math.max(320,rect.width),height=Math.max(300,rect.height);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
  const scale=Math.min(width/5.4,height/4.8)*camera.zoom;
  const offsetX=-1.5,offsetY=-1;
  ctx.save();ctx.translate(0,0);
  for(let row=0;row<2;row++)for(let col=0;col<3;col++){
    const corners=[[col+offsetX,row+offsetY,0],[col+1+offsetX,row+offsetY,0],[col+1+offsetX,row+1+offsetY,0],[col+offsetX,row+1+offsetY,0]].map(point=>project(point,width,height,scale));
    ctx.beginPath();corners.forEach((point,index)=>(index?ctx.lineTo(point.x,point.y):ctx.moveTo(point.x,point.y)));ctx.closePath();ctx.fillStyle=(row+col)%2?"#f6efdf":"#fffaf0";ctx.fill();ctx.strokeStyle="#cdbd9a";ctx.lineWidth=1.5;ctx.stroke();
  }
  const faces=[];
  heights.forEach((stack,index)=>{const col=index%3,row=Math.floor(index/3);for(let z=0;z<stack;z++){if(shownLayer&&z!==shownLayer-1)continue;faces.push(...cubeFaces(col+offsetX,row+offsetY,z,width,height,scale));}});
  faces.sort((a,b)=>a.depth-b.depth);
  faces.forEach(face=>{ctx.beginPath();face.points.forEach((point,index)=>(index?ctx.lineTo(point.x,point.y):ctx.moveTo(point.x,point.y)));ctx.closePath();ctx.fillStyle=faceColour(face.layer,face.tone);ctx.fill();ctx.strokeStyle="#20384a";ctx.lineWidth=1.7;ctx.lineJoin="round";ctx.stroke();});
  ctx.restore();
  if(!faces.length){ctx.fillStyle="#687b86";ctx.font="700 15px system-ui";ctx.textAlign="center";ctx.fillText(shownLayer?`第${shownLayer}层还没有方块`:"点击右侧高度表开始搭积木",width/2,height*.58);}
}

function silhouette(values){
  return values.map(value=>`<span class="projection-stack" aria-label="${value}层">${[3,2,1].map(level=>`<i class="${value>=level?"filled":""}"></i>`).join("")}</span>`).join("");
}

function render(){
  const front=[0,1,2].map(col=>Math.max(heights[col],heights[col+3]));
  const side=[Math.max(...heights.slice(3,6)),Math.max(...heights.slice(0,3))];
  const top=heights.map(value=>value>0),layerCounts=[1,2,3].map(level=>heights.filter(value=>value>=level).length),total=heights.reduce((a,b)=>a+b,0);
  $("heightGrid").innerHTML=heights.map((value,i)=>`<button type="button" data-height-cell="${i}" aria-label="第${Math.floor(i/3)+1}行第${i%3+1}列，高${value}层"><span>${value}</span><i style="height:${value/3*100}%"></i></button>`).join("");
  $("frontProjection").innerHTML=silhouette(front);
  $("sideProjection").innerHTML=silhouette(side);
  $("topProjection").innerHTML=top.map(value=>`<i class="${value?"filled":""}"></i>`).join("");
  $("frontMax").textContent=Math.max(0,...front);$("topCount").textContent=top.filter(Boolean).length;$("cubeTotal").textContent=total;$("cubeBuildStage").textContent=`积木总数 ${total}`;
  $("layerSummary").textContent=`每层：${layerCounts.join(" / ")}`;
  renderCubeScene();
}

$("heightGrid").addEventListener("click",event=>{const button=event.target.closest("[data-height-cell]");if(!button)return;const i=Number(button.dataset.heightCell);heights[i]=(heights[i]+1)%4;render();$("cubeBuildMessage").textContent="这一摞的高度变了：立体、三视图和每层块数已同步更新。"});
$("clearCubeBuild").addEventListener("click",()=>{heights=[0,0,0,0,0,0];shownLayer=0;document.querySelectorAll("[data-cube-layer]").forEach(button=>button.classList.toggle("active",button.dataset.cubeLayer==="0"));render();$("cubeBuildMessage").textContent="已经清空。点击高度表，从地面开始重新搭。"});
document.querySelectorAll("[data-cube-layer]").forEach(button=>button.addEventListener("click",()=>{shownLayer=Number(button.dataset.cubeLayer);document.querySelectorAll("[data-cube-layer]").forEach(item=>item.classList.toggle("active",item===button));renderCubeScene();$("cubeBuildMessage").textContent=shownLayer?`现在只看第${shownLayer}层：这一层有${heights.filter(value=>value>=shownLayer).length}块。`:`现在查看完整立体，共${heights.reduce((a,b)=>a+b,0)}块。`;}));
document.querySelectorAll("[data-cube-view]").forEach(button=>button.addEventListener("click",()=>{const[yaw,pitch]=viewAngles[button.dataset.cubeView];camera.yaw=yaw;camera.pitch=pitch;document.querySelectorAll("[data-cube-view]").forEach(item=>item.classList.toggle("active",item===button));renderCubeScene();$("cubeBuildMessage").textContent=`已切换到${button.textContent}，也可以继续拖动立体。`;}));
const activePointers=new Map();let pinch=null;
const pinchDistance=()=>{const pts=[...activePointers.values()];return pts.length<2?0:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)||1};
canvas.addEventListener("pointerdown",event=>{
  activePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  canvas.setPointerCapture(event.pointerId);
  if(activePointers.size===2){pinch={dist:pinchDistance(),zoom:camera.zoom};camera.dragging=false;canvas.classList.remove("dragging");return}
  camera.dragging=true;camera.x=event.clientX;camera.y=event.clientY;canvas.classList.add("dragging");
});
canvas.addEventListener("pointermove",event=>{
  if(activePointers.has(event.pointerId))activePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(pinch&&activePointers.size>=2){camera.zoom=Math.max(.72,Math.min(1.35,pinch.zoom*pinchDistance()/pinch.dist));renderCubeScene();return}
  if(!camera.dragging)return;
  camera.yaw+=(event.clientX-camera.x)*.012;
  camera.pitch=Math.max(.12,Math.min(1.48,camera.pitch-(event.clientY-camera.y)*.009));
  camera.x=event.clientX;camera.y=event.clientY;
  document.querySelectorAll("[data-cube-view]").forEach(item=>item.classList.remove("active"));
  renderCubeScene();
});
function endCubePointer(event){
  activePointers.delete(event.pointerId);
  if(activePointers.size<2)pinch=null;
  camera.dragging=false;
  if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
  canvas.classList.remove("dragging");
  if(event.type==="pointerup")$("cubeBuildMessage").textContent="方向已经转动。试着把眼前轮廓和前视、侧视对应起来。";
}
canvas.addEventListener("pointerup",endCubePointer);
canvas.addEventListener("pointercancel",endCubePointer);
canvas.addEventListener("wheel",event=>{event.preventDefault();camera.zoom=Math.max(.72,Math.min(1.35,camera.zoom+(event.deltaY<0?.08:-.08)));renderCubeScene()},{passive:false});
new ResizeObserver(renderCubeScene).observe(canvas);
$("ambiguityBuilds").addEventListener("click",event=>{const button=event.target.closest("[data-build]");if(!button)return;const[name,,count]=button.dataset.build.split(",");document.querySelectorAll("[data-build]").forEach(item=>item.classList.toggle("active",item===button));$("ambiguityStage").textContent=`搭法${name}`;$("ambiguityCubes").textContent=count;$("ambiguityMessage").textContent=`搭法${name}仍满足相同前视和上视，但用了${count}块。`});
render();
})();
// <<<PAGE_BEHAVIOR_END>>>
}
