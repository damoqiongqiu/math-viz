// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-gram-kg.html 的原始内联脚本 #1 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(()=>{"use strict";const $=id=>document.getElementById(id),SL=window.SujiaoLesson;const objects=[{name:"一个苹果",art:"apple",g:200},{name:"一瓶牛奶",art:"milk",g:500},{name:"一袋米",art:"rice",g:2000},{name:"一个西瓜",art:"watermelon",g:3500}];const weights=[{g:1000,label:"1kg"},{g:500,label:"500g"},{g:100,label:"100g"}];
const WEIGHT_ART=`<svg class="weight-icon" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="7" r="4.8" fill="#f0cc7c" stroke="#5c3f16" stroke-width="1.6"/><rect x="20.5" y="10.5" width="7" height="4.2" rx="1" fill="#c9973f" stroke="#5c3f16" stroke-width="1.2"/><path d="M14 20.8c0-3 4.4-4.8 10-4.8s10 1.8 10 4.8l3.4 17.6c.5 2.9-4.6 5-13.4 5s-13.9-2.1-13.4-5z" fill="#e2b55a" stroke="#5c3f16" stroke-width="1.8" stroke-linejoin="round"/><path d="M16.8 21.6c4.4 1.5 10 1.5 14.4 0" fill="none" stroke="#fff3cf" stroke-width="1.5" stroke-linecap="round" opacity=".6"/></svg>`;let index=2,placed=[],booted=false,celebrated=false;const mixed=value=>{const kg=Math.floor(value/1000),g=value%1000;return`${kg?kg+"千克":""}${g?g+"克":""}`||"0克"};function say(text,kind,anchor,extra){const el=$("stageMessage");if(!el)return;const opts=extra||{};if(SL&&SL.feedback){SL.feedback(el,text,kind,{anchor:anchor||null,animate:booted,bubble:booted&&opts.bubble!==false,force:booted,banner:opts.banner,sound:booted?opts.sound:null});}else{el.className=`stage-message ${kind==="ok"?"success":kind==="bad"?"is-bad":"is-info"}`;el.textContent=text;}booted=true;}function renderList(){$("objectList").innerHTML=objects.map((item,i)=>`<button type="button" data-object="${i}" class="${i===index?"active":""}">${window.SujiaoLesson.objectIcon(item.art)}<span class="object-name">${item.name}</span></button>`).join("")}function render(){const item=objects[index],current=placed.reduce((sum,value)=>sum+value,0),difference=current-item.g,balanced=difference===0;$("weightRack").innerHTML=weights.map((weight,i)=>`<button type="button" class="weight-chip direct weight-${weight.g}" data-add-weight="${i}" aria-label="添加${weight.label}">${WEIGHT_ART}<span class="weight-label" style="color:#2a1a04;background:#fff7e2;border-color:#7a5418">${weight.label}</span></button>`).join("");$("objectPan").innerHTML=window.SujiaoLesson.objectIcon(item.art);$("weightPan").innerHTML=placed.map((value,i)=>`<button type="button" class="weight-chip direct weight-${value}" data-remove-weight="${i}" aria-label="拿走${mixed(value)}">${WEIGHT_ART}<span class="weight-label" style="color:#2a1a04;background:#fff7e2;border-color:#7a5418">${weights.find(weight=>weight.g===value).label}</span></button>`).join("");{const tilt=Math.max(-5,Math.min(5,difference/item.g*7));const bal=document.querySelector(".balance");if(bal){bal.style.setProperty("--beam-tilt",tilt+"deg");bal.dispatchEvent(new CustomEvent("balance-tilt",{detail:tilt}))}}$("stageLabel").textContent=balanced?`${item.name}＝${mixed(item.g)}`:`为${item.name}配平`;$("gramEquation").textContent=balanced?`${item.g}克`:`${current}克`;$("kgEquation").textContent=balanced?mixed(item.g):"？";$("objectStat").textContent=item.name;$("gramStat").textContent=`${current} g`;$("kgStat").textContent=balanced?mixed(item.g):"？";const pan=$("weightPan");if(balanced){if(!celebrated){celebrated=true;say(`横梁平了！${item.g}克＝${mixed(item.g)}。`,"ok",pan,{bubble:false,banner:`横梁平了！${item.g}克＝${mixed(item.g)}`,sound:"win"});}else say(`横梁平了！${item.g}克＝${mixed(item.g)}。`,"ok",pan,{bubble:false});}else{celebrated=false;say(current===0?"右盘还是空的，从砝码架选择一个砝码试试。":difference<0?"右盘偏轻，还需要继续添加砝码。":"右盘偏重，点击秤盘中的砝码把它拿走。","info",pan,{bubble:current!==0});}renderList()}$("weightRack").addEventListener("click",event=>{const button=event.target.closest("[data-add-weight]");if(button){placed.push(weights[Number(button.dataset.addWeight)].g);render()}});$("weightPan").addEventListener("click",event=>{const button=event.target.closest("[data-remove-weight]");if(button){placed.splice(Number(button.dataset.removeWeight),1);render()}});$("objectList").addEventListener("click",event=>{const button=event.target.closest("[data-object]");if(button){index=Number(button.dataset.object);placed=[];render()}});$("randomize").addEventListener("click",()=>{index=Math.floor(Math.random()*objects.length);placed=[];render()});render();SL&&SL.sound&&SL.sound.enable();})();

