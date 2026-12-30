// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-observe-1.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(()=>{
"use strict";
const $=id=>document.getElementById(id),stacks=[[1,3,2],[2,2,1],[3,1,3]],labels={front:"前面",top:"上面",side:"右面"},notes={front:"前面：从左到右看三摞的高度。",top:"上面：每一摞无论多高，都只占一个地面格。",side:"右面：三摞前后重合，只留下最高的轮廓。"},orders={front:"左右顺序不变",top:"三个占地格从左到右",side:"三摞完全重合"};
let stackIndex=0,view="front",cameraView="corner";
const scene=SujiaoCubeObserver.create($("cubeStack"),{rows:1,cols:3,heights:stacks[0],onFreeRotate:()=>{cameraView="free";syncButtons()},onRotateEnd:()=>{$("stageMessage").textContent="已经自由转动。需要标准视图时，点击前面、上面或右面。"}});
function projection(heights,direction){const max=Math.max(...heights);if(direction==="front")return{rows:max,cols:heights.length,filled:(r,c)=>r>=max-heights[c],count:heights.reduce((a,b)=>a+b,0),message:`从前面可以看出三列分别有${heights.join("、")}层。`};if(direction==="top")return{rows:1,cols:heights.length,filled:()=>true,count:heights.length,message:`从上面只看占地位置，共${heights.length}个方格。`};return{rows:max,cols:1,filled:r=>r>=max-Math.max(...heights),count:max,message:`从右面三摞互相遮挡，只留下最高的${max}层轮廓。`}}
function renderStacks(){$("stackList").innerHTML=stacks.map((heights,i)=>`<button type="button" data-stack="${i}" class="${i===stackIndex?"active":""}">组合${i+1} · ${heights.join("-")}</button>`).join("")}
function syncButtons(){document.querySelectorAll("[data-view]").forEach(item=>item.classList.toggle("active",item.dataset.view===cameraView));document.querySelectorAll("[data-stage-view]").forEach(item=>item.classList.toggle("active",item.dataset.stageView===cameraView))}
function renderProjection(){const heights=stacks[stackIndex],model=projection(heights,view),total=heights.reduce((a,b)=>a+b,0);$("projectionGrid").style.gridTemplateColumns=`repeat(${model.cols},46px)`;$("projectionGrid").innerHTML=Array.from({length:model.rows*model.cols},(_,i)=>{const r=Math.floor(i/model.cols),c=i%model.cols;return`<i class="${model.filled(r,c)?"filled":""}"></i>`}).join("");$("viewLabel").textContent=`${labels[view]}视图`;$("projectionOrder").textContent=orders[view];$("directionNote").textContent=notes[view];$("cubeStat").textContent=total;$("visibleStat").textContent=model.count;renderStacks()}
function chooseView(next){if(next==="corner"){cameraView="corner";scene.setView("corner");$("directionStat").textContent="立体图";$("stageLabel").textContent=`斜着看立体 · 右侧保留${labels[view]}视图`;$("stageMessage").textContent="现在斜着看立体，可以看清每个方块搭在哪里。"}else{view=next;cameraView=next;scene.setView(next);renderProjection();$("directionStat").textContent=labels[next];$("stageLabel").textContent=`从${labels[next]}看 · ${projection(stacks[stackIndex],next).count}个可见方格`;$("stageMessage").textContent=projection(stacks[stackIndex],next).message}syncButtons()}
document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>chooseView(button.dataset.view)));
$("viewDial").addEventListener("click",event=>{const button=event.target.closest("[data-stage-view]");if(button)chooseView(button.dataset.stageView)});
$("cubeStack").addEventListener("keydown",event=>{const map={ArrowUp:"top",ArrowLeft:"front",ArrowRight:"side"};if(map[event.key]){event.preventDefault();chooseView(map[event.key])}});
$("stackList").addEventListener("click",event=>{const button=event.target.closest("[data-stack]");if(!button)return;stackIndex=Number(button.dataset.stack);scene.setHeights(stacks[stackIndex]).setView("corner");cameraView="corner";view="front";renderProjection();chooseView("corner")});
$("randomize").addEventListener("click",()=>{stackIndex=Math.floor(Math.random()*stacks.length);scene.setHeights(stacks[stackIndex]).setView("corner");cameraView="corner";view="front";renderProjection();chooseView("corner")});
renderProjection();chooseView("corner");
})();

// <<<PAGE_BEHAVIOR_END>>>
}
