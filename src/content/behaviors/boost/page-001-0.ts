// @ts-nocheck
// 页面行为模块：从 boost/hub.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

(() => {
  "use strict";

  const LEVELS = [
    {
      id:"L1",
      title:"读题与直观整理",
      goal:"先能看懂题意、会分类、会画图、会从图里数。",
      topics:[
        t("分类整理","一年级"),
        t("分一分","一年级"),
        t("几和第几","一年级"),
        t("小方阵","一年级"),
        t("简单数阵","一年级"),
        t("数线段","一年级"),
        t("数方块","一年级"),
        t("图形的组合","一年级"),
        t("图形的分割","一年级"),
        t("搭配的学问","一年级"),
        t("图文算式","一年级"),
        t("比较长短","二年级"),
        t("数平面图形","二年级"),
        t("数立体图形","二年级"),
        t("切西瓜","二年级")
      ]
    },
    {
      id:"L2",
      title:"规律与基础计算",
      goal:"学会找规律、凑整、填数，处理简单算式变化。",
      topics:[
        t("速算与巧算","一年级"),
        t("和相等的式子","一年级"),
        t("巧填符号","一年级"),
        t("竖式谜","一年级"),
        t("找规律填数","一年级"),
        t("凑整求和","二年级"),
        t("减法的巧算","二年级"),
        t("高斯求和","二年级"),
        t("填符号","二年级"),
        t("巧填竖式","二年级"),
        t("数阵图","二年级","三年级"),
        t("按规律画图","二年级"),
        t("按规律填数","二年级"),
        t("计算时间的学问","二年级"),
        t("加法中的巧算","三年级"),
        t("减法中的巧算","三年级"),
        t("配对求和","三年级"),
        t("乘法中的巧算","三年级"),
        t("除法中的巧算","三年级"),
        t("数字谜","三年级"),
        t("填运算符号","三年级"),
        t("巧算加减法","四年级"),
        t("巧算乘除法","四年级"),
        t("巧算24点","四年级"),
        t("算式谜","四年级"),
        t("等差数列求和","四年级"),
        t("定义新运算","四年级"),
        t("找规律","四年级"),
        t("小数加减法巧算","五年级"),
        t("小数乘除法巧算","五年级"),
        t("数阵中的规律","五年级"),
        t("分数的巧算","六年级"),
        t("估算","六年级"),
        t("较复杂定义新运算","六年级")
      ]
    },
    {
      id:"L3",
      title:"基础应用题模型",
      goal:"建立常见文字题模型：移多补少、和差倍、年龄、植树、排队、上楼梯等。",
      topics:[
        t("移多补少","一年级","二年级"),
        t("小推理","一年级"),
        t("年龄问题","一年级","二年级","三年级"),
        t("植树问题","一年级","二年级","三年级","四年级"),
        t("简单移位","二年级"),
        t("和倍问题","二年级","三年级"),
        t("和差问题","二年级","三年级"),
        t("分类列举","二年级"),
        t("一树多用","二年级"),
        t("锯木头和上楼梯问题","二年级"),
        t("排队的学问","二年级"),
        t("倍的认识","二年级"),
        t("鸡兔同笼",["二年级","鸡兔同笼"],["四年级","鸡兔同笼问题"],["五年级","鸡兔同笼问题"],"先会图文算式、倍的认识，再用假设法进入鸡兔同笼。"),
        t("等量代换的妙用","三年级"),
        t("上楼梯与锯木头","三年级"),
        t("倍数问题","三年级"),
        t("差倍问题","三年级"),
        t("平均数问题","三年级","五年级"),
        t("重叠问题","三年级","四年级"),
        t("“假设”解题","三年级"),
        t("“枚举”解题","三年级"),
        t("“对应消去”解题","三年级"),
        t("较复杂的和倍问题","四年级"),
        t("较复杂的差倍问题","四年级"),
        t("较复杂的和差问题","四年级"),
        t("较复杂的年龄问题","四年级"),
        t("还原问题","四年级"),
        t("方阵问题","四年级"),
        t("盈亏问题","四年级","五年级"),
        t("简单的逻辑推理","四年级"),
        t("方程问题","五年级"),
        t("列方程解应用题","五年级"),
        t("推理问题","五年级"),
        t("较复杂列方程解应用题","六年级"),
        t("较复杂的平均数问题","六年级")
      ]
    },
    {
      id:"L4",
      title:"图形与空间",
      goal:"从数图形过渡到周长、面积、体积、圆和立体图形。",
      topics:[
        t("巧求周长","三年级","四年级"),
        t("巧求面积","三年级","四年级"),
        t("巧数图形","三年级"),
        t("巧切西瓜","三年级"),
        t("最短路线","三年级"),
        t("图形的计数","四年级"),
        t("多边形内角和","五年级"),
        t("三角形的面积","五年级"),
        t("组合图形的面积","五年级"),
        t("长方体与正方体的表面积","五年级"),
        t("求不规则物体的体积","五年级"),
        t("图形的变换问题","五年级"),
        t("角度的计算","六年级"),
        t("圆的周长","六年级"),
        t("圆与扇形的面积","六年级"),
        t("巧求弧长","六年级"),
        t("巧求组合图形面积","六年级"),
        t("圆柱","六年级"),
        t("圆锥","六年级")
      ]
    },
    {
      id:"L5",
      title:"行程、工程与变化量",
      goal:"处理动态关系：速度、时间、工作效率、水流、工程、变化量。",
      topics:[
        t("相遇问题","四年级"),
        t("追及问题","四年级"),
        t("列车过桥问题","四年级"),
        t("流水行船问题","四年级"),
        t("较复杂的相遇问题","五年级"),
        t("较复杂的追及问题","五年级"),
        t("流水乘船的问题","五年级"),
        t("工程问题","六年级"),
        t("水管问题","六年级"),
        t("“牛吃草”问题","六年级","先做工程问题、水管问题、较复杂的工程问题；它不是独立入口，适合放在本层靠后。"),
        t("较复杂的工程问题","六年级")
      ]
    },
    {
      id:"L6",
      title:"分数、比例与综合应用",
      goal:"处理分数、比例、浓度、商业数学等高抽象应用题。",
      topics:[
        t("有余数的除法","二年级"),
        t("巧比分数的大小","五年级"),
        t("单位分数","五年级"),
        t("分数的巧算","五年级"),
        t("分数应用题","六年级"),
        t("溶液与浓度","六年级","先做分数应用题、按比例分配、正反比例应用题。"),
        t("商业中的数学","六年级"),
        t("较复杂的分数应用题","六年级"),
        t("按比例分配","六年级"),
        t("正、反比例应用题","六年级")
      ]
    },
    {
      id:"L7",
      title:"计数、策略与逻辑综合",
      goal:"进入竞赛型思维：分类计数、包含排除、奇偶性、染色、策略与综合推理。",
      topics:[
        t("周期问题","五年级"),
        t("加法原理与乘法原理","五年级"),
        t("包含与排除原理","五年级","先做分类列举、枚举解题、重叠问题。"),
        t("取胜妙策","五年级"),
        t("奇偶性分析","六年级"),
        t("染色","六年级"),
        t("加法原理和乘法原理的综合应用","六年级"),
        t("包含与排除原理的综合应用","六年级","先做包含与排除原理，再进入综合应用。"),
        t("逻辑推理","六年级")
      ]
    }
  ];

  const TOPIC_PAGES = {
    "“牛吃草”问题":"cow-grazing-problems.html",
    "溶液与浓度":"solutions-and-concentration.html",
    "包含与排除原理":"inclusion-exclusion.html",
    "包含与排除原理的综合应用":"inclusion-exclusion.html",
    "鸡兔同笼":"chickens-and-rabbits.html",
    "鸡兔同笼问题":"chickens-and-rabbits.html",
    "工程问题":"work-problems.html",
    "水管问题":"pipe-problems.html",
    "较复杂的工程问题":"advanced-work-problems.html",
    "相遇问题":"meeting-problems.html",
    "较复杂的相遇问题":"meeting-problems.html",
    "追及问题":"pursuit-problems.html",
    "较复杂的追及问题":"pursuit-problems.html",
    "列车过桥问题":"train-crossing-bridge.html",
    "流水行船问题":"boat-and-river-problems.html",
    "流水乘船的问题":"boat-and-river-problems.html",
    "分数应用题":"fraction-word-problems.html",
    "商业中的数学":"business-math.html",
    "较复杂的分数应用题":"advanced-fraction-word-problems.html",
    "按比例分配":"proportional-allocation.html",
    "正、反比例应用题":"direct-inverse-proportion-problems.html",
    "周期问题":"periodicity-problems.html",
    "加法原理与乘法原理":"addition-and-multiplication-principles.html",
    "加法原理和乘法原理的综合应用":"addition-and-multiplication-principles.html",
    "取胜妙策":"winning-strategies.html",
    "奇偶性分析":"parity-analysis.html",
    "染色":"coloring-problems.html",
    "逻辑推理":"logic-reasoning.html",
    "巧求周长":"perimeter-shortcuts.html",
    "巧求面积":"area-shortcuts.html",
    "图形的计数":"counting-segments-and-shapes.html",
    "三角形的面积":"triangle-area.html",
    "组合图形的面积":"composite-shape-area.html",
    "和倍问题":"sum-multiple-problems.html",
    "较复杂的和倍问题":"sum-multiple-problems.html",
    "差倍问题":"difference-multiple-problems.html",
    "较复杂的差倍问题":"difference-multiple-problems.html",
    "和差问题":"sum-difference-problems.html",
    "较复杂的和差问题":"sum-difference-problems.html",
    "年龄问题":"age-problems.html",
    "较复杂的年龄问题":"age-problems.html",
    "植树问题":"tree-planting-problems.html",
    "分类整理":"classification-and-tallying.html",
    "分一分":"classification-and-tallying.html",
    "几和第几":"ordinal-and-cardinal.html",
    "小方阵":"square-formation-problems.html",
    "方阵问题":"square-formation-problems.html",
    "简单数阵":"number-array-puzzles.html",
    "数阵图":"number-array-puzzles.html",
    "数阵中的规律":"number-array-puzzles.html",
    "数方块":"counting-solid-blocks.html",
    "数立体图形":"counting-solid-blocks.html",
    "图形的组合":"shape-composition-and-splitting.html",
    "图形的分割":"shape-composition-and-splitting.html",
    "搭配的学问":"combination-problems.html",
    "图文算式":"picture-equations.html",
    "比较长短":"comparing-lengths.html",
    "切西瓜":"cutting-watermelon.html",
    "巧切西瓜":"cutting-watermelon.html",
    "数线段":"counting-segments-and-shapes.html",
    "数平面图形":"counting-segments-and-shapes.html",
    "巧数图形":"counting-segments-and-shapes.html",
    "速算与巧算":"addition-subtraction-shortcuts.html",
    "凑整求和":"addition-subtraction-shortcuts.html",
    "减法的巧算":"addition-subtraction-shortcuts.html",
    "加法中的巧算":"addition-subtraction-shortcuts.html",
    "减法中的巧算":"addition-subtraction-shortcuts.html",
    "巧算加减法":"addition-subtraction-shortcuts.html",
    "小数加减法巧算":"addition-subtraction-shortcuts.html",
    "乘法中的巧算":"multiplication-division-shortcuts.html",
    "除法中的巧算":"multiplication-division-shortcuts.html",
    "巧算乘除法":"multiplication-division-shortcuts.html",
    "小数乘除法巧算":"multiplication-division-shortcuts.html",
    "和相等的式子":"equal-sum-expressions.html",
    "巧填符号":"fill-operation-signs.html",
    "填符号":"fill-operation-signs.html",
    "填运算符号":"fill-operation-signs.html",
    "竖式谜":"vertical-arithmetic-puzzles.html",
    "巧填竖式":"vertical-arithmetic-puzzles.html",
    "找规律填数":"pattern-finding.html",
    "按规律画图":"pattern-finding.html",
    "按规律填数":"pattern-finding.html",
    "找规律":"pattern-finding.html",
    "高斯求和":"arithmetic-series-sum.html",
    "配对求和":"arithmetic-series-sum.html",
    "等差数列求和":"arithmetic-series-sum.html",
    "计算时间的学问":"time-calculation.html",
    "数字谜":"arithmetic-puzzles.html",
    "算式谜":"arithmetic-puzzles.html",
    "巧算24点":"make-24-game.html",
    "定义新运算":"new-operations.html",
    "较复杂定义新运算":"new-operations.html",
    "分数的巧算":"fraction-shortcuts.html",
    "巧比分数的大小":"fraction-shortcuts.html",
    "单位分数":"fraction-shortcuts.html",
    "估算":"estimation.html",
    "移多补少":"leveling-data.html",
    "简单移位":"simple-digit-shift.html",
    "分类列举":"casework-enumeration.html",
    "“枚举”解题":"casework-enumeration.html",
    "倍的认识":"multiple-problems.html",
    "倍数问题":"multiple-problems.html",
    "等量代换的妙用":"equal-substitution.html",
    "“对应消去”解题":"equal-substitution.html",
    "平均数问题":"average-problems.html",
    "较复杂的平均数问题":"average-problems.html",
    "重叠问题":"overlap-problems.html",
    "“假设”解题":"assumption-method.html",
    "还原问题":"reverse-problems.html",
    "盈亏问题":"surplus-deficit-problems.html",
    "方程问题":"equation-problems.html",
    "列方程解应用题":"equation-problems.html",
    "较复杂列方程解应用题":"equation-problems.html",
    "小推理":"logic-reasoning.html",
    "简单的逻辑推理":"logic-reasoning.html",
    "推理问题":"logic-reasoning.html",
    "一树多用":"tree-planting-problems.html",
    "锯木头和上楼梯问题":"tree-planting-problems.html",
    "上楼梯与锯木头":"tree-planting-problems.html",
    "排队的学问":"tree-planting-problems.html",
    "最短路线":"shortest-path.html",
    "多边形内角和":"polygon-angle-sum.html",
    "长方体与正方体的表面积":"cuboid-surface-area.html",
    "求不规则物体的体积":"irregular-volume.html",
    "图形的变换问题":"shape-transformations.html",
    "角度的计算":"angle-calculation.html",
    "圆的周长":"circumference-and-arc-length.html",
    "巧求弧长":"circumference-and-arc-length.html",
    "圆与扇形的面积":"circle-and-sector-area.html",
    "巧求组合图形面积":"circle-and-sector-area.html",
    "圆柱":"cylinder-and-cone.html",
    "圆锥":"cylinder-and-cone.html",
    "有余数的除法":"division-with-remainder.html",
  };

  function t(name, ...args){
    let gate = "";
    const sourceArgs = [];
    for(const arg of args){
      if(Array.isArray(arg)) sourceArgs.push(arg);
      else if(typeof arg === "string" && /先|不|适合|前置/.test(arg)) gate = arg;
      else sourceArgs.push([arg, name]);
    }
    return { name, gate, sources: sourceArgs.map(([grade, chapter]) => ({ grade, chapter })), studentVisible: !gate };
  }

  const tabs = document.getElementById("tabs");
  const root = document.getElementById("levels");
  const search = document.getElementById("search");
  const stat = document.getElementById("stat");
  const sourceCount = document.getElementById("sourceCount");
  const topicMode = document.getElementById("topicMode");
  const chapterMode = document.getElementById("chapterMode");
  let active = "all";
  let mode = "topics";

  function esc(s){
    return String(s).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;", "'":"&#39;" }[ch]));
  }

  function sourceTotal(){
    return LEVELS.flatMap(level => level.topics).reduce((sum, topic) => sum + topic.sources.length, 0);
  }

  function matchTopic(topic, q){
    if(!q) return true;
    const hay = [topic.name, topic.gate, ...topic.sources.map(s => `${s.grade}${s.chapter}`)].join(" ");
    return hay.toLowerCase().includes(q.toLowerCase());
  }

  function chaptersFor(level){
    return level.topics.flatMap(topic => topic.sources.map(source => ({
      name: source.chapter,
      parent: topic.name,
      grade: source.grade,
      gate: topic.gate
    })));
  }

  function matchChapter(chapter, q){
    if(!q) return true;
    return [chapter.name, chapter.parent, chapter.grade, chapter.gate].join(" ").toLowerCase().includes(q.toLowerCase());
  }

  function renderTabs(){
    tabs.innerHTML = [
      `<button class="tab ${active === "all" ? "active" : ""}" data-id="all">全部</button>`,
      ...LEVELS.map(level => `<button class="tab ${active === level.id ? "active" : ""}" data-id="${level.id}">${level.id}</button>`)
    ].join("");
    tabs.querySelectorAll(".tab").forEach(btn => {
      btn.addEventListener("click", () => {
        active = btn.dataset.id;
        render();
      });
    });
  }

  function renderTopic(topic){
    const href = TOPIC_PAGES[topic.name];
    const title = href ? `<a class="topic-title-link" href="${href}">${esc(topic.name)}</a>` : esc(topic.name);
    return `<article class="topic ${topic.gate ? "locked" : ""}">
      <div class="badges">
        <span class="badge">${topic.sources.length} 个来源</span>
        ${topic.gate ? `<span class="badge gate">有前置</span>` : `<span class="badge">可直接展示</span>`}
      </div>
      <h3>${title}</h3>
      ${topic.gate ? `<div class="gate-text">${esc(topic.gate)}</div>` : ""}
      ${href ? `<a class="open-topic" href="${href}" onclick="location.href=this.href;return false;">打开专题 →</a>` : ""}
      <div class="sources"><b>PDF 来源：</b>${topic.sources.map(s => `${esc(s.grade)} · ${esc(s.chapter)}`).join("；")}</div>
    </article>`;
  }

  function renderChapter(chapter){
    const href = TOPIC_PAGES[chapter.name] || TOPIC_PAGES[chapter.parent];
    const parent = chapter.parent !== chapter.name ? `<div class="gate-text">归入专题：${esc(chapter.parent)}</div>` : "";
    const title = href ? `<a class="topic-title-link" href="${href}">${esc(chapter.name)}</a>` : esc(chapter.name);
    return `<article class="topic ${chapter.gate ? "locked" : ""}">
      <div class="badges">
        <span class="badge">${esc(chapter.grade)}</span>
        ${chapter.gate ? `<span class="badge gate">有前置</span>` : `<span class="badge">PDF 原章节</span>`}
      </div>
      <h3>${title}</h3>
      ${parent}
      ${chapter.gate ? `<div class="gate-text">${esc(chapter.gate)}</div>` : ""}
      ${href ? `<a class="open-topic" href="${href}" onclick="location.href=this.href;return false;">打开专题 →</a>` : ""}
      <div class="sources"><b>PDF 来源：</b>${esc(chapter.grade)} · ${esc(chapter.name)}</div>
    </article>`;
  }

  function render(){
    renderTabs();
    topicMode.classList.toggle("active", mode === "topics");
    chapterMode.classList.toggle("active", mode === "chapters");
    const q = search.value.trim();
    const visibleLevels = LEVELS.filter(level => active === "all" || active === level.id).map(level => {
      if(mode === "chapters"){
        return { ...level, chapters: chaptersFor(level).filter(chapter => matchChapter(chapter, q)) };
      }
      return { ...level, topics: level.topics.filter(topic => matchTopic(topic, q)) };
    }).filter(level => mode === "chapters" ? level.chapters.length : level.topics.length);
    const itemCount = visibleLevels.reduce((sum, level) => sum + (mode === "chapters" ? level.chapters.length : level.topics.length), 0);
    stat.innerHTML = `显示 <b>${itemCount}</b> 个${mode === "chapters" ? "原始章节" : "专题"}`;
    sourceCount.textContent = sourceTotal();
    if(!visibleLevels.length){
      root.innerHTML = `<div class="empty">没有找到匹配的专题。换个关键词试试。</div>`;
      return;
    }
    root.innerHTML = visibleLevels.map(level => `<section class="level" id="${level.id}">
      <div class="level-head">
        <div>
          <div class="level-id">${level.id}</div>
          <h2>${esc(level.title)}</h2>
          <p class="goal">${esc(level.goal)}</p>
        </div>
        <div class="level-count">${mode === "chapters" ? level.chapters.length : level.topics.length} 个${mode === "chapters" ? "章节" : "专题"}</div>
      </div>
      <div class="topics">${mode === "chapters" ? level.chapters.map(renderChapter).join("") : level.topics.map(renderTopic).join("")}</div>
    </section>`).join("");
  }

  search.addEventListener("input", render);
  topicMode.addEventListener("click", () => { mode = "topics"; render(); });
  chapterMode.addEventListener("click", () => { mode = "chapters"; render(); });
  window.__BAGAO_LEVELS__ = LEVELS;
  render();
})();

// <<<PAGE_BEHAVIOR_END>>>
}
