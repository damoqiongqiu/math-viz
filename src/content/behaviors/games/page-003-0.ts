// @ts-nocheck
// 页面行为模块：从 games/hub.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(() => {
  "use strict";

  const DIRECTIONS = [
    { key:"逻辑", title:"逻辑推理", blurb:"读条件，排除不可能", tone:"accent" },
    { key:"空间", title:"空间想象", blurb:"翻转、折叠、补全遮挡", tone:"blue" },
    { key:"数感", title:"数字感觉", blurb:"拆数、估计、缩小范围", tone:"gold" },
    { key:"规律", title:"发现规律", blurb:"观察重复与变化", tone:"violet" },
    { key:"策略", title:"路径策略", blurb:"预判步骤与结果", tone:"green" },
  ];

  const GAMES = [
    {
      id:"logic-deduction",name:"逻辑推理",direction:"逻辑",mark:"逻",skill:"排除条件，锁定唯一对应",
      desc:"把“是、不是、比谁更……”变成表格里的确定和排除，一步步缩小可能。",
      href:"logic-reasoning.html",levels:5,minutes:6,proof:"唯一解",done:"2026-07-10"
    },
    {
      id:"sudoku",name:"数独",direction:"逻辑",mark:"九",skill:"扫描行列宫格，寻找唯一数字",
      desc:"从 4×4 到 9×9，在行、列和小宫格的限制里找到只能落在一个位置的数。",
      href:"sudoku.html",levels:5,minutes:8,proof:"唯一解",done:"2026-07-13"
    },
    {
      id:"kenken",name:"数学数独",direction:"逻辑",mark:"＋",skill:"同时处理不重复与运算限制",
      desc:"行列数字不能重复，每个粗线笼子还必须算出目标，把两类条件合在一起推。",
      href:"kenken.html",levels:5,minutes:10,proof:"唯一解",done:"2026-07-13"
    },
    {
      id:"count-cubes",name:"方块计数",direction:"空间",mark:"立",skill:"补出被遮挡的小方块",
      desc:"根据前后、上下和堆叠关系，在脑中补全看不见的部分，再数出总块数。",
      href:"block-counting.html",levels:5,minutes:5,proof:"唯一块数",done:"2026-07-10"
    },
    {
      id:"fold-cube",name:"展开图推演",direction:"空间",mark:"折",skill:"沿共边与补边关系，推演五类立体",
      desc:"直接点面、圈邻面、完成相对配对或拼出顶角，在可旋转模型里观察展开图如何变成立方体。",
      href:"folding-nets.html",levels:5,minutes:7,proof:"关系可验证",done:"2026-07-16"
    },
    {
      id:"target-24",name:"凑24点",direction:"数感",mark:"24",skill:"拆分目标，寻找运算组合",
      desc:"每个数字只用一次，用加减乘除和括号凑到目标，练习因数、拆数与逆向思考。",
      href:"make-24.html",levels:5,minutes:5,proof:"至少一解",done:"2026-07-13"
    },
    {
      id:"guess-number",name:"猜数字",direction:"数感",mark:"?",skill:"根据反馈不断缩小范围",
      desc:"每次只得到“大了”或“小了”，用中间数更快排除一半可能。",
      href:"guess-number.html",levels:5,minutes:3,proof:"范围确定",done:"2026-07-13"
    },
    {
      id:"find-pattern",name:"找规律",direction:"规律",mark:"序",skill:"观察变化，预测缺少的一项",
      desc:"从重复、等差、递推到隔项变化，先找证据，再判断空格里应该是什么。",
      href:"pattern.html",levels:5,minutes:5,proof:"下一项唯一",done:"2026-07-10"
    },
    {
      id:"one-stroke",name:"一笔画",direction:"策略",mark:"一",skill:"先判断起点，再规划整条路线",
      desc:"每条边只能走一次。先看奇点数量判断能否一笔画，再安排不走回头路的路线。",
      href:"euler-path.html",levels:5,minutes:5,proof:"路径验证",done:"2026-07-13"
    },
    {
      id:"sokoban",name:"推箱子",direction:"策略",mark:"箱",skill:"预判死角，倒推推动顺序",
      desc:"箱子只能推不能拉，要从目标位置倒着想，避开墙角和无法挽回的通道。",
      href:"sokoban.html",levels:12,minutes:8,proof:"关卡可解",done:"2026-07-13"
    },
  ];

  const PLANNED = {"逻辑":[],"空间":[],"数感":[],"规律":[],"策略":[]};
  const $ = id => document.getElementById(id);
  const LAST_KEY = "math-viz-training-last-game";
  let activeDirection = "全部";

  function countFor(direction){
    return direction === "全部" ? GAMES.length : GAMES.filter(game => game.direction === direction).length;
  }

  function remember(gameId){
    try{ localStorage.setItem(LAST_KEY, gameId); }catch(_error){}
  }

  function getLastGame(){
    try{
      const id = localStorage.getItem(LAST_KEY);
      return GAMES.find(game => game.id === id) || null;
    }catch(_error){ return null; }
  }

  function renderResume(){
    const previous = getLastGame();
    const game = previous || GAMES.find(item => item.id === "find-pattern");
    $("resumeKicker").textContent = previous ? "上次打开" : "今日训练建议";
    $("resumeTitle").textContent = previous ? `继续练：${game.name}` : "先从找规律热身";
    $("resumeDesc").textContent = previous
      ? `${game.skill}。回到熟悉的训练，先用一道题找回思路。`
      : "先观察变化，再说出自己的猜想。适合用一小题进入状态。";
    $("resumeAction").textContent = previous ? "继续训练" : "开始训练";
    $("resumeLink").href = game.href;
    $("resumeLink").dataset.gameId = game.id;
  }

  function renderFilters(){
    const items = [{key:"全部",title:"全部"},...DIRECTIONS];
    $("filters").innerHTML = items.map(item => `
      <button class="filter-btn" type="button" role="tab" data-direction="${item.key}"
        aria-selected="${item.key === activeDirection}">${item.title}<span class="count-mini">${countFor(item.key)}</span></button>
    `).join("");
  }

  function cardHTML(game,index){
    return `<a class="game-card" href="${game.href}" data-game-id="${game.id}" data-direction="${game.direction}" style="--i:${index}">
      <div class="card-top">
        <span class="game-mark" aria-hidden="true">${game.mark}</span>
        <div><div class="direction">${game.direction} · ${DIRECTIONS.find(dir => dir.key === game.direction).title}</div><h3>${game.name}</h3></div>
        <span class="card-arrow" aria-hidden="true">→</span>
      </div>
      <p class="train-action">${game.skill}</p>
      <p class="game-desc">${game.desc}</p>
      <div class="game-meta"><span>${game.levels} 档</span><span>约 ${game.minutes} 分钟</span><span>${game.proof}</span></div>
    </a>`;
  }

  function renderGames(){
    const visible = activeDirection === "全部" ? GAMES : GAMES.filter(game => game.direction === activeDirection);
    const direction = DIRECTIONS.find(item => item.key === activeDirection);
    $("libraryEyebrow").textContent = direction ? `${direction.key}训练` : "全部训练";
    $("libraryTitle").textContent = direction ? direction.blurb : "选择今天要练的思考动作";
    $("visibleCount").textContent = `共 ${visible.length} 个游戏`;
    $("gameGrid").innerHTML = visible.map(cardHTML).join("");
    $("empty").style.display = visible.length ? "none" : "block";
    $("gameGrid").querySelectorAll("a[data-game-id]").forEach(link => {
      link.addEventListener("click", () => remember(link.dataset.gameId));
    });
  }

  function selectDirection(direction){
    activeDirection = direction;
    renderFilters();
    renderGames();
    bindFilterEvents();
  }

  function bindFilterEvents(){
    $("filters").querySelectorAll("button[data-direction]").forEach(button => {
      button.addEventListener("click", () => selectDirection(button.dataset.direction));
    });
  }

  $("filters").addEventListener("keydown", event => {
    if(!["ArrowLeft","ArrowRight"].includes(event.key)) return;
    const buttons = [...$("filters").querySelectorAll("button[data-direction]")];
    const current = buttons.indexOf(document.activeElement);
    if(current < 0) return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = buttons[(current + step + buttons.length) % buttons.length];
    next.focus();next.click();
  });

  $("gameCount").textContent = GAMES.length;
  $("directionCount").textContent = new Set(GAMES.map(game => game.direction)).size;
  $("levelCount").textContent = GAMES.reduce((total,game) => total + game.levels,0);
  $("resumeLink").addEventListener("click", () => remember($("resumeLink").dataset.gameId));

  renderResume();
  renderFilters();
  renderGames();
  bindFilterEvents();

  window.__GAMES__ = GAMES;
  window.__DIRECTIONS__ = DIRECTIONS;
  window.__PLANNED__ = PLANNED;
  window.__TRAINING_HALL__ = { selectDirection, getLastGame };
})();

// <<<PAGE_BEHAVIOR_END>>>
}
