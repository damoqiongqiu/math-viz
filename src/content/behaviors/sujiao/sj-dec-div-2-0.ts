// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-dec-div-2.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id);let divisionProgress=0;$('divisionWork').addEventListener('click',event=>{const step=event.target.closest('[data-division-step]');if(!step)return;const index=Number(step.dataset.divisionStep);if(index!==divisionProgress){$('divisionStepMessage').textContent=`请先完成第${divisionProgress+1}步。`;return}step.classList.add('done');divisionProgress++;$('divisionStepMessage').textContent=divisionProgress===3?'三步完成：9.6÷0.8＝12。':`继续点击第${divisionProgress+1}步。`;$('divisionStepResult').textContent=divisionProgress===3?'12':'？'});$('divisionExamples').addEventListener('click',event=>{const button=event.target.closest('[data-division-example]');if(!button)return;const [equation,message,result]=button.dataset.divisionExample.split('|');$('divisionExampleEquation').textContent=equation;$('divisionExampleResult').textContent=result;$('divisionExampleMessage').textContent=message})})();
// <<<PAGE_BEHAVIOR_END>>>
}
