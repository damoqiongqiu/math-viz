// @ts-nocheck
// 页面行为模块：从 ordinary/reasoning.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(()=>{"use strict";const $=id=>document.getElementById(id),people=["小明","小红","小军"],sports=["足球","跳绳","篮球"],answer=["yes","no","no","no","yes","no","no","no","yes"];let cells=Array(9).fill("blank");function render(){const judged=cells.filter(value=>value!=="blank").length,complete=judged===9,correct=complete&&cells.every((value,i)=>value===answer[i]);$('logicGrid').style.setProperty('--logic-cols',3);$('logicGrid').innerHTML=`<div class="grid-head">人物</div>${sports.map(s=>`<div class="grid-head">${s}</div>`).join("")}`+people.map((person,row)=>`<div class="grid-head">${person}</div>${sports.map((_,col)=>{const i=row*3+col,value=cells[i];return`<button type="button" class="logic-cell ${value}" data-logic-cell="${i}" aria-label="${person}和${sports[col]}：${value}">${value==="yes"?"✓":value==="no"?"×":"·"}</button>`}).join("")}`).join("");$('stageLabel').textContent=`已判断 ${judged} / 9`;$('logicResult').textContent=correct?"小明-足球 · 小红-跳绳 · 小军-篮球":"？";$('noStat').textContent=cells.filter(v=>v==='no').length;$('yesStat').textContent=cells.filter(v=>v==='yes').length;$('doneStat').textContent=correct?"是":"否";$('stageMessage').className=`stage-message ${correct?"success":""}`;$('stageMessage').textContent=correct?"每行每列恰好一个✓，所有线索都成立。":complete?"还有判断与线索冲突，继续点击格子修正。":"根据线索逐格标记×或✓。"}$('logicGrid').addEventListener('click',event=>{const button=event.target.closest('[data-logic-cell]');if(!button)return;const i=Number(button.dataset.logicCell);cells[i]=cells[i]==='blank'?'no':cells[i]==='no'?'yes':'blank';render()});$('resetLab').addEventListener('click',()=>{cells=Array(9).fill('blank');render()});render()})();

// <<<PAGE_BEHAVIOR_END>>>
}
