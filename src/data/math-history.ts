/**
 * 数学小史：部分课程页在末尾增补一屏历史背景。
 * 每条内容 1–2 段、面向小学生的短句；素材依据维基百科相关条目（括号、0、负数、圆周率等）简化改写。
 * 键为页面 slug（输出文件名去掉 .html），同一主题可映射多个页面（人教/苏教、不同册次）。
 */

export type HistoryTopic =
  | "parentheses"
  | "zero"
  | "place-value"
  | "negative"
  | "fraction"
  | "equation"
  | "circle"
  | "area"
  | "time"
  | "chicken"
  | "chart"
  | "tangram"
  | "binary"
  | "golden"
  | "measurement"
  | "triangle"
  | "probability";

export interface MathHistoryImage {
  readonly src: string;
  readonly alt: string;
  readonly credit: string;
}

export interface MathHistoryEntry {
  readonly key: HistoryTopic;
  readonly image: MathHistoryImage;
  readonly title: string;
  readonly paragraphs: readonly string[];
  readonly caption: string;
  readonly source: string;
}

const ENTRIES: Record<HistoryTopic, MathHistoryEntry> = {
  parentheses: {
    key: "parentheses",
    image: {
      src: "../assets/history/parentheses.jpg",
      alt: "尼科洛·塔尔塔利亚肖像版画",
      credit: "图：尼科洛·塔尔塔利亚肖像版画，荷兰国立博物馆（Rijksmuseum）藏，CC0"
    },
    title: "圆括号是怎么来的？",
    paragraphs: [
      "四百多年前，人们写算式时常常分不清先算哪一步。",
      "1544 年，德国数学家施蒂费尔在手写笔记里，用（ ）把先算的部分括起来。",
      "1556 年，意大利数学家塔尔塔利亚在书里也用了圆括号。",
      "后来大家约定：看到圆括号，就先算括号里面的。",
      "圆括号弯弯的像一弯月牙，还有学者给它起过“小月亮”的名字呢。",
    ],
    caption: "圆括号像一个小房间，把要先算的部分装在一起。",
    source: "维基百科：Bracket（括号）、Table of mathematical symbols by introduction date"
  },
  zero: {
    key: "zero",
    image: {
      src: "../assets/history/zero.jpg",
      alt: "巴赫沙利手稿残页",
      credit: "图：巴赫沙利手稿（Bakhshali manuscript），公有领域"
    },
    title: "数字 0 是谁想出来的？",
    paragraphs: [
      "很久以前，人们计数只用 1、2、3……，遇到“一个也没有”就空着不写。",
      "大约 7 世纪，印度数学家婆罗摩笈多把“空位”当作一个真正的数，写进了计算规则。",
      "后来，阿拉伯人把印度数字传到欧洲，0 也跟着走遍世界。",
      "中国古代用算筹时用空位表示零，后来又用“〇”来记它。",
      "0 不仅表示“没有”，还能占住数位，让 10、100 写得清清楚楚。",
    ],
    caption: "0 像一个小圆圈：既表示“没有”，也帮别的数字占好位置。",
    source: "维基百科：0、阿拉伯数字"
  },
  "place-value": {
    key: "place-value",
    image: {
      src: "../assets/history/place-value.jpg",
      alt: "古代算板与算筹示意图",
      credit: "图：《精术算学图会》（1795）中的算板图，公有领域"
    },
    title: "数字站在不同位置，大小就不一样",
    paragraphs: [
      "古印度人发明了 0～9 十个数字：同一个数字写在不同的位置，表示的大小就不同。",
      "这就是“位值制”。大约 7 世纪，这套数字传到阿拉伯地区。",
      "12 世纪前后，它又传到欧洲，成为今天全世界通用的数字。",
      "中国更早就用算筹摆出个、十、百、千，满十进一。",
      "读大数时每四位分一级，是中国人记录大数的好办法。",
    ],
    caption: "同一个数字，站在个位、十位、百位，表示的大小完全不同。",
    source: "维基百科：印度-阿拉伯数字系统、算筹"
  },
  negative: {
    key: "negative",
    image: {
      src: "../assets/history/negative.jpg",
      alt: "《九章算术细草图说》书影",
      credit: "图：清代《九章算术细草图说》书影，公有领域"
    },
    title: "古人怎样记下“相反”的量？",
    paragraphs: [
      "两千多年前，中国古人用红、黑两种算筹表示相反意义的量。",
      "《九章算术》里还写下了正负数加减的法则。",
      "7 世纪，印度数学家也开始用正数和负数表示收入和支出。",
      "到了 17 世纪，欧洲数学家把负数画在了数轴上。",
      "今天，0 像一条分界线：正数向右越来越大，负数向左越来越小。",
    ],
    caption: "红筹和黑筹：古人用两种颜色区分相反意义的量。",
    source: "维基百科：负数、九章算术"
  },
  fraction: {
    key: "fraction",
    image: {
      src: "../assets/history/fraction.jpg",
      alt: "莱因德纸草书局部",
      credit: "图：古埃及《莱因德纸草书》局部，公有领域"
    },
    title: "分数最早是怎么写出来的？",
    paragraphs: [
      "四千多年前，古埃及人已经会用分数分面包、量粮食。",
      "不过他们大多只使用分子是 1 的“单位分数”。",
      "在中国，《九章算术》里很早就有了分数加减乘除的完整方法。",
      "后来，印度人用上下两个数表示分数，阿拉伯人又添上中间一条横线。",
      "今天，把整体平均分成几份、取其中的几份，就有了分数。",
    ],
    caption: "把一个圆平均分成 4 份，取 1 份就是 1/4。",
    source: "维基百科：分数、九章算术"
  },
  equation: {
    key: "equation",
    image: {
      src: "../assets/history/equation.jpg",
      alt: "阿尔·花拉子米纪念碑雕像",
      credit: "图：马德里大学城的阿尔·花拉子米纪念碑，Zarateman 摄，CC0"
    },
    title: "“未知数”是怎样被写出来的？",
    paragraphs: [
      "三千多年前，古埃及纸草书里就有一道求“堆”的题。",
      "这相当于今天的解方程，不过当时不用字母 x，而用文字代表未知数。",
      "9 世纪，阿拉伯数学家花拉子米写了《代数学》，讨论怎样求未知量。",
      "17 世纪，法国数学家笛卡尔在《几何学》里开始用 x、y、z 表示未知数。",
      "这种写法一直沿用到今天。",
    ],
    caption: "x 不是一开始就叫 x——数学家换过好几种写法。",
    source: "维基百科：代数、笛卡尔、方程"
  },
  circle: {
    key: "circle",
    image: {
      src: "../assets/history/circle.jpg",
      alt: "阿基米德肖像画",
      credit: "图：多梅尼科·费蒂《阿基米德》（约 1620），公有领域"
    },
    title: "圆周率 π 的千年探索",
    paragraphs: [
      "两千多年前，古希腊数学家阿基米德用圆内接和外切的多边形逼近圆。",
      "他算出圆周率在 3.10 和 3.14 之间。",
      "1500 多年前，中国数学家祖冲之把圆周率算到 3.1415926 和 3.1415927 之间。",
      "这是当时世界上最精确的结果。",
      "后来，人们用希腊字母 π 来表示这个算不完的数。",
    ],
    caption: "把圆切成许多小扇形再拼起来，能拼成近似长方形。",
    source: "维基百科：圆周率、祖冲之"
  },
  area: {
    key: "area",
    image: {
      src: "../assets/history/area.jpg",
      alt: "刘徽画像",
      credit: "图：刘徽画像（MacTutor 数学史档案），CC BY-SA 4.0"
    },
    title: "面积公式是从哪里来的？",
    paragraphs: [
      "古埃及的尼罗河每年涨水，冲毁农田的地界。",
      "人们为了重新量地，总结出计算长方形、三角形等图形面积的方法。",
      "几何学就这样慢慢发展起来。",
      "中国古代《九章算术》的“方田”章也记录了许多面积算法。",
      "三国时期的刘徽为它作注，用“出入相补”的办法剪一剪、拼一拼，推导出面积公式。",
    ],
    caption: "把三角形剪开拼成长方形，面积没有变。",
    source: "维基百科：几何学、九章算术、刘徽"
  },
  time: {
    key: "time",
    image: {
      src: "../assets/history/time.jpg",
      alt: "古埃及日晷",
      credit: "图：古埃及日晷（约公元前 1500 年，巴塞尔大学藏），公有领域"
    },
    title: "为什么 1 小时有 60 分钟？",
    paragraphs: [
      "四千多年前，古巴比伦人使用六十进制计数。",
      "他们观察天空和月亮，把圆分成 360 份。",
      "他们又把 1 小时分成 60 分、1 分分成 60 秒。",
      "古埃及人则用日晷和星星把一天分成 24 小时。",
      "今天钟面上的 12 个大格、每个大格里的 5 个小格，就是这些古老智慧留下的印记。",
    ],
    caption: "钟面上的 12 个数字，背后是几千年的天文观察。",
    source: "维基百科：六十进制、日晷、时间"
  },
  chicken: {
    key: "chicken",
    image: {
      src: "../assets/history/chicken.jpg",
      alt: "《孙子算经》清代刻本",
      credit: "图：清代刻本《孙子算经》书页，公有领域"
    },
    title: "“鸡兔同笼”是哪本书里的名题？",
    paragraphs: [
      "1500 多年前，中国古代数学书《孙子算经》里有一道名题。",
      "题目说：“今有雉兔同笼，上有三十五头，下有九十四足……”",
      "古人想出了很多巧妙解法：先把每只动物都看成鸡，再看多出来的脚该添给谁。",
      "今天，我们仍然喜欢用这道题来学习好的思考方法。",
    ],
    caption: "头数和脚数对一对，就能知道鸡和兔各有几只。",
    source: "维基百科：鸡兔同笼、孙子算经"
  },
  chart: {
    key: "chart",
    image: {
      src: "../assets/history/chart.jpg",
      alt: "普莱费尔绘制的饼图",
      credit: "图：威廉·普莱费尔《统计简报》中的饼图（1801），公有领域"
    },
    title: "统计图是谁发明的？",
    paragraphs: [
      "两百多年前，苏格兰人威廉·普莱费尔想让枯燥的数字更容易看懂。",
      "他开始用图形来展示数据：1786 年画出条形图和折线图。",
      "1801 年，他又画出了饼图（扇形图）。",
      "从此，人们可以用直条的高低、线条的起伏和扇区的大小，一眼看出数量的多少和变化。",
      "今天读统计图，用的就是这位先驱留下的好工具。",
    ],
    caption: "图形会替数字说话：高低、起伏和份额一眼可见。",
    source: "维基百科：William Playfair、统计图"
  },
  tangram: {
    key: "tangram",
    image: {
      src: "../assets/history/tangram.jpg",
      alt: "木制七巧板",
      credit: "图：木制七巧板，Nevit Dilmen 摄，CC BY-SA 3.0"
    },
    title: "七巧板是怎样“拼”出来的？",
    paragraphs: [
      "七巧板起源于中国古代的“燕几图”。",
      "宋代人用七张不同大小的长方形小桌，拼成各种图案来布置宴席。",
      "后来，人们把长方形小桌改成七块图形：5 个三角形、1 个正方形和 1 个平行四边形。",
      "七块板能拼出上千种图形，传到世界各地后，还被称为“东方魔板”。",
    ],
    caption: "七块板：5 个三角形、1 个正方形、1 个平行四边形。",
    source: "维基百科：七巧板"
  },
  binary: {
    key: "binary",
    image: {
      src: "../assets/history/binary.jpg",
      alt: "莱布尼茨肖像画",
      credit: "图：克里斯托夫·伯恩哈德·弗兰克《莱布尼茨肖像》（约 1695），公有领域"
    },
    title: "只用 0 和 1 的计数法",
    paragraphs: [
      "17 世纪末到 18 世纪初，德国数学家莱布尼茨研究并推广了二进制。",
      "他发现，只用 0 和 1，按“满二进一”的规则，也能表示任何数。",
      "今天，计算机内部正是用 0 和 1 来存储和处理信息的。",
      "因为电子元件很容易表示“关”和“开”两种状态。",
      "二进制就这样从数学走进了我们的生活。",
    ],
    caption: "二进制位值：1、2、4、8……每一位只有 0 或 1。",
    source: "维基百科：二进制、莱布尼茨"
  },
  golden: {
    key: "golden",
    image: {
      src: "../assets/history/golden.jpg",
      alt: "雅典帕特农神庙",
      credit: "图：希腊雅典帕特农神庙，Steve Swayne 摄，CC BY 2.0"
    },
    title: "0.618 的黄金比是怎么被发现的？",
    paragraphs: [
      "两千多年前，古希腊数学家欧几里得在《几何原本》里写下了“中外比”。",
      "把一条线段分成两段，让长段与全段的比等于短段与长段的比。",
      "这个比值大约是 0.618，后来人们称它为“黄金比”。",
      "帕特农神庙、蒙娜丽莎等艺术与建筑作品中常被认为藏着它的身影。",
      "大自然里的鹦鹉螺、向日葵花盘也和它有关。",
    ],
    caption: "黄金矩形可以不断分出正方形，剩下的仍是黄金矩形。",
    source: "维基百科：黄金比例"
  },
  measurement: {
    key: "measurement",
    image: {
      src: "../assets/history/measurement.jpg",
      alt: "老式天平与砝码",
      credit: "图：19 世纪黄铜天平与砝码，Poussin jean 摄，CC BY-SA 3.0"
    },
    title: "称大象的故事：曹冲称象",
    paragraphs: [
      "《三国志》记载，曹操想知道一头大象有多重，却没有那么大的秤。",
      "年幼的曹冲说：把大象赶到船上，记下船身下沉的位置。",
      "再往船上装石头，装到同样的位置，石头的重量就是大象的重量。",
      "故事里的道理是“等量替换”：直接称不了的大象，换成一堆能称的石头。",
      "今天学习克和千克，也是为了把看不见的重量比较清楚。",
    ],
    caption: "船沉到同一位置，说明大象和石头的重量相等。",
    source: "维基百科：曹冲称象、三国志"
  },
  triangle: {
    key: "triangle",
    image: {
      src: "../assets/history/triangle.jpg",
      alt: "欧几里得肖像画",
      credit: "图：何塞佩·德·里贝拉《欧几里得》（约 1630），公有领域"
    },
    title: "三角形内角和为什么是 180°？",
    paragraphs: [
      "两千多年前，古希腊数学家就开始研究三角形的角。",
      "把三角形纸片的三个角撕下来拼在一起，正好能拼成一个平角，也就是 180°。",
      "同一个规律，可以剪一剪、折一折去验证，也可以用平行线的道理来证明。",
      "三角形任意两边的和大于第三边，也是人们很早发现的规律。",
    ],
    caption: "三个角拼在一起，正好是 180°。",
    source: "维基百科：三角形"
  },
  probability: {
    key: "probability",
    image: {
      src: "../assets/history/probability.jpg",
      alt: "布莱兹·帕斯卡肖像画",
      credit: "图：凡尔赛宫藏帕斯卡肖像（约 1690），公有领域"
    },
    title: "概率是从赌桌问题开始的",
    paragraphs: [
      "17 世纪，法国数学家帕斯卡和费马在通信中讨论了一个赌博问题。",
      "两个玩家先到一定分数时，怎样公平分配赌注？",
      "在解决这个问题的过程中，他们为“可能性”建立了计算方法。",
      "后来，雅各布·伯努利写了《猜度术》，概率论慢慢成为一门数学分支。",
      "今天，我们用分数和百分数描述“一定、可能、不可能”，也学会用重复试验检验猜想。",
    ],
    caption: "抛硬币很多次后，正面和反面会越来越接近各占一半。",
    source: "维基百科：概率论、帕斯卡、费马"
  }
};

