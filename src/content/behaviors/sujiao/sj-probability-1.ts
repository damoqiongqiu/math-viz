// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-probability.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id);let seed=7,total=0,blue=0,turns=0;function random(){seed=(seed*48271)%2147483647;return seed/2147483647}function spin(count){for(let i=0;i<count;i++){if(random()<.4)blue++;total++}turns+=count;$('spinner').style.transform=`rotate(${turns*137}deg)`;render()}function render(){const rate=total?blue/total*100:0;$('frequencyLabel').textContent=`${total} 次`;$('frequencyFill').style.width=`${rate}%`;$('frequencyResult').textContent=total?`${rate.toFixed(1)}%`:'？';$('frequencyMessage').className=`stage-message ${total>=100?'success':''}`;$('frequencyMessage').textContent=total?`蓝色出现 ${blue} 次；与理论40%相差 ${Math.abs(rate-40).toFixed(1)} 个百分点。`:'先转一次，记录落入的颜色。'}$('spinner').addEventListener('click',()=>spin(1));$('spinHundred').addEventListener('click',()=>spin(100));$('resetSpinner').addEventListener('click',()=>{seed=7;total=0;blue=0;turns=0;$('spinner').style.transform='';render()});render()})();
// <<<PAGE_BEHAVIOR_END>>>
}