window.SujiaoLesson?.enableDragPlace?.({ source: "#weightRack", itemSelector: "[data-add-weight]", dropRoot: "#weightPan", dropSelector: null, onDrop: item => item.click() });
window.SujiaoLesson?.enableDragPlace?.({ source: "#weightPan", itemSelector: "[data-remove-weight]", dropRoot: "#weightRack", dropSelector: null, onDrop: item => item.click() });

// 真实双盘天平插图（SVG）：立柱/底座/刻度盘/指针/横梁/链绳/秤盘；秤盘内保留可点击砝码与拖拽热点
(() => {
  "use strict";
  const balance = document.querySelector(".balance");
  const objectPan = document.getElementById("objectPan");
  const weightPan = document.getElementById("weightPan");
  if (!balance || !objectPan || !weightPan || balance.querySelector(".balance-svg")) return;
  balance.classList.add("real-balance");
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "balance-svg");
  svg.setAttribute("viewBox", "0 0 600 270");
  svg.setAttribute("aria-hidden", "true");
  const panArt = side =>
    `<path class="bal-chain" d="M0 4 L${side * 64} 84 M0 4 L0 84"/>` +
    `<path class="bal-bowl" fill="url(#balPan)" d="M${side * 78} 84 Q${side * 70} 113 0 117 Q${-side * 70} 113 ${-side * 78} 84 Z"/>` +
    `<ellipse class="bal-rim" fill="url(#balPan)" cx="0" cy="84" rx="78" ry="9"/>` +
    `<ellipse class="bal-rim-inner" cx="0" cy="84" rx="64" ry="5.5"/>` +
    `<path class="bal-shine" d="M${side * 56} 91 Q${side * 46} 106 ${side * 20} 111"/>`;
  svg.innerHTML =
    `<defs>` +
    `<linearGradient id="balStand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d8f7d"/><stop offset=".45" stop-color="#335f52"/><stop offset="1" stop-color="#1c3a31"/></linearGradient>` +
    `<linearGradient id="balBrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9e5b0"/><stop offset=".45" stop-color="#deb25d"/><stop offset=".8" stop-color="#b3802d"/><stop offset="1" stop-color="#8f6220"/></linearGradient>` +
    `<linearGradient id="balPan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8fa2a8"/><stop offset=".28" stop-color="#eef3f5"/><stop offset=".52" stop-color="#c9d5d9"/><stop offset=".78" stop-color="#eef3f5"/><stop offset="1" stop-color="#8fa2a8"/></linearGradient>` +
    `</defs>` +
    `<ellipse class="bal-shadow" cx="300" cy="262" rx="132" ry="8"/>` +
    `<path class="bal-base" d="M210 250 Q300 266 390 250 L372 236 Q300 248 228 236 Z" fill="url(#balStand)" stroke="#86ab9c" stroke-width="1"/>` +
    `<path class="bal-base-top" d="M244 236 Q300 247 356 236 L340 226 Q300 232 260 226 Z" fill="url(#balStand)" stroke="#86ab9c" stroke-width="1"/>` +
    `<rect class="bal-pillar" x="293" y="76" width="14" height="164" rx="7" fill="url(#balStand)" stroke="#86ab9c" stroke-width="0.8"/>` +
    `<rect class="bal-pillar-shine" x="296.5" y="92" width="2.6" height="132" rx="1.3" fill="#b6d4c8" opacity=".45"/>` +
    `<rect class="bal-collar" x="286" y="80" width="28" height="9" rx="4.5" fill="url(#balBrass)" stroke="#7c5b24" stroke-width="0.9"/>` +
    `<rect class="bal-collar" x="286" y="212" width="28" height="10" rx="5" fill="url(#balBrass)" stroke="#7c5b24" stroke-width="0.9"/>` +
    `<rect class="bal-scale" x="274" y="134" width="52" height="30" rx="7" fill="#f8f2e2" stroke="#9a855a" stroke-width="1.3"/>` +
    `<g class="bal-ticks" stroke="#6b5836" stroke-width="1.2" stroke-linecap="round">` +
    [284, 289.3, 294.7, 300, 305.3, 310.7, 316].map((x, i) => `<line x1="${x}" y1="142" x2="${x}" y2="${i === 3 ? 152 : 149}"/>`).join("") +
    `</g>` +
    `<line x1="281" y1="153" x2="319" y2="153" stroke="#6b5836" stroke-width="1"/>` +
    `<circle cx="300" cy="153" r="1.8" fill="#d9613b"/>` +
    `<g transform="translate(86 72)"><g class="balance-pan-art" id="balancePanLeft">${panArt(-1)}</g></g>` +
    `<g transform="translate(514 72)"><g class="balance-pan-art" id="balancePanRight">${panArt(1)}</g></g>` +
    `<g class="balance-beam-art" id="balanceBeamGroup">` +
    `<path class="bal-beam" d="M64 66 Q300 59 536 66 Q542 70 536 74 Q300 81 64 74 Q58 70 64 66 Z" fill="url(#balBrass)" stroke="#7c5b24" stroke-width="1.1"/>` +
    `<circle cx="86" cy="70" r="5.5" fill="url(#balBrass)" stroke="#7c5b24" stroke-width="1"/>` +
    `<circle cx="514" cy="70" r="5.5" fill="url(#balBrass)" stroke="#7c5b24" stroke-width="1"/>` +
    `<circle cx="300" cy="70" r="10" fill="url(#balBrass)" stroke="#7c5b24" stroke-width="1.3"/>` +
    `<circle cx="300" cy="70" r="4.2" fill="#27453b"/>` +
    `<path class="bal-needle" d="M297.4 78 L302.6 78 L301.4 143 L300 149 L298.6 143 Z" fill="#d9613b" stroke="#6f2c1b" stroke-width="0.8"/>` +
    `<circle class="bal-needle-tip" cx="300" cy="149" r="2.7" fill="#d9613b" stroke="#6f2c1b" stroke-width="0.8"/>` +
    `</g>`;
  balance.insertBefore(svg, balance.firstChild);
  const beamGroup = svg.querySelector("#balanceBeamGroup");
  const leftArt = svg.querySelector("#balancePanLeft");
  const rightArt = svg.querySelector("#balancePanRight");
  const placePan = (el, x, y) => {
    el.style.left = `${((x / 600) * 100).toFixed(3)}%`;
    el.style.top = `${((y / 270) * 100).toFixed(3)}%`;
  };
  const updateTilt = tilt => {
    const rad = (tilt * Math.PI) / 180;
    const sin = Math.sin(rad);
    const cos = Math.cos(rad);
    const leftDx = 214 * (1 - cos);
    const leftDy = -214 * sin;
    const rightDx = -214 * (1 - cos);
    const rightDy = 214 * sin;
    beamGroup.style.transform = `rotate(${tilt}deg)`;
    leftArt.style.transform = `translate(${leftDx.toFixed(2)}px, ${leftDy.toFixed(2)}px)`;
    rightArt.style.transform = `translate(${rightDx.toFixed(2)}px, ${rightDy.toFixed(2)}px)`;
    placePan(objectPan, 86 + leftDx, 156 + leftDy);
    placePan(weightPan, 514 + rightDx, 156 + rightDy);
  };
  balance.addEventListener("balance-tilt", event => updateTilt(Number(event.detail) || 0));
  const initial = Number.parseFloat(balance.style.getPropertyValue("--beam-tilt")) || 0;
  updateTilt(initial);
})();
// <<<PAGE_BEHAVIOR_END>>>
}
