// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-negative.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id),descriptions={temperature:['零上','零下'],altitude:['海平面以上','海平面以下'],money:['收入','支出']};let lifeContext=null,lifeNumber=0;$('lifeContexts').addEventListener('click',event=>{const button=event.target.closest('[data-life-context]');if(!button)return;const [key,name,unit]=button.dataset.lifeContext.split('|');lifeContext={key,name,unit};lifeNumber=0;$('lifeContexts').querySelectorAll('button').forEach(item=>item.classList.toggle('active',item===button));$('lifeLabel').textContent=name;$('lifeValue').textContent=`0${unit}`;$('lifeMessage').textContent=`0是${name}正负意义的分界。`});$('lifeActions').addEventListener('click',event=>{const button=event.target.closest('[data-life-step]');if(!button||!lifeContext)return;lifeNumber+=Number(button.dataset.lifeStep);const sign=lifeNumber>0?'+':'';$('lifeValue').textContent=`${sign}${lifeNumber}${lifeContext.unit}`;const [positive,negative]=descriptions[lifeContext.key];$('lifeMessage').className='stage-message success';$('lifeMessage').textContent=lifeNumber===0?'回到分界0。':`${sign}${lifeNumber}表示${lifeNumber>0?positive:negative}${Math.abs(lifeNumber)}${lifeContext.unit}。`})})();
// <<<PAGE_BEHAVIOR_END>>>
}
