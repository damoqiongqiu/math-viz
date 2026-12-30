// @ts-nocheck
// 页面行为模块：从 ordinary/decimal-intro.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(()=>{"use strict";const $=id=>document.getElementById(id);let selected=new Set();function render(){const n=selected.size,decimal=(n/10).toFixed(1);$("tenthsRange").value=n;$("tenthsStrip").innerHTML=Array.from({length:10},(_,i)=>`<button type="button" class="tenths-cell direct ${selected.has(i)?"filled":""}" data-tenths-cell="${i}" aria-pressed="${selected.has(i)}">${i+1}</button>`).join("");$("tenthsOut").textContent=`${n}格`;$("stageLabel").textContent=`${n}/10＝${decimal}`;$("fractionText").textContent=`${n}/10`;$("decimalResult").textContent=decimal;$("digitStat").textContent=n;$("decimalStat").textContent=decimal;$("stageMessage").className=`stage-message ${n?"success":""}`;$("stageMessage").textContent=n?`10份中亲手涂了${n}份，是${n}/10，用小数写成${decimal}。`:`点击右侧小格，亲手涂出一个一位小数。`}$("tenthsStrip").addEventListener("click",event=>{const button=event.target.closest("[data-tenths-cell]");if(!button)return;const cell=Number(button.dataset.tenthsCell);selected.has(cell)?selected.delete(cell):selected.add(cell);render()});$("tenthsRange").addEventListener("input",()=>{selected=new Set(Array.from({length:Number($("tenthsRange").value)},(_,i)=>i));render()});$("randomize").addEventListener("click",()=>{const n=Math.floor(Math.random()*10);selected=new Set(Array.from({length:n},(_,i)=>i));render()});render()})();

// <<<PAGE_BEHAVIOR_END>>>
}
