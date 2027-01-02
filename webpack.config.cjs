const fs = require("node:fs");
const path = require("node:path");
const webpack = require("webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const packageJson = require("./package.json");
const pageManifest = require("./src/generated/page-manifest.json");
const { EDITIONS } = require("./src/data/edition-meta.ts");

const root = __dirname;
const SITE_URL = "https://damoqiongqiu.github.io/math-viz/";
const SITE_NAME = "看得见的数学";
const GITHUB_URL = "https://github.com/damoqiongqiu/math-viz";
const OG_IMAGE_URL = `${SITE_URL}assets/og-cover.png`;
const catalogByHref = new Map();
for (const edition of EDITIONS) {
  const file = edition.id === "renjiao" ? "catalog.json" : `catalog-${edition.id}.json`;
  const items = JSON.parse(fs.readFileSync(path.resolve(root, "src/data", file), "utf8"));
  for (const item of items) catalogByHref.set(item.href, { item, edition });
}
const editionById = new Map(EDITIONS.map(edition => [edition.id, edition]));
// 所有页面（首页 + 308 个课程页）首屏绘制前共用的主题引导脚本：默认 dark，读取首页开关写入的偏好。
const themeBootScript = fs.readFileSync(path.resolve(root, "src/theme-boot.js"), "utf8").trim();

// Google Analytics 4（gs 标签）：全站统一测量 ID；首页模板与每个生成页 head 都注入
const GA_MEASUREMENT_ID = "G-JKXQ80HN01";
const analyticsHeadHtml = [
  `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}"></script>`,
  `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","${GA_MEASUREMENT_ID}");</script>`
].join("");

// 详情页首屏防闪：内联主题背景 + 轻量骨架屏，CSS/JS 块加载期间不再出现白屏或无样式内容
const pageCriticalCss = [
  "html{background:#121821;color-scheme:dark}",
  'html[data-theme="light"]{background:#f6f2e9;color-scheme:light}',
  'body{margin:0;background:#121821;color:#e9eef6;font-family:"Avenir Next","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased}',
  'html[data-theme="light"] body{background:#f6f2e9;color:#1d3245}',
  "#page-boot{box-sizing:border-box;max-width:1120px;margin:0 auto;padding:26px clamp(16px,4vw,40px) 40px}",
  "#page-boot .pb-top{display:flex;align-items:center;margin-bottom:32px}",
  "#page-boot .pb-pill{display:block;width:112px;height:38px;border-radius:999px;background:rgba(255,255,255,.09)}",
  "#page-boot .pb-dot{display:block;width:38px;height:38px;margin-left:auto;border-radius:50%;background:rgba(255,255,255,.06)}",
  "#page-boot .pb-kicker{width:124px;height:14px;margin-bottom:16px;border-radius:6px;background:rgba(255,255,255,.09)}",
  "#page-boot .pb-title{width:min(64%,430px);height:42px;margin-bottom:18px;border-radius:12px;background:rgba(255,255,255,.12)}",
  "#page-boot .pb-line{width:min(80%,580px);height:14px;margin-bottom:10px;border-radius:6px;background:rgba(255,255,255,.07)}",
  "#page-boot .pb-short{width:min(46%,320px)}",
  "#page-boot .pb-card{height:210px;margin-top:34px;border:1px solid rgba(255,255,255,.08);border-radius:22px;background:rgba(255,255,255,.035)}",
  "#page-boot .pb-tip{margin:16px 0 0;color:#a9b5c5;font-size:.82rem;font-weight:700}",
  'html[data-theme="light"] #page-boot .pb-pill,html[data-theme="light"] #page-boot .pb-kicker{background:rgba(29,50,69,.09)}',
  'html[data-theme="light"] #page-boot .pb-dot,html[data-theme="light"] #page-boot .pb-line{background:rgba(29,50,69,.06)}',
  'html[data-theme="light"] #page-boot .pb-title{background:rgba(29,50,69,.11)}',
  'html[data-theme="light"] #page-boot .pb-card{border-color:rgba(29,50,69,.1);background:rgba(29,50,69,.035)}',
  'html[data-theme="light"] #page-boot .pb-tip{color:#536574}',
  "#page-boot .pb-pill,#page-boot .pb-dot,#page-boot .pb-kicker,#page-boot .pb-title,#page-boot .pb-line,#page-boot .pb-card{animation:pb-pulse 1.5s ease-in-out infinite alternate}",
  "@keyframes pb-pulse{from{opacity:.55}to{opacity:1}}",
  "@media (prefers-reduced-motion:reduce){#page-boot *{animation:none!important}}"
].join("");
const pageBootMarkup = '<div id="page-boot" aria-hidden="true"><div class="pb-top"><span class="pb-pill"></span><span class="pb-dot"></span></div><div class="pb-kicker"></div><div class="pb-title"></div><div class="pb-line"></div><div class="pb-line pb-short"></div><div class="pb-card"></div><p class="pb-tip">正在加载…</p></div>';

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const HOME_TITLE = "看得见的数学｜小学 1–6 年级九版数学可视化互动课堂与在线题库";
const HOME_DESCRIPTION = "看得见的数学是面向小学 1–6 年级的交互式数学可视化学习站：覆盖人教版、苏教版、北京版、沪教版、北师大版、青岛版、西南大学版、冀教版九套教材 104 册 891 个知识点，配 32,076 道单元综合练习、1,051 套在线检测卷与 251 套地区真题，支持互动实验、三关挑战、知识点思维导图与在线自动阅卷。";
const HOME_KEYWORDS = ["看得见的数学", "小学数学", "数学可视化", "互动数学", "人教版", "苏教版", "北京版", "沪教版", "北师大版", "青岛版", "西南大学版", "冀教版", "在线练习", "期中试卷", "期末试卷", "思维导图"];

function trimText(text, maxLength) {
  const value = String(text || "").replace(/\s+/g, " ").trim();
  if (value.length <= maxLength) return value;
  return `${value.slice(0, Math.max(1, maxLength - 1)).replace(/[，、；：\s]+$/u, "")}…`;
}

function pageEditionLabel(page) {
  const editionId = page.kind === "catalog" || page.kind === "exam" || page.kind === "mindmap" ? page.id.split("/")[1] : page.kind;
  return editionById.get(editionId)?.label ?? "";
}

function seoForPage(page) {
  const canonical = `${SITE_URL}${page.outputPath}`;
  const rawDescription = (page.description || "").trim();
  const itemInfo = catalogByHref.get(page.outputPath);
  let description = rawDescription;
  let keywords = [];
  let jsonLd;
  let pageType = "WebPage";

  if (itemInfo) {
    const { item, edition } = itemInfo;
    const head = `${edition.label}小学数学${item.grade}${item.volume}「${item.title}」（${item.unit}）`;
    const tail = "互动数学课含可视化实验、三关挑战与单元综合练习。";
    const bodyLimit = Math.max(16, 158 - head.length - tail.length - 2);
    const body = trimText(rawDescription || item.desc || `学习${item.title}，通过可操作模型理解${item.unit}的核心方法`, bodyLimit);
    description = `${head}：${body}${tail}`;
    keywords = [
      item.title,
      edition.label,
      `${item.grade}${item.volume}`,
      item.unit,
      "小学数学",
      "数学互动课件",
      "可视化教学",
      "在线练习",
      "三关挑战",
      "单元综合练习"
    ];
    jsonLd = {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: page.title,
      description,
      url: canonical,
      inLanguage: "zh-CN",
      learningResourceType: "互动数学课程",
      educationalLevel: `${item.grade}${item.volume}`,
      teaches: `${item.unit} · ${item.title}`,
      isAccessibleForFree: true,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
      publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL }
    };
  } else if (page.kind === "catalog") {
    const label = pageEditionLabel(page);
    keywords = [`${label}小学数学`, "课程目录", "全部知识点", "教材同步", "年级册次", "在线学习"];
    jsonLd = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: page.title,
      description,
      url: canonical,
      inLanguage: "zh-CN",
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL }
    };
  } else if (page.kind === "exam") {
    const label = pageEditionLabel(page);
    keywords = [`${label}小学数学`, "期中试卷", "期末试卷", "单元测试卷", "在线考试", "自动阅卷", "逐题解析", "地区真题"];
    jsonLd = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: page.title,
      description,
      url: canonical,
      inLanguage: "zh-CN",
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL }
    };
  } else if (page.kind === "mindmap") {
    const label = pageEditionLabel(page);
    keywords = [`${label}小学数学`, "知识点思维导图", "知识脉络", "单元复习", "期末复习", "小学数学思维导图"];
    jsonLd = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.title,
      description,
      url: canonical,
      inLanguage: "zh-CN",
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL }
    };
  } else if (page.kind === "boost") {
    const topic = page.title.replace(/\s*·\s*拔高区$/, "");
    if (!description) {
      description = page.outputPath === "boost/hub.html"
        ? "小学数学拔高区：76 个图解思维训练专题，覆盖和差倍、行程、鸡兔同笼、盈亏、周期、浓度、比例与几何模型，配互动解析与闯关练习。"
        : `小学数学思维拓展专题「${topic}」：图解思路、互动例题与闯关练习，帮助 1–6 年级学生建立数学模型与解题方法。`;
    }
    keywords = [topic, "小学数学", "拔高专题", "思维训练", "图解数学", "数学思维拓展"];
    jsonLd = {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: page.title,
      description,
      url: canonical,
      inLanguage: "zh-CN",
      learningResourceType: "小学数学思维训练专题",
      isAccessibleForFree: true,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL }
    };
  } else if (page.kind === "games") {
    const game = page.title.replace(/\s*·\s*思维训练营$/, "");
    if (!description) {
      description = page.outputPath === "games/hub.html"
        ? "思维训练营：10 个小学数学思维游戏，涵盖逻辑推理、找规律、凑 24 点、数独、KenKen、方块计数、展开图、推箱子、一笔画与猜数字，5 档难度自动出题。"
        : `「${game}」小学数学思维训练游戏：5 档难度自动出题、即时反馈与提示，可在玩乐中锻炼逻辑、数感、空间想象与策略思维。`;
    }
    keywords = [game, "小学数学", "思维训练", "数学游戏", "逻辑推理", "数感训练"];
    jsonLd = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.title,
      description,
      url: canonical,
      inLanguage: "zh-CN",
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL }
    };
  } else {
    keywords = [page.title, "小学数学", "互动学习"];
    jsonLd = {
      "@context": "https://schema.org",
      "@type": pageType,
      name: page.title,
      description,
      url: canonical,
      inLanguage: "zh-CN",
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL }
    };
  }
  description = trimText(description, 160);
  keywords = [...new Set(keywords.filter(Boolean).map(item => String(item).trim()).filter(Boolean))];
  return { canonical, description, keywords, jsonLd };
}

