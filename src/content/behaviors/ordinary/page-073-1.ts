// @ts-nocheck
// 页面行为模块：从 ordinary/position-pair.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id);$('orderPairs').addEventListener('click',event=>{const pair=event.target.closest('[data-order-pair]');if(!pair)return;const [column,row]=pair.dataset.orderPair.split(',');$('orderPairs').querySelectorAll('button').forEach(item=>item.classList.toggle('active',item===pair));$('orderResult').textContent=`第${column}列·第${row}行`;$('orderMessage').className='stage-message success';$('orderMessage').textContent=`先横向找到第${column}列，再竖向找到第${row}行。`})})();
// <<<PAGE_BEHAVIOR_END>>>
}
