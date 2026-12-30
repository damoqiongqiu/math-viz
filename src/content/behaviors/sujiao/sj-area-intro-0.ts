// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-area-intro.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id);$('measureCompare').addEventListener('click',event=>{const button=event.target.closest('[data-measure]');if(!button)return;const area=button.dataset.measure==='area';$('measureEquation').textContent=area?'6×4':'(6＋4)×2';$('measureResult').textContent=area?'24平方厘米':'20厘米';$('measureMessage').textContent=area?'数内部铺了多少个1平方厘米。':'数四条边一共长多少厘米。'});$('areaUnits').addEventListener('click',event=>{const button=event.target.closest('[data-area-unit]');if(!button)return;const [name,definition,example]=button.dataset.areaUnit.split('|');$('areaUnitMessage').className='stage-message success';$('areaUnitMessage').textContent=`${name}：${definition}的正方形，约${example}。`});$('areaConversions').addEventListener('click',event=>{const button=event.target.closest('[data-area-conversion]');if(!button)return;const results={dm:'100 cm²',m:'100 dm²',mcm:'10000 cm²'};$('areaConversionResult').textContent=results[button.dataset.areaConversion]})})();
// <<<PAGE_BEHAVIOR_END>>>
}
