// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-times-meaning-2.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(()=>{"use strict";const $=id=>document.getElementById(id);function render(){const base=Number($("baseRange").value),times=Number($("timesRange").value),total=base*times;const segment=(value,index,direct=false)=>direct?`<button type="button" class="unit-segment direct" data-remove-segment style="animation-delay:${index*.05}s" ${times===1?"disabled":""}>${value}</button>`:`<i class="unit-segment" style="animation-delay:${index*.05}s">${value}</i>`;$("baseTrack").innerHTML=segment(base,0);$("compareTrack").innerHTML=Array.from({length:times},(_,i)=>segment(base,i,true)).join("")+(times<6?'<button type="button" class="add-segment" data-add-segment>＋一份</button>':"");$("baseOut").textContent=base;$("timesOut").textContent=`${times}倍`;$("stageLabel").textContent=`${total}是${base}的${times}倍`;$("timesEquation").textContent=`${base}×${times}`;$("result").textContent=total;$("baseStat").textContent=base;$("timesStat").textContent=times;$("resultStat").textContent=total;$("stageMessage").textContent=`你铺了 ${times} 段同样长的 ${base}，所以 ${total} 是 ${base} 的 ${times} 倍。`}$("compareTrack").addEventListener("click",e=>{const times=Number($("timesRange").value);if(e.target.closest("[data-add-segment]")&&times<6)$("timesRange").value=times+1;else if(e.target.closest("[data-remove-segment]")&&times>1)$("timesRange").value=times-1;render()});[$("baseRange"),$("timesRange")].forEach(input=>input.addEventListener("input",render));$("randomize").addEventListener("click",()=>{$("baseRange").value=2+Math.floor(Math.random()*7);$("timesRange").value=1+Math.floor(Math.random()*6);render()});render()})();

(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const track = $("compareTrack");
  const range = $("timesRange");
  if (!track || !range) return;
  let drag = null;
  let suppressClick = false;
  window.addEventListener("click", event => {
    if (suppressClick && event.isTrusted) {
      suppressClick = false;
      event.stopPropagation();
      event.preventDefault();
    }
  }, true);
  track.addEventListener("pointerdown", event => {
    if (event.button !== undefined && event.button !== 0) return;
    const handle = event.target.closest ? event.target.closest("[data-add-segment],[data-remove-segment]") : null;
    if (!handle || !track.contains(handle)) return;
    const segment = track.querySelector(".unit-segment");
    const unit = Math.max(26, (segment ? segment.getBoundingClientRect().width : 34) + 4);
    drag = { id: event.pointerId, startX: event.clientX, startTimes: Number(range.value), unit, moved: false };
    track.classList.add("is-dragging-steps");
  });
  window.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) < 7) return;
    drag.moved = true;
    event.preventDefault();
    const next = Math.max(1, Math.min(6, drag.startTimes + Math.round(dx / drag.unit)));
    if (Number(range.value) !== next) {
      range.value = String(next);
      range.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }, { passive: false });
  const finish = event => {
    if (!drag || event.pointerId !== drag.id) return;
    if (drag.moved) {
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 120);
    }
    track.classList.remove("is-dragging-steps");
    drag = null;
  };
  window.addEventListener("pointerup", finish);
  window.addEventListener("pointercancel", finish);
})();
// <<<PAGE_BEHAVIOR_END>>>
}
