// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-gram-kg.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id);let chosenMass=null;$('massObjects').addEventListener('click',event=>{const button=event.target.closest('[data-mass-object]');if(!button)return;const [name,value,unit]=button.dataset.massObject.split('|');chosenMass={name,value:Number(value),unit};$('massObjects').querySelectorAll('button').forEach(item=>item.classList.toggle('active',item===button));$('massUnitMessage').textContent=`${name}大约有多重？请选择克或千克。`;$('dialResult').textContent='？';$('dialNeedle').style.setProperty('--dial-angle','-160deg')});$('massUnits').addEventListener('click',event=>{const button=event.target.closest('[data-mass-unit]');if(!button||!chosenMass)return;const correct=button.dataset.massUnit===chosenMass.unit;$('massUnitMessage').className=`stage-message ${correct?'success':''}`;$('massUnitMessage').textContent=correct?`${chosenMass.name}适合用${chosenMass.unit}，约${chosenMass.value}${chosenMass.unit}。`:`单位太${chosenMass.unit==='克'?'大':'小'}了，再掂一掂。`;if(correct){$('dialResult').textContent=`${chosenMass.value}${chosenMass.unit}`;$('dialNeedle').style.setProperty('--dial-angle',`${-155+Math.min(chosenMass.value/(chosenMass.unit==='克'?250:40),1)*130}deg`)}})})();
// <<<PAGE_BEHAVIOR_END>>>
}
