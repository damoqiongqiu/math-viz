// @ts-nocheck
// 页面行为模块：从 ordinary/chicken-rabbit.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id);$('trialTable').innerHTML='<div class="trial-row header"><b>鸡</b><b>兔</b><b>腿</b></div>'+Array.from({length:9},(_,rabbits)=>{const chickens=8-rabbits,legs=chickens*2+rabbits*4;return `<button type="button" class="trial-row ${legs===22?'target':''}" data-trial-row="${rabbits}"><span>${chickens}</span><span>${rabbits}</span><span>${legs}</span></button>`}).join('');$('trialTable').addEventListener('click',event=>{const row=event.target.closest('[data-trial-row]');if(!row)return;const rabbits=Number(row.dataset.trialRow),chickens=8-rabbits,legs=chickens*2+rabbits*4;$('trialTable').querySelectorAll('.trial-row').forEach(item=>item.classList.toggle('active',item===row));$('trialMessage').className=`stage-message ${legs===22?'success':''}`;$('trialMessage').textContent=legs===22?`找到答案：鸡${chickens}只、兔${rabbits}只，共22条腿。`:`这一行共有${legs}条腿，与22还差${Math.abs(22-legs)}条。`})})();
// <<<PAGE_BEHAVIOR_END>>>
}
