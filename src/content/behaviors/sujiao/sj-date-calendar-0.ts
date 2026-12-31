// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-date-calendar.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";const $=id=>document.getElementById(id);$('yearCases').addEventListener('click',event=>{const button=event.target.closest('[data-year]');if(!button)return;const year=Number(button.dataset.year),century=year%100===0,leap=century?year%400===0:year%4===0;$('yearResult').textContent=leap?'闰年':'平年';$('yearMessage').textContent=century?`${year}是整百年，${year%400===0?'能':'不能'}被400整除。`:`${year}${year%4===0?'能':'不能'}被4整除。`});$('calendarMini').innerHTML=Array.from({length:4},()=>'<i class="calendar-day blank"></i>').join('')+Array.from({length:31},(_,i)=>`<button type="button" class="calendar-day" data-calendar-day="${i+1}">${i+1}</button>`).join('');$('calendarMini').addEventListener('click',event=>{const day=event.target.closest('[data-calendar-day]');if(!day)return;$('calendarMini').querySelectorAll('button').forEach(item=>item.classList.toggle('active',item===day));$('dayOfYear').textContent=`第${31+29+Number(day.dataset.calendarDay)}天`});let hour=15;function renderTime(){const ordinary=hour===0?'凌晨12时':hour<12?`上午${hour}时`:hour===12?'中午12时':`下午${hour-12}时`;$('ordinaryTime').textContent=ordinary;$('militaryTime').textContent=`${hour}时`;$('timeMessage').textContent=`${ordinary}＝${hour}时。`}$('timeActions').addEventListener('click',event=>{const button=event.target.closest('[data-time-step]');if(!button)return;if(button.dataset.timeStep==='reset')hour=15;else hour=(hour+Number(button.dataset.timeStep)+24)%24;renderTime()});renderTime()})();

// 24 小时 SVG 表盘：与“退1小时/进1小时”联动，指针平滑旋转，白天/夜晚弧段帮助理解 24 时计时法
(() => {
  "use strict";
  const panel = document.querySelector('[data-direct-manipulation="twenty-four-hour-converter"]');
  const converter = panel ? panel.querySelector(".time-converter") : null;
  const actions = document.getElementById("timeActions");
  const military = document.getElementById("militaryTime");
  if (!panel || !converter || !actions || !military) return;
  const NS = "http://www.w3.org/2000/svg";
  let ticks = "";
  for (let h = 0; h < 24; h++) {
    const a = ((h * 15 - 90) * Math.PI) / 180;
    const major = h % 6 === 0;
    const r1 = major ? 62 : 65;
    const r2 = 70;
    ticks += `<line class="time-dial-tick${major ? " major" : ""}" x1="${(100 + Math.cos(a) * r1).toFixed(1)}" y1="${(100 + Math.sin(a) * r1).toFixed(1)}" x2="${(100 + Math.cos(a) * r2).toFixed(1)}" y2="${(100 + Math.sin(a) * r2).toFixed(1)}"/>`;
  }
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "time-dial");
  svg.setAttribute("viewBox", "0 0 200 200");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "24 小时表盘：白天 6 时到 18 时，夜晚 18 时到次日 6 时");
  svg.innerHTML =
    `<circle class="time-dial-face" cx="100" cy="100" r="70"/>` +
    `<path class="time-dial-day" d="M 158 100 A 58 58 0 0 1 42 100"/>` +
    `<path class="time-dial-night" d="M 42 100 A 58 58 0 0 1 158 100"/>` +
    ticks +
    `<text class="time-dial-label" x="100" y="16">0</text>` +
    `<text class="time-dial-label" x="184" y="100">6</text>` +
    `<text class="time-dial-label" x="100" y="184">12</text>` +
    `<text class="time-dial-label" x="16" y="100">18</text>` +
    `<g class="time-dial-hand"><line x1="100" y1="100" x2="100" y2="46"/><circle cx="100" cy="100" r="6"/></g>`;
  converter.parentNode.insertBefore(svg, converter);
  const hand = svg.querySelector(".time-dial-hand");
  function update() {
    const hour = Number((military.textContent || "").replace(/[^\d]/g, ""));
    if (!Number.isFinite(hour)) return;
    hand.style.transform = `rotate(${hour * 15}deg)`;
  }
  actions.addEventListener("click", update);
  update();
})();
// <<<PAGE_BEHAVIOR_END>>>
}
