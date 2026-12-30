// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-parallelogram-trapezoid.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id),properties={parallelogram:['两组对边平行且相等','对角相等，容易变形'],isosceles:['两腰相等','同一底上的两个底角相等'],right:['有两个直角','一条腰同时也是高']};$('shapePropertyCases').addEventListener('click',event=>{const button=event.target.closest('[data-shape-property]');if(!button)return;const [title,message]=properties[button.dataset.shapeProperty];$('shapePropertyResult').textContent=title;$('shapePropertyMessage').textContent=message});$('heightPositions').addEventListener('click',event=>{const button=event.target.closest('[data-height-position]');if(!button)return;$('heightMarker').style.left=`${button.dataset.heightPosition}%`});$('shapeFamily').addEventListener('click',event=>{const button=event.target.closest('[data-family]');if(!button)return;const name=button.dataset.family,paths={四边形:'最大的家族，包含平行四边形与梯形等。',平行四边形:'属于四边形，包含长方形和正方形。',长方形:'属于平行四边形，四个角都是直角。',正方形:'既是特殊长方形，也是特殊平行四边形。'};$('shapeFamily').querySelectorAll('button').forEach(item=>item.classList.toggle('active',item===button));$('familyMessage').textContent=paths[name]})})();
// <<<PAGE_BEHAVIOR_END>>>
}
