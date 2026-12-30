// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-bar-chart-2.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id),values=[20,40,50,10],labels=["甲","乙","丙","丁"];let scale=5;function render(){document.querySelector('[aria-labelledby="scale-chart-title"] .stage-topline span').textContent="数据：20、40、50、10";$("variableBarChart").innerHTML=values.map((value,i)=>`<div class="variable-bar-column"><div class="variable-bar" style="height:${value/50*100}%"><b>${value/scale}格</b></div><span>${labels[i]} · ${value}</span></div>`).join("");$("scaleChartStage").textContent=`1格代表${scale}`;$("scaleGridCount").textContent=`${50/scale}格`;$("scaleFormula").textContent=`${50/scale}×${scale}＝50`}$("scaleWorkbench").addEventListener("click",event=>{const button=event.target.closest("[data-chart-scale]");if(!button)return;scale=Number(button.dataset.chartScale);document.querySelectorAll("[data-chart-scale]").forEach(item=>item.classList.toggle("active",item===button));render();$("scaleChartMessage").textContent=`数据没有变；单位改成每格${scale}，最高柱需要${50/scale}格。`});render()})();
// <<<PAGE_BEHAVIOR_END>>>
}
