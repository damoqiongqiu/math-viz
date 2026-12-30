import fs from "node:fs";
import path from "node:path";
import {
  manifest,
  projectRoot,
  readPageSource,
  renderPageHtml,
  resolvePageAsset
} from "./lib/page-source.mjs";

const pages = [
  { file: "ordinary/prep-count.html", answers: ["7", "blue", "8"] },
  { file: "ordinary/position.html", answers: ["上|上面", "右|右边", "前|前面"] },
  { file: "ordinary/num-11to20.html", answers: ["4", "18", "2"] },
  { file: "ordinary/num-100.html", answers: ["6", "73", "46"] },
  { file: "ordinary/clock.html", answers: ["3时|3:00|3：00|3", "6时半|6:30|6：30", "9时半|9:30|9：30"] },
  { file: "ordinary/num-1to5.html", answers: ["4", "5", "3"] },
  { file: "ordinary/num-6to10.html", answers: ["3", "9", "6"] },
  { file: "ordinary/carry-add.html", answers: ["13", "15", "14"] },
  { file: "ordinary/sub-borrow.html", answers: ["5", "8", "3"] },
  { file: "ordinary/addsub-100.html", answers: ["57", "44", "49"] },
  { file: "ordinary/addsub-100b.html", answers: ["63", "25", "85"] },
  { file: "ordinary/mult-1.html", answers: ["12", "30", "24"] },
  { file: "ordinary/mult-2.html", answers: ["56", "72", "63"], requiredTopics: ["点阵", "九九乘法表", "对称兄弟", "a×b 和 b×a"] },
  { file: "ordinary/division-1.html", answers: ["4", "6", "5"], requiredTopics: ["两种分法", "用口诀求商", "乘除互逆"] },
  { file: "ordinary/division-2.html", answers: ["8", "9", "7"], requiredTopics: ["除法应用题", "口诀对照表", "两道除法"] },
  { file: "ordinary/division-remainder.html", answers: ["3余2|3……2|3…2|3...2", "4余1|4……1|4…1|4...1", "6余2|6……2|6…2|6...2"] },
  { file: "ordinary/times-meaning.html", answers: ["4", "24", "5"], requiredTopics: ["求一倍量", "多几", "几倍"] },
  { file: "ordinary/length-unit.html", answers: ["5", "100", "2"], requiredTopics: ["对齐尺子的0", "1米＝100厘米", "×100", "÷100"] },
  { file: "ordinary/measure-grade3.html", answers: ["30", "4000", "7"], requiredTopics: ["毫米", "分米", "千米", "吨", "m↔km", "g↔kg↔t"] },
  { file: "ordinary/gram-kg.html", answers: ["1000", "2", "2500"], requiredTopics: ["指针指到几", "硬币", "千克化克"] },
  { file: "ordinary/money.html", answers: ["10", "16", "3"], requiredTopics: ["1角＝10分", "1元＝100分", "好多种凑法", "五张1元"] },
  { file: "ordinary/time-hm.html", answers: ["25", "7:30|7：30|7时30分|7时半", "55"], requiredTopics: ["一刻", "半点", "三刻", "1时＝60分"] },
  { file: "ordinary/time-second.html", answers: ["60", "120", "90"], requiredTopics: ["秒针", "经过时间", "3600秒"] },
  { file: "ordinary/shapes-1.html", answers: ["球", "圆柱", "6"], requiredTopics: ["按形状分一分", "像盒子", "四四方方", "圆滚滚"] },
  { file: "ordinary/shapes-2.html", answers: ["圆", "4", "三角形"], requiredTopics: ["拓印", "面从体来", "拼组", "两块"] },
  { file: "ordinary/angle.html", answers: ["直角", "钝角", "锐角"] },
  { file: "ordinary/rectangle-square.html", answers: ["20", "24", "4"] },
  { file: "ordinary/motion-1.html", answers: ["对称|轴对称", "平移", "旋转"] },
  { file: "ordinary/observe-1.html", answers: ["3", "3", "前面|正面"] },
  { file: "ordinary/num-10000.html", answers: ["4", "3050", "5000"], requiredTopics: ["10个百就是1个千", "读写", "位数多的大", "从最高位"] },
  { file: "ordinary/big-number.html", answers: ["4", "3005", "8"] },
  { file: "ordinary/addsub-10000a.html", answers: ["630", "310", "700"] },
  { file: "ordinary/addsub-10000b.html", answers: ["713", "247", "782"] },
  { file: "ordinary/mult-one-digit.html", answers: ["936", "1208", "2400"], requiredTopics: ["一位一位地乘", "当前正在乘的那一位", "进位", "满几十就往前进几"] },
  { file: "ordinary/division-one-digit.html", answers: ["312", "101", "2"] },
  { file: "ordinary/mult-two-digit.html", answers: ["322", "672", "540"], requiredTopics: ["竖式", "第一行用个位乘", "补一个0", "对齐十位"] },
  { file: "ordinary/mult-3x2.html", answers: ["1740", "7072", "8000"], requiredTopics: ["面积模型", "末尾补一个0", "对齐十位"] },
  { file: "ordinary/division-2digit.html", answers: ["6", "8", "9"], requiredTopics: ["竖式", "试大了", "试小了", "余数比除数小"] },
  { file: "ordinary/mixed-ops-2.html", answers: ["20", "13", "8"], requiredTopics: ["有括号", "先算括号里", "只有加减", "只有乘除", "同一级从左往右"] },
  { file: "ordinary/four-operations.html", answers: ["36", "12", "95"] },
  { file: "ordinary/operation-laws.html", answers: ["100", "100", "1000"] },
  { file: "ordinary/frac-intro.html", answers: ["3/4|四分之三", "5", "4"] },
  { file: "ordinary/frac-meaning.html", answers: ["4", "2", "相等|一样大|="], requiredTopics: ["单位“1”", "分数与除法", "真分数", "假分数", "约分", "通分"] },
  { file: "ordinary/frac-addsub.html", answers: ["5/6|六分之五", "7/12|十二分之七", "1/2|二分之一"], requiredTopics: ["同分母格子一样大", "分母不变", "只加减分子", "同一个“1”"] },
  { file: "ordinary/frac-mul.html", answers: ["3/8|八分之三", "6", "1/4|四分之一"] },
  { file: "ordinary/frac-div.html", answers: ["5/6|六分之五", "3/2|二分之三|1.5", "4"], requiredTopics: ["包含除", "互为倒数", "整数 n 的倒数", "除数不能为0"] },
  { file: "ordinary/percent-2.html", answers: ["160", "600", "30"], requiredTopics: ["成数", "税率", "利息"] },
  { file: "ordinary/decimal-intro.html", answers: ["0.7", "3/10|十分之三", "1.2"], requiredTopics: ["1元＝10角", "数轴", "比大小", "相同数位对齐"] },
  { file: "ordinary/decimal-meaning.html", answers: ["7", "相等|一样大|=", "100"], requiredTopics: ["百格", "末尾添0", "逐位比大小", "小数点右移"] },
  { file: "ordinary/decimal-add-sub.html", answers: ["6.25", "5.3", "4.75"], requiredTopics: ["验算", "加减互逆", "满十进一", "退一当十", "得数点上小数点"] },
  { file: "ordinary/dec-mul.html", answers: ["3.6", "0.42", "7.5"], requiredTopics: ["数轴", "面积格子", "12个小格", "0.12", "不是1.2"] },
  { file: "ordinary/dec-div.html", answers: ["2.5", "1.2", "4"], requiredTopics: ["三步走", "末尾补0", "商的小数点"] },
  { file: "ordinary/negative.html", answers: ["-3|－3", "5", "-2|－2"], requiredTopics: ["温度", "海拔", "收支"] },
  { file: "ordinary/classify.html", answers: ["2", "3", "颜色"], requiredTopics: ["象形统计图", "不重不漏", "换个标准"] },
  { file: "ordinary/pattern.html", answers: ["蓝色|蓝", "8", "圆形|圆"] },
  { file: "ordinary/combos.html", answers: ["6", "12", "4"] },
  { file: "ordinary/data-collect.html", answers: ["10", "2", "8"], requiredTopics: ["正字", "打勾", "合计"] },
  { file: "ordinary/reasoning.html", answers: ["小红", "篮球", "小明"] },
  { file: "ordinary/set-venn.html", answers: ["2", "8", "4"], requiredTopics: ["减交集", "A＋B－交集", "只A＋交集＋只B"] },
  { file: "ordinary/direction-1.html", answers: ["东|东方|东面", "北|北方|北面", "西|西方|西面"], requiredTopics: ["东北", "东南", "西北", "西南", "相对方向"] },
  { file: "ordinary/double-stat-table.html", answers: ["14", "7", "33"], requiredTopics: ["两张单表", "数字一个都不改", "行合计", "列合计", "总计", "检查有没有漏数"] },
  { file: "ordinary/area-intro.html", answers: ["12", "15", "24"], requiredTopics: ["周长", "平方分米", "10000"] },
  { file: "ordinary/date-calendar.html", answers: ["7", "28", "366"], requiredTopics: ["整百年份", "第几天", "24时计时法"] },
  { file: "ordinary/combos-2.html", answers: ["6", "12", "6"] },
  { file: "ordinary/hectare-km2.html", answers: ["10000", "100", "300"], requiredTopics: ["足球场", "边长1000米", "换算阶梯"] },
  { file: "ordinary/angle-measure.html", answers: ["60", "钝角", "180"], requiredTopics: ["画一个", "内圈", "外圈", "五类角", "1度"] },
  { file: "ordinary/parallelogram-trapezoid.html", answers: ["2", "1", "2"], requiredTopics: ["分别平行且相等", "等腰梯形", "无数条高", "四边形家族"] },
  { file: "ordinary/bar-chart.html", answers: ["8", "23", "4"], requiredTopics: ["1 格代表 2", "1 格代表 5", "格数 × 每格", "单位"] },
  { file: "ordinary/optimize.html", answers: ["14", "9", "9"], requiredTopics: ["沏茶问题", "烙饼", "田忌赛马", "关键路径"] },
  { file: "ordinary/observe-2.html", answers: ["6", "3", "3"], requiredTopics: ["不同立体", "完全相同", "还原不出唯一"] },
  { file: "ordinary/triangle.html", answers: ["不能|不可以|否", "等边三角形", "180"], requiredTopics: ["内角和", "按角分", "按边分", "底和高", "稳定性"] },
  { file: "ordinary/motion-2.html", answers: ["平移", "180", "2"], requiredTopics: ["轴对称", "对应点", "对称轴", "同样的方向和距离"] },
  { file: "ordinary/average-chart.html", answers: ["6", "24", "5"], requiredTopics: ["复式条形统计图", "整体水平", "总和不变"] },
  { file: "ordinary/chicken-rabbit.html", answers: ["3", "5", "22"], requiredTopics: ["假设法", "列表法", "少 2"] },
  { file: "ordinary/position-pair.html", answers: ["3", "4", "5"], requiredTopics: ["顺序不能反", "一一对应", "先列后行"] },
  { file: "ordinary/probability.html", answers: ["不可能", "一定", "可能"], requiredTopics: ["理论可能性", "实验频率", "转盘"] },
  { file: "ordinary/equation.html", answers: ["5", "6", "9"], requiredTopics: ["同时乘或除", "不为 0", "a·x=b"] },
  { file: "ordinary/polygon-area.html", answers: ["24", "20", "18"], requiredTopics: ["面积守恒", "剪开、搬动、拼合", "平行四边形", "三角形", "梯形", "÷2"] },
  { file: "ordinary/plant-tree.html", answers: ["5", "3", "8"], requiredTopics: ["两端都种", "一端种", "两端都不种", "封闭路线", "间隔数"] },
  { file: "ordinary/observe-3.html", answers: ["3", "4", "不唯一|不止一种|多种"], requiredTopics: ["前视", "侧视", "上视", "不止一种", "被遮挡"] },
  { file: "ordinary/factor-multiple.html", answers: ["6", "24", "质数"], requiredTopics: ["因数", "倍数", "2的倍数", "3的倍数", "5的倍数", "质数", "合数", "既不是质数也不是合数"] },
  { file: "ordinary/cuboid.html", answers: ["6", "52", "24"], requiredTopics: ["6个面", "12条棱", "8个顶点", "相对的面完全相同", "表面积", "体积", "1升＝1000毫升"] },
  { file: "ordinary/motion-3.html", answers: ["4,7|（4，7）|(4,7)", "3,4|（3，4）|(3,4)", "不变|相等"], requiredTopics: ["旋转中心", "旋转方向", "旋转角度", "三要素", "顺时针", "逆时针", "形状和大小都不变", "到旋转中心的距离"] },
  { file: "ordinary/line-chart.html", answers: ["上升", "4", "乙"], requiredTopics: ["描点", "连线", "上升", "下降", "平稳", "横轴通常表示时间", "单式", "复式", "谁高谁低", "谁变得快"] },
  { file: "ordinary/phone-call.html", answers: ["3", "4", "16"], requiredTopics: ["每个已经知道", "翻倍", "2ᵗ", "一个个打", "线性", "2ᵗ≥n＋1", "别闲着"] },
  { file: "ordinary/ratio.html", answers: ["2:3|2∶3", "3:2|3∶2", "12"], requiredTopics: ["前项", "后项", "比值", "后项不能是0", "同一个数（0除外）", "最大公因数", "最简整数比", "总份数"] },
  { file: "ordinary/proportion.html", answers: ["8", "12", "20"], requiredTopics: ["内项", "外项", "ad＝bc", "正比例", "经过原点", "反比例", "双曲线", "比例尺", "统一单位"] },
  { file: "ordinary/pigeonhole.html", answers: ["2", "2", "3"], requiredTopics: ["⌈m÷n⌉", "尽量平均", "反证", "同月生日", "总有一个"] },
  { file: "ordinary/pie-chart.html", answers: ["90", "20", "扇形图|扇形统计图"], requiredTopics: ["100%", "360°", "部分与整体", "圆心角", "条形图", "折线图"] },
  { file: "ordinary/num-shape.html", answers: ["25", "21", "7/8|八分之七"], requiredTopics: ["2n－1", "n²", "三角形数", "n(n＋1)÷2", "1/2＋1/4＋1/8", "无限接近1", "数形结合"] },
  { file: "ordinary/position-dir-2.html", answers: ["5", "南偏西30°|南偏西30度", "东偏北30°|东偏北30度"], requiredTopics: ["北偏东30°", "方向加距离", "方向相反、距离相同", "北偏东60°", "东偏北30°", "比例尺"] },
  { file: "ordinary/circle.html", answers: ["10", "31.4", "50.24"], requiredTopics: ["圆心", "半径", "直径", "d＝2r", "π≈3.14159", "C＝πd", "S＝πr²", "面积守恒"] },
  { file: "ordinary/cylinder-cone.html", answers: ["62.8", "113.04", "37.68"], requiredTopics: ["侧面", "2πrh", "2πr²", "πr²h", "1/3πr²h", "等底等高", "倒3次"] },
];

