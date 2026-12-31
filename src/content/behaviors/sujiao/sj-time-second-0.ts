// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-time-second.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  let clockSeconds = 0;

  function buildClockFace() {
    $("clockMarks").innerHTML = Array.from({ length: 60 }, (_, index) => {
      const angle = index * 6;
      const major = index % 5 === 0;
      return `<line class="analog-tick ${major ? "major" : ""}" x1="160" y1="${major ? 16 : 20}" x2="160" y2="${major ? 30 : 27}" transform="rotate(${angle} 160 160)" style="stroke:#3f6074"></line>`;
    }).join("");
    $("clockMinuteNumbers").innerHTML = Array.from({ length: 12 }, (_, index) => {
      const value = (index + 1) * 5;
      const angle = (value * Math.PI) / 30;
      const x = 160 + Math.sin(angle) * 119;
      const y = 160 - Math.cos(angle) * 119;
      return `<text class="analog-minute-number" x="${x.toFixed(2)}" y="${y.toFixed(2)}" style="fill:#77571f">${value}</text>`;
    }).join("");
    $("clockNumbers").innerHTML = Array.from({ length: 12 }, (_, index) => {
      const value = index + 1;
      const angle = (value * Math.PI) / 6;
      const x = 160 + Math.sin(angle) * 95;
      const y = 160 - Math.cos(angle) * 95;
      return `<text class="analog-number" x="${x.toFixed(2)}" y="${y.toFixed(2)}" style="fill:#233b49">${value}</text>`;
    }).join("");
  }

  function renderClock() {
    const hour = 3 + Math.floor(clockSeconds / 3600);
    const minute = Math.floor((clockSeconds % 3600) / 60);
    const second = clockSeconds % 60;
    $("clockTimeLabel").textContent = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:${String(second).padStart(2, "0")}`;
    $("clockSecondHand").style.setProperty("--hand-angle", `${second * 6}deg`);
    $("clockMinuteHand").style.setProperty("--hand-angle", `${(minute + second / 60) * 6}deg`);
    $("clockHourHand").style.setProperty("--hand-angle", `${((hour % 12) + minute / 60 + second / 3600) * 30}deg`);
    $("clockCarryMessage").textContent =
      second === 0 && clockSeconds > 0
        ? "秒针完成一圈，分针前进了1小格。"
        : "秒针每走1小格，经过1秒。";
  }

  $('clockSecondActions').addEventListener('click', event => {
    const button = event.target.closest("[data-clock-second]");
    if (!button) return;
    if (button.dataset.clockSecond === "reset") clockSeconds = 0;
    else clockSeconds = Math.max(0, Math.min(3600, clockSeconds + Number(button.dataset.clockSecond)));
    renderClock();
  });

  const clockFace = $("clockFace");
  let draggingClock = false;
  let lastSecond = 0;

  function pointerSecond(event) {
    const box = clockFace.getBoundingClientRect();
    const dx = event.clientX - (box.left + box.width / 2);
    const dy = event.clientY - (box.top + box.height / 2);
    const angle = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    return Math.round(angle / 6) % 60;
  }

  function scrubClock(event, wrap) {
    const target = pointerSecond(event);
    let delta = target - lastSecond;
    if (wrap) {
      if (delta > 30) delta -= 60;
      if (delta < -30) delta += 60;
    }
    clockSeconds = Math.max(0, Math.min(3600, clockSeconds + delta));
    lastSecond = clockSeconds % 60;
    renderClock();
  }

  clockFace.addEventListener("pointerdown", event => {
    draggingClock = true;
    lastSecond = clockSeconds % 60;
    clockFace.classList.add("dragging");
    clockFace.setPointerCapture(event.pointerId);
    scrubClock(event, false);
    event.preventDefault();
  });
  clockFace.addEventListener("pointermove", event => {
    if (draggingClock) scrubClock(event, true);
  });
  function stopClockDrag(event) {
    draggingClock = false;
    clockFace.classList.remove("dragging");
    if (clockFace.hasPointerCapture(event.pointerId)) clockFace.releasePointerCapture(event.pointerId);
  }
  clockFace.addEventListener("pointerup", stopClockDrag);
  clockFace.addEventListener("pointercancel", stopClockDrag);

  let elapsedStart = null, elapsedEnd = null;
  function renderElapsed() {
    $("elapsedLine").innerHTML = Array.from({ length: 13 }, (_, i) =>
      `<button type="button" class="elapsed-mark ${(i === elapsedStart || i === elapsedEnd) ? "active" : ""}" data-elapsed-mark="${i}"><small>${i === 12 ? "4:00" : `3:${String(i * 5).padStart(2, "0")}`}</small></button>`
    ).join("");
  }
  $("elapsedLine").addEventListener("click", event => {
    const mark = event.target.closest("[data-elapsed-mark]");
    if (!mark) return;
    const index = Number(mark.dataset.elapsedMark);
    if (elapsedStart === null) {
      elapsedStart = index;
      $("elapsedMessage").textContent = "已选开始时刻，再选一个更晚的结束时刻。";
    } else if (index > elapsedStart) {
      elapsedEnd = index;
      const minutes = (elapsedEnd - elapsedStart) * 5;
      $("elapsedEquation").textContent = `结束－开始`;
      $("elapsedResult").textContent = `${minutes}分钟`;
      $("elapsedMessage").className = "stage-message success";
      $("elapsedMessage").textContent = `跨过${elapsedEnd - elapsedStart}个5分钟，共${minutes}分钟。`;
    }
    renderElapsed();
  });
  $("resetElapsed").addEventListener("click", () => {
    elapsedStart = null;
    elapsedEnd = null;
    $("elapsedResult").textContent = "？";
    $("elapsedEquation").textContent = "选择开始和结束";
    $("elapsedMessage").className = "stage-message";
    renderElapsed();
  });

  buildClockFace();
  renderClock();
  renderElapsed();
})();
// <<<PAGE_BEHAVIOR_END>>>
}
