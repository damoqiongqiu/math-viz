// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-data-collect-2.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
(()=>{"use strict";
const $=id=>document.getElementById(id),SL=window.SujiaoLesson;
const records=["cat","dog","cat","rabbit","dog","cat","dog","cat","rabbit","dog"],meta={cat:{icon:"🐱",name:"猫"},dog:{icon:"🐶",name:"狗"},rabbit:{icon:"🐰",name:"兔"}};
let selected=null,placed=new Set(),counts={cat:0,dog:0,rabbit:0},lastDrop=null,celebrated=false,booted=false;
function say(text,kind,anchor,extra){const el=$('stageMessage');if(!el)return;const opts=extra||{};if(SL&&SL.feedback){SL.feedback(el,text,kind,{anchor:anchor||null,animate:booted,bubble:booted&&opts.bubble!==false,force:booted,banner:opts.banner,sound:booted?opts.sound:null});}else{el.className=`stage-message ${kind==='ok'?'success':kind==='bad'?'is-bad':'is-info'}`;el.textContent=text;}booted=true;}
function render(){const done=placed.size===records.length;$('dataPool').innerHTML=records.map((type,i)=>`<button type="button" class="data-card ${selected===i?"selected":""} ${placed.has(i)?"placed":""}" data-record="${i}" aria-label="${meta[type].name}">${meta[type].icon}</button>`).join("");$('tallyBoard').style.setProperty('--cols',3);$('tallyBoard').innerHTML=Object.entries(meta).map(([key,item])=>`<button type="button" class="tally-bin" data-tally-bin="${key}"><b>${item.icon} ${item.name}</b><div class="tally-marks">${"丨".repeat(counts[key])||"等待记录"}</div><div class="tally-bar" style="transform:scaleX(${counts[key]/4})"></div></button>`).join("");$('stageLabel').textContent=`已记录 ${placed.size} / 10`;$('totalResult').textContent=done?10:"？";$('catStat').textContent=done?counts.cat:"？";$('dogStat').textContent=done?counts.dog:"？";$('rabbitStat').textContent=done?counts.rabbit:"？";const dropBin=lastDrop?$('tallyBoard').querySelector(`[data-tally-bin="${lastDrop}"]`):null;if(dropBin)dropBin.classList.add("stage-pop");if(done){if(!celebrated){celebrated=true;say("10张卡全部记录完成，现在可以比较各栏数量。","ok",dropBin,{bubble:false,banner:"10 张调查卡全部记录完成！",sound:"win"});}else say("10张卡全部记录完成，现在可以比较各栏数量。","ok",dropBin,{bubble:false});}else{celebrated=false;if(selected!==null){const card=$('dataPool').querySelector(`[data-record="${selected}"]`);say("点击与调查卡相同的动物栏目。","info",card,{bubble:true});}else say("先从上方点选一张调查卡。","info",$('dataPool'),{bubble:false});}lastDrop=null;}
$('dataPool').addEventListener('click',event=>{const button=event.target.closest('[data-record]');if(button&&!placed.has(Number(button.dataset.record))){selected=Number(button.dataset.record);render()}});
$('tallyBoard').addEventListener('click',event=>{const bin=event.target.closest('[data-tally-bin]');if(!bin||selected===null)return;const expected=records[selected];if(bin.dataset.tallyBin===expected){placed.add(selected);counts[expected]++;lastDrop=expected;selected=null;render()}else if(SL&&SL.feedback)SL.feedback('stageMessage',"栏目不匹配，再看清调查卡上的动物。","bad",{anchor:bin,bubble:true,animate:true,force:true,sound:"bad"});else $('stageMessage').textContent="栏目不匹配，再看清调查卡上的动物。"});
$('resetLab').addEventListener('click',()=>{selected=null;placed=new Set();counts={cat:0,dog:0,rabbit:0};lastDrop=null;celebrated=false;render()});
render()})();

window.SujiaoLesson?.enableDragPlace?.({ source: "#dataPool", itemSelector: "[data-record]", dropRoot: "#tallyBoard", dropSelector: "[data-tally-bin]" });