function renderSeoHead({ title, description, keywords, canonical, jsonLd, robots = "index,follow" }) {
  return [
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<meta name="keywords" content="${escapeHtml(keywords.join(","))}">`,
    `<meta name="robots" content="${robots}">`,
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    '<meta property="og:locale" content="zh_CN">',
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    `<meta property="og:image" content="${OG_IMAGE_URL}">`,
    '<meta property="og:image:width" content="1440">',
    '<meta property="og:image:height" content="900">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    `<meta name="twitter:image" content="${OG_IMAGE_URL}">`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll("<", "\\u003c")}</script>`
  ].join("");
}

const homeSeoHead = renderSeoHead({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  keywords: HOME_KEYWORDS,
  canonical: SITE_URL,
  jsonLd: {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE_URL,
        description: HOME_DESCRIPTION,
        inLanguage: "zh-CN",
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}sujiao/catalog.html?q={search_term_string}` },
          "query-input": "required name=search_term_string"
        }
      },
      { "@type": "Organization", name: SITE_NAME, url: SITE_URL, sameAs: [GITHUB_URL] }
    ]
  }
});

// 404 页：GitHub Pages 对任意不存在的路径返回根目录 404.html。完全自包含（无相对资源引用），
// 保证站点部署在任意子路径时样式与链接都可用；按主题引导脚本切换浅色 / 深色。
function renderNotFoundPage(themeBoot) {
  const editionLinks = EDITIONS.map(
    edition => `<li><a href="${SITE_URL}${edition.id}/catalog.html">${escapeHtml(edition.label)}</a></li>`
  ).join("\n");
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>页面走丢了（404）｜${SITE_NAME}</title>
<meta name="description" content="没有找到这个页面。回到${SITE_NAME}首页，继续小学 1–6 年级九版数学可视化互动课堂。">
<meta name="robots" content="noindex, follow">
<meta name="theme-color" content="#121821">
<link rel="icon" href="${SITE_URL}assets/favicon.svg" type="image/svg+xml">
<script>${themeBoot.replaceAll("</script", "<\\/script")}</script>
<style>
:root{--nf-bg:#121821;--nf-card:#1a222e;--nf-ink:#e9eef6;--nf-soft:#a9b5c5;--nf-line:#2b3545;--nf-accent:#8aabf5;--nf-on-accent:#121821}
html[data-theme="light"]{--nf-bg:#f6f2e9;--nf-card:#fffdf8;--nf-ink:#1d3245;--nf-soft:#536574;--nf-line:#ddd8cb;--nf-accent:#2e63c4;--nf-on-accent:#ffffff}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%}
body{display:flex;align-items:center;justify-content:center;padding:clamp(20px,5vw,56px);background:var(--nf-bg);color:var(--nf-ink);font-family:"Avenir Next","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased}
.nf{width:min(760px,100%);text-align:center}
.nf-code{margin:0;font-size:clamp(64px,14vw,132px);font-weight:900;line-height:1;letter-spacing:.02em;color:var(--nf-accent)}
.nf h1{margin:10px 0 8px;font-size:clamp(1.4rem,3vw,2rem);font-weight:900}
.nf-lead{margin:0 auto 22px;max-width:34em;color:var(--nf-soft);font-size:clamp(.95rem,1.6vw,1.05rem);line-height:1.7}
.nf-actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:0 0 30px}
.nf-actions a{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 22px;border-radius:999px;font-weight:800;text-decoration:none;transition:transform .16s ease}
.nf-actions a:active{transform:scale(.97)}
.nf-primary{background:var(--nf-accent);color:var(--nf-on-accent)}
.nf-ghost{border:1.5px solid var(--nf-line);color:var(--nf-ink)}
.nf-editions{margin:0 auto 22px;padding:20px clamp(14px,3vw,26px);border:1px solid var(--nf-line);border-radius:20px;background:var(--nf-card)}
.nf-editions h2{margin:0 0 12px;font-size:1rem;font-weight:800;color:var(--nf-soft)}
.nf-editions ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:8px;margin:0;padding:0;list-style:none}
.nf-editions a{display:flex;align-items:center;justify-content:center;min-height:42px;padding:6px 10px;border-radius:12px;border:1px solid var(--nf-line);color:var(--nf-ink);font-size:.92rem;font-weight:800;line-height:1.3;text-decoration:none}
.nf-editions a:hover{border-color:var(--nf-accent);color:var(--nf-accent)}
.nf-actions a:focus-visible,.nf-editions a:focus-visible{outline:3px solid var(--nf-accent);outline-offset:3px}
.nf-foot{margin:0;color:var(--nf-soft);font-size:.85rem}
@media(prefers-reduced-motion:reduce){.nf-actions a{transition:none}}
</style>
</head>
<body>
<main class="nf">
<p class="nf-code" aria-hidden="true">404</p>
<h1>这个页面走丢了</h1>
<p class="nf-lead">链接可能已经调整，或者地址输入有误。可以回到首页，或从下面的教材入口继续找一找今天要学的内容。</p>
<p class="nf-actions"><a class="nf-primary" href="${SITE_URL}">回到首页</a><a class="nf-ghost" href="${SITE_URL}sujiao/catalog.html">浏览课程目录</a></p>
<nav class="nf-editions" aria-label="九版教材目录">
<h2>按教材版本进入</h2>
<ul>
${editionLinks}
</ul>
</nav>
<p class="nf-foot">${SITE_NAME} · 小学 1–6 年级数学可视化互动课堂</p>
</main>
</body>
</html>`;
}

class PageManifestPlugin {
  constructor(manifest, themeBoot) {
    this.manifest = manifest;
    this.themeBoot = themeBoot;
  }

  apply(compiler) {
    const pluginName = "PageManifestPlugin";
    const { Compilation, sources } = compiler.webpack;

    compiler.hooks.thisCompilation.tap(pluginName, compilation => {
      compilation.hooks.processAssets.tap(
        {
          name: pluginName,
          stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL
        },
        () => {
          const runtimeFiles = compilation.entrypoints.get("page-runtime")?.getFiles() ?? [];
          const runtimeEntry = runtimeFiles.find(filename => filename.endsWith(".js"));
          if (!runtimeEntry) {
            compilation.errors.push(new Error("找不到 page-runtime 入口产物"));
            return;
          }
          const runtimeCss = runtimeFiles.filter(filename => filename.endsWith(".css"));

          for (const page of this.manifest.pages) {
            const pageDir = path.posix.dirname(page.outputPath);
            const scriptPath = path.posix.relative(pageDir, runtimeEntry);
            const cssLinks = runtimeCss
              .map(filename => `<link rel="stylesheet" href="${escapeHtml(path.posix.relative(pageDir, filename))}">`)
              .join("");
            const html = [
              "<!doctype html>",
              '<html lang="zh-CN">',
              "<head>",
              '<meta charset="UTF-8">',
              '<meta name="viewport" content="width=device-width,initial-scale=1">',
              `<title>${escapeHtml(page.title)}</title>`,
              renderSeoHead({ title: page.title, ...seoForPage(page) }),
              '<style id="react-page-root-style">#root,.page-root{display:contents}</style>',
              '<meta name="theme-color" content="#121821">',
              `<script>${this.themeBoot.replaceAll("</script", "<\\/script")}</script>`,
              `<style id="page-critical-style">${pageCriticalCss}</style>`,
              analyticsHeadHtml,
              cssLinks,
              `<script defer src="${escapeHtml(scriptPath)}"></script>`,
              "</head>",
              "<body>",
              `<div id="root" data-page-id="${escapeHtml(page.id)}"></div>`,
              pageBootMarkup,
              "</body>",
              "</html>"
            ].join("");

            compilation.emitAsset(page.outputPath, new sources.RawSource(`${html}\n`));
          }

          const sitemapUrls = [SITE_URL, ...this.manifest.pages.map(page => `${SITE_URL}${page.outputPath}`)];
          const sitemapXml = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ...sitemapUrls.map(url => `  <url><loc>${escapeHtml(url)}</loc></url>`),
            "</urlset>",
            ""
          ].join("\n");
          compilation.emitAsset("sitemap.xml", new sources.RawSource(sitemapXml));
          compilation.emitAsset(
            "robots.txt",
            new sources.RawSource(`User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`)
          );
          compilation.emitAsset("404.html", new sources.RawSource(renderNotFoundPage(this.themeBoot)));
        }
      );
    });
  }
}

