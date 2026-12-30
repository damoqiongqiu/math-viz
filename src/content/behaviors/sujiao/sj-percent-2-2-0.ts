// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-percent-2-2.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id),scenes={discount:['200×80%','160元','原价200元打八折，按原价的80%付款。'],growth:['500×20%','100吨','原产量500吨，增产二成表示增加20%。'],tax:['5000×3%','150元','营业额5000元，税率3%，税额为150元。'],interest:['1000×2.5%×2','50元','本金1000元，存2年，利息为50元；到期取回1050元。']};$('percentScenarios').addEventListener('click',event=>{const button=event.target.closest('[data-percent-scene]');if(!button)return;const [equation,result,message]=scenes[button.dataset.percentScene];$('percentScenarios').querySelectorAll('button').forEach(item=>item.classList.toggle('active',item===button));$('percentSceneEquation').textContent=equation;$('percentSceneResult').textContent=result;$('percentSceneMessage').className='stage-message success';$('percentSceneMessage').textContent=message})})();
// <<<PAGE_BEHAVIOR_END>>>
}