// Canvas 动态条形统计图：每记录一张调查卡，柱子平滑长高；数据直接读取统计栏里的正字/竖线记录
(() => {
  "use strict";
  const board = document.getElementById("tallyBoard");
  if (!board || !board.parentNode) return;
  const canvas = document.createElement("canvas");
  canvas.className = "tally-chart";
  canvas.id = "tallyChart";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "条形统计图：随着调查卡被记录，三根柱子实时长高");
  board.parentNode.insertBefore(canvas, board.nextSibling);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const NAMES = ["猫", "狗", "兔"];
  let counts = [0, 0, 0];
  let shown = [0, 0, 0];
  let dpr = 1;
  let raf = 0;
  const css = name => {
    const value = getComputedStyle(canvas).getPropertyValue(name).trim();
    return value || "";
  };
  const readCounts = () => Array.from(board.querySelectorAll(".tally-bin")).slice(0, 3).map(bin => {
    const text = bin.querySelector(".tally-marks") ? bin.querySelector(".tally-marks").textContent || "" : "";
    return (text.match(/丨/g) || []).length;
  });
  function draw() {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    ctx.clearRect(0, 0, width, height);
    const padL = 24, padR = 12, padT = 16, padB = 18;
    const baseY = height - padB;
    const plotH = Math.max(10, baseY - padT);
    const maxVal = Math.max(4, ...counts);
    const line = css("--line") || "rgba(128,128,128,.4)";
    const ink = css("--ink") || "#4b5b6b";
    const colors = [css("--accent") || "#d9613b", css("--blue") || "#3f78b5", css("--green") || "#5c9a6a"];
    const stepY = plotH / maxVal;
    ctx.save();
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = ink;
    for (let v = 1; v <= maxVal; v++) {
      const y = baseY - stepY * v;
      ctx.strokeStyle = line;
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(padL - 4, y);
      ctx.lineTo(width - padR, y);
      ctx.stroke();
      ctx.globalAlpha = 0.9;
      ctx.fillText(String(v), padL - 8, y);
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL - 4, baseY);
    ctx.lineTo(width - padR, baseY);
    ctx.stroke();
    const slot = (width - padL - padR) / 3;
    const barW = Math.min(40, slot * 0.48);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    for (let i = 0; i < 3; i++) {
      const cx = padL + slot * i + slot / 2;
      const x = cx - barW / 2;
      const h = Math.max(0, shown[i]) * stepY;
      const r = Math.min(7, h / 2, barW / 2);
      ctx.fillStyle = colors[i];
      if (h > 0.2) {
        ctx.beginPath();
        ctx.moveTo(x, baseY);
        ctx.lineTo(x, baseY - h + r);
        ctx.quadraticCurveTo(x, baseY - h, x + r, baseY - h);
        ctx.lineTo(x + barW - r, baseY - h);
        ctx.quadraticCurveTo(x + barW, baseY - h, x + barW, baseY - h + r);
        ctx.lineTo(x + barW, baseY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = ink;
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText(NAMES[i], cx, baseY + 14);
      ctx.font = "800 13px system-ui, sans-serif";
      ctx.fillStyle = colors[i];
      if (counts[i] > 0) ctx.fillText(String(counts[i]), cx, Math.max(11, baseY - h - 4));
    }
    ctx.restore();
  }
  function animate() {
    raf = 0;
    let moving = false;
    for (let i = 0; i < 3; i++) {
      const diff = counts[i] - shown[i];
      if (Math.abs(diff) > 0.02) {
        shown[i] += diff * 0.22;
        moving = true;
      } else {
        shown[i] = counts[i];
      }
    }
    draw();
    if (moving) raf = requestAnimationFrame(animate);
  }
  function sync() {
    const next = readCounts();
    if (next.length !== 3) return;
    const changed = next.some((v, i) => v !== counts[i]);
    counts = next;
    if (changed) {
      if (!raf) raf = requestAnimationFrame(animate);
    } else {
      draw();
    }
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener("resize", resize);
  new MutationObserver(sync).observe(board, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
  resize();
  sync();
})();
window.SujiaoLesson?.sound?.enable();
// <<<PAGE_BEHAVIOR_END>>>
}
