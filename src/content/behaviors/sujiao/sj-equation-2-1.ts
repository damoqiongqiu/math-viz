// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-equation-2.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id);let divided=false;function render(){const unknowns=divided?1:3,weights=divided?4:12;$('equationGroups').innerHTML=`<div class="unknown-group">${Array.from({length:unknowns},()=>'<span class="unknown-box">x</span>').join('')}</div><div class="balance-equals">＝</div><div class="weight-group">${Array.from({length:weights},()=>'<i class="unit-weight">1</i>').join('')}</div>`;$('divideLabel').textContent=divided?'x＝4':'3x＝12';$('multiplyResult').textContent=divided?'4':'？';$('multiplyMessage').className=`stage-message ${divided?'success':''}`;$('multiplyMessage').textContent=divided?'两边同时除以3，等式仍平衡，所以x＝4。':'左边有3个x，右边有12个单位，两边同时分成3组。'}$('divideGroups').addEventListener('click',()=>{divided=true;render()});$('resetGroups').addEventListener('click',()=>{divided=false;render()});render()})();
// <<<PAGE_BEHAVIOR_END>>>
}
