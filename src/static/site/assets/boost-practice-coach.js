(() => {
  "use strict";
  const file = decodeURIComponent(location.pathname.split("/").pop() || "");
  const topic = (document.querySelector("h1")?.textContent || document.title).replace(/\s+/g, " ").trim();
  const clues = {
    "proportional-allocation.html":"先求总份数，再用总量÷总份数求每一份。",
    "inclusion-exclusion.html":"先相加，再减掉被重复计算的那一部分。",
    "multiple-problems.html":"把较小量看成1份，较大量就是若干个同样的份。",
    "comparing-lengths.html":"把起点对齐，只比较多出来或少掉的那一段。",
    "irregular-volume.html":"把不规则物体浸入水中，水面上升的体积就是物体体积。",
    "difference-multiple-problems.html":"差对应的是“倍数差”，先用差÷倍数差求1份。",
    "cuboid-surface-area.html":"先画展开图，标出哪些面相同，再分类计算。",
    "overlap-problems.html":"总长里少算或多算的，正是重叠部分造成的。",
    "combination-problems.html":"先固定第一类的一个选择，再有顺序地搭配第二类。",
    "arithmetic-series-sum.html":"首项和末项配成一对，每一对的和相同。",
    "equal-substitution.html":"找到两个式子里相同的量，用一个整体替换另一个整体。",
    "new-operations.html":"不要按旧运算猜，先把题目给的新规则完整代入。",
    "polygon-angle-sum.html":"从一个顶点向其他不相邻顶点连线，把多边形分成三角形。",
    "equation-problems.html":"先用一句话写出等量关系，再把未知量放进这个关系。",
    "square-formation-problems.html":"把每一行、每一列的和写在旁边，从限制最多的位置开始。",
    "casework-enumeration.html":"先定分类标准，再按顺序列出，列过的做标记。",
    "classification-and-tallying.html":"先看题目按什么属性分组，同一对象不能漏，也不要重复。",
    "fraction-shortcuts.html":"先观察分母是否能凑整、约分或裂项，再决定运算顺序。",
    "fraction-word-problems.html":"圈出单位“1”，题目中的分率一定是和它比较。",
    "advanced-fraction-word-problems.html":"单位“1”发生变化时分段画线段图，不要把两个分率直接混用。",
    "advanced-work-problems.html":"按人员或效率发生变化的时刻切段，每段单独算完成量。",
    "work-problems.html":"把整个工程看成1，先把完成时间换成工作效率。",
    "estimation.html":"先确定结果落在哪两个整十、整百或整千数之间。",
    "sum-multiple-problems.html":"把较小量看成1份，总和对应“1+倍数”份。",
    "sum-difference-problems.html":"画两条线段：先从总和里拿掉差，剩下的正好平均分。",
    "equal-sum-expressions.html":"从两边相同的加数或减数入手，同时消去相同部分。",
    "reverse-problems.html":"从最后结果倒着走，加变减、乘变除，顺序也要反过来。",
    "ordinal-and-cardinal.html":"不要凭印象数图形，按顶点、边数或大小分类做记录。",
    "time-calculation.html":"跨过整时的位置先分段，再把两段时间相加。",
    "chickens-and-rabbits.html":"先假设全是鸡：多出的腿每2条就说明有1只兔。",
    "addition-and-multiplication-principles.html":"分步完成用乘法，分类完成用加法；先判断是“并且”还是“或者”。",
    "assumption-method.html":"先作一个统一假设，再计算假设结果与真实结果的差。",
    "simple-digit-shift.html":"把移动前后总量写出来，找到不变的量再比较。",
    "angle-calculation.html":"先在图上标出已知角，利用平角、周角或对顶角逐个推出。",
    "counting-solid-blocks.html":"固定观察方向，按层数或小正方体露出的面分类统计。",
    "train-crossing-bridge.html":"列车完全通过时，车头走过的路程等于车长加桥长。",
    "boat-and-river-problems.html":"顺水速度=船速+水速，逆水速度=船速-水速。",
    "logic-reasoning.html":"把每条条件变成“能/不能”的标记，从唯一选择开始。",
    "age-problems.html":"年龄差永远不变；过几年或几年前，两个人都要一起变。",
    "cow-grazing-problems.html":"先用两种吃法求每天新长的草，再求原有草量。",
    "average-problems.html":"先求总量；平均数只是“总量平均分给每一份”。",
    "parity-analysis.html":"先只写奇偶：奇+奇=偶，奇+偶=奇，乘法再单独判断。",
    "area-shortcuts.html":"尝试平移、割补或添辅助线，把陌生图形变成熟悉图形。",
    "perimeter-shortcuts.html":"平移凹进去的边，看看能否拼成长方形的长和宽。",
    "make-24-game.html":"优先想24的因数对：1×24、2×12、3×8、4×6。",
    "multiplication-division-shortcuts.html":"观察能否凑整、拆因数或先约分，别急着从左算到右。",
    "addition-subtraction-shortcuts.html":"看哪些数靠近整十整百，先凑整，再把多加或少加的补回来。",
    "cutting-watermelon.html":"每切一刀先问最多增加几块，画出前3刀找增长规律。",
    "winning-strategies.html":"从较小局面倒推：哪些状态轮到谁都必输？",
    "coloring-problems.html":"按顶点、棱、面到边界的距离分类，不要逐个硬数。",
    "solutions-and-concentration.html":"始终追踪溶质质量；加水只改变溶液总量，不改变溶质。",
    "triangle-area.html":"先找对应的底和高，高必须垂直于所选的底。",
    "business-math.html":"先分清成本、售价和利润，百分率对应的基准量不能弄错。",
    "vertical-arithmetic-puzzles.html":"从个位开始，因为个位能直接告诉你进位或借位。",
    "number-array-puzzles.html":"先算所有位置的总和，再观察中心数被重复计算了几次。",
    "pipe-problems.html":"进水记为正、出水记为负，先求每分钟的净变化。",
    "arithmetic-puzzles.html":"从限制最强的一位开始试，特别留意进位和数字不能重复的条件。",
    "fill-operation-signs.html":"先估结果大小，再用乘除优先的规则缩小尝试范围。",
    "picture-equations.html":"同一种图形代表同一个数，先找只含一种图形的式子。",
    "shape-transformations.html":"逐步记录每次移动、旋转或翻转，不要只看最后图形。",
    "counting-segments-and-shapes.html":"先按大小分类，再按左到右顺序数，数过的图形做标记。",
    "shape-composition-and-splitting.html":"先写目标图形需要哪些边，再决定添加或移动哪一条。",
    "meeting-problems.html":"两人合走的总路程就是起点距离，先把速度相加。",
    "leveling-data.html":"总量不变，把多出的部分移给少的部分；移动量是相差量的一半。",
    "surplus-deficit-problems.html":"两种分法造成的总差，来自每份差和份数。",
    "division-with-remainder.html":"被除数=除数×商+余数，而且余数必须小于除数。",
    "circle-and-sector-area.html":"扇形占整圆的几分之几，面积就取圆面积的同样份数。",
    "circumference-and-arc-length.html":"弧长占整圆周长的比例，和圆心角占360°的比例相同。",
    "cylinder-and-cone.html":"先分清底面积和高；圆锥体积是同底等高圆柱的三分之一。",
    "pattern-finding.html":"先写相邻两项的差，再看差本身是否也有规律。",
    "direct-inverse-proportion-problems.html":"先判断两个量的比值不变还是乘积不变，再决定正比例或反比例。",
    "tree-planting-problems.html":"先判断两端是否栽树，再决定棵数比间隔数多1、少1或相等。",
    "periodicity-problems.html":"找出最短重复组，用总数除以周期长度看余数。",
    "pursuit-problems.html":"先求每分钟缩短的距离，也就是两人的速度差。",
    "composite-shape-area.html":"先决定用“分割相加”还是“补成大图形再相减”。",
    "shortest-path.html":"把弯折路线展开或对称，折线变直线时最短。"
  };
  if (!clues[file]) return;

  const modelTexts = [...document.querySelectorAll("#model .model-card, #model .card")]
    .map(el => el.textContent.replace(/^模型\s*/, "").trim()).filter(Boolean);
  const modelHint = modelTexts.slice(0, 2).join("；");
  const practice = document.querySelector("#practice .practice, #practice .grid");
  if (!practice) return;

  const style = document.createElement("style");
  style.textContent = `#practice .practice-card,#practice .card{position:relative}#practice .coach-toggle{margin-top:12px;border:1px solid var(--paper-line,var(--line));background:#fffaf1;color:var(--accent);font:inherit;font-size:0.9375rem;font-weight:950;padding:8px 11px;border-radius:8px;cursor:pointer}#practice .coach-steps{display:none;margin-top:10px;border-left:4px solid var(--green);padding:4px 0 4px 12px}#practice .coach-steps.open{display:block}.coach-step{margin:7px 0;color:var(--muted);font-size:0.9375rem;line-height:1.65}.coach-step b{display:inline;color:var(--green);margin:0}.practice-note{grid-column:1/-1;color:var(--muted);font-size:0.9375rem;padding:10px 12px;border-top:1px dashed var(--paper-line,var(--line))}`;
  document.head.appendChild(style);

  [...practice.querySelectorAll(".practice-card, .card")].forEach((card, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "coach-toggle";
    button.textContent = "不会做？先看提示 1";
    const steps = document.createElement("div");
    steps.className = "coach-steps";
    steps.innerHTML = `<p class="coach-step"><b>提示 1：</b>${clues[file]}</p><p class="coach-step"><b>提示 2：</b>${modelHint || "回到上面的动态演示，把题目数字换进去观察数量关系。"}</p><p class="coach-step"><b>核对：</b>把结果代回第 ${index + 1} 题，逐条检查题目条件是否全部满足；只满足一部分不算做完。</p>`;
    button.addEventListener("click", () => {
      const open = steps.classList.toggle("open");
      button.textContent = open ? "收起提示，自己再试一次" : "不会做？先看提示 1";
    });
    card.append(button, steps);
  });
  const note = document.createElement("p");
  note.className = "practice-note";
  note.textContent = `本页提示只讲“${topic}”的第一步，不直接替你完成计算。能把答案代回原题并解释为什么，才算真正做会。`;
  practice.appendChild(note);
})();