module.exports = (_env, argv) => {
  const isProduction = argv.mode === "production";

  return {
    mode: isProduction ? "production" : "development",
    entry: {
      app: path.resolve(root, "src/main.tsx"),
      "page-runtime": path.resolve(root, "src/page-runtime.tsx")
    },
    output: {
      path: path.resolve(root, "dist"),
      filename: isProduction ? "assets/[name].[contenthash:8].js" : "assets/[name].js",
      chunkFilename: isProduction
        ? "assets/chunks/[name].[contenthash:8].js"
        : "assets/chunks/[name].js",
      assetModuleFilename: "assets/media/[name].[contenthash:8][ext]",
      publicPath: "",
      clean: true
    },
    resolve: {
      extensions: [".tsx", ".ts", ".jsx", ".js", ".json"]
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          use: {
            loader: "ts-loader",
            options: {
              transpileOnly: !isProduction
            }
          }
        },
        {
          test: /\.css$/i,
          use: [isProduction ? MiniCssExtractPlugin.loader : "style-loader", "css-loader"]
        },
        {
          resourceQuery: /raw/,
          type: "asset/source"
        },
        {
          test: /\.(png|jpe?g|gif|svg|webp|woff2?)$/i,
          type: "asset/resource"
        }
      ]
    },
    plugins: [
      // 版本号唯一来源是 package.json 的 version：构建时注入，页面不硬编码版本字符串。
      new webpack.DefinePlugin({
        __APP_VERSION__: JSON.stringify(packageJson.version),
        __GITHUB_URL__: JSON.stringify(GITHUB_URL)
      }),
      new HtmlWebpackPlugin({
        template: path.resolve(root, "src/index.html"),
        favicon: path.resolve(root, "src/assets/favicon.svg"),
        chunks: ["app"],
        themeBoot: themeBootScript,
        gaMeasurementId: GA_MEASUREMENT_ID,
        seoHead: homeSeoHead,
        minify: isProduction
      }),
      new PageManifestPlugin(pageManifest, themeBootScript),
      new CopyWebpackPlugin({
        patterns: [
          { from: path.resolve(root, "src/static/site"), to: "." },
          { from: path.resolve(root, "src/.nojekyll"), to: ".nojekyll", toType: "file" },
          { from: path.resolve(root, "src/catalog-entry.html"), to: "catalog.html" },
          { from: path.resolve(root, "src/generated/search-index.json"), to: "search-index.json" }
        ]
      }),
      ...(isProduction
        ? [
            new MiniCssExtractPlugin({
              filename: "assets/app.[contenthash:8].css",
              chunkFilename: "assets/css/[name].[contenthash:8].css"
            })
          ]
        : [])
    ],
    optimization: {
      minimize: isProduction,
      // 生产构建：按页异步块共享 React / AntD / 图表引擎 / 课程与练习数据 / 公共样式，避免每个页面 chunk 重复打包同一批模块。
      splitChunks: isProduction
        ? {
            chunks: "async",
            minSize: 20_000,
            minChunks: 1,
            maxAsyncRequests: 60,
            maxInitialRequests: 20,
            cacheGroups: {
              react: {
                test: /[\\/]node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,
                chunks: "async",
                priority: 60,
                enforce: true
              },
              antd: {
                test: /[\\/]node_modules[\\/](?:antd|@ant-design|@rc-component|rc-[^\\/]+|dayjs)[\\/]/,
                chunks: "async",
                priority: 50,
                enforce: true
              },
              visual: {
                test: /[\\/]node_modules[\\/](?:echarts|zrender|ice3)[\\/]/,
                chunks: "async",
                priority: 50,
                enforce: true
              },
              pilotData: {
                test: /[\\/]src[\\/]data[\\/]pilot-lessons[^\\/]*\.ts$/,
                chunks: "async",
                minChunks: 2,
                priority: 45,
                reuseExistingChunk: true
              },
              practice: {
                test: /[\\/]src[\\/]data[\\/]practice[\\/]/,
                chunks: "async",
                minChunks: 2,
                priority: 40,
                reuseExistingChunk: true
              },
              lesson: {
                test: /[\\/]src[\\/]components[\\/]lesson[\\/]/,
                chunks: "async",
                minChunks: 2,
                priority: 35,
                reuseExistingChunk: true
              },
              content: {
                test: /[\\/]src[\\/](?:content|components[\\/]content)[\\/]/,
                chunks: "async",
                minChunks: 2,
                priority: 35,
                reuseExistingChunk: true
              },
              features: {
                test: /[\\/]src[\\/]features[\\/]/,
                chunks: "async",
                minChunks: 2,
                priority: 30,
                reuseExistingChunk: true
              },
              app: {
                test: /[\\/]src[\\/]/,
                chunks: "async",
                minChunks: 2,
                priority: 20,
                reuseExistingChunk: true
              },
              styles: {
                test: /\.css$/,
                type: "css/mini-extract",
                chunks: "async",
                minChunks: 2,
                priority: 50,
                enforce: true
              },
              default: false
            }
          }
        : false,
      runtimeChunk: false
    },
    devtool: isProduction ? false : "eval-cheap-module-source-map",
    devServer: {
      port: 4173,
      hot: true,
      open: false,
      devMiddleware: {
        writeToDisk: true
      },
      historyApiFallback: {
        index: "/index.html"
      },
      client: {
        overlay: true
      }
    },
    performance: {
      maxEntrypointSize: 7_000_000,
      maxAssetSize: 7_000_000
    },
    stats: "minimal"
  };
};