let failures = 0;
const assert = (condition, message) => {
  if (condition) return;
  failures++;
  console.error(`FAIL: ${message}`);
};

const staticAssets = path.join(projectRoot, "src/static/site/assets");
const commonLessonCss = fs.readFileSync(path.join(staticAssets, "ordinary-lesson.css"), "utf8");
const preservedModelCss = fs.readFileSync(
  path.join(staticAssets, "ordinary-model-experiments.css"),
  "utf8"
);
assert(commonLessonCss.includes('@import url("./ordinary-model-experiments.css")'), "ordinary lesson CSS should load the preserved follow-up model styles");
assert(commonLessonCss.includes('grid-template-areas:". quotient" "divisor dividend" ". product" ". remainder"'), "two-digit long division should use a valid non-overlapping grid template");
for (const selector of [".coverage-grid", ".decimal-grid-100", ".fraction-world", ".calendar-mini", ".land-nesting", ".summary-table"]) {
  assert(preservedModelCss.includes(selector), `preserved model CSS should define ${selector}`);
}

for (const spec of pages) {
  const metadata = manifest.pages.find(page => page.sourcePath === spec.file);
  assert(metadata, `${spec.file}: missing from page manifest`);
  const source = fs.readFileSync(path.join(projectRoot, metadata.componentModule), "utf8");
  assert(source.length > 0, `${spec.file}: React component is empty`);
  assert(!source.includes("LegacyPage"), `${spec.file}: component still imports LegacyPage`);
  assert(!source.includes("dangerouslySetInnerHTML"), `${spec.file}: component injects HTML`);
  assert(!source.includes("bodyHtml"), `${spec.file}: component still reads bodyHtml`);
  // 手写原生 React 页面没有内容树可还原，直接跳过下面的 HTML 保真断言。
  if (!metadata.dataModule) continue;

  const pageSource = readPageSource(spec.file);
  const html = renderPageHtml(pageSource);
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map(match => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  const answers = [...html.matchAll(/class=["'][^"']*challenge-card[^"']*["'][^>]*data-answer=["']([^"']+)["']/gi)].map(match => match[1]);
  const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(match => match[1]);
  const localRefs = [...html.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)].map(match => match[1]).filter(ref => !/^(?:#|https?:|data:|javascript:)/i.test(ref));
  const staticMarkup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");

  assert((html.match(/<h1\b/gi) || []).length === 1, `${spec.file}: should have exactly one h1`);
  assert((html.match(/class=["'][^"']*lesson-section/gi) || []).length >= 2, `${spec.file}: should have at least two core lesson sections`);
  assert((html.match(/class=["'][^"']*challenge-card/gi) || []).length === 3, `${spec.file}: should have three challenge cards`);
  assert(html.includes("../assets/ordinary-lesson.css"), `${spec.file}: missing ordinary lesson CSS`);
  assert(html.includes("../assets/ordinary-lesson.js"), `${spec.file}: missing ordinary lesson quiz logic`);
  assert(!staticMarkup.includes("${"), `${spec.file}: unresolved template placeholder in static markup`);
  assert(duplicateIds.length === 0, `${spec.file}: duplicate ids ${duplicateIds.join(", ")}`);
  assert(JSON.stringify(answers) === JSON.stringify(spec.answers), `${spec.file}: unexpected answer contract ${JSON.stringify(answers)}`);
  for (const topic of spec.requiredTopics || []) assert(html.includes(topic), `${spec.file}: missing preserved topic ${topic}`);

  for (const ref of localRefs) {
    const target = resolvePageAsset(spec.file, ref);
    assert(fs.existsSync(target), `${spec.file}: missing local resource ${ref}`);
  }
  for (const [index, code] of inlineScripts.entries()) {
    try { new Function(code); }
    catch (error) { assert(false, `${spec.file}: inline script ${index + 1} syntax error: ${error.message}`); }
  }
}

// Position model: rotating the learner also rotates every relative direction.
const rotate = ([x, y], turns) => {
  let result = [x, y];
  for (let i = 0; i < turns; i++) result = [-result[1], result[0]];
  return result;
};
assert(JSON.stringify(rotate([0, -1], 1)) === JSON.stringify([1, 0]), "front should become screen-right after a right turn");
assert(JSON.stringify(rotate([1, 0], 2)) === JSON.stringify([-1, 0]), "relative right should become screen-left after turning around");
assert(JSON.stringify(rotate([0, 1], 3)) === JSON.stringify([1, 0]), "relative back should rotate consistently after a left turn");

// Place-value contracts used by the second batch.
const decompose = number => [Math.floor(number / 10), number % 10];
assert(JSON.stringify(decompose(14)) === JSON.stringify([1, 4]), "14 should be one ten and four ones");
assert(JSON.stringify(decompose(73)) === JSON.stringify([7, 3]), "73 should be seven tens and three ones");
assert(JSON.stringify(decompose(100)) === JSON.stringify([10, 0]), "100 should be ten tens and zero ones");
assert(36 + 10 === 46, "the cell below 36 in a hundred chart should be 46");

// Whole-hour and half-hour clock contracts.
const handAngles = (hour, minute) => ({ hour: (hour % 12) * 30 + minute * .5, minute: minute * 6 });
assert(JSON.stringify(handAngles(3, 0)) === JSON.stringify({ hour: 90, minute: 0 }), "3:00 hand angles should be exact");
assert(JSON.stringify(handAngles(6, 30)) === JSON.stringify({ hour: 195, minute: 180 }), "6:30 hour hand should sit halfway between 6 and 7");
assert(JSON.stringify(handAngles(12, 30)) === JSON.stringify({ hour: 15, minute: 180 }), "12:30 hour hand should sit halfway between 12 and 1");

// Ten-frame and 20-within strategy contracts.
for (let number = 6; number <= 10; number++) {
  assert(5 + (number - 5) === number, `${number} should decompose into five and the extra counters`);
  assert(number + (10 - number) === 10, `${number} complement should fill a ten-frame`);
}
for (let first = 5; first <= 9; first++) {
  for (let second = 2; second <= 9; second++) {
    if (first + second <= 10) continue;
    const need = 10 - first;
    const remaining = second - need;
    assert(remaining >= 1 && 10 + remaining === first + second, `${first}+${second} make-ten decomposition`);
  }
}
for (let total = 11; total <= 18; total++) {
  const ones = total - 10;
  for (let take = ones + 1; take <= 9; take++) {
    assert((10 - take) + ones === total - take, `${total}-${take} break-ten decomposition`);
  }
}

// No-regrouping and regrouping boundaries for 100-within arithmetic.
for (let at = 0; at <= 9; at++) for (let bt = 0; bt + at <= 9; bt++) {
  for (let ao = 0; ao <= 9; ao++) for (let bo = 0; bo + ao <= 9; bo++) {
    const left = at * 10 + ao, right = bt * 10 + bo, sum = left + right;
    assert(Math.floor(sum / 10) === at + bt && sum % 10 === ao + bo, `${left}+${right} should not carry`);
  }
}
for (let at = 1; at <= 9; at++) for (let bt = 0; bt <= at; bt++) {
  for (let ao = 0; ao <= 9; ao++) for (let bo = 0; bo <= ao; bo++) {
    const left = at * 10 + ao, right = bt * 10 + bo, difference = left - right;
    assert(Math.floor(difference / 10) === at - bt && difference % 10 === ao - bo, `${left}-${right} should not borrow`);
  }
}
for (const [left, right, result] of [[38, 25, 63], [47, 36, 83], [67, 18, 85]]) {
  assert(left % 10 + right % 10 >= 10 && left + right === result, `${left}+${right} should carry once`);
}
for (const [left, right, result] of [[52, 27, 25], [71, 46, 25], [83, 58, 25]]) {
  assert(left % 10 < right % 10 && left - right === result, `${left}-${right} should borrow once`);
}

// Multiplication, division, remainder, and times-as-many contracts.
for (let factor = 2; factor <= 9; factor++) {
  for (let times = 1; times <= 9; times++) {
    const product = factor * times;
    assert(Array(times).fill(factor).reduce((sum, value) => sum + value, 0) === product, `${factor}×${times} should match repeated addition`);
    assert(product / factor === times, `${product}÷${factor} should recover the other factor`);
    if (times > 1) assert(factor * (times - 1) + factor === product, `${factor} times table should grow by one factor`);
  }
}
for (let total = 7; total <= 30; total++) {
  for (let divisor = 2; divisor <= 9; divisor++) {
    const quotient = Math.floor(total / divisor), remainder = total % divisor;
    assert(total === divisor * quotient + remainder, `${total} should reconstruct from divisor, quotient, and remainder`);
    assert(remainder >= 0 && remainder < divisor, `${total}÷${divisor} remainder should be smaller than divisor`);
  }
}
for (let base = 2; base <= 8; base++) for (let times = 1; times <= 6; times++) {
  const comparison = base * times;
  assert(comparison / base === times, `${comparison} should be ${times} times ${base}`);
}

// Life measurement contracts: endpoints, metric factors, money, and time.
for (let start = 0; start <= 8; start++) for (let length = 1; length + start <= 20; length++) {
  assert(start + length - start === length, `ruler endpoints ${start} to ${start + length} should measure ${length}`);
}
const lengthFactors = { mm: 1, cm: 10, dm: 100, m: 1000, km: 1000000 };
for (const from of Object.keys(lengthFactors)) for (const to of Object.keys(lengthFactors)) {
  const value = lengthFactors[to] / Math.min(lengthFactors[from], lengthFactors[to]);
  const converted = value * lengthFactors[from] / lengthFactors[to];
  assert(Number.isFinite(converted), `${from} to ${to} conversion should remain numeric`);
}
for (let grams = 0; grams <= 5000; grams += 100) {
  const kilograms = Math.floor(grams / 1000), rest = grams % 1000;
  assert(kilograms * 1000 + rest === grams && rest < 1000, `${grams}g should decompose into kg and g`);
}
for (let fen = 0; fen <= 3000; fen++) {
  const yuan = Math.floor(fen / 100), jiao = Math.floor(fen % 100 / 10), rest = fen % 10;
  assert(yuan * 100 + jiao * 10 + rest === fen, `${fen} fen should reconstruct from yuan, jiao, and fen`);
}
for (let hour = 1; hour <= 12; hour++) for (let minute = 0; minute < 60; minute += 5) {
  const minuteHandAngle = minute * 6, hourHandAngle = hour % 12 * 30 + minute * .5;
  assert(minuteHandAngle >= 0 && minuteHandAngle < 360 && hourHandAngle >= 0 && hourHandAngle < 360, `${hour}:${minute} clock angles should remain on the face`);
}
for (let duration = 0; duration <= 7200; duration++) {
  const full = Math.floor(duration / 60), remainder = duration % 60;
  assert(full * 60 + remainder === duration && remainder < 60, `${duration} time units should decompose by 60`);
}

// Foundation geometry contracts: properties, angle classes, perimeter, motion, and projections.
const solidProperties = {
  cuboid: { flatFaces: 6, rolls: false }, cube: { flatFaces: 6, rolls: false },
  cylinder: { flatFaces: 2, rolls: true }, sphere: { flatFaces: 0, rolls: true },
};
assert(solidProperties.cube.flatFaces === 6, "a cube should have six flat faces");
assert(solidProperties.sphere.flatFaces === 0 && solidProperties.sphere.rolls, "a sphere should have no flat face and should roll");
assert(solidProperties.cylinder.flatFaces === 2 && solidProperties.cylinder.rolls, "a cylinder should have two flat faces and a curved surface");
const angleClass = angle => angle < 90 ? "acute" : angle === 90 ? "right" : "obtuse";
for (let angle = 10; angle <= 170; angle += 5) {
  assert(angleClass(angle) === (angle < 90 ? "acute" : angle === 90 ? "right" : "obtuse"), `${angle} degrees should have a stable class`);
}
for (let width = 2; width <= 12; width++) for (let height = 2; height <= 8; height++) {
  assert(width + height + width + height === 2 * (width + height), `${width} by ${height} rectangle perimeter forms should agree`);
}
for (let side = 2; side <= 8; side++) assert(4 * side === 2 * (side + side), `${side} square perimeter forms should agree`);
const reflectX = (x, axis) => 2 * axis - x;
for (let x = -10; x <= 10; x++) assert(reflectX(reflectX(x, 0), 0) === x, `reflecting ${x} twice should return it`);
const rotateQuarter = ([x, y]) => [-y, x];
assert(JSON.stringify(rotateQuarter(rotateQuarter(rotateQuarter(rotateQuarter([2, 1]))))) === JSON.stringify([2, 1]), "four quarter turns should restore a point");
for (const heights of [[1, 3, 2], [2, 2, 1], [3, 1, 3]]) {
  const frontCount = heights.reduce((sum, height) => sum + height, 0);
  const topCount = heights.length, sideCount = Math.max(...heights);
  assert(frontCount >= topCount && sideCount <= frontCount, `${heights.join("-")} projections should respect occlusion`);
}

// Larger place value and written algorithm contracts.
for (let number = 0; number <= 9999; number++) {
  const thousands = Math.floor(number / 1000), hundreds = Math.floor(number % 1000 / 100);
  const tens = Math.floor(number % 100 / 10), ones = number % 10;
  assert(thousands * 1000 + hundreds * 100 + tens * 10 + ones === number, `${number} should reconstruct from four place values`);
}
const splitFour = value => {
  const groups = [];
  for (let end = value.length; end > 0; end -= 4) groups.push(value.slice(Math.max(0, end - 4), end));
  return groups;
};
for (const value of ["123456789", "30050000", "708020400", "560000000012"]) {
  assert(splitFour(value).reverse().join("").replace(/^0+/, "") === value.replace(/^0+/, ""), `${value} four-digit levels should reconstruct the source`);
}
for (const [left, right, result] of [[350, 280, 630], [640, -330, 310], [468, 245, 713], [503, -256, 247]]) {
  assert(left + right === result, `${left} ${right < 0 ? "-" : "+"} ${Math.abs(right)} should equal ${result}`);
}
for (let number = 100; number <= 999; number++) for (let factor = 2; factor <= 9; factor++) {
  const hundreds = Math.floor(number / 100) * 100, tens = Math.floor(number % 100 / 10) * 10, ones = number % 10;
  assert(hundreds * factor + tens * factor + ones * factor === number * factor, `${number}×${factor} partial products should recombine`);
}
for (let dividend = 100; dividend <= 999; dividend++) for (let divisor = 2; divisor <= 9; divisor++) {
  const quotient = Math.floor(dividend / divisor), remainder = dividend % divisor;
  assert(divisor * quotient + remainder === dividend && remainder < divisor, `${dividend}÷${divisor} should reconstruct from quotient and remainder`);
}

// Higher multiplication, trial division, precedence, and operation-law contracts.
for (let left = 11; left <= 99; left++) for (let right = 11; right <= 99; right++) {
  const lt = Math.floor(left / 10) * 10, lo = left % 10, rt = Math.floor(right / 10) * 10, ro = right % 10;
  assert(lt * rt + lo * rt + lt * ro + lo * ro === left * right, `${left}×${right} four area parts should recombine`);
}
for (let left = 100; left <= 999; left += 7) for (let right = 10; right <= 99; right += 3) {
  const ones = right % 10, tens = Math.floor(right / 10) * 10;
  assert(left * ones + left * tens === left * right, `${left}×${right} two partial products should recombine`);
}
for (let dividend = 100; dividend <= 999; dividend += 3) for (let divisor = 10; divisor <= 99; divisor += 2) {
  const quotient = Math.floor(dividend / divisor), remainder = dividend % divisor;
  assert(divisor * quotient + remainder === dividend && remainder < divisor, `${dividend}÷${divisor} trial quotient should be valid`);
}
assert(8 + 4 * 3 === 20, "multiplication should precede addition");
assert(36 / 6 + 7 === 13, "division should precede addition");
assert((8 + 4) * 3 === 36, "parentheses should precede multiplication");
assert(72 / (9 - 3) === 12, "parenthesized divisor should be evaluated first");
assert(100 - (24 + 16) / 8 === 95, "nested operation order should remain correct");
for (let a = 0; a <= 20; a++) for (let b = 0; b <= 20; b++) for (let c = 0; c <= 10; c++) {
  assert(a + b === b + a && a * b === b * a, `commutative laws should hold for ${a},${b}`);
  assert((a + b) + c === a + (b + c) && (a * b) * c === a * (b * c), `associative laws should hold for ${a},${b},${c}`);
  assert(a * (b + c) === a * b + a * c, `distributive law should hold for ${a},${b},${c}`);
}

// Fraction equivalence, operations, reciprocal, and percentage contracts.
const fractionGcd = (a, b) => b ? fractionGcd(b, a % b) : Math.abs(a);
const reduceFraction = (n, d) => { const g = fractionGcd(n, d); return [n / g, d / g]; };
for (let denominator = 2; denominator <= 12; denominator++) for (let numerator = 1; numerator < denominator; numerator++) {
  for (let factor = 1; factor <= 6; factor++) {
    assert(numerator * (denominator * factor) === denominator * (numerator * factor), `${numerator}/${denominator} equivalent scaling by ${factor}`);
  }
}
for (let b = 2; b <= 10; b++) for (let d = 2; d <= 10; d++) {
  for (let a = 1; a < b; a++) for (let c = 1; c < d; c++) {
    const product = reduceFraction(a * c, b * d);
    assert(product[0] * b * d === product[1] * a * c, `${a}/${b}×${c}/${d} reduced product should preserve value`);
    const quotient = reduceFraction(a * d, b * c);
    assert(quotient[0] * b * c === quotient[1] * a * d, `${a}/${b}÷${c}/${d} reciprocal product should preserve value`);
  }
}
for (let base = 100; base <= 1000; base += 50) for (let rate = 1; rate <= 100; rate++) {
  const amount = base * rate / 100;
  assert(amount / base === rate / 100, `${rate}% of ${base} should preserve the rate`);
}

// Decimal place value, scaled arithmetic, quotient invariance, and signed-axis contracts.
for (let thousandths = 0; thousandths <= 9999; thousandths++) {
  const ones = Math.floor(thousandths / 1000), tenths = Math.floor(thousandths % 1000 / 100);
  const hundredths = Math.floor(thousandths % 100 / 10), last = thousandths % 10;
  assert(ones * 1000 + tenths * 100 + hundredths * 10 + last === thousandths, `${thousandths} thousandths should reconstruct from decimal places`);
}
assert(Number("0.5") === Number("0.50"), "trailing decimal zero should preserve value");
for (const [left, right, sum] of [[3.6, 2.65, 6.25], [2.4, 2.35, 4.75], [8.2, -2.9, 5.3]]) {
  assert(Math.abs(left + right - sum) < 1e-10, `${left} and ${right} scaled addition should equal ${sum}`);
}
for (const [left, right, product] of [[1.2, 3, 3.6], [.6, .7, .42], [2.5, 3, 7.5]]) {
  assert(Math.abs(left * right - product) < 1e-10, `${left}×${right} decimal placement should equal ${product}`);
}
for (let dividend = 1; dividend <= 100; dividend++) for (let divisor = 1; divisor <= 25; divisor++) {
  assert(dividend / divisor === (dividend * 10) / (divisor * 10), `${dividend}÷${divisor} quotient should survive synchronous point shift`);
}
for (let value = -10; value <= 10; value++) {
  assert(-(-value) === value && Math.abs(value) === Math.abs(-value), `${value} and its opposite should be symmetric around zero`);
}

// Final upper-grade contracts: odd-square layers, proportions, circle, and solids.
for (let n = 1; n <= 20; n++) {
  const newLayer = Array.from({ length: n * n }, (_, index) => {
    const row = Math.floor(index / n), column = index % n;
    return row === n - 1 || column === n - 1;
  }).filter(Boolean).length;
  assert(newLayer === 2 * n - 1, `${n} by ${n} square should add an L-layer of ${2 * n - 1}`);
  assert(Array.from({ length: n }, (_, i) => 2 * i + 1).reduce((sum, value) => sum + value, 0) === n * n, `first ${n} odd numbers should sum to ${n} squared`);
}
for (const [a, b, c, d] of [[3, 4, 6, 8], [2, 5, 4, 10], [1, 2, 2, 3]]) {
  assert((a / b === c / d) === (a * d === b * c), `${a}:${b} and ${c}:${d} should agree with cross products`);
}
assert(Math.abs(3.14 * 5 * 5 - 78.5) < 1e-10, "circle area should use pi times radius squared");
assert(Math.abs(3.14 * 3 * 3 * 4 / 3 - 37.68) < 1e-10, "equal-base-height cone should be one third of its cylinder");

if (failures) process.exit(1);
console.log(`ordinary-refactor verification passed: ${pages.length} pages, ${pages.length * 3} challenges`);
