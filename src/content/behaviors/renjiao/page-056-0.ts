// @ts-nocheck
// 页面行为模块：从 renjiao/clock.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

  (() => {
    "use strict";
    const $ = id => document.getElementById(id);
    const hourRange = $("hourRange");
    let hour = 3, minute = 0;

    function buildClock() {
      $("clockMarks").innerHTML = Array.from({length:60}, (_, index) => {
        const angle = index * 6, major = index % 5 === 0;
        return `<line class="clock-mark ${major ? "major" : ""}" x1="160" y1="${major ? 27 : 31}" x2="160" y2="${major ? 41 : 37}" transform="rotate(${angle} 160 160)"></line>`;
      }).join("");
      $("clockNumbers").innerHTML = Array.from({length:12}, (_, index) => {
        const value = index + 1, angle = value * Math.PI / 6;
        const x = 160 + Math.sin(angle) * 106, y = 160 - Math.cos(angle) * 106;
        return `<text class="clock-number" x="${x.toFixed(2)}" y="${y.toFixed(2)}" style="fill:#263a47">${value}</text>`;
      }).join("");
    }

    function readTime() { return minute === 0 ? `${hour}时` : minute === 30 ? `${hour}时半` : `${hour}时${minute}分`; }
    function render() {
      const digital = `${hour}:${String(minute).padStart(2, "0")}`;
      const hourAngle = (hour % 12) * 30 + minute * .5;
      const minuteAngle = minute * 6;
      $("hourHand").style.transform = `rotate(${hourAngle}deg)`;
      $("minuteHand").style.transform = `rotate(${minuteAngle}deg)`;
      $("hourHit").style.transform = `rotate(${hourAngle}deg)`;
      $("minuteHit").style.transform = `rotate(${minuteAngle}deg)`;
      $("digitalTime").textContent = digital; $("timeRead").textContent = readTime();
      $("hourOut").textContent = `${hour} 时`; $("minuteOut").textContent = `${String(minute).padStart(2, "0")} 分`;
      $("stageLabel").textContent = `${digital} · ${readTime()}`;
      $("minuteStat").textContent = minute === 0 ? "12" : minute / 5;
      $("hourStat").textContent = minute === 0 ? `${hour}` : `${hour} 和 ${hour === 12 ? 1 : hour + 1} 之间`;
      $("readStat").textContent = readTime();
      $("stageMessage").textContent = minute === 0 ? `分针指 12，时针指 ${hour}，所以是 ${hour} 时。` : `分针指 ${minute / 5}，表示 ${minute} 分；时针也从 ${hour} 向 ${hour === 12 ? 1 : hour + 1} 移动。`;
      document.querySelectorAll("[data-minute]").forEach(button => button.classList.toggle("active", Number(button.dataset.minute) === minute));
      hourRange.value = hour;
    }

    function stepHalf(direction) {
      let index = (hour % 12) * 2 + (minute === 30 ? 1 : 0);
      index = (index + direction + 24) % 24;
      hour = Math.floor(index / 2); if (hour === 0) hour = 12;
      minute = index % 2 ? 30 : 0;
      render();
    }

    buildClock();
    const clockFace = document.querySelector(".clock-face");
    let draggingHand = null;
    function pointerAngle(event) {
      const box = clockFace.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      return (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    }
    function dragHand(event) {
      const angle = pointerAngle(event);
      if (draggingHand === "minute") minute = (Math.round(angle / 30) * 5) % 60;
      else { hour = Math.round(angle / 30) % 12; if (hour === 0) hour = 12; }
      render();
    }
    function startDrag(hand, event) {
      draggingHand = hand; clockFace.classList.add("dragging"); clockFace.setPointerCapture(event.pointerId);
      dragHand(event); event.preventDefault();
    }
    $("minuteHit").addEventListener("pointerdown", event => startDrag("minute", event));
    $("hourHit").addEventListener("pointerdown", event => startDrag("hour", event));
    clockFace.addEventListener("pointermove", event => { if (draggingHand) dragHand(event); });
    clockFace.addEventListener("pointerup", () => { draggingHand = null; clockFace.classList.remove("dragging"); });
    clockFace.addEventListener("pointercancel", () => { draggingHand = null; clockFace.classList.remove("dragging"); });
    hourRange.addEventListener("input", () => { hour = Number(hourRange.value); render(); });
    document.querySelectorAll("[data-minute]").forEach(button => button.addEventListener("click", () => { minute = Number(button.dataset.minute); render(); }));
    $("previousHalf").addEventListener("click", () => stepHalf(-1));
    $("nextHalf").addEventListener("click", () => stepHalf(1));
    $("randomTime").addEventListener("click", () => { hour = 1 + Math.floor(Math.random() * 12); minute = Math.random() < .5 ? 0 : 30; render(); });
    render();
  })();
  
// <<<PAGE_BEHAVIOR_END>>>
}
