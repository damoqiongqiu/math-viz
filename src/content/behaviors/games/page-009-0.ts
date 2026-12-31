// @ts-nocheck
// 页面行为模块：从 games/sokoban.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const LEVELS=[null,
    {name:"入门",stars:1,label:"一个箱子也要先绕到正确方向",map:["########","#   .  #","#  $   #","#      #","#   @  #","########"]},
    {name:"上手",stars:2,label:"两个箱子，先后顺序会影响通路",map:["#########","#   .   #","#   $   #","# # # # #","#   $   #","#   . @ #","#########"]},
    {name:"进阶",stars:3,label:"绕到箱子背后，避免把路堵死",map:["##########","#   .    #","# # $ #  #","#   $    #","# # . #@ #","#        #","##########"]},
    {name:"烧脑",stars:4,label:"三个箱子，停靠点要提前安排",map:["###########","#   .     #","# # $ # # #","#   $     #","# # . # # #","#   $  @  #","#   .     #","###########"]},
    {name:"挑战",stars:5,label:"四个箱子，错误推法会制造死角",map:["############","#     #    #","# .$. # .  #","#  $  # $  #","#     #    #","# .   $ @  #","############"]},
    {name:"专家",stars:6,label:"四箱双区，先处理哪一侧很关键",map:["############","#   .      #","# # $ # #  #","#   $   .  #","# # . # $  #","#     $ @  #","#   .      #","############"]},
    {name:"大师",stars:7,label:"四箱对称盘，容易把箱子堵在中线",map:["#############","#   .   .   #","# # $ # $ # #","#     #     #","# # . # . # #","#   $   $ @ #","#           #","#############"]},
    {name:"终极",stars:8,label:"四箱长走廊，必须连续规划多次绕位",map:["##############","#   .   .    #","# # $ #   #  #","#   $   $    #","# # . # $ #  #","#   .    @   #","##############"]},
    {name:"复古I",stars:9,label:"老手机味道：三箱入库，路线很长",map:["############","#     #    #","# $$  # .. #","#  $      .#","# ## # ##  #","#    @     #","############"]},
    {name:"复古II",stars:10,label:"三箱长线调度，走错顺序会反复返工",map:["#############","#     #     #","# $$  # ..  #","#  $      . #","# ## # ## # #","#    @      #","#############"]},
    {name:"复古III",stars:11,label:"同样三箱，多一道墙就多一层绕位",map:["#############","#     #     #","# $$  # ..  #","#  $      . #","# ## ### #  #","#    @      #","#############"]},
    {name:"复古IV",stars:12,label:"四箱复古大关，先处理错会一路卡死",map:["#############","#     #     #","# $$  # ..  #","#  $      . #","# ## # ##   #","#    @  $ . #","#############"]},
  ];
  const DIRS={U:[-1,0],D:[1,0],L:[0,-1],R:[0,1]};
  function scoreBoard(){ return Object.fromEntries(LEVELS.slice(1).map((_,i)=>[i+1,0])); }
  const state={tier:1,grid:[],targets:new Set(),boxes:new Set(),player:null,deadSquares:new Set(),steps:0,pushes:0,undos:0,dangerPushes:0,history:[],solved:false,analysisOn:false,solvedCount:scoreBoard(),streak:scoreBoard()};
  const cleared=new Set();
  function key(r,c){ return r+","+c; } function pos(k){ const [r,c]=k.split(",").map(Number); return {r,c}; }
  function isWall(r,c){ return r<0||c<0||r>=state.grid.length||c>=state.grid[0].length||state.grid[r][c]==="#"; }
  function hasBox(r,c){ return state.boxes.has(key(r,c)); }
  function isTarget(r,c){ return state.targets.has(key(r,c)); }
  function load(lv){
    const L=LEVELS[lv], w=Math.max(...L.map.map(s=>s.length));
    state.grid=[]; state.targets=new Set(); state.boxes=new Set(); state.player=null;
    state.steps=0; state.pushes=0; state.undos=0; state.dangerPushes=0; state.history=[]; state.solved=false; state.analysisOn=false;
    for(let r=0;r<L.map.length;r++){
      const row=L.map[r].padEnd(w," ").split("");
      for(let c=0;c<w;c++){
        const ch=row[c];
        if(ch==="."){ state.targets.add(key(r,c)); row[c]=" "; }
        if(ch==="$"){ state.boxes.add(key(r,c)); row[c]=" "; }
        if(ch==="@"){ state.player={r,c}; row[c]=" "; }
        if(ch==="*"){ state.targets.add(key(r,c)); state.boxes.add(key(r,c)); row[c]=" "; }
        if(ch==="+"){ state.targets.add(key(r,c)); state.player={r,c}; row[c]=" "; }
      }
      state.grid.push(row);
    }
    state.deadSquares=computeDeadSquares();
  }
  function computeDeadSquares(){
    const canReach=new Set(state.targets), queue=[...state.targets];
    for(let head=0;head<queue.length;head++){
      const current=pos(queue[head]);
      for(const [dr,dc] of Object.values(DIRS)){
        const previous={r:current.r-dr,c:current.c-dc};
        const support={r:previous.r-dr,c:previous.c-dc};
        const pk=key(previous.r,previous.c);
        if(isWall(previous.r,previous.c)||isWall(support.r,support.c)||canReach.has(pk)) continue;
        canReach.add(pk); queue.push(pk);
      }
    }
    const dead=new Set();
    for(let r=0;r<state.grid.length;r++) for(let c=0;c<state.grid[0].length;c++){
      const k=key(r,c); if(!isWall(r,c)&&!isTarget(r,c)&&!canReach.has(k)) dead.add(k);
    }
    return dead;
  }
  function walkSearch(player=state.player, boxes=state.boxes){
    const start=key(player.r,player.c), seen=new Set([start]), paths=new Map([[start,""]]), queue=[start];
    for(let head=0;head<queue.length;head++){
      const current=pos(queue[head]);
      for(const [d,[dr,dc]] of Object.entries(DIRS)){
        const nk=key(current.r+dr,current.c+dc);
        if(seen.has(nk)||boxes.has(nk)||isWall(current.r+dr,current.c+dc)) continue;
        seen.add(nk); paths.set(nk,paths.get(queue[head])+d); queue.push(nk);
      }
    }
    return {seen,paths};
  }
  function legalPushes(){
    const reach=walkSearch(), plans=[], sorted=[...state.boxes].sort();
    sorted.forEach((boxKey,index)=>{
      const box=pos(boxKey);
      for(const [d,[dr,dc]] of Object.entries(DIRS)){
        const support=key(box.r-dr,box.c-dc), destination=key(box.r+dr,box.c+dc);
        if(!reach.seen.has(support)||isWall(box.r+dr,box.c+dc)||state.boxes.has(destination)) continue;
        plans.push({box:boxKey,boxNumber:index+1,d,support,destination,path:reach.paths.get(support),danger:state.deadSquares.has(destination)&&!state.targets.has(destination),landsOnTarget:state.targets.has(destination)});
      }
    });
    return plans;
  }
  function deadBoxes(){ return [...state.boxes].filter(k=>state.deadSquares.has(k)&&!state.targets.has(k)); }
  function riskyPushes(){ return legalPushes().filter(plan=>plan.danger); }
  function won(){ return [...state.boxes].every(k=>state.targets.has(k)); }
  function renderLevels(){ $("levels").innerHTML=LEVELS.slice(1).map((L,i)=>{ const lv=i+1; return `<button class="${lv===state.tier?'on':''} ${cleared.has(lv)?'done-badge':''}" data-lv="${lv}">${L.name}<span class="lv-stars">${"★".repeat(L.stars)}</span></button>`; }).join(""); $("levels").querySelectorAll("button").forEach(b=>b.onclick=()=>{ state.tier=+b.dataset.lv; newLevel(); }); }
  function renderBar(){
    const L=LEVELS[state.tier];
    $("lv-num").textContent=L.name; $("lv-name").innerHTML=`<span style="color:var(--gold);font-size:0.875rem">${"★".repeat(L.stars)}</span> · `; $("lv-desc").textContent=L.label;
    $("sc-solved").textContent=state.solvedCount[state.tier]; $("sc-streak").textContent=state.streak[state.tier];
    $("all-solved").textContent=Object.values(state.solvedCount).reduce((sum,n)=>sum+n,0);
  }
  function renderFacts(){
    const dead=deadBoxes().length, plans=legalPushes(), safe=plans.filter(p=>!p.danger).length, done=[...state.boxes].filter(k=>state.targets.has(k)).length;
    $("facts").innerHTML=`<div class="radar-grid">
      <div class="radar-metric"><span>箱子到位</span><b class="${done===state.boxes.size?'ok':''}">${done} / ${state.boxes.size}</b></div>
      <div class="radar-metric"><span>安全推法</span><b class="${safe?'ok':'warn'}">${safe}</b></div>
      <div class="radar-metric"><span>移动 / 推箱</span><b>${state.steps} / ${state.pushes}</b></div>
      <div class="radar-metric"><span>死格箱子</span><b class="${dead?'warn':'ok'}">${dead}</b></div>
    </div>`;
    const reachable=walkSearch().seen.size;
    $("analysis-summary").innerHTML=state.analysisOn
      ? `角色可达 <b>${reachable}</b> 格，当前共有 <b>${plans.length}</b> 种可执行推法，其中 <b>${safe}</b> 种不会直接落入死格。`
      : `当前隐藏推力信息。先自己观察，也可以展开局面进行验证。`;
    $("btn-analyze").classList.toggle("on",state.analysisOn); $("btn-analyze").textContent=state.analysisOn?"收起局面推演":"推演当前局面";
    $("mode-state").classList.toggle("on",state.analysisOn); $("mode-state").textContent=state.analysisOn?"推演已展开":"自由移动";
  }
  function renderBoard(){
    const dead=new Set(deadBoxes()), h=state.grid.length,w=state.grid[0].length,b=$("board"), reach=walkSearch().seen, plans=legalPushes();
    const byBox=new Map(), destinations=new Map(), sorted=[...state.boxes].sort();
    plans.forEach(plan=>{ if(!byBox.has(plan.box)) byBox.set(plan.box,[]); byBox.get(plan.box).push(plan); destinations.set(plan.destination,plan); });
    b.style.setProperty("--cols",w); b.style.setProperty("--rows",h); let html="";
    for(let r=0;r<h;r++) for(let c=0;c<w;c++){
      const k=key(r,c), wall=isWall(r,c), target=isTarget(r,c), box=hasBox(r,c), player=state.player.r===r&&state.player.c===c;
      let cls=wall?"tile wall":target?"tile target":"tile floor", label=wall?"墙":target?"目标点":"地面";
      if(state.analysisOn&&!wall&&!box&&reach.has(k)) cls+=" reachable";
      if(state.analysisOn&&!wall&&!box&&state.deadSquares.has(k)) cls+=" dead-zone";
      if(state.analysisOn&&destinations.has(k)){ cls+=" push-destination"+(destinations.get(k).danger?" danger":""); }
      let inside="";
      if(box){
        cls="tile box"+(target?" done":"")+(dead.has(k)?" dead":""); label=target?"到位的箱子":"箱子";
        inside+=`<span class="box-id">${sorted.indexOf(k)+1}</span>`;
        if(state.analysisOn) for(const plan of (byBox.get(k)||[])) inside+=`<button class="push-arrow dir-${plan.d}${plan.danger?' danger':''}" data-box="${k}" data-push="${plan.d}" title="${plan.danger?'危险落点':'执行这一推'}" aria-label="${plan.danger?'危险推法':'安全推法'}">${{U:'↑',D:'↓',L:'←',R:'→'}[plan.d]}</button>`;
      }
      if(player){ cls="tile player"+(state.analysisOn&&reach.has(k)?" reachable":""); label="角色"; inside=""; }
      html+=`<div class="${cls}" data-r="${r}" data-c="${c}" aria-label="${label}">${inside}</div>`;
    }
    b.innerHTML=html;
    b.querySelectorAll(".push-arrow").forEach(button=>button.onclick=e=>{ e.stopPropagation(); const plan=legalPushes().find(p=>p.box===button.dataset.box&&p.d===button.dataset.push); if(plan) executePlannedPush(plan); });
    renderFacts();
  }
  function setHint(html,tone){ const h=$("hint"); h.className="hint"+(tone?" "+tone:""); h.innerHTML=html; }
  function snapshot(){ return {boxes:new Set(state.boxes),player:{...state.player},steps:state.steps,pushes:state.pushes,dangerPushes:state.dangerPushes,solved:state.solved}; }
  function restore(s){ state.boxes=new Set(s.boxes); state.player={...s.player}; state.steps=s.steps; state.pushes=s.pushes; state.dangerPushes=s.dangerPushes; state.solved=s.solved; $("banner").className="banner"; renderBoard(); }
  function afterMove(pushedTo){
    renderBoard();
    if(won()){ complete(); return; }
    const dead=deadBoxes();
    $("btn-undo").classList.toggle("undo-needed",dead.length>0);
    if(dead.length){ setHint("这次落点切断了箱子通往所有目标的可能。撤回后换一个停靠点。","warn"); return; }
    if(pushedTo){
      const mobility=legalPushes().filter(plan=>plan.box===pushedTo).length;
      if(state.targets.has(pushedTo)) setHint(`箱子已经停在目标点上。当前它仍有 <b class="grn">${mobility}</b> 个可调整方向。`,"good");
      else setHint(`这一推没有进入死格，箱子还保留 <b class="blue">${mobility}</b> 个可继续调整的方向。`,"tip");
      return;
    }
    setHint("角色位置已改变。下一次推箱前，先确认落点和下一次站位。","tip");
  }
  function move(d){
    if(state.solved) return; const [dr,dc]=DIRS[d], nr=state.player.r+dr,nc=state.player.c+dc; if(isWall(nr,nc)){ setHint("前面是墙，换个方向。","warn"); return; }
    const before=snapshot();
    let pushedTo=null;
    if(hasBox(nr,nc)){ const br=nr+dr,bc=nc+dc; if(isWall(br,bc)||hasBox(br,bc)){ setHint("箱子后面没有空位，推不动。","warn"); return; } state.boxes.delete(key(nr,nc)); pushedTo=key(br,bc); state.boxes.add(pushedTo); state.player={r:nr,c:nc}; state.pushes++; if(state.deadSquares.has(pushedTo)&&!state.targets.has(pushedTo)) state.dangerPushes++; }
    else state.player={r:nr,c:nc};
    state.steps++; state.history.push(before); afterMove(pushedTo);
  }
  function executePlannedPush(plan){
    if(state.solved) return;
    const before=snapshot();
    for(const d of plan.path){ const [dr,dc]=DIRS[d]; state.player={r:state.player.r+dr,c:state.player.c+dc}; state.steps++; }
    const from=pos(plan.box), [dr,dc]=DIRS[plan.d]; state.boxes.delete(plan.box); state.boxes.add(plan.destination); state.player={...from}; state.steps++; state.pushes++;
    if(plan.danger) state.dangerPushes++;
    state.history.push(before); afterMove(plan.destination);
  }
  function complete(){
    state.solved=true; state.solvedCount[state.tier]++; state.streak[state.tier]++; cleared.add(state.tier);
    const title=state.dangerPushes===0&&state.undos===0?"一次推演过关":state.dangerPushes===0?"稳健过关":"修正后过关";
    renderLevels(); renderBar(); $("banner-big").textContent=title; $("banner-text").textContent=`完成 ${state.steps} 次移动、${state.pushes} 次推箱、${state.undos} 次撤回。`;
    $("banner").className="banner show"; setHint("所有箱子都已到位。复盘一下：哪一个停靠点决定了整局路线？","good"); renderBoard();
  }
  function tip(){
    if(deadBoxes().length){ setHint("先撤回最近一次推箱。当前红色箱子所在格无法再通往任何目标点。","tip"); return; }
    const plans=legalPushes(), safe=plans.filter(plan=>!plan.danger), choice=safe.find(plan=>plan.landsOnTarget)||safe[0];
    if(!plans.length){ setHint("当前没有合法推法。检查是否需要撤回，重新给角色留出绕行空间。","tip"); return; }
    if(!choice){ setHint("当前所有可推落点都是危险格，应该撤回到上一个分岔点。","tip"); return; }
    const names={U:"上",D:"下",L:"左",R:"右"};
    state.analysisOn=true; renderBoard(); setHint(`提示：第 <b class="blue">${choice.boxNumber}</b> 个箱子可以向<b class="blue">${names[choice.d]}</b>推，这个落点仍能通往目标。`,"tip");
  }
  function undo(){ if(!state.history.length){ setHint("还没有可以撤回的步骤。","warn"); return; } state.undos++; restore(state.history.pop()); $("btn-undo").classList.remove("undo-needed"); setHint("已撤回一个操作。重新比较其他落点。","tip"); }
  function newLevel(){ load(state.tier); $("banner").className="banner"; renderLevels(); renderBar(); renderBoard(); $("btn-undo").classList.remove("undo-needed"); setHint("先观察目标点与狭窄通道，再决定第一推。","tip"); }
  document.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>move(b.dataset.d));
  $("btn-analyze").onclick=()=>{ state.analysisOn=!state.analysisOn; renderBoard(); setHint(state.analysisOn?"推演已展开。蓝框是角色可达区域，箱子箭头表示当前能执行的推法。":"推演已收起。根据刚才的证据自己判断下一推。","tip"); };
  $("btn-tip").onclick=tip; $("btn-undo").onclick=undo; $("btn-reset").onclick=()=>{ load(state.tier); $("banner").className="banner"; renderBoard(); $("btn-undo").classList.remove("undo-needed"); setHint("已重来。先比较箱子的落点，而不是只看角色路线。","tip"); }; $("btn-next").onclick=()=>{ state.tier=state.tier%(LEVELS.length-1)+1; newLevel(); };
  document.addEventListener("keydown",e=>{ const map={ArrowUp:"U",ArrowDown:"D",ArrowLeft:"L",ArrowRight:"R",w:"U",s:"D",a:"L",d:"R"}; if(map[e.key]){ e.preventDefault(); move(map[e.key]); } if(e.key==="Backspace"){ e.preventDefault(); undo(); } });
  let touchStart=null;
  $("board").addEventListener("pointerdown",e=>{ touchStart={x:e.clientX,y:e.clientY}; });
  $("board").addEventListener("pointerup",e=>{ if(!touchStart) return; const dx=e.clientX-touchStart.x,dy=e.clientY-touchStart.y; touchStart=null; if(Math.max(Math.abs(dx),Math.abs(dy))<24) return; move(Math.abs(dx)>Math.abs(dy)?(dx>0?"R":"L"):(dy>0?"D":"U")); });
  $("board").addEventListener("pointercancel",()=>{ touchStart=null; });
  window.__SOKOBAN__={LEVELS,DIRS,state,load,deadBoxes,legalPushes,computeDeadSquares,won};
  newLevel();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
