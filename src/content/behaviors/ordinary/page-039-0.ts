// @ts-nocheck
// 页面行为模块：从 ordinary/chicken-rabbit.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id);let rabbits=new Set();function render(){const legs=16+rabbits.size*2,gap=22-legs,done=gap===0;$('animalPen').innerHTML=Array.from({length:8},(_,i)=>`<button type="button" class="animal ${rabbits.has(i)?'rabbit':''}" data-animal="${i}" aria-label="第${i+1}只，${rabbits.has(i)?'兔':'鸡'}">${rabbits.has(i)?'🐇':'🐓'}</button>`).join('');$('legCounter').innerHTML=Array.from({length:legs},()=>'<i class="leg"></i>').join('');$('legResult').textContent=legs;$('chickenStat').textContent=8-rabbits.size;$('rabbitStat').textContent=rabbits.size;$('gapStat').textContent=gap===0?'0':gap>0?`少${gap}`:`多${-gap}`;$('stageMessage').className=`stage-message ${done?'success':''}`;$('stageMessage').textContent=done?'正好22条腿：5只鸡、3只兔。':gap>0?`还少${gap}条腿，再把鸡换成兔。`:`多了${-gap}条腿，把兔换回鸡。`} $('animalPen').addEventListener('click',event=>{const button=event.target.closest('[data-animal]');if(!button)return;const i=Number(button.dataset.animal);rabbits.has(i)?rabbits.delete(i):rabbits.add(i);render()});$('resetLab').addEventListener('click',()=>{rabbits=new Set();render()});render()})();
// <<<PAGE_BEHAVIOR_END>>>
}
