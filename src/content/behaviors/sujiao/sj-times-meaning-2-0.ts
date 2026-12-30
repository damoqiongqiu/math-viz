// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-times-meaning-2.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id),relations={total:['4×6','24','当前求比较量：把6个4连起来。'],times:['24÷4','6倍','当前求倍数：看24里面有几个4。'],unit:['24÷6','4','当前求一倍量：把24平均分成6份。']};$('multipleRelations').addEventListener('click',event=>{const button=event.target.closest('[data-multiple-relation]');if(!button)return;const [equation,result,message]=relations[button.dataset.multipleRelation];$('multipleEquation').textContent=equation;$('multipleRelationResult').textContent=result;$('multipleRelationMessage').textContent=message});$('compareWays').addEventListener('click',event=>{const button=event.target.closest('[data-compare-way]');if(!button)return;const multiple=button.dataset.compareWay==='multiple';$('compareWayEquation').textContent=multiple?'6÷2':'6－2';$('compareWayResult').textContent=multiple?'3倍':'4'})})();
// <<<PAGE_BEHAVIOR_END>>>
}
