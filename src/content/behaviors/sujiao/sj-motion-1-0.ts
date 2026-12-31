// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-motion-1.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(()=>{"use strict";const $=id=>document.getElementById(id),board=$("motionPiece").parentElement,piece=$("motionPiece"),ghost=document.querySelector(".motion-piece.ghost");let mode="symmetry",x=0,y=0,startX=0,startY=0,rotation=0,mirrored=false,drag=null;const models={symmetry:{name:"轴对称",rule:"沿对称轴翻到另一边",path:"⇄",position:"改变",direction:"左右相反",message:"轴对称后，对应点到对称轴的距离相等。"},translate:{name:"平移",rule:"每个点移动相同距离",path:"→",position:"改变",direction:"保持不变",message:"平移时，每个点都沿同一方向移动相同距离。"},rotate:{name:"旋转",rule:"围绕固定中心转动",path:"↻",position:"围绕中心",direction:"发生转动",message:"旋转时，中心不动，其他点绕中心转动。"}};function transform(){piece.style.transform=`translate(${x}px,${y}px) rotate(${rotation}deg) scaleX(${mirrored?-1:1})`;ghost.style.transform=`translate(${startX}px,${startY}px)`}function feedback(done=false){const model=models[mode],dx=Math.round((x-startX)/28),dy=Math.round((y-startY)/28);$("motionRule").textContent=model.rule;$("motionName").textContent=model.name;$("motionPath").textContent=model.path;$("positionStat").textContent=model.position;$("directionStat").textContent=model.direction;if(mode==="symmetry"){$("stageLabel").textContent=mirrored?"已沿中线翻到另一边":"把图形拖过中间虚线";$("stageMessage").textContent=mirrored?model.message:"拖过中线后，图形会像照镜子一样左右翻转。"}else if(mode==="translate"){$("stageLabel").textContent=dx||dy?`平移：横向${Math.abs(dx)}格，纵向${Math.abs(dy)}格`:"沿网格拖动图形";$("stageMessage").textContent=dx||dy?`${model.message} 本次移动向量是（${dx}, ${-dy}）。`:"直接拖动图形，松手后会吸附到方格。"}else{$("stageLabel").textContent=rotation?`绕中心旋转 ${Math.abs(rotation)}°`:"绕图形中心转动";$("stageMessage").textContent=rotation?model.message:"抓住图形绕它的中心转动。"}$("stageMessage").className=`stage-message ${done?"success":""}`}function resetState(){startX=Math.round(board.clientWidth*.2/28)*28;startY=Math.round(board.clientHeight*.38/28)*28;x=startX;y=startY;rotation=0;mirrored=false;transform();feedback(false)}function runPreset(){const step=Number($("stepRange").value);if(mode==="symmetry"){x=board.clientWidth-startX-piece.offsetWidth;mirrored=true}else if(mode==="translate")x=Math.min(board.clientWidth-piece.offsetWidth,startX+step*28);else rotation=step*45;transform();feedback(true)}function updateOutput(){const step=Number($("stepRange").value);$("stepOut").textContent=mode==="rotate"?`${step*45}°`:`${step}格`}piece.addEventListener("pointerdown",event=>{const box=piece.getBoundingClientRect();drag={clientX:event.clientX,clientY:event.clientY,x,y,rotation,startAngle:Math.atan2(event.clientY-(box.top+box.height/2),event.clientX-(box.left+box.width/2))*180/Math.PI};piece.setPointerCapture(event.pointerId);piece.classList.add("dragging");event.preventDefault()});piece.addEventListener("pointermove",event=>{if(!drag)return;if(mode==="rotate"){const box=piece.getBoundingClientRect(),angle=Math.atan2(event.clientY-(box.top+box.height/2),event.clientX-(box.left+box.width/2))*180/Math.PI;rotation=Math.round((drag.rotation+angle-drag.startAngle)/15)*15}else if(mode==="translate"){x=Math.max(0,Math.min(board.clientWidth-piece.offsetWidth,Math.round((drag.x+event.clientX-drag.clientX)/28)*28));y=Math.max(0,Math.min(board.clientHeight-piece.offsetHeight,Math.round((drag.y+event.clientY-drag.clientY)/28)*28))}else{x=Math.max(0,Math.min(board.clientWidth-piece.offsetWidth,drag.x+event.clientX-drag.clientX));mirrored=x+piece.offsetWidth/2>board.clientWidth/2}transform();feedback(false)});function stopDrag(event){if(!drag)return;if(mode==="symmetry"){if(mirrored)x=board.clientWidth-startX-piece.offsetWidth;else x=startX;y=startY}drag=null;piece.classList.remove("dragging");if(piece.hasPointerCapture(event.pointerId))piece.releasePointerCapture(event.pointerId);transform();feedback(mode==="symmetry"?mirrored:mode==="translate"?x!==startX||y!==startY:rotation!==0)}piece.addEventListener("pointerup",stopDrag);piece.addEventListener("pointercancel",stopDrag);piece.addEventListener("keydown",event=>{const key=event.key;if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Enter"," "].includes(key))return;event.preventDefault();if(mode==="symmetry"&&(key==="Enter"||key===" ")){mirrored=!mirrored;x=mirrored?board.clientWidth-startX-piece.offsetWidth:startX}else if(mode==="translate"){if(key==="ArrowLeft")x=Math.max(0,x-28);if(key==="ArrowRight")x=Math.min(board.clientWidth-piece.offsetWidth,x+28);if(key==="ArrowUp")y=Math.max(0,y-28);if(key==="ArrowDown")y=Math.min(board.clientHeight-piece.offsetHeight,y+28)}else if(mode==="rotate"){if(key==="ArrowLeft")rotation-=45;if(key==="ArrowRight")rotation+=45}transform();feedback(true)});document.querySelectorAll("[data-mode]").forEach(button=>button.addEventListener("click",()=>{mode=button.dataset.mode;document.querySelectorAll("[data-mode]").forEach(item=>item.classList.toggle("active",item===button));updateOutput();resetState()}));$("stepRange").addEventListener("input",()=>{updateOutput();resetState();runPreset()});$("replay").addEventListener("click",()=>{resetState();requestAnimationFrame(()=>runPreset())});window.addEventListener("resize",resetState);updateOutput();resetState()})();


