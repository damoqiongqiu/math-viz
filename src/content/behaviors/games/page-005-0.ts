// @ts-nocheck
// 页面行为模块：从 games/logic-reasoning.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(() => {
  "use strict";
  const $ = id => document.getElementById(id);

  /* ============================================================
     ★★★ 数学核心 —— 与 游戏/verify_logic.mjs 完全一致 ★★★
     （countSolutions / eliminationSolve / makePuzzle 与验证脚本保持同构，
      并以 1.5 万道随机题验证：每题唯一解、可纯排除法推出、档位结构成立）
     ============================================================ */

  // ---- 随机（页面用真随机；出题即时生成，无需可复现）----
  function mulberry32(seed){
    let a = seed>>>0;
    return function(){
      a|=0; a=(a+0x6D2B79F5)|0;
      let t=Math.imul(a^(a>>>15),1|a);
      t=(t+Math.imul(t^(t>>>7),61|t))^t;
      return ((t^(t>>>14))>>>0)/4294967296;
    };
  }
  function shuffle(arr,rnd){
    for(let i=arr.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}
    return arr;
  }
  function randomSolution(n,rnd){
    const s=Array.from({length:n},(_,i)=>i); return shuffle(s,rnd);
  }

  // ---- clue: {type:"pos",p,i} {type:"neg",p,i} {type:"rel",p,q,cmp} ----
  function checkClue(perm,c){
    switch(c.type){
      case "pos": return perm[c.p]===c.i;
      case "neg": return perm[c.p]!==c.i;
      case "rel": return c.cmp==="less" ? perm[c.p]<perm[c.q] : perm[c.p]>perm[c.q];
      default: throw new Error("未知线索 "+c.type);
    }
  }
  function countSolutions(n,clues,stopAt){
    const perm=new Array(n), used=new Array(n).fill(false);
    let count=0, first=null; const cap=stopAt||Infinity;
    (function rec(pos){
      if(count>=cap) return;
      if(pos===n){
        for(let k=0;k<clues.length;k++) if(!checkClue(perm,clues[k])) return;
        count++; if(!first) first=perm.slice(); return;
      }
      for(let i=0;i<n;i++){
        if(used[i]) continue;
        used[i]=true; perm[pos]=i; rec(pos+1); used[i]=false;
      }
    })(0);
    return {count,first};
  }

  function buildCluePool(n,solution,allowRel){
    const pool=[];
    for(let p=0;p<n;p++){
      pool.push({type:"pos",p,i:solution[p]});
      for(let i=0;i<n;i++) if(i!==solution[p]) pool.push({type:"neg",p,i});
  }
  if(allowRel){
      for(let p=0;p<n;p++) for(let q=p+1;q<n;q++){
        if(solution[p]<solution[q]) pool.push({type:"rel",p,q,cmp:"less"});
        else pool.push({type:"rel",p,q,cmp:"greater"});
      }
    }
    return pool;
  }

  const LEVELS = {
    1:{n:3,allowRel:false,minPos:1,maxPos:1,minNeg:1,minRel:0,maxRelDegree:0,label:"3人3物 · 1条肯定+排除"},
    2:{n:3,allowRel:false,minPos:0,maxPos:0,minNeg:3,minRel:0,maxRelDegree:0,label:"3人3物 · 全靠否定排除"},
    3:{n:4,allowRel:false,minPos:1,maxPos:1,minNeg:3,minRel:0,maxRelDegree:0,label:"4人4物 · 肯定否定混合"},
    4:{n:4,allowRel:true, minPos:0,maxPos:1,minNeg:3,minRel:1,maxRelDegree:2,label:"4人4物 · 每题含比较线索"},
    5:{n:5,allowRel:true, minPos:0,maxPos:1,minNeg:4,minRel:2,maxRelDegree:2,label:"5人5物 · 至少2条比较线索"},
  };

  const isPos=c=>c.type==="pos";
  const isNegRel=c=>c.type==="neg"||c.type==="rel";
  const relationDegree=(clues,person)=>clues.filter(c=>c.type==="rel"&&(c.p===person||c.q===person)).length;
  const canAddClue=(clues,clue,cfg)=>clue.type!=="rel"||(
    relationDegree(clues,clue.p)<cfg.maxRelDegree&&relationDegree(clues,clue.q)<cfg.maxRelDegree
  );

  // ---- 人类排除法求解器（页面分步演示 & 出题可解性门槛都用它）----
  function eliminationSolve(n,clues){
    const grid=Array.from({length:n},()=>Array(n).fill(null));
    let rounds=0;
    function setNo(p,i){ if(grid[p][i]===null) grid[p][i]=false; }
    function setYes(p,i){
      if(grid[p][i]===true) return;
      grid[p][i]=true;
      for(let k=0;k<n;k++){ if(k!==i) setNo(p,k); if(k!==p) setNo(k,i); }
    }
    for(const c of clues){
      if(c.type==="pos") setYes(c.p,c.i);
      else if(c.type==="neg") setNo(c.p,c.i);
    }
    let changed=true, guard=0;
    while(changed && guard++<300){
      changed=false; rounds++;
      for(let clueIndex=0;clueIndex<clues.length;clueIndex++){
        const c=clues[clueIndex];
        if(c.type!=="rel") continue;
        const lo=c.cmp==="less"?c.p:c.q;
        const hi=c.cmp==="less"?c.q:c.p;
        let hiMax=-1, loMin=n;
        for(let v=0;v<n;v++){
          if(grid[hi][v]!==false){ if(v>hiMax) hiMax=v; }
          if(grid[lo][v]!==false){ if(v<loMin) loMin=v; }
        }
        for(let v=0;v<n;v++){
          if(grid[lo][v]===null && v>=hiMax){ grid[lo][v]=false; changed=true; }
          if(grid[hi][v]===null && v<=loMin){ grid[hi][v]=false; changed=true; }
        }
      }
      for(let p=0;p<n;p++){
        if(grid[p].includes(true)) continue;
        const cand=[]; for(let i=0;i<n;i++) if(grid[p][i]!==false) cand.push(i);
        if(cand.length===1){ setYes(p,cand[0]); changed=true; }
      }
      for(let i=0;i<n;i++){
        let done=false; for(let p=0;p<n;p++) if(grid[p][i]===true){done=true;break;}
        if(done) continue;
        const cand=[]; for(let p=0;p<n;p++) if(grid[p][i]!==false) cand.push(p);
        if(cand.length===1){ setYes(cand[0],i); changed=true; }
      }
    }
    const sol=Array(n).fill(-1); let complete=true;
    for(let p=0;p<n;p++){
      let c=0; for(let i=0;i<n;i++) if(grid[p][i]===true){sol[p]=i;c++;}
      if(c!==1) complete=false;
    }
    return {solved:complete,rounds,sol};
  }

  function makePuzzle(level,rnd){
    const cfg=LEVELS[level]; const n=cfg.n;
    for(let attempt=0;attempt<60;attempt++){
      const solution=randomSolution(n,rnd);
      const pool=buildCluePool(n,solution,cfg.allowRel);
      const posPool=shuffle(pool.filter(isPos),rnd);
      const negPool=shuffle(pool.filter(c=>c.type==="neg"),rnd);
      const relPool=shuffle(pool.filter(c=>c.type==="rel"),rnd);
      const chosen=[];
      const nPos=Math.min(cfg.maxPos,posPool.length);
      for(let k=0;k<nPos;k++) chosen.push(posPool[k]);
      const requiredRels=[];
      for(const clue of relPool){
        if(requiredRels.length>=cfg.minRel) break;
        if(!canAddClue(chosen,clue,cfg)) continue;
        chosen.push(clue);requiredRels.push(clue);
      }
      if(requiredRels.length<cfg.minRel) continue;
      const requiredPlainNeg=Math.max(0,cfg.minNeg-cfg.minRel);
      for(let k=0;k<Math.min(requiredPlainNeg,negPool.length);k++) chosen.push(negPool[k]);
      const otherPool=shuffle(negPool.slice(requiredPlainNeg).concat(relPool.filter(c=>!requiredRels.includes(c))),rnd);
      let idx=0;
      while(countSolutions(n,chosen,2).count>1 && idx<otherPool.length){
        const candidate=otherPool[idx++];
        if(canAddClue(chosen,candidate,cfg)) chosen.push(candidate);
      }
      if(countSolutions(n,chosen,2).count!==1) continue;

      function tryDrop(pred){
        for(let k=chosen.length-1;k>=0;k--){
          if(!pred(chosen[k])) continue;
          const left=chosen.filter((_,j)=>j!==k);
          const negRelLeft=left.filter(isNegRel).length;
          const posLeft=left.filter(isPos).length;
          const relLeft=left.filter(c=>c.type==="rel").length;
          if(isNegRel(chosen[k]) && negRelLeft<cfg.minNeg) continue;
          if(isPos(chosen[k]) && posLeft<cfg.minPos) continue;
          if(chosen[k].type==="rel" && relLeft<cfg.minRel) continue;
          const trial=chosen.slice(0,k).concat(chosen.slice(k+1));
          if(countSolutions(n,trial,2).count===1) chosen.splice(k,1);
        }
      }
      tryDrop(isPos); tryDrop(isNegRel);

      const negRelCount=chosen.filter(isNegRel).length;
      const posCount=chosen.filter(isPos).length;
      const relOnlyCount=chosen.filter(c=>c.type==="rel").length;
      if(negRelCount>=cfg.minNeg && posCount>=cfg.minPos && posCount<=cfg.maxPos &&
         relOnlyCount>=cfg.minRel &&
         countSolutions(n,chosen,2).count===1 && eliminationSolve(n,chosen).solved){
        shuffle(chosen,rnd);
        return {n,solution,clues:chosen,level};
      }
    }
    // 兜底：死守 唯一解 + 可排除法解出
    for(let attempt=0;attempt<200;attempt++){
      const solution=randomSolution(n,rnd);
      const pool=buildCluePool(n,solution,cfg.allowRel);
      const otherPool=shuffle(pool.filter(isNegRel),rnd);
      const posPool=shuffle(pool.filter(isPos),rnd);
      const chosen=[]; let idx=0;
      while(countSolutions(n,chosen,2).count>1 && idx<otherPool.length){
        const candidate=otherPool[idx++];
        if(canAddClue(chosen,candidate,cfg)) chosen.push(candidate);
      }
      let pk=0;
      while((countSolutions(n,chosen,2).count>1 || !eliminationSolve(n,chosen).solved) && pk<posPool.length) chosen.push(posPool[pk++]);
      if(countSolutions(n,chosen,2).count===1 && eliminationSolve(n,chosen).solved){
        shuffle(chosen,rnd);
        return {n,solution,clues:chosen,level,_fallback:true};
      }
    }
    const solution=randomSolution(n,rnd);
    const clues=[]; for(let p=0;p<n;p++) clues.push({type:"pos",p,i:solution[p]});
    shuffle(clues,rnd);
    return {n,solution,clues,level,_fallback:true};
  }

  /* ============================================================
     ★★★ 内容层 —— 把抽象的 人×物 穿上主题外衣 ★★★
     每关一组主题池；rel 需要“有序物域”，故这些主题的 items
     天然有序（座位/名次/楼层/个数…），"比…靠前/大/小" 才讲得通。
     物的下标 0..n-1 = 有序域上的位置（0 最小/最靠前）。
     ============================================================ */

  // 名字池（按需取前 n 个，随机洗牌避免固定搭配）
  const NAME_POOL = ["小红","小明","小刚","丁丁","乐乐","可可","阿力","果果","天天","米米","豆豆","朵朵"];

  // 有序主题：items 从“小/前”到“大/后”排列，relText(a,b) 描述 a 的位置 < b 的位置
  const THEMES = [
    {
      key:"seat",
      name:"排座位",
      unit(n){ return { items: Array.from({length:n},(_,i)=>`第${i+1}排`),
        verb:"坐", scene:(names,items)=>`${names.join("、")} ${n}个小朋友坐在前${n}排，一人一排。他们各坐哪一排？`,
        pos:(a,b)=>`<b class="pos">${a}</b>坐<b class="pos">${b}</b>。`,
        neg:(a,b)=>`<b class="neg">${a}</b>不坐<b class="neg">${b}</b>。`,
        rel:(a,b)=>`<b class="rel">${a}</b>坐得比<b class="rel">${b}</b>更靠前。` }; }
    },
    {
      key:"rank",
      name:"比名次",
      unit(n){ return { items: Array.from({length:n},(_,i)=>`第${i+1}名`),
        verb:"得", scene:(names)=>`跑步比赛，${names.join("、")} 分获前${n}名，没有并列。谁是第几名？`,
        pos:(a,b)=>`<b class="pos">${a}</b>是<b class="pos">${b}</b>。`,
        neg:(a,b)=>`<b class="neg">${a}</b>不是<b class="neg">${b}</b>。`,
        rel:(a,b)=>`<b class="rel">${a}</b>的名次比<b class="rel">${b}</b>更靠前（更快）。` }; }
    },
    {
      key:"floor",
      name:"住几楼",
      unit(n){ return { items: Array.from({length:n},(_,i)=>`${i+1}楼`),
        verb:"住", scene:(names)=>`一栋${n}层小楼，${names.join("、")} 各住一层。谁住几楼？`,
        pos:(a,b)=>`<b class="pos">${a}</b>住<b class="pos">${b}</b>。`,
        neg:(a,b)=>`<b class="neg">${a}</b>不住<b class="neg">${b}</b>。`,
        rel:(a,b)=>`<b class="rel">${a}</b>住得比<b class="rel">${b}</b>更低。` }; }
    },
    {
      key:"candy",
      name:"数糖果",
      unit(n){
        // n 个互不相同的糖果数（升序），下标即“第几少”
        const counts = Array.from({length:n},(_,i)=>(i+2)); // 2,3,4,...（都不同）
        return { items: counts.map(c=>`${c}颗`),
        verb:"有", scene:(names)=>`${names.join("、")} 每人分到的糖果颗数都不一样。谁有几颗？`,
        pos:(a,b)=>`<b class="pos">${a}</b>有<b class="pos">${b}</b>糖。`,
        neg:(a,b)=>`<b class="neg">${a}</b>不是<b class="neg">${b}</b>糖。`,
        rel:(a,b)=>`<b class="rel">${a}</b>的糖比<b class="rel">${b}</b>更少。` }; }
    },
  ];

  // 非有序主题（只在“无 rel”的关卡用，题材更活泼）
  const THEMES_NOMINAL = [
    {
      key:"book", name:"分书",
      unit(n){ const pool=["语文","数学","品德","科学","美术"]; const items=pool.slice(0,n).map(x=>x+"书");
        return { items, verb:"拿", scene:(names)=>`${names.join("、")} 每人拿一本不同的书。谁拿哪本？`,
          pos:(a,b)=>`<b class="pos">${a}</b>拿<b class="pos">${b}</b>。`,
          neg:(a,b)=>`<b class="neg">${a}</b>不拿<b class="neg">${b}</b>。` }; }
    },
    {
      key:"fruit", name:"选水果",
      unit(n){ const pool=["苹果","香蕉","橘子","葡萄","西瓜"]; const items=pool.slice(0,n);
        return { items, verb:"选", scene:(names)=>`${names.join("、")} 每人挑一种不同的水果。谁选了什么？`,
          pos:(a,b)=>`<b class="pos">${a}</b>选<b class="pos">${b}</b>。`,
          neg:(a,b)=>`<b class="neg">${a}</b>不选<b class="neg">${b}</b>。` }; }
    },
    {
      key:"pet", name:"养宠物",
      unit(n){ const pool=["小猫","小狗","小兔","金鱼","小鸟"]; const items=pool.slice(0,n);
        return { items, verb:"养", scene:(names)=>`${names.join("、")} 每人养一只不同的小宠物。谁养谁？`,
          pos:(a,b)=>`<b class="pos">${a}</b>养<b class="pos">${b}</b>。`,
          neg:(a,b)=>`<b class="neg">${a}</b>不养<b class="neg">${b}</b>。` }; }
    },
    {
      key:"color", name:"涂颜色",
      unit(n){ const pool=["红色","黄色","蓝色","绿色","紫色"]; const items=pool.slice(0,n);
        return { items, verb:"涂", scene:(names)=>`${names.join("、")} 每人用一种不同的颜色。谁用什么颜色？`,
          pos:(a,b)=>`<b class="pos">${a}</b>用<b class="pos">${b}</b>。`,
          neg:(a,b)=>`<b class="neg">${a}</b>不用<b class="neg">${b}</b>。` }; }
    },
  ];

  const LV_NAMES = ["","第一关","第二关","第三关","第四关","第五关"];
  const LV_DESCS = {
    1:"3×3 · 一条肯定线索带你学会“确定一个，同行同列都排除”。",
    2:"3×3 · 没有直接答案，只能从三条否定线索里找出剩下的可能。",
    3:"4×4 · 肯定与否定混合，开始出现连续两步以上的排除。",
    4:"4×4 · 每题都有“更前、更低、更少”一类比较线索。",
    5:"5×5 · 至少两条比较线索交织，需要跨行跨列连续推理。",
  };

  /* ============================================================
     状态
     ============================================================ */
  let level = 1;
  let puzzle = null;       // 当前题（含抽象 solution/clues + 主题文案）
  let cells = [];          // cells[p][i] = null/true/false（玩家表）
  let revealed = false;    // 是否已展示答案（金色）
  let activeMode = "no";
  let moves = 0;
  let hintsUsed = 0;
  let guidedSteps = 0;
  let hintDepth = 0;
  let hintStepKey = "";
  let history = [];
  const PROGRESS_KEY = "math-viz-logic-progress-v2";

  function emptyScore(){ return {1:{solved:0,streak:0},2:{solved:0,streak:0},3:{solved:0,streak:0},4:{solved:0,streak:0},5:{solved:0,streak:0}}; }
  function loadScore(){
    try{
      const saved=JSON.parse(localStorage.getItem(PROGRESS_KEY)||"null");
      return saved && saved.score ? Object.assign(emptyScore(),saved.score) : emptyScore();
    }catch(_error){ return emptyScore(); }
  }
  const scoreByLevel = loadScore();
  const clearedLevels = new Set(Object.keys(scoreByLevel).filter(key=>scoreByLevel[key].solved>0).map(Number));
  function saveScore(){
    try{ localStorage.setItem(PROGRESS_KEY,JSON.stringify({score:scoreByLevel})); }catch(_error){}
  }

  /* ============================================================
     出题：生成抽象题 → 套主题 → 生成展示用文案
     ============================================================ */
  function pickTheme(level){
    const cfg = LEVELS[level];
    const rnd = mulberry32((Math.random()*1e9)>>>0);
    // 有 rel 的关卡必须用“有序主题”；无 rel 的关卡两类都能用（偏活泼的 nominal）
    const src = cfg.allowRel ? THEMES : THEMES_NOMINAL.concat(THEMES);
    return src[Math.floor(rnd()*src.length)];
  }

  function newPuzzle(){
    const cfg = LEVELS[level];
    const rnd = mulberry32((Math.random()*4294967296)>>>0);
    const core = makePuzzle(level, rnd);      // {n, solution, clues}
    const n = core.n;

    const theme = pickTheme(level);
    const unit = theme.unit(n);
    const names = shuffle(NAME_POOL.slice(), rnd).slice(0, n);
    const items = unit.items.slice();

    // 生成每条线索的中文文案
    const clueTexts = core.clues.map(c=>{
      if(c.type==="pos") return unit.pos(names[c.p], items[c.i]);
      if(c.type==="neg") return unit.neg(names[c.p], items[c.i]);
      // rel: p 的物序号 < q 的物序号 → “p 比 q 更(小/前)”
      const lo = c.cmp==="less" ? c.p : c.q;
      const hi = c.cmp==="less" ? c.q : c.p;
      return unit.rel(names[lo], names[hi]);
    });

    puzzle = {
      n, solution: core.solution, clues: core.clues,
      names, items, verb: unit.verb,
      scene: unit.scene(names, items),
      clueTexts, theme: theme.key,
    };

    revealed = false;
    moves = 0;
    hintsUsed = 0;
    guidedSteps = 0;
    hintDepth = 0;
    hintStepKey = "";
    history = [];
    resetCells();
    buildScene();
    buildClues();
    buildGrid();
    $("banner").classList.remove("show");
    setControlsEnabled(true);
    setMode("no");
    $("clue-count").textContent = `${puzzle.clues.length} 条线索`;
    updateBoardProgress();
    updateHintButton();
    setHint(`先从最直接的一条线索开始，用 <b class="acc">× 排除</b> 不可能；只剩一个时再用 <b class="grn">✓ 确定</b>。`);
  }

  function resetCells(){ cells = Array.from({length:puzzle.n},()=>Array(puzzle.n).fill(null)); }

  /* ============================================================
     渲染
     ============================================================ */
  function buildScene(){ $("scene").innerHTML = puzzle.scene; }

  function buildClues(){
    const wrap = $("clues"); wrap.innerHTML = "";
    puzzle.clueTexts.forEach((tx,idx)=>{
      const clue=puzzle.clues[idx];
      const button = document.createElement("button");
      button.type="button";
      button.className = "clue";
      button.dataset.index=idx;
      button.dataset.kind=clue.type;
      button.innerHTML = `<span class="no">${idx+1}</span><span class="tx">${tx}</span><span class="clue-kind">${{pos:"确定",neg:"排除",rel:"比较"}[clue.type]}</span>`;
      button.addEventListener("click",()=>focusClue(idx,true));
      wrap.appendChild(button);
    });
  }

  function buildGrid(){
    const p = puzzle, n = p.n;
    let html = "<thead><tr><th class='corner'></th>";
    p.items.forEach(it => html += `<th class="colh">${it}</th>`);
    html += "</tr></thead><tbody>";
    for(let r=0;r<n;r++){
      html += `<tr><th class="rowh">${p.names[r]}</th>`;
      for(let c=0;c<n;c++) html += `<td><button type="button" class="cell" data-p="${r}" data-i="${c}" aria-label="${p.names[r]}与${p.items[c]}，未判断"><span class="mark"></span></button></td>`;
      html += "</tr>";
    }
    html += "</tbody>";
    $("grid").innerHTML = html;
    $("grid").querySelectorAll(".cell").forEach(el=>{
      el.addEventListener("click", ()=>{
        onCellClick(Number(el.dataset.p), Number(el.dataset.i));
      });
    });
  }

  function cellEl(p,i){ return $("grid").querySelector(`.cell[data-p="${p}"][data-i="${i}"]`); }

  function paintCell(p,i,{pulse=false}={}){
    const el = cellEl(p,i); if(!el) return;
    const v = cells[p][i]; const mark = el.querySelector(".mark");
    el.classList.remove("yes","no","on","answer");
    if(v===true){
      mark.textContent="✓";
      if(revealed && puzzle.solution[p]===i) el.classList.add("answer");
      else el.classList.add("yes");
      el.classList.add("on");
      el.setAttribute("aria-label",`${puzzle.names[p]}与${puzzle.items[i]}，已确定`);
    } else if(v===false){
      mark.textContent="✗"; el.classList.add("no","on");
      el.setAttribute("aria-label",`${puzzle.names[p]}与${puzzle.items[i]}，已排除`);
    } else {
      mark.textContent="";
      el.setAttribute("aria-label",`${puzzle.names[p]}与${puzzle.items[i]}，未判断`);
    }
    if(pulse){ el.classList.remove("hi"); void el.offsetWidth; el.classList.add("hi"); }
  }
  function paintAll(){ for(let p=0;p<puzzle.n;p++) for(let i=0;i<puzzle.n;i++) paintCell(p,i); }

  function applyConfirmationTo(table,p,i){
    table[p][i]=true;
    for(let k=0;k<puzzle.n;k++){
      if(k!==i) table[p][k]=false;
      if(k!==p) table[k][i]=false;
    }
  }
  function applyConfirmation(p,i){ applyConfirmationTo(cells,p,i); }

  function confirmedItem(table,p){ return table[p].findIndex(value=>value===true); }

  function findImmediateConflict(table){
    for(let idx=0;idx<puzzle.clues.length;idx++){
      const clue=puzzle.clues[idx];
      if(clue.type==="pos" && table[clue.p][clue.i]===false) return idx;
      if(clue.type==="neg" && table[clue.p][clue.i]===true) return idx;
      if(clue.type==="rel"){
        const left=confirmedItem(table,clue.p),right=confirmedItem(table,clue.q);
        if(left<0||right<0) continue;
        const valid=clue.cmp==="less" ? left<right : left>right;
        if(!valid) return idx;
      }
    }
    return -1;
  }

  function cluePlainText(idx){
    const node=document.createElement("span");
    node.innerHTML=puzzle.clueTexts[idx];
    return node.textContent.trim();
  }

  function onCellClick(p,i){
    if(revealed) return;
    $("banner").classList.remove("show");
    clearClueFocus();
    const next=cells.map(row=>row.slice());
    if(activeMode==="yes"){
      if(next[p][i]===true) next[p][i]=null;
      else applyConfirmationTo(next,p,i);
    }else{
      next[p][i] = next[p][i]===false ? null : false;
    }
    const conflictIdx=findImmediateConflict(next);
    if(conflictIdx>=0){
      focusClue(conflictIdx,false);
      flashClueByIndex(conflictIdx);
      const target=cellEl(p,i);
      if(target){
        target.classList.remove("conflict");void target.offsetWidth;target.classList.add("conflict");
        setTimeout(()=>target.classList.remove("conflict"),900);
      }
      setHint(`这个判断和第 <b class="acc">${conflictIdx+1}</b> 条线索冲突：${cluePlainText(conflictIdx)}` ,"warn");
      return;
    }
    pushHistory();
    cells=next;
    moves++;
    hintDepth=0;hintStepKey="";updateHintButton();
    paintAll();
    paintCell(p,i,{pulse:true});
    updateBoardProgress();
    liveHint();
  }

  function setMode(mode){
    activeMode=mode;
    document.querySelectorAll(".mode-btn").forEach(button=>button.classList.toggle("on",button.dataset.mode===mode));
    $("mode-status").textContent = mode==="no" ? "正在使用排除工具" : "确定后会自动排除同行同列";
  }

  function updateBoardProgress(){
    const confirmed=currentSol().filter(value=>value>=0).length;
    $("board-progress").textContent=`${confirmed} / ${puzzle.n} 已确定`;
  }

  function pushHistory(){ history.push(cells.map(row=>row.slice())); }

  function undoMove(){
    if(revealed||history.length===0){setHint(`现在没有可以撤销的标记。`);return;}
    cells=history.pop();
    moves=Math.max(0,moves-1);
    hintDepth=0;hintStepKey="";
    clearClueFocus();paintAll();updateBoardProgress();updateHintButton();liveHint();
  }

  function gridComplete(){
    const n=puzzle.n;
    for(let p=0;p<n;p++){ let c=0; for(let i=0;i<n;i++) if(cells[p][i]===true) c++; if(c!==1) return false; }
    for(let i=0;i<n;i++){ let c=0; for(let p=0;p<n;p++) if(cells[p][i]===true) c++; if(c!==1) return false; }
    return true;
  }
  function currentSol(){
    const n=puzzle.n, s=Array(n).fill(-1);
    for(let p=0;p<n;p++) for(let i=0;i<n;i++) if(cells[p][i]===true) s[p]=i;
    return s;
  }
  function sameSol(a,b){ return a.length===b.length && a.every((v,k)=>v===b[k]); }

  function liveHint(){
    if(!gridComplete()){
      const filled = currentSol().filter(v=>v>=0).length;
      if(filled>0) setHint(`已经确定 <b class="grn">${filled}</b> 组对应。继续找哪一行或哪一列只剩一个没有被排除的位置。`);
      else setHint(`先用 <b class="acc">× 排除</b> 记录线索，再把唯一剩下的位置用 <b class="grn">✓ 确定</b>。`);
    } else {
      setHint(`每个人都确定了一个对应。现在检查答案，看看所有线索是否同时成立。`);
    }
  }

  /* ============================================================
     检查答案
     ============================================================ */
  function checkAnswer(){
    if(!gridComplete()){
      const missing=[];
      for(let p=0;p<puzzle.n;p++) if(!cells[p].includes(true)) missing.push(puzzle.names[p]);
      setHint(`还没有完成：<b class="acc">${missing.slice(0,2).join("、")}</b>${missing.length>2?"等人":""}还没确定对应。`, "warn");
      pulseUnsettled();
      return;
    }
    const s = currentSol();
    if(sameSol(s, puzzle.solution)){
      revealed = true; paintAll();
      onSolvedCorrectly();
    } else {
      // 每行每列都只剩一个✓了，但和线索对不上：指出被违反的那条
      const bad = puzzle.clues.find(c=>!checkClue(s,c));
      let why = "有条线索没满足，再对照检查一下。";
      if(bad){
        const idx = puzzle.clues.indexOf(bad);
        flashClueByIndex(idx);
        why = `第 <b class="acc">${idx+1}</b> 条线索没满足——按它再想想哪里圈错了。`;
      }
      const sc = scoreByLevel[level]; sc.streak = 0; saveScore(); renderScore();
      setHint(why, "warn");
    }
  }

  function onSolvedCorrectly(){
    const sc = scoreByLevel[level];
    sc.solved += 1;
    if(guidedSteps===0) sc.streak += 1; else sc.streak = 0;
    clearedLevels.add(level);
    saveScore();
    renderScore(); renderLevels();
    showBanner();
    const streakMsg = sc.streak>=2 ? `连对 <b class="grn">${sc.streak}</b> 题！` : ``;
    const guidedMsg = guidedSteps>0 ? `这题借助了 ${guidedSteps} 步示范，完成数照常记录，连对从下一题重新开始。` : "这题全部由你完成。";
    setHint(`推理正确。${guidedMsg}${streakMsg}`, "good");
  }

  // 脉冲提示"还没缩到一个✓"的行（0个或多个✓的人），引导继续排
  function pulseUnsettled(){
    const n=puzzle.n;
    for(let p=0;p<n;p++){
      let c=0; for(let i=0;i<n;i++) if(cells[p][i]===true) c++;
      if(c!==1){ const el=cellEl(p,0); if(el){ el.classList.remove("hi"); void el.offsetWidth; el.classList.add("hi"); } }
    }
  }

  /* ============================================================
     分步演示排除法（慢放 eliminationSolve 的推理过程）
     用一套“重演”记录：把每一步 set 记录下来慢放
     ============================================================ */
  function recordElimination(){
    const n=puzzle.n, clues=puzzle.clues;
    const grid=Array.from({length:n},()=>Array(n).fill(null));
    const steps=[];
    function setNo(p,i,reason,clueIndex=null){ if(grid[p][i]===null){ grid[p][i]=false; steps.push({p,i,val:false,reason,clueIndex}); } }
    function setYes(p,i,reason,clueIndex=null){
      if(grid[p][i]===true) return;
      grid[p][i]=true; steps.push({p,i,val:true,reason,clueIndex});
      for(let k=0;k<n;k++){
        if(k!==i) setNo(p,k,`${puzzle.names[p]}已经确定，同行其他位置可以排除`,clueIndex);
        if(k!==p) setNo(k,i,`${puzzle.items[i]}已经有人对应，同列其他位置可以排除`,clueIndex);
      }
    }
    clues.forEach((c,idx)=>{
      if(c.type==="pos") setYes(c.p,c.i,`第${idx+1}条线索直接确定这组对应`,idx);
      else if(c.type==="neg") setNo(c.p,c.i,`第${idx+1}条线索直接排除这组对应`,idx);
    });
    let changed=true, guard=0;
    while(changed && guard++<300){
      changed=false;
      for(const c of clues){
        if(c.type!=="rel") continue;
        const clueIndex=clues.indexOf(c);
        const lo=c.cmp==="less"?c.p:c.q, hi=c.cmp==="less"?c.q:c.p;
        let hiMax=-1, loMin=n;
        for(let v=0;v<n;v++){ if(grid[hi][v]!==false){if(v>hiMax)hiMax=v;} if(grid[lo][v]!==false){if(v<loMin)loMin=v;} }
        for(let v=0;v<n;v++){
          if(grid[lo][v]===null && v>=hiMax){ grid[lo][v]=false; steps.push({p:lo,i:v,val:false,reason:`第${clueIndex+1}条比较线索排除了这个边界位置`,clueIndex}); changed=true; }
          if(grid[hi][v]===null && v<=loMin){ grid[hi][v]=false; steps.push({p:hi,i:v,val:false,reason:`第${clueIndex+1}条比较线索排除了这个边界位置`,clueIndex}); changed=true; }
        }
      }
      for(let p=0;p<n;p++){
        if(grid[p].includes(true)) continue;
        const cand=[]; for(let i=0;i<n;i++) if(grid[p][i]!==false) cand.push(i);
        if(cand.length===1){ setYes(p,cand[0],`${puzzle.names[p]}只剩${puzzle.items[cand[0]]}没排除`); changed=true; }
      }
      for(let i=0;i<n;i++){
        let done=false; for(let p=0;p<n;p++) if(grid[p][i]===true){done=true;break;}
        if(done) continue;
        const cand=[]; for(let p=0;p<n;p++) if(grid[p][i]!==false) cand.push(p);
        if(cand.length===1){ setYes(cand[0],i,`${puzzle.items[i]}只剩${puzzle.names[cand[0]]}能对上`); changed=true; }
      }
    }
    const sol=Array(n).fill(-1);
    for(let p=0;p<n;p++) for(let i=0;i<n;i++) if(grid[p][i]===true) sol[p]=i;
    return {steps, sol};
  }

  function nextLogicalStep(){
    const {steps}=recordElimination();
    return steps.find(step=>cells[step.p][step.i]!==step.val) || null;
  }

  function updateHintButton(){ $("btn-hint").textContent=`提示 ${Math.min(hintDepth+1,3)}/3`; }

  function useHint(){
    if(revealed) return;
    const step=nextLogicalStep();
    if(!step){ setHint(`表格已经没有遗漏的标准排除步骤，可以检查答案了。`,"good");return; }
    const key=`${step.p}-${step.i}-${step.val}`;
    if(hintStepKey!==key){hintStepKey=key;hintDepth=0;}
    hintDepth=Math.min(3,hintDepth+1);
    hintsUsed++;
    const who=puzzle.names[step.p],what=puzzle.items[step.i];
    if(hintDepth===1){
      if(Number.isInteger(step.clueIndex)) focusClue(step.clueIndex,false);
      else highlightCell(step.p,step.i,"clue-row");
      setHint(Number.isInteger(step.clueIndex)
        ? `先重新读第 <b class="blue">${step.clueIndex+1}</b> 条线索，它能带来下一步。`
        : `看看 <b class="blue">${who}</b> 这一行：还有哪些位置没有被排除？`);
    }else if(hintDepth===2){
      highlightCell(step.p,step.i,"clue-target");
      setHint(`${step.reason}，所以这里应该${step.val?`确定 <b class="grn">${who}—${what}</b>`:`排除 <b class="acc">${who}—${what}</b>`}。`);
    }else{
      pushHistory();
      if(step.val) applyConfirmation(step.p,step.i); else cells[step.p][step.i]=false;
      guidedSteps++;
      paintAll();paintCell(step.p,step.i,{pulse:true});updateBoardProgress();
      setHint(`已示范这一步：${step.val?`确定 <b class="grn">${who}—${what}</b>`:`排除 <b class="acc">${who}—${what}</b>`}。下一步由你来。`,"good");
      hintDepth=0;hintStepKey="";
    }
    updateHintButton();
  }

  function clearClueFocus(){
    document.querySelectorAll(".clue").forEach(el=>el.classList.remove("focused","flash"));
    document.querySelectorAll(".cell").forEach(el=>el.classList.remove("clue-target","clue-row","conflict"));
  }

  function highlightCell(p,i,className){
    const el=cellEl(p,i);if(el) el.classList.add(className);
  }

  function focusClue(idx,announce){
    clearClueFocus();
    const clue=puzzle.clues[idx];
    const clueEl=$("clues").children[idx];
    if(clueEl) clueEl.classList.add("focused");
    if(clue.type==="pos"||clue.type==="neg") highlightCell(clue.p,clue.i,"clue-target");
    else{
      for(let i=0;i<puzzle.n;i++){
        highlightCell(clue.p,i,"clue-row");highlightCell(clue.q,i,"clue-row");
      }
    }
    if(announce) setHint(`已聚焦第 <b class="blue">${idx+1}</b> 条线索。把它能排除或确定的位置记到表格里。`);
  }

  function flashClueByIndex(idx){
    const el = $("clues").children[idx];
    if(el){ el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); setTimeout(()=>el.classList.remove("flash"), 900); }
  }

  /* ============================================================
     完成横幅
     ============================================================ */
  function showBanner(){
    const p = puzzle;
    const parts = p.names.map((who,idx)=>`<b class="gold">${who}</b>—${p.items[p.solution[idx]]}`);
    $("banner-big").textContent = "证据全部对上，推理成立";
    $("banner-text").innerHTML = `答案：${parts.join("，")}。`;
    $("banner-stats").textContent = `本题标记 ${moves} 次 · 提示 ${hintsUsed} 次 · 示范 ${guidedSteps} 步 · ${puzzle.clues.length} 条线索全部满足`;
    $("banner").classList.add("show");
  }

  /* ============================================================
     清空 / 控制
     ============================================================ */
  function clearBoard(silent){
    revealed=false;
    setControlsEnabled(true);
    moves=0;hintsUsed=0;guidedSteps=0;hintDepth=0;hintStepKey="";history=[];
    resetCells();paintAll();clearClueFocus();updateBoardProgress();updateHintButton();
    $("banner").classList.remove("show");
    if(!silent) setHint(`表格已清空。先选一条最直接的线索重新开始。`);
  }
  function setControlsEnabled(on){
    $("btn-check").disabled=!on; $("btn-hint").disabled=!on; $("btn-undo").disabled=!on; $("btn-clear").disabled=!on; $("btn-next").disabled=!on;
  }

  /* ============================================================
     关卡与计分 UI
     ============================================================ */
  function renderLevels(){
    const wrap=$("levels"); wrap.innerHTML="";
    for(let lv=1;lv<=5;lv++){
      const btn=document.createElement("button");
      btn.type="button";
      btn.innerHTML = `<span class="lv-n">第 ${lv} 关</span><span>${["","入门","进阶","连锁","比较","挑战"][lv]}</span>`;
      btn.setAttribute("aria-pressed",lv===level?"true":"false");
      if(lv===level) btn.classList.add("on");
      if(clearedLevels.has(lv)) btn.classList.add("done-badge");
      btn.addEventListener("click", ()=>switchLevel(lv));
      wrap.appendChild(btn);
    }
  }
  function renderScore(){
    const sc = scoreByLevel[level];
    $("sc-solved").textContent = sc.solved;
    $("sc-streak").textContent = sc.streak;
  }
  function renderLevelBar(){
    $("lv-num").textContent = level;
    $("lv-name").textContent = LV_NAMES[level];
    $("lv-desc").innerHTML = LV_DESCS[level];
  }

  function switchLevel(lv){
    if(lv===level && puzzle){ return; }
    level = lv;
    renderLevels(); renderLevelBar(); renderScore();
    newPuzzle();
  }

  /* ============================================================
     工具
     ============================================================ */
  function setHint(html, tone){
    const h=$("hint"); h.className="hint"+(tone?" "+tone:""); h.innerHTML=html;
  }

  /* ============================================================
     绑定 & 初始化
     ============================================================ */
  $("btn-check").addEventListener("click", checkAnswer);
  $("btn-hint").addEventListener("click", useHint);
  $("btn-undo").addEventListener("click",undoMove);
  $("btn-clear").addEventListener("click", ()=>clearBoard(false));
  $("btn-next").addEventListener("click", newPuzzle);
  $("mode-no").addEventListener("click",()=>setMode("no"));
  $("mode-yes").addEventListener("click",()=>setMode("yes"));

  // 暴露给（可选的）浏览器内自检
  window.__logic__ = { makePuzzle, countSolutions, eliminationSolve, recordElimination, LEVELS };

  renderLevels(); renderLevelBar(); renderScore();
  newPuzzle();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
