// @ts-nocheck
// 页面行为模块：从 boost/shape-composition-and-splitting.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(()=>{"use strict";const auto=document.getElementById('autoJoin'),status=document.getElementById('joinStatus');let retry=false;auto.addEventListener('click',()=>{if(retry){retry=false;return}retry=true;setTimeout(()=>auto.click(),140)});const resetText=()=>{status.textContent='碎片已经打散。先点选一块三角形，再拖动或旋转，靠近虚线框会自动吸附。';status.className='join-status'};document.getElementById('scatterPieces').addEventListener('click',resetText);document.getElementById('rotatePiece').addEventListener('click',()=>{status.textContent='已经旋转选中的三角形，继续调整位置，检查是否不重叠、不留空。';status.className='join-status'})})();

// <<<PAGE_BEHAVIOR_END>>>
}
