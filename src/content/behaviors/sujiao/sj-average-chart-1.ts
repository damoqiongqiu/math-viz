// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-average-chart.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id),names=['跳绳','投篮','跑步','接力'],teamA=[8,7,9,6],teamB=[6,9,5,8],average=values=>values.reduce((sum,value)=>sum+value,0)/values.length;$('dualChart').innerHTML=names.map((name,i)=>`<button type="button" class="chart-pair" data-chart-category="${i}" aria-label="比较${name}"><i class="chart-bar" style="height:${teamA[i]*20}px"></i><i class="chart-bar team-b" style="height:${teamB[i]*20}px"></i><span class="chart-label">${name}</span></button>`).join('');$('dualChart').addEventListener('click',event=>{const pair=event.target.closest('[data-chart-category]');if(!pair)return;const i=Number(pair.dataset.chartCategory),gap=Math.abs(teamA[i]-teamB[i]),winner=teamA[i]===teamB[i]?'两队相同':teamA[i]>teamB[i]?'一队更高':'二队更高';$('dualChart').querySelectorAll('.chart-pair').forEach(item=>item.classList.toggle('active',item===pair));$('chartLabel').textContent=`${names[i]}：${teamA[i]} 比 ${teamB[i]}`;$('chartMessage').textContent=`${winner}，相差 ${gap} 分。`;$('averageCompare').textContent=`${average(teamA)} 比 ${average(teamB)}`});})();
// <<<PAGE_BEHAVIOR_END>>>
}
