// @ts-nocheck
// 页面行为模块：从 ordinary/set-venn.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id);$('overlapCases').addEventListener('click',event=>{const button=event.target.closest('[data-overlap]');if(!button)return;const overlap=Number(button.dataset.overlap),onlyA=8-overlap,onlyB=9-overlap,union=8+9-overlap;$('overlapCount').textContent=overlap;$('unionCount').textContent=union;$('threeRegionEquation').textContent=`${onlyA}＋${overlap}＋${onlyB}`;$('threeRegionResult').textContent=union;$('overlapMessage').className='stage-message success';$('overlapMessage').textContent=`直接8＋9会把交集${overlap}人算两次，所以要减${overlap}。`})})();
// <<<PAGE_BEHAVIOR_END>>>
}