const PAGE_TOPICS: Record<string, HistoryTopic> = {};

const assign = (kind: HistoryTopic, slugs: readonly string[]) => {
  for (const slug of slugs) PAGE_TOPICS[slug] = kind;
};

assign("parentheses", ["mixed-ops-2", "four-operations", "sj-mixed-ops-2", "sj-mixed-ops-2-2", "sj-four-operations-3"]);
assign("zero", ["num-1to5", "sj-num-1to5"]);
assign("place-value", [
  "num-100",
  "big-number",
  "num-10000",
  "sj-num-100",
  "sj-num-10000",
  "sj-num-10000-2",
  "sj-big-number",
  "sj-big-number-2",
  "sj-num-10000-3"
]);
assign("negative", ["negative", "sj-negative"]);
assign("fraction", ["frac-intro", "frac-meaning", "sj-frac-intro", "sj-frac-meaning"]);
assign("equation", ["equation", "sj-equation", "sj-equation-2", "sj-equation-3"]);
assign("circle", ["circle", "sj-circle"]);
assign("area", ["polygon-area", "sj-polygon-area"]);
assign("time", ["time-hm", "clock", "time-second", "sj-time-second"]);
assign("chicken", ["chicken-rabbit"]);
assign("chart", ["pie-chart", "bar-chart", "line-chart", "sj-bar-chart", "sj-bar-chart-2", "sj-line-chart"]);
assign("tangram", ["sj-shapes-2-2"]);
assign("binary", ["sj-big-number-3"]);
assign("golden", ["sj-ratio-2"]);
assign("measurement", ["gram-kg", "sj-gram-kg"]);
assign("triangle", ["triangle", "sj-triangle"]);
assign("probability", ["probability", "sj-probability"]);

/** 统一把页面 id / sourcePath / currentId 归一成 slug（如 renjiao/page-038.html → page-038）。 */
export function historySlugOf(pageIdOrPath: string): string {
  const noHash = pageIdOrPath.split(/[?#]/)[0] ?? "";
  const last = noHash.split("/").pop() ?? noHash;
  return last.replace(/\.html$/, "");
}

export function getMathHistory(pageIdOrPath: string): MathHistoryEntry | null {
  const slug = historySlugOf(pageIdOrPath);
  const kind = PAGE_TOPICS[slug];
  return kind ? ENTRIES[kind] : null;
}

export const MATH_HISTORY_SLUGS: readonly string[] = Object.keys(PAGE_TOPICS);
