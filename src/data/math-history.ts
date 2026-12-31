/**
 * 数学小史：部分课程页在末尾增补历史背景屏（每个主题 1–2 屏，按知识点涉及的历史阶段拆屏）。
 * 每屏 4–5 段面向小学生的短段落（每段一两句、尽量 ≤50 字）；素材依据维基百科相关条目简化改写，
 * 图片来自维基共享资源并本地化到 src/static/site/assets/history/<key>.jpg，保留作者/许可署名。
 * 键为主题（HistoryTopic），同一主题可映射多个页面 slug（人教/苏教、不同册次）。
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
  | "probability"
  | "counting"
  | "abacus"
  | "multiplication"
  | "decimal"
  | "percent"
  | "proportion"
  | "angles"
  | "symmetry"
  | "coordinates"
  | "primes"
  | "volume"
  | "money"
  | "logic"
  | "calendar"
  | "patterns";

export interface MathHistoryImage {
  readonly src: string;
  readonly alt: string;
  readonly credit: string;
}

export interface MathHistoryScreen {
  readonly title: string;
  readonly paragraphs: readonly string[];
  readonly image: MathHistoryImage;
  readonly caption: string;
  readonly source: string;
}

export interface MathHistoryEntry {
  readonly key: HistoryTopic;
  readonly screens: readonly MathHistoryScreen[];
}

const ENTRIES: Record<HistoryTopic, MathHistoryEntry> = {
  "parentheses": {
    key: "parentheses",
    screens: [
      {
        title: "圆括号是怎么来的？",
        paragraphs: [
          "四百多年前，人们写算式时常常分不清先算哪一步。",
          "1544 年，德国数学家施蒂费尔在手写笔记里，用（ ）把先算的部分括起来。",
          "1556 年，意大利数学家塔尔塔利亚在书里也用了圆括号。",
          "后来大家约定：看到圆括号，就先算括号里面的。",
          "圆括号弯弯的像一弯月牙，还有学者给它起过“小月亮”的名字呢。",
        ],
        image: {
          src: "../assets/history/parentheses.jpg",
          alt: "尼科洛·塔尔塔利亚肖像版画",
          credit: "图：尼科洛·塔尔塔利亚肖像版画，荷兰国立博物馆（Rijksmuseum）藏，CC0"
        },
        caption: "圆括号像一个小房间，把要先算的部分装在一起。",
        source: "维基百科：Bracket（括号）、Table of mathematical symbols by introduction date"
      },
      {
        title: "括号家族为什么越来越大？",
        paragraphs: [
          "算式里的括号不止一种：有圆括号、方括号，还有花括号。",
          "16 世纪末，法国数学家韦达在书里用花括号 { } 把式子分组。",
          "后来人们约定：先算圆括号，再算方括号，最后算花括号。",
          "不同形状的括号像不同大小的房间，帮我们分清先算哪一层。",
          "不管用哪种括号，规矩都一样：括号里面的要先算。",
        ],
        image: {
          src: "../assets/history/parentheses-2.jpg",
          alt: "弗朗索瓦·韦达肖像版画",
          credit: "图：弗朗索瓦·韦达肖像版画，公有领域"
        },
        caption: "圆括号、方括号和花括号，一层层把要先算的部分装好。",
        source: "维基百科：Bracket（括号）、François Viète"
      }
    ]
  },
  "zero": {
    key: "zero",
    screens: [
      {
        title: "数字 0 是谁想出来的？",
        paragraphs: [
          "很久以前，人们计数只用 1、2、3……，遇到“一个也没有”就空着不写。",
          "大约 7 世纪，印度数学家婆罗摩笈多把“空位”当作一个真正的数，写进了计算规则。",
          "后来，阿拉伯人把印度数字传到欧洲，0 也跟着走遍世界。",
          "中国古代用算筹时用空位表示零，后来又用“〇”来记它。",
          "0 不仅表示“没有”，还能占住数位，让 10、100 写得清清楚楚。",
        ],
        image: {
          src: "../assets/history/zero.jpg",
          alt: "巴赫沙利手稿残页",
          credit: "图：巴赫沙利手稿（Bakhshali manuscript），公有领域"
        },
        caption: "0 像一个小圆圈：既表示“没有”，也帮别的数字占好位置。",
        source: "维基百科：0、阿拉伯数字"
      },
      {
        title: "0 是怎样传到欧洲的？",
        paragraphs: [
          "12 世纪，意大利数学家斐波那契到北非学习阿拉伯算术。",
          "1202 年，他写了《算盘书》，把 0～9 的数字介绍给欧洲人。",
          "书里用这些数字记账、换算，0 的写法也一起传开了。",
          "一开始不少人不习惯 0，觉得“空位”怎么能算一个数呢？",
          "过了几百年，0 才在欧洲被大家接受，成为今天的样子。",
        ],
        image: {
          src: "../assets/history/zero-2.jpg",
          alt: "《算盘书》1202 年抄本第 124 页",
          credit: "图：《算盘书》（Liber Abaci）1202 年抄本第 124 页，公有领域"
        },
        caption: "《算盘书》手抄本的一页，0 就是跟着这样的书传到欧洲的。",
        source: "维基百科：Liber Abaci、Fibonacci、0"
      }
    ]
  },
  "place-value": {
    key: "place-value",
    screens: [
      {
        title: "同一个数字，站在不同位置就不一样",
        paragraphs: [
          "古印度人发明了 0～9 十个数字，还发明了“位值制”。",
          "同一个数字，写在个位、十位、百位，表示的大小就不同。",
          "大约 9 世纪，这套数字传到阿拉伯地区，被数学家们继续使用。",
          "12 世纪前后，它又传到欧洲，成为今天全世界通用的数字。",
          "因为每个位置都有自己的名字，写数、算数都变得简单多了。",
        ],
        image: {
          src: "../assets/history/place-value-2.jpg",
          alt: "婆罗米数字演变表",
          credit: "图：婆罗米数字演变表（David Eugene Smith《数学史》插图），公有领域"
        },
        caption: "从婆罗米数字到今天的数字，形状变了很多，位值制的想法留了下来。",
        source: "维基百科：印度-阿拉伯数字系统、Brahmi numerals"
      },
      {
        title: "中国算筹怎样摆出大数？",
        paragraphs: [
          "很早以前，中国人用一根根小竹棍——算筹来记数。",
          "摆算筹也有位值：横着和竖着轮流摆，表示个、十、百、千。",
          "满十进一，遇到空位就留一个空，后来用“〇”补上。",
          "读大数时每四位分一级，是个、十、百、千；万级的四位也一样。",
          "今天写数用十进制，和古人摆算筹的道理是一样的。",
        ],
        image: {
          src: "../assets/history/place-value.jpg",
          alt: "古代算板与算筹示意图",
          credit: "图：《精术算学图会》（1795）中的算板图，公有领域"
        },
        caption: "古代的算板与算筹示意：小棍一摆，数位就清清楚楚。",
        source: "维基百科：算筹、位值制、Chinese numerals"
      }
    ]
  },
  "negative": {
    key: "negative",
    screens: [
      {
        title: "古人怎样记下“相反”的量？",
        paragraphs: [
          "两千多年前，中国古人用红、黑两种算筹表示相反意义的量。",
          "《九章算术》里还写下了正负数加减的法则。",
          "7 世纪，印度数学家也开始用正数和负数表示收入和支出。",
          "到了 17 世纪，欧洲数学家把负数画在了数轴上。",
          "今天，0 像一条分界线：正数向右越来越大，负数向左越来越小。",
        ],
        image: {
          src: "../assets/history/negative.jpg",
          alt: "《九章算术细草图说》书影",
          credit: "图：清代《九章算术细草图说》书影，公有领域"
        },
        caption: "红筹和黑筹：古人用两种颜色区分相反意义的量。",
        source: "维基百科：负数、九章算术"
      },
      {
        title: "负数怎样慢慢被大家接受？",
        paragraphs: [
          "7 世纪，印度数学家婆罗摩笈多把负数当作“欠款”来记账。",
          "他还写下了正负数相加、相减的规则，像今天的口诀一样清楚。",
          "可当负数传到欧洲时，很多数学家觉得它很奇怪，不肯接受。",
          "后来人们画出数轴，负数有了自己的位置，才越来越常见。",
          "今天，温度、海拔、收支都用得到正数和负数。",
        ],
        image: {
          src: "../assets/history/negative-2.jpg",
          alt: "印度德里公园的婆罗摩笈多浮雕",
          credit: "图：印度德里公园的婆罗摩笈多浮雕，Pur 0 0 摄，CC0"
        },
        caption: "印度德里的婆罗摩笈多浮雕：他很早就认真研究了负数。",
        source: "维基百科：负数、Brahmagupta、数轴"
      }
    ]
  },
  "fraction": {
    key: "fraction",
    screens: [
      {
        title: "分数最早是怎么写出来的？",
        paragraphs: [
          "四千多年前，古埃及人已经会用分数分面包、量粮食。",
          "不过他们大多只使用分子是 1 的“单位分数”。",
          "在中国，《九章算术》里很早就有了分数加减乘除的完整方法。",
          "后来，印度人用上下两个数表示分数，阿拉伯人又添上中间一条横线。",
          "今天，把整体平均分成几份、取其中的几份，就有了分数。",
        ],
        image: {
          src: "../assets/history/fraction.jpg",
          alt: "莱因德纸草书局部",
          credit: "图：古埃及《莱因德纸草书》局部，公有领域"
        },
        caption: "把一个圆平均分成 4 份，取 1 份就是 1/4。",
        source: "维基百科：分数、九章算术"
      },
      {
        title: "分数线是谁添上去的？",
        paragraphs: [
          "中国《九章算术》的“方田”章里，早就有分数加减乘除的方法。",
          "印度人把分子写在上面、分母写在下面，中间先不画线。",
          "阿拉伯数学家后来在上下两个数中间添上一条横线，就是分数线。",
          "这条线让分数看起来更清楚：上面数几份，下面分几份。",
          "今天写分数、算分数，用的还是这些古人留下的好办法。",
        ],
        image: {
          src: "../assets/history/fraction-2.jpg",
          alt: "10 世纪印度数学抄本局部",
          credit: "图：10 世纪《婆罗摩笈多著作注释》抄本局部，公有领域"
        },
        caption: "10 世纪印度数学抄本局部：分数的写法在各地慢慢成形。",
        source: "维基百科：Fraction（分数）、九章算术、Arabic numerals"
      }
    ]
  },
  "equation": {
    key: "equation",
    screens: [
      {
        title: "“未知数”是怎样被写出来的？",
        paragraphs: [
          "三千多年前，古埃及纸草书里就有一道求“堆”的题。",
          "这相当于今天的解方程，不过当时不用字母 x，而用文字代表未知数。",
          "9 世纪，阿拉伯数学家花拉子米写了《代数学》，讨论怎样求未知量。",
          "17 世纪，法国数学家笛卡尔在《几何学》里开始用 x、y、z 表示未知数。",
          "这种写法一直沿用到今天。",
        ],
        image: {
          src: "../assets/history/equation.jpg",
          alt: "阿尔·花拉子米纪念碑雕像",
          credit: "图：马德里大学城的阿尔·花拉子米纪念碑，Zarateman 摄，CC0"
        },
        caption: "x 不是一开始就叫 x——数学家换过好几种写法。",
        source: "维基百科：代数、笛卡尔、方程"
      },
      {
        title: "x 和等号是谁开始用的？",
        paragraphs: [
          "1557 年，英国数学家雷科德在书里用两条平行线表示“相等”。",
          "他说：“再也没有比两条平行线更相等的了。”于是 = 诞生了。",
          "1637 年，法国数学家笛卡尔在《几何学》里用 x、y、z 表示未知数。",
          "字母和符号让方程写起来又快又清楚，不用再写一大段文字。",
          "从文字到符号，方程一步步变成了今天熟悉的样子。",
        ],
        image: {
          src: "../assets/history/equation-2.jpg",
          alt: "《砺智石》1557 年封面",
          credit: "图：罗伯特·雷科德《砺智石》（1557）封面，公有领域"
        },
        caption: "雷科德《砺智石》（1557）封面，书里第一次出现了等号“=”。",
        source: "维基百科：Robert Recorde、Equation、René Descartes"
      }
    ]
  },
  "circle": {
    key: "circle",
    screens: [
      {
        title: "圆周率 π 的千年探索",
        paragraphs: [
          "两千多年前，古希腊数学家阿基米德用多边形从内外两边逼近圆。",
          "他算出圆周率在 3.14 和 3.15 之间。",
          "几百年后，中国数学家刘徽用“割圆术”，把圆割成很多小三角形。",
          "他算出圆周率大约是 3.14，结果比前人更精确。",
          "古人没有计算器，靠一支笔、一张纸，一点点逼近圆的秘密。",
        ],
        image: {
          src: "../assets/history/circle.jpg",
          alt: "阿基米德肖像画",
          credit: "图：多梅尼科·费蒂《阿基米德》（约 1620），公有领域"
        },
        caption: "阿基米德肖像：他用多边形从内外两边“夹”出圆周率。",
        source: "维基百科：圆周率、阿基米德、刘徽"
      },
      {
        title: "祖冲之与圆周率",
        paragraphs: [
          "1500 多年前，中国数学家祖冲之继续用割圆术计算圆周率。",
          "他算出 π 在 3.1415926 和 3.1415927 之间。",
          "这个结果在当时世界上最精确，保持了将近一千年。",
          "后来人们用希腊字母 π 来表示圆周率，读写都方便了。",
          "今天计算机还在不断计算 π，它是数学里最有名的数之一。",
        ],
        image: {
          src: "../assets/history/circle-2.jpg",
          alt: "祖冲之铜像",
          credit: "图：祖冲之铜像，三猎 摄，CC BY-SA 4.0"
        },
        caption: "祖冲之铜像：他把圆周率算到了小数点后七位。",
        source: "维基百科：祖冲之、Pi（圆周率）"
      }
    ]
  },
  "area": {
    key: "area",
    screens: [
      {
        title: "古埃及人怎样量土地？",
        paragraphs: [
          "古埃及的尼罗河每年涨水，会冲毁农田的地界。",
          "水退以后，人们要重新量地，慢慢总结出算面积的方法。",
          "《莱因德纸草书》里就记着不少面积和几何问题。",
          "几何学就这样从量地、造房子这些事里慢慢发展起来。",
          "“几何”这个词，原本就有“测量土地”的意思。",
        ],
        image: {
          src: "../assets/history/area-2.jpg",
          alt: "古埃及《莱因德纸草书》局部",
          credit: "图：古埃及《莱因德纸草书》局部（约公元前 2000 年），公有领域"
        },
        caption: "《莱因德纸草书》局部：古埃及人把量地的方法写在了上面。",
        source: "维基百科：几何学、Rhind Mathematical Papyrus"
      },
      {
        title: "刘徽的出入相补",
        paragraphs: [
          "中国古代《九章算术》的“方田”章记录了很多面积算法。",
          "三国时期的刘徽为它作注，想弄清这些公式为什么对。",
          "他用“出入相补”的办法：把图形剪一剪、拼一拼。",
          "多出来的补到缺的地方，图形变了，面积却不变。",
          "这样就能把平行四边形、三角形变成学过的长方形来算面积。",
        ],
        image: {
          src: "../assets/history/area.jpg",
          alt: "刘徽画像",
          credit: "图：刘徽画像（MacTutor 数学史档案），CC BY-SA 4.0"
        },
        caption: "刘徽用剪拼的办法，把新图形变成学过的图形。",
        source: "维基百科：刘徽、九章算术、出入相补"
      }
    ]
  },
  "time": {
    key: "time",
    screens: [
      {
        title: "为什么 1 小时有 60 分钟？",
        paragraphs: [
          "四千多年前，古巴比伦人使用六十进制计数。",
          "他们观察天空和月亮，把圆分成 360 份。",
          "他们又把 1 小时分成 60 分、1 分分成 60 秒。",
          "古埃及人则用日晷和星星把一天分成 24 小时。",
          "今天钟面上的 12 个大格、每个大格里的 5 个小格，就是这些古老智慧留下的印记。",
        ],
        image: {
          src: "../assets/history/time.jpg",
          alt: "古埃及日晷",
          credit: "图：古埃及日晷（约公元前 1500 年，巴塞尔大学藏），公有领域"
        },
        caption: "钟面上的 12 个数字，背后是几千年的天文观察。",
        source: "维基百科：六十进制、日晷、时间"
      },
      {
        title: "从日晷到摆钟",
        paragraphs: [
          "日晷靠太阳的影子计时，可到了阴天和夜里就不管用了。",
          "后来人们发明了水钟、沙漏，让时间在屋里也能流下去。",
          "13 世纪，欧洲出现了带重锤和齿轮的机械钟，钟楼开始报时。",
          "17 世纪，惠更斯利用摆的规律，造出了走得更准的摆钟。",
          "今天的手表、手机里，还藏着这些古老发明的影子。",
        ],
        image: {
          src: "../assets/history/time-2.jpg",
          alt: "伽利略设计的摆钟手绘图",
          credit: "图：伽利略设计的摆钟手稿（维维亚尼绘），公有领域"
        },
        caption: "伽利略设计的摆钟草图：摆一来一回，时间就走得稳稳的。",
        source: "维基百科：时钟、摆钟、Christiaan Huygens"
      }
    ]
  },
  "chicken": {
    key: "chicken",
    screens: [
      {
        title: "“鸡兔同笼”是哪本书里的名题？",
        paragraphs: [
          "1500 多年前，中国古代数学书《孙子算经》里有一道名题。",
          "题目说：“今有雉兔同笼，上有三十五头，下有九十四足……”",
          "古人想出了很多巧妙解法：先把每只动物都看成鸡，再看多出来的脚该添给谁。",
          "今天，我们仍然喜欢用这道题来学习好的思考方法。",
        ],
        image: {
          src: "../assets/history/chicken.jpg",
          alt: "《孙子算经》清代刻本",
          credit: "图：清代刻本《孙子算经》书页，公有领域"
        },
        caption: "头数和脚数对一对，就能知道鸡和兔各有几只。",
        source: "维基百科：鸡兔同笼、孙子算经"
      }
    ]
  },
  "chart": {
    key: "chart",
    screens: [
      {
        title: "统计图是谁发明的？",
        paragraphs: [
          "两百多年前，苏格兰人威廉·普莱费尔想让枯燥的数字更容易看懂。",
          "他开始用图形来展示数据：1786 年画出条形图和折线图。",
          "1801 年，他又画出了饼图（扇形图）。",
          "从此，人们可以用直条的高低、线条的起伏和扇区的大小，一眼看出数量的多少和变化。",
          "今天读统计图，用的就是这位先驱留下的好工具。",
        ],
        image: {
          src: "../assets/history/chart.jpg",
          alt: "普莱费尔绘制的饼图",
          credit: "图：威廉·普莱费尔《统计简报》中的饼图（1801），公有领域"
        },
        caption: "图形会替数字说话：高低、起伏和份额一眼可见。",
        source: "维基百科：William Playfair、统计图"
      },
      {
        title: "南丁格尔的玫瑰图",
        paragraphs: [
          "一百多年前，英国护士南丁格尔在战地医院照顾伤兵。",
          "她发现很多士兵不是死于伤口，而是死于疾病和糟糕的环境。",
          "1858 年，她把医院里的死亡数据画成一张圆形的“玫瑰图”。",
          "每个扇形的面积代表死亡人数，哪个月最严重一眼就能看出。",
          "一张图说服了很多人，也让大家看到了统计图的力量。",
        ],
        image: {
          src: "../assets/history/chart-2.jpg",
          alt: "南丁格尔绘制的玫瑰图",
          credit: "图：弗洛伦斯·南丁格尔《东部军队死亡原因图》（1858），公有领域"
        },
        caption: "南丁格尔的“玫瑰图”：扇形越大，那个月的死亡人数越多。",
        source: "维基百科：Florence Nightingale、Polar area diagram"
      }
    ]
  },
  "tangram": {
    key: "tangram",
    screens: [
      {
        title: "七巧板是怎样“拼”出来的？",
        paragraphs: [
          "七巧板起源于中国古代的“燕几图”。",
          "宋代人用七张不同大小的长方形小桌，拼成各种图案来布置宴席。",
          "后来，人们把长方形小桌改成七块图形：5 个三角形、1 个正方形和 1 个平行四边形。",
          "七块板能拼出上千种图形，传到世界各地后，还被称为“东方魔板”。",
        ],
        image: {
          src: "../assets/history/tangram.jpg",
          alt: "木制七巧板",
          credit: "图：木制七巧板，Nevit Dilmen 摄，CC BY-SA 3.0"
        },
        caption: "七块板：5 个三角形、1 个正方形、1 个平行四边形。",
        source: "维基百科：七巧板"
      }
    ]
  },
  "binary": {
    key: "binary",
    screens: [
      {
        title: "只用 0 和 1 的计数法",
        paragraphs: [
          "17 世纪末到 18 世纪初，德国数学家莱布尼茨研究并推广了二进制。",
          "他发现，只用 0 和 1，按“满二进一”的规则，也能表示任何数。",
          "今天，计算机内部正是用 0 和 1 来存储和处理信息的。",
          "因为电子元件很容易表示“关”和“开”两种状态。",
          "二进制就这样从数学走进了我们的生活。",
        ],
        image: {
          src: "../assets/history/binary.jpg",
          alt: "莱布尼茨肖像画",
          credit: "图：克里斯托夫·伯恩哈德·弗兰克《莱布尼茨肖像》（约 1695），公有领域"
        },
        caption: "二进制位值：1、2、4、8……每一位只有 0 或 1。",
        source: "维基百科：二进制、莱布尼茨"
      },
      {
        title: "八卦与计算机里的 0 和 1",
        paragraphs: [
          "中国古代的八卦用两种线表示：连着的是阳爻，断开的是阴爻。",
          "三个爻叠在一起有 8 种，六个爻叠在一起有 64 种变化。",
          "17 世纪末，莱布尼茨看到《易经》卦图，发现阴爻阳爻正好对应 0 和 1。",
          "20 世纪，香农把开关的“开”和“关”与 1 和 0 联系起来。",
          "今天的电脑、手机里，所有信息都变成了 0 和 1 的组合。",
        ],
        image: {
          src: "../assets/history/binary-2.jpg",
          alt: "明代八卦图",
          credit: "图：明代赵撝谦《六书本义》八卦图，公有领域"
        },
        caption: "明代赵撝谦《六书本义》里的八卦图：阴阳两爻像极了 0 和 1。",
        source: "维基百科：八卦、二进制、Claude Shannon"
      }
    ]
  },
  "golden": {
    key: "golden",
    screens: [
      {
        title: "0.618 的黄金比是怎么被发现的？",
        paragraphs: [
          "两千多年前，古希腊数学家欧几里得在《几何原本》里写下了“中外比”。",
          "把一条线段分成两段，让长段与全段的比等于短段与长段的比。",
          "这个比值大约是 0.618，后来人们称它为“黄金比”。",
          "帕特农神庙、蒙娜丽莎等艺术与建筑作品中常被认为藏着它的身影。",
          "大自然里的鹦鹉螺、向日葵花盘也和它有关。",
        ],
        image: {
          src: "../assets/history/golden.jpg",
          alt: "雅典帕特农神庙",
          credit: "图：希腊雅典帕特农神庙，Steve Swayne 摄，CC BY 2.0"
        },
        caption: "黄金矩形可以不断分出正方形，剩下的仍是黄金矩形。",
        source: "维基百科：黄金比例"
      },
      {
        title: "斐波那契的兔子和向日葵",
        paragraphs: [
          "1202 年，斐波那契在《算盘书》里提出了一个关于兔子的问题。",
          "一对兔子每个月生一对小兔，一年后会有多少对？",
          "答案是 1、1、2、3、5、8、13……从第三个数起，每个数等于前两个数之和。",
          "相邻两个数的比越来越接近 1.618，也就是黄金比。",
          "向日葵花盘上种子的排列，也常常被拿来和这个规律作比较。",
        ],
        image: {
          src: "../assets/history/golden-2.jpg",
          alt: "比萨的斐波那契纪念雕像",
          credit: "图：比萨的莱昂纳多（斐波那契）纪念雕像，Taty2007 摄，CC BY-SA 4.0"
        },
        caption: "比萨的斐波那契纪念雕像：兔子问题让这串数字出了名。",
        source: "维基百科：Fibonacci sequence、Liber Abaci、Golden ratio"
      }
    ]
  },
  "measurement": {
    key: "measurement",
    screens: [
      {
        title: "称大象的故事：曹冲称象",
        paragraphs: [
          "《三国志》记载，曹操想知道一头大象有多重，却没有那么大的秤。",
          "年幼的曹冲说：把大象赶到船上，记下船身下沉的位置。",
          "再往船上装石头，装到同样的位置，石头的重量就是大象的重量。",
          "故事里的道理是“等量替换”：直接称不了的大象，换成一堆能称的石头。",
          "今天学习克和千克，也是为了把看不见的重量比较清楚。",
        ],
        image: {
          src: "../assets/history/measurement.jpg",
          alt: "老式天平与砝码",
          credit: "图：19 世纪黄铜天平与砝码，Poussin jean 摄，CC BY-SA 3.0"
        },
        caption: "船沉到同一位置，说明大象和石头的重量相等。",
        source: "维基百科：曹冲称象、三国志"
      },
      {
        title: "米和千克是怎样统一的？",
        paragraphs: [
          "很久以前，各地用的长度、重量单位都不一样，买卖很容易算不清。",
          "18 世纪末，法国科学家决定定一套统一的单位，叫“米制”。",
          "他们把 1 米定为地球子午线上赤道到北极距离的一千万分之一。",
          "1799 年，法国造出了铂制的米原器和千克原器，作为标准。",
          "后来米制不断发展，成了今天全世界常用的国际单位制。",
        ],
        image: {
          src: "../assets/history/measurement-2.jpg",
          alt: "米制基准器复制品",
          credit: "图：荷兰国立博物馆藏米制基准器复制品，Yerpo 摄，CC BY-SA 4.0"
        },
        caption: "荷兰国立博物馆里的米制基准器复制品：米和千克曾靠实物来定义。",
        source: "维基百科：Metric system、History of the metre、Kilogram"
      }
    ]
  },
  "triangle": {
    key: "triangle",
    screens: [
      {
        title: "三角形内角和为什么是 180°？",
        paragraphs: [
          "两千多年前，古希腊数学家就开始研究三角形的角。",
          "把三角形纸片的三个角撕下来拼在一起，正好能拼成一个平角，也就是 180°。",
          "同一个规律，可以剪一剪、折一折去验证，也可以用平行线的道理来证明。",
          "三角形任意两边的和大于第三边，也是人们很早发现的规律。",
        ],
        image: {
          src: "../assets/history/triangle.jpg",
          alt: "欧几里得肖像画",
          credit: "图：何塞佩·德·里贝拉《欧几里得》（约 1630），公有领域"
        },
        caption: "三个角拼在一起，正好是 180°。",
        source: "维基百科：三角形"
      }
    ]
  },
  "probability": {
    key: "probability",
    screens: [
      {
        title: "概率是从赌桌问题开始的",
        paragraphs: [
          "17 世纪，法国数学家帕斯卡和费马在通信中讨论了一个赌博问题。",
          "两个玩家先到一定分数时，怎样公平分配赌注？",
          "在解决这个问题的过程中，他们为“可能性”建立了计算方法。",
          "后来，雅各布·伯努利写了《猜度术》，概率论慢慢成为一门数学分支。",
          "今天，我们用分数和百分数描述“一定、可能、不可能”，也学会用重复试验检验猜想。",
        ],
        image: {
          src: "../assets/history/probability.jpg",
          alt: "布莱兹·帕斯卡肖像画",
          credit: "图：凡尔赛宫藏帕斯卡肖像（约 1690），公有领域"
        },
        caption: "抛硬币很多次后，正面和反面会越来越接近各占一半。",
        source: "维基百科：概率论、帕斯卡、费马"
      },
      {
        title: "伯努利与《猜度术》",
        paragraphs: [
          "17 世纪，帕斯卡和费马的问题让人们开始计算“可能性”。",
          "又过了几十年，瑞士数学家雅各布·伯努利继续研究这个问题。",
          "1713 年，他的《猜度术》出版，书里研究了重复试验的规律。",
          "他发现：试验次数越多，事件发生的频率往往越接近一个固定的数。",
          "这本书让概率慢慢变成一门独立的数学分支。",
        ],
        image: {
          src: "../assets/history/probability-2.jpg",
          alt: "雅各布·伯努利肖像",
          credit: "图：雅各布·伯努利肖像（尼古拉斯·伯努利绘），公有领域"
        },
        caption: "雅各布·伯努利：他在《猜度术》里研究“多次试验后的规律”。",
        source: "维基百科：Ars Conjectandi、Jacob Bernoulli、概率论"
      }
    ]
  },
  "counting": {
    key: "counting",
    screens: [
      {
        title: "最早的人怎样数数？",
        paragraphs: [
          "很久很久以前，人们还没有数字，就用小石子、绳结和刻痕来记数。",
          "非洲出土的伊尚戈骨上有成组的刻痕，距今两万多年，可能是古老的计数记录。",
          "古时候，人们还在一根绳子上打结，用结的多少记下牛羊的数量。",
          "数东西时，人们把物体和石子一个一个对应起来，这就是“一一对应”。",
          "后来，人类慢慢发明了数字和十进制，数数越来越方便。",
        ],
        image: {
          src: "../assets/history/counting.jpg",
          alt: "伊尚戈骨",
          credit: "图：伊尚戈骨，Joeykentin 摄，CC BY-SA 4.0"
        },
        caption: "伊尚戈骨上的刻痕成组排列，像是在记录某种数量。",
        source: "维基百科：Ishango bone、Tally mark、Quipu"
      }
    ]
  },
  "abacus": {
    key: "abacus",
    screens: [
      {
        title: "算盘：古人的“计算器”",
        paragraphs: [
          "在算盘出现以前，中国人用算筹——一根根小竹棍来算数。",
          "后来，人们把算珠穿在细杆上，装进木框里，就成了算盘。",
          "算盘每颗珠子代表一个数，拨上拨下就能做加减乘除。",
          "为了算得又快又准，人们还编出了朗朗上口的珠算口诀。",
          "2013 年，中国珠算被列入联合国教科文组织非物质文化遗产名录。",
        ],
        image: {
          src: "../assets/history/abacus.jpg",
          alt: "中国算盘结构示意图",
          credit: "图：中国算盘结构图，《大英百科全书》插图，公有领域"
        },
        caption: "七珠算盘示意图：上珠一颗当五，下珠一颗当一。",
        source: "维基百科：Abacus（算盘）、Suanpan、珠算"
      }
    ]
  },
  "multiplication": {
    key: "multiplication",
    screens: [
      {
        title: "九九表在中国有多早？",
        paragraphs: [
          "我们背的九九乘法表，中国古人早就开始用了。",
          "两千多年前的战国竹简上，就记着可以查乘积的“算表”。",
          "秦汉时期，九九口诀已经用来教孩子算数、帮官吏算账。",
          "古人把口诀刻在木简、竹简上，读起来像顺口溜，很顺嘴。",
          "古人的九九口诀从“九九八十一”开始倒着背，后来才变成今天的顺序。",
        ],
        image: {
          src: "../assets/history/multiplication-1.jpg",
          alt: "清华简《算表》竹简",
          credit: "图：清华简《算表》竹简，战国时期，公有领域"
        },
        caption: "清华简《算表》竹简：最古老的中国乘法查算表之一。",
        source: "维基百科：Multiplication table、Qinghua bamboo slips、Nine Chapters"
      },
      {
        title: "纳皮尔筹怎样帮人做乘法？",
        paragraphs: [
          "除了竖式乘法，历史上还出现过许多巧妙的乘法方法。",
          "约 1617 年，苏格兰数学家纳皮尔发明了一种乘法工具——“纳皮尔筹”。",
          "它由几根刻着数字的小棒组成，摆一摆、加一加就能算出乘积。",
          "每个小棒上的数字，其实是一段简化的乘法表。",
          "后来人们又发明了计算尺和计算机，乘法算得越来越快。",
        ],
        image: {
          src: "../assets/history/multiplication-2.jpg",
          alt: "纳皮尔筹实物",
          credit: "图：约 1650 年的象牙纳皮尔筹（苏格兰国家博物馆藏），Kim Traynor 摄，CC BY-SA 3.0"
        },
        caption: "纳皮尔筹约 1650 年：象牙小棒上刻着乘法表。",
        source: "维基百科：Napier's bones、John Napier、Multiplication"
      }
    ]
  },
  "decimal": {
    key: "decimal",
    screens: [
      {
        title: "小数是怎样写出来的？",
        paragraphs: [
          "一千七百多年前，中国数学家刘徽在计算中遇到了不够 1 的数。",
          "他用“微数”表示比 1 更小的部分，这就是很早的小数思想。",
          "10 世纪，阿拉伯数学家也使用了类似小数的记法。",
          "1585 年，比利时数学家斯蒂文写了《论十进制》，把小数介绍到欧洲。",
          "后来小数点写成了小圆点，数位也排得整整齐齐，一直用到今天。",
        ],
        image: {
          src: "../assets/history/decimal.jpg",
          alt: "西蒙·斯蒂文肖像",
          credit: "图：西蒙·斯蒂文肖像（17 世纪荷兰版画），公有领域"
        },
        caption: "西蒙·斯蒂文肖像：他在书里积极推广小数和十进制记法。",
        source: "维基百科：Decimal（小数）、Simon Stevin、刘徽"
      }
    ]
  },
  "percent": {
    key: "percent",
    screens: [
      {
        title: "百分号 % 是从哪里来的？",
        paragraphs: [
          "古罗马人算利息、收税时，常常要和“每一百”打交道。",
          "中世纪意大利商人算账时，也用“每百”来表示比例。",
          "1494 年，意大利数学家帕乔利在《算术、几何、比与比例集成》里写了商业数学。",
          "百分号“%”一般认为是从意大利语“per cento”（每百）慢慢缩写变来的。",
          "今天，百分数在商场折扣、成绩报告和图表里随处可见。",
        ],
        image: {
          src: "../assets/history/percent.jpg",
          alt: "卢卡·帕乔利肖像",
          credit: "图：卢卡·帕乔利肖像（雅各布·德·巴尔巴里绘），公有领域"
        },
        caption: "帕乔利肖像：他写的商业数学书让百分数越来越流行。",
        source: "维基百科：Percent sign、Percentage、Luca Pacioli"
      }
    ]
  },
  "proportion": {
    key: "proportion",
    screens: [
      {
        title: "比和比例：从音乐到绘画",
        paragraphs: [
          "两千多年前，古希腊人发现：琴弦越长，弹出的声音越低沉。",
          "他们发现简单的整数比，能让琴声听起来更和谐。",
          "欧几里得在《几何原本》里系统研究了比和比例的性质。",
          "古罗马建筑师维特鲁威记录了人体各部分的长度比。",
          "达·芬奇照着这些比例画出《维特鲁威人》，比和比例也走进了地图与建筑。",
        ],
        image: {
          src: "../assets/history/proportion.jpg",
          alt: "达·芬奇《维特鲁威人》",
          credit: "图：列奥纳多·达·芬奇《维特鲁威人》（约 1490），公有领域"
        },
        caption: "达·芬奇《维特鲁威人》：人体的比例里藏着许多数学。",
        source: "维基百科：Ratio（比）、Euclid's Elements、Vitruvian Man"
      }
    ]
  },
  "angles": {
    key: "angles",
    screens: [
      {
        title: "为什么一个圆是 360°？",
        paragraphs: [
          "四千多年前，古巴比伦人把圆周分成 360 份。",
          "他们用六十进制记数，360 正好很方便地分成很多小份。",
          "后来，人们把一份叫做“一度”，用一个小圆圈“°”来记。",
          "一度还能再分成 60 分，一分再分成 60 秒。",
          "今天我们用量角器量角，量出的度数就和古代巴比伦有关。",
        ],
        image: {
          src: "../assets/history/angles.jpg",
          alt: "巴比伦泥板 YBC 7289",
          credit: "图：耶鲁大学藏巴比伦泥板 YBC 7289，Urcia, A. 摄，CC0"
        },
        caption: "巴比伦泥板 YBC 7289：上面用六十进制记着正方形对角线的近似值。",
        source: "维基百科：Degree (angle)、Angle、YBC 7289、Protractor"
      }
    ]
  },
  "symmetry": {
    key: "symmetry",
    screens: [
      {
        title: "对称：从蝴蝶到故宫",
        paragraphs: [
          "大自然里到处都是对称：蝴蝶的翅膀、树叶的左右两边。",
          "古人把对称用在建筑和器物上，看起来既整齐又好看。",
          "如果把一个图形沿一条直线对折，两边能完全重合，它就是轴对称图形。",
          "这条折痕叫对称轴，正方形有 4 条，圆有无数条。",
          "平移和旋转也能让图形变出美丽的图案，数学把它们称为图形的运动。",
        ],
        image: {
          src: "../assets/history/symmetry-1.jpg",
          alt: "西班牙格拉纳达阿尔罕布拉宫",
          credit: "图：西班牙格拉纳达阿尔罕布拉宫，Diego Delso 摄，CC BY-SA 4.0"
        },
        caption: "西班牙阿尔罕布拉宫：建筑和装饰里藏着许多对称。",
        source: "维基百科：Symmetry、轴对称图形、Tessellation"
      },
      {
        title: "瓷砖为什么要摆成密铺？",
        paragraphs: [
          "用同一种或几种图形铺满平面，不留空隙、不重叠，就叫密铺。",
          "古罗马和伊斯兰世界的工匠，很早就用瓷砖拼出漂亮的密铺图案。",
          "能单独密铺的正多边形只有三种：正三角形、正方形和正六边形。",
          "因为拼在同一个顶点上的几个角，正好要凑成一周 360°。",
          "20 世纪，荷兰画家埃舍尔还把密铺变成了有趣的动物图案。",
        ],
        image: {
          src: "../assets/history/symmetry-2.jpg",
          alt: "摩洛哥的瓷砖密铺",
          credit: "图：摩洛哥马拉喀什的伊斯兰瓷砖密铺，Ian Alexander 摄，CC BY-SA 3.0"
        },
        caption: "摩洛哥马拉喀什的瓷砖密铺：一块块小砖拼出满墙图案。",
        source: "维基百科：Tessellation（密铺）、Euclidean tilings、Alhambra"
      }
    ]
  },
  "coordinates": {
    key: "coordinates",
    screens: [
      {
        title: "数对和坐标是谁想出来的？",
        paragraphs: [
          "在没有坐标以前，人们描述位置要用一大段话：“先往东走，再往北走”。",
          "1637 年，法国数学家笛卡尔在《几何学》里用两条数轴表示点的位置。",
          "一个点对应一对数 (x, y)，位置一下子就说得清清楚楚。",
          "这就是平面直角坐标系，也叫笛卡尔坐标系。",
          "有了坐标，地图、测量和电脑画图都变得更方便。",
        ],
        image: {
          src: "../assets/history/coordinates-1.jpg",
          alt: "勒内·笛卡尔肖像",
          credit: "图：勒内·笛卡尔肖像（仿弗兰斯·哈尔斯画作），公有领域"
        },
        caption: "笛卡尔肖像：他把代数和几何连在了一起，留下了“坐标”。",
        source: "维基百科：Cartesian coordinate system、René Descartes、Analytic geometry"
      },
      {
        title: "没有坐标时，人们怎样辨认方向？",
        paragraphs: [
          "很早以前，人们早上看太阳、晚上看北斗星来辨认方向。",
          "战国时期，中国人发现了磁石能指南北，后来做出了司南。",
          "北宋沈括在《梦溪笔谈》里，记载了用磁针指南的方法。",
          "指南针后来传到世界各地，帮船只在海上辨别航向。",
          "今天地图上“上北下南、左西右东”，还能用数对和经线、纬线找位置。",
        ],
        image: {
          src: "../assets/history/coordinates-2.jpg",
          alt: "带瞄准装置的指南针",
          credit: "图：带瞄准装置的指南针，Jacek Halicki 摄，CC BY-SA 4.0"
        },
        caption: "带瞄准装置的指南针：磁针总指向南北，出门远行离不开它。",
        source: "维基百科：Compass、Shen Kuo、South-pointing spoon"
      }
    ]
  },
  "primes": {
    key: "primes",
    screens: [
      {
        title: "质数为什么数不完？",
        paragraphs: [
          "2、3、5、7、11……这些数只能被 1 和它自己整除，叫质数。",
          "两千多年前，古希腊数学家欧几里得在《几何原本》里证明：质数有无限多个。",
          "他还给出一个巧妙的办法：假设质数有限，把它们乘起来再加一，会得到一个新数。",
          "古希腊的埃拉托斯特尼发明了“筛法”：把合数一个个筛掉，剩下的就是质数。",
          "两千多年后的今天，质数仍用在密码、编码等许多领域。",
        ],
        image: {
          src: "../assets/history/primes.jpg",
          alt: "埃拉托斯特尼肖像版画",
          credit: "图：埃拉托斯特尼肖像版画，公有领域"
        },
        caption: "埃拉托斯特尼肖像版画：他用“筛子”找出了许多质数。",
        source: "维基百科：Prime number、Euclid's theorem、Sieve of Eratosthenes"
      }
    ]
  },
  "volume": {
    key: "volume",
    screens: [
      {
        title: "体积公式的千年探索",
        paragraphs: [
          "古时候，人们要量粮仓、修沟渠，就需要算出立体的体积。",
          "中国《九章算术》的“商功”章，记着许多立体图形的体积算法。",
          "5 世纪，祖冲之和他的儿子祖暅提出：两个立体如果每一层的截面一样，体积就相等。",
          "这就是“祖暅原理”，能帮我们把不熟悉的体积变成熟悉的体积来算。",
          "约 1635 年，意大利数学家卡瓦列里也提出了类似的道理，后来发展成微积分的重要思想。",
        ],
        image: {
          src: "../assets/history/volume.jpg",
          alt: "博纳文图拉·卡瓦列里肖像",
          credit: "图：博纳文图拉·卡瓦列里肖像，公有领域"
        },
        caption: "卡瓦列里肖像：他的“截面相等，体积相等”和祖暅想到了一块儿。",
        source: "维基百科：Cavalieri's principle、祖暅、Volume、九章算术"
      }
    ]
  },
  "money": {
    key: "money",
    screens: [
      {
        title: "从贝币到人民币",
        paragraphs: [
          "最早的时候，人们用贝壳当钱，所以“贝”字旁的字很多和钱有关。",
          "后来，商周时期出现了铜贝，秦朝统一用方孔圆形的半两钱。",
          "北宋时期，四川出现了世界最早的纸币——“交子”。",
          "1948 年 12 月，中国人民银行成立并开始发行人民币。",
          "今天，人们用纸币、硬币，也用手机支付，钱的样子还在变化。",
        ],
        image: {
          src: "../assets/history/money.jpg",
          alt: "北宋交子版画",
          credit: "图：北宋交子版画（1023 年官办交子），John E. Sandrock，公有领域"
        },
        caption: "北宋交子版画：当时人们用雕版印出最早的纸币。",
        source: "维基百科：Jiaozi (currency)、History of Chinese currency、Renminbi"
      }
    ]
  },
  "logic": {
    key: "logic",
    screens: [
      {
        title: "韦恩图为什么画圆圈？",
        paragraphs: [
          "古希腊的亚里士多德研究了怎样把话说得有道理，这是早期的逻辑学。",
          "18 世纪，数学家欧拉用圆圈表示不同的集合，画出来一看就明白。",
          "1880 年，英国数学家约翰·韦恩用两个相交的圆表示集合之间的关系。",
          "两个圆重叠的部分，表示两个集合都有的元素，这就是交集。",
          "今天，我们在数学、统计和电脑里还常常用到韦恩图。",
        ],
        image: {
          src: "../assets/history/logic.jpg",
          alt: "约翰·韦恩肖像",
          credit: "图：约翰·韦恩肖像（1883 年），公有领域"
        },
        caption: "约翰·韦恩肖像：他用相交的圆帮人们看清集合之间的关系。",
        source: "维基百科：Venn diagram、John Venn、Logic"
      }
    ]
  },
  "calendar": {
    key: "calendar",
    screens: [
      {
        title: "一年为什么有 365 天？",
        paragraphs: [
          "古埃及人观察天狼星和尼罗河涨水，发现一年大约有 365 天。",
          "公元前 45 年，罗马的儒略历规定：平年 365 天，每 4 年加 1 个闰日。",
          "但儒略历比真正的一年略长，过了很多年会差出好几天。",
          "1582 年，教皇格里高利十三世改用了更精确的格里高利历，也就是今天的公历。",
          "中国农历是一种阴阳合历，也用闰月来调整季节和月份。",
        ],
        image: {
          src: "../assets/history/calendar.jpg",
          alt: "教皇格里高利十三世肖像",
          credit: "图：教皇格里高利十三世肖像（拉维尼亚·丰塔纳绘），公有领域"
        },
        caption: "教皇格里高利十三世：他主持修改的历法沿用到了今天。",
        source: "维基百科：Gregorian calendar、Julian calendar、Egyptian calendar、Chinese calendar"
      }
    ]
  },
  "patterns": {
    key: "patterns",
    screens: [
      {
        title: "杨辉三角里的数字规律",
        paragraphs: [
          "在三角形排列的数字表里，每个数都等于它肩膀上两个数的和。",
          "北宋数学家贾宪在 11 世纪就研究过这种三角形数字表。",
          "南宋数学家杨辉在 1261 年的《详解九章算法》里把它画了出来。",
          "元代的朱世杰在 1303 年的《四元玉鉴》里也留下了这张图。",
          "后来欧洲人叫它“帕斯卡三角”，其实中国数学家早就在研究它了。",
        ],
        image: {
          src: "../assets/history/patterns.jpg",
          alt: "中国古代三角形数字图（杨辉三角）",
          credit: "图：1303 年朱世杰《四元玉鉴》中的三角图，公有领域"
        },
        caption: "朱世杰《四元玉鉴》里的三角图：每个数都由上面两个数相加得到。",
        source: "维基百科：Pascal's triangle、Yang Hui、Jia Xian"
      }
    ]
  },
};

const PAGE_TOPICS: Record<string, HistoryTopic> = {};

const assign = (kind: HistoryTopic, slugs: readonly string[]) => {
  for (const slug of slugs) PAGE_TOPICS[slug] = kind;
};

assign("parentheses", [
  "mixed-ops-2", "four-operations", "sj-mixed-ops-2", "sj-mixed-ops-2-2", "sj-four-operations-3"
]);
assign("zero", [
  "num-1to5", "sj-num-1to5", "sj-num-6to10-2"
]);
assign("place-value", [
  "num-100", "big-number", "num-10000", "sj-num-100", "sj-num-10000", "sj-num-10000-2", "sj-big-number",
  "sj-big-number-2","sj-num-10000-3", "sj-num-100-2"
]);
assign("negative", [
  "negative", "sj-negative"
]);
assign("fraction", [
  "frac-intro", "frac-meaning", "sj-frac-intro", "sj-frac-meaning", "frac-addsub", "frac-mul", "frac-div",
  "sj-frac-addsub","sj-frac-mul", "sj-frac-div"
]);
assign("equation", [
  "equation", "sj-equation", "sj-equation-2", "sj-equation-3"
]);
assign("circle", [
  "circle", "sj-circle"
]);
assign("area", [
  "polygon-area", "sj-polygon-area", "area-intro", "sj-area-intro", "rectangle-square", "sj-rectangle-square",
  "sj-rectangle-square-2","parallelogram-trapezoid", "sj-parallelogram-trapezoid"
]);
assign("time", [
  "time-hm", "clock", "time-second", "sj-time-second"
]);
assign("chicken", [
  "chicken-rabbit"
]);
assign("chart", [
  "pie-chart", "bar-chart", "line-chart", "sj-bar-chart", "sj-bar-chart-2", "sj-line-chart",
  "double-stat-table","average-chart", "sj-average-chart", "data-collect", "sj-data-collect",
  "sj-data-collect-2","sj-data-collect-3", "sj-data-collect-4", "sj-data-collect-5", "sj-data-collect-6",
  "sj-data-collect-7","sj-data-collect-8"
]);
assign("tangram", [
  "sj-shapes-2-2", "sj-shapes-compose"
]);
assign("binary", [
  "sj-big-number-3"
]);
assign("golden", [
  "sj-ratio-2"
]);
assign("measurement", [
  "gram-kg", "sj-gram-kg", "length-unit", "measure-grade3", "sj-length-unit", "sj-length-unit-2",
  "sj-measure-grade3","sj-measure-grade3-2", "hectare-km2"
]);
assign("triangle", [
  "triangle", "sj-triangle"
]);
assign("probability", [
  "probability", "sj-probability"
]);
assign("counting", [
  "prep-count", "sj-prep-count", "sj-prep-count-2", "num-6to10", "num-11to20", "sj-num-6to10", "sj-num-11to20"
]);
assign("abacus", [
  "addsub-100", "addsub-100b", "addsub-10000a", "addsub-10000b", "carry-add", "sub-borrow", "sj-addsub-100",
  "sj-addsub-100-2","sj-addsub-100b", "sj-addsub-10000a", "sj-addsub-10000b", "sj-carry-add", "sj-carry-add-2",
  "sj-sub-borrow"
]);
assign("multiplication", [
  "mult-1", "mult-2", "mult-one-digit", "mult-two-digit", "mult-3x2", "sj-mult-1", "sj-mult-2",
  "sj-mult-one-digit","sj-mult-one-digit-2", "sj-mult-two-digit", "sj-mult-3x2", "sj-mult-3x2-2", "division-1",
  "division-2","division-one-digit", "division-2digit", "division-remainder", "sj-division-1", "sj-division-2",
  "sj-division-one-digit","sj-division-one-digit-2", "sj-division-2digit", "sj-division-remainder",
  "times-meaning","sj-times-meaning", "sj-times-meaning-2"
]);
assign("decimal", [
  "decimal-intro", "decimal-meaning", "decimal-add-sub", "dec-mul", "dec-div", "sj-decimal-meaning",
  "sj-decimal-add-sub","sj-dec-mul", "sj-dec-mul-2", "sj-dec-div", "sj-dec-div-2"
]);
assign("percent", [
  "percent-1", "percent-2", "sj-percent-2", "sj-percent-2-2"
]);
assign("proportion", [
  "ratio", "proportion", "sj-ratio", "sj-proportion", "sj-proportion-2", "sj-proportion-3"
]);
assign("angles", [
  "angle", "angle-measure", "sj-angle", "sj-angle-measure"
]);
assign("symmetry", [
  "motion-1", "motion-2", "motion-3", "sj-motion-1", "sj-motion-1-2", "sj-motion-3", "sj-shapes-2-3"
]);
assign("coordinates", [
  "position", "position-pair", "position-dir-2", "direction-1", "sj-position", "sj-direction-1",
  "sj-direction-1-2","sj-position-dir-2"
]);
assign("primes", [
  "factor-multiple", "sj-factor-multiple", "sj-factor-multiple-2"
]);
assign("volume", [
  "cuboid", "cylinder-cone", "shapes-1", "sj-shapes-1", "sj-cuboid", "sj-cuboid-2", "sj-cuboid-3",
  "sj-cuboid-4","sj-cylinder-cone"
]);
assign("money", [
  "money", "sj-money"
]);
assign("logic", [
  "set-venn", "reasoning"
]);
assign("calendar", [
  "date-calendar", "sj-date-calendar", "sj-date-calendar-2"
]);
assign("patterns", [
  "pattern", "sj-pattern", "sj-pattern-2", "num-shape", "sj-num-shape"
]);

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