// 动态 SVG 导引层：平移画出移动向量，轴对称连出对应点，旋转画出旋转弧（不改动原拖拽逻辑）
(() => {
  "use strict";
  const board = document.querySelector(".motion-board");
  const piece = document.getElementById("motionPiece");
  const stepRange = document.getElementById("stepRange");
  if (!board || !piece || !stepRange) return;
  const ghost = board.querySelector(".motion-piece.ghost");
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "motion-guide");
  svg.setAttribute("aria-hidden", "true");
  board.classList.add("has-motion-guide");
  board.insertBefore(svg, ghost);
  const shape = [[0.5, 0], [1, 0.4], [0.82, 1], [0.18, 1], [0, 0.4]];
  const rel = (el, br) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - br.left, y: r.top - br.top, w: r.width, h: r.height };
  };
  const parseState = raw => {
    const text = raw || "";
    const tr = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(text);
    const rot = /rotate\(([-\d.]+)deg\)/.exec(text);
    const sx = /scaleX\(([-\d.]+)\)/.exec(text);
    return { tx: tr ? Number(tr[1]) : 0, ty: tr ? Number(tr[2]) : 0, rot: rot ? Number(rot[1]) : 0, mirror: sx && Number(sx[1]) < 0 };
  };
  const pts = (r, mirrored) => shape.map(([px, py]) => [r.x + (mirrored ? 1 - px : px) * r.w, r.y + py * r.h]);
  const polygon = list => list.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ");
  function render() {
    if (!board.isConnected) return;
    const br = board.getBoundingClientRect();
    const W = Math.max(1, Math.round(br.width));
    const H = Math.max(1, Math.round(br.height));
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const mode = document.querySelector("[data-mode].active")?.getAttribute("data-mode") || "symmetry";
    const pr = rel(piece, br);
    const gr = rel(ghost, br);
    const state = parseState(piece.style.transform);
    const ghostPts = pts(gr, false);
    const piecePts = pts(pr, state.mirror);
    let body = "";
    if (mode === "symmetry") {
      body += `<polygon points="${polygon(ghostPts)}" fill="none" stroke="var(--gold)" stroke-width="2" stroke-dasharray="6 5" opacity=".8"/>`;
      body += `<polygon points="${polygon(piecePts)}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="7 5" opacity=".95"/>`;
      const moved = piecePts.some((p, i) => Math.hypot(p[0] - ghostPts[i][0], p[1] - ghostPts[i][1]) > 6);
      if (moved) {
        [0, 2, 3].forEach(i => {
          const a = ghostPts[i], b = piecePts[i];
          body += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="4 4" opacity=".85"/>`;
          body += `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="3.2" fill="var(--gold)"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="3.2" fill="var(--accent)"/>`;
        });
      }
    } else if (mode === "translate") {
      const ax = gr.x + gr.w / 2, ay = gr.y + gr.h / 2;
      const bx = pr.x + pr.w / 2, by = pr.y + pr.h / 2;
      if (Math.hypot(bx - ax, by - ay) > 6) {
        body += `<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="9 6" class="motion-vector" marker-end="url(#motionArrow)"/>`;
        body += `<circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4" fill="var(--gold)"/>`;
        body += `<polygon points="${polygon(ghostPts)}" fill="none" stroke="var(--gold)" stroke-width="1.6" stroke-dasharray="5 5" opacity=".65"/>`;
      }
    } else if (mode === "rotate" && Math.abs(state.rot) > 1) {
      const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
      const r = Math.min(pr.w, pr.h) * 0.62;
      const start = -Math.PI / 2;
      const end = start + (state.rot * Math.PI) / 180;
      const large = Math.abs(state.rot) > 180 ? 1 : 0;
      const sweep = state.rot > 0 ? 1 : 0;
      const sx1 = cx + Math.cos(start) * r, sy1 = cy + Math.sin(start) * r;
      const ex = cx + Math.cos(end) * r, ey = cy + Math.sin(end) * r;
      body += `<path d="M ${sx1.toFixed(1)} ${sy1.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${large} ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round" marker-end="url(#motionArrow)" class="motion-arc"/>`;
      body += `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${sx1.toFixed(1)}" y2="${sy1.toFixed(1)}" stroke="var(--gold)" stroke-width="1.4" stroke-dasharray="4 4" opacity=".7"/>`;
      body += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.5" fill="var(--accent)"/>`;
    }
    svg.innerHTML = `<defs><marker id="motionArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1L8 5L1 9" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>${body}`;
  }
  let raf = 0;
  let endAt = 0;
  const tick = () => {
    render();
    raf = performance.now() < endAt ? requestAnimationFrame(tick) : 0;
  };
  const schedule = (ms = 380) => {
    endAt = Math.max(endAt, performance.now() + ms);
    if (!raf) raf = requestAnimationFrame(tick);
  };
  window.addEventListener("pointermove", () => schedule(140), { passive: true });
  window.addEventListener("pointerup", () => schedule(420));
  window.addEventListener("pointercancel", () => schedule(420));
  window.addEventListener("resize", () => schedule(300));
  document.addEventListener("click", () => schedule(480));
  stepRange.addEventListener("input", () => schedule(480));
  piece.addEventListener("transitionend", () => schedule(120));
  render();
})();
// <<<PAGE_BEHAVIOR_END>>>
}
