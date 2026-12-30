// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-data-collect-2.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id);$('tallyMethods').addEventListener('click',event=>{const button=event.target.closest('[data-tally-method]');if(!button)return;const zheng=button.dataset.tallyMethod==='zheng';$('redTally').textContent=zheng?'正 丨丨丨丨':'✓ ✓ ✓ ✓';$('blueTally').textContent=zheng?'正 正 丨丨':'✓ ✓ ✓ ✓ ✓ ✓ ✓';$('tallyMessage').className='stage-message success';$('tallyMessage').textContent=zheng?'正字满5划一组，7票就是一组正字再加2划。':'每票打一个勾，勾的总数就是票数。'});$('summaryTable').addEventListener('click',event=>{const row=event.target.closest('[data-summary-row]');if(!row)return;const [name,value]=row.dataset.summaryRow.split('|');$('summaryMessage').textContent=name==='合计'?`两类合计${value}票，也就是调查总人数。`:`${name}${value}票，${name==='蓝色'?'比红色多3票。':'比蓝色少3票。'}`})})();
// <<<PAGE_BEHAVIOR_END>>>
}
