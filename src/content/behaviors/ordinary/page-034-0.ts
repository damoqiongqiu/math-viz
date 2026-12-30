// @ts-nocheck
// 页面行为模块：从 ordinary/hectare-km2.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id),comparisons={classroom:'一间教室约50平方米，1公顷约能铺200间教室。',football:'标准足球场约0.7公顷，1公顷约一个半足球场。',hectares:'1平方千米＝100公顷。'};$('landComparisons').addEventListener('click',event=>{const button=event.target.closest('[data-land-comparison]');if(!button)return;$('landComparisonMessage').className='stage-message success';$('landComparisonMessage').textContent=comparisons[button.dataset.landComparison]});$('landConversions').addEventListener('click',event=>{const button=event.target.closest('[data-land-conversion]');if(!button)return;const [value,from,to]=button.dataset.landConversion.split(','),n=Number(value);let result;if(from==='km')result=`${n*100}公顷`;else if(from==='ha')result=`${n*10000}平方米`;else result=`${n/10000}公顷`;$('landConversionResult').textContent=result})})();
// <<<PAGE_BEHAVIOR_END>>>
}
