// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-observe-2.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
import { createCubeObserver } from "../../../features/sujiao/cube-observer/cube-observer-ice3";
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{
"use strict";
const $=id=>document.getElementById(id),SL=window.SujiaoLesson,heights=[0,1,3,2,0,0],views={front:{name:"前面",values:[2,1,3],rows:3,cols:3,count:6,order:"左右顺序不变",note:"前面看：每一列只保留前后两摞中较高的轮廓。"},top:{name:"上面",values:[0,1,1,1,0,0],rows:2,cols:3,count:3,order:"上方后排 · 下方前排",note:"上面看：只记录三个占地位置，不管每摞有多高。"},side:{name:"右面",values:[2,3],rows:3,cols:2,count:5,order:"左边前排 · 右边后排",note:"右面看：前排高2层在左，后排高3层在右。"}};
let current="corner",projectionView="front",visited=new Set();
let booted=false,celebrated=false;
function say(text,kind,anchor,extra){const el=$("stageMessage");if(!el)return;const opts=extra||{};if(SL&&SL.feedback){SL.feedback(el,text,kind,{anchor:anchor||null,animate:booted,bubble:booted&&opts.bubble!==false,force:booted,banner:opts.banner,sound:booted?opts.sound:null});}else{el.className=`stage-message ${kind==="ok"?"success":kind==="bad"?"is-bad":"is-info"}`;el.textContent=text;}booted=true;}
const cubeOpts={rows:2,cols:3,heights,onFreeRotate:()=>{current="free";renderButtons()},onRotateEnd:()=>{say("自由转动完成。点击标准方向继续收集视图。","info",$("cubeStack"),{bubble:false})}};let scene;try{scene=createCubeObserver($("cubeStack"),cubeOpts)}catch(e){scene=SujiaoCubeObserver.create($("cubeStack"),cubeOpts)}
function renderProjection(key){const item=views[key];projectionView=key;$("projection").style.gridTemplateColumns=`repeat(${item.cols},46px)`;$("projection").innerHTML=Array.from({length:item.rows*item.cols},(_,i)=>{const row=Math.floor(i/item.cols),col=i%item.cols,value=item.values[col]||0,filled=key==="top"?Boolean(item.values[i]):row>=item.rows-value;return`<i class="${filled?"filled":""}"></i>`}).join("");$("projectionTitle").textContent=`${item.name}视图`;$("projectionOrder").textContent=item.order;$("projectionNote").textContent=item.note}
function renderButtons(){$("viewPoints").innerHTML=`<button type="button" class="${current==="corner"?"active":""}" data-view="corner">斜着看</button>${Object.entries(views).map(([key,item])=>`<button type="button" class="${key===current?"active":""} ${visited.has(key)?"visited":""}" data-view="${key}">从${item.name}看</button>`).join("")}`}
function chooseView(key){current=key;scene.setView(key);if(key!=="corner"){visited.add(key);renderProjection(key)}const done=visited.size===3;$("stageLabel").textContent=`已观察 ${visited.size} / 3`;$("viewResult").textContent=done?"已收集":"？";$("frontStat").textContent=done?"6格":"？";$("topStat").textContent=done?"3格":"？";$("sideStat").textContent=done?"3格高":"？";renderButtons();const btn=$("viewPoints").querySelector(`[data-view="${key}"]`);if(done){if(!celebrated){celebrated=true;say("三个方向全部观察完成：模型方向、方格顺序和投影已逐一核对。","ok",btn,{bubble:false,banner:"三个方向全部观察完成！",sound:"win"})}else say("三个方向全部观察完成：模型方向、方格顺序和投影已逐一核对。","ok",btn,{bubble:false})}else{celebrated=false;const text=key!=="corner"?`${views[key].note} 还剩${3-visited.size}个方向。`:"斜着看能确认三摞分别在前排还是后排。右侧保留刚才的投影。";say(text,"info",btn||$("cubeStack"),{bubble:key!=="corner"})}}
$("viewPoints").addEventListener("click",event=>{const button=event.target.closest("[data-view]");if(button)chooseView(button.dataset.view)});
$("resetLab").addEventListener("click",()=>{current="corner";projectionView="front";visited=new Set();celebrated=false;scene.setView("corner");renderProjection("front");$("stageLabel").textContent="已观察 0 / 3";$("viewResult").textContent="？";$("frontStat").textContent="？";$("topStat").textContent="？";$("sideStat").textContent="？";renderButtons();say("先斜着看清立体，再点击“从前面看”。","info",$("viewPoints"),{bubble:false})});
renderProjection("front");chooseView("corner");
})();
window.SujiaoLesson?.sound?.enable();
// <<<PAGE_BEHAVIOR_END>>>
}
