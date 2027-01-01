const fs = require("node:fs");
const path = require("node:path");
const webpack = require("webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const packageJson = require("./package.json");
const pageManifest = require("./src/generated/page-manifest.json");

const root = __dirname;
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
              `<meta name="description" content="${escapeHtml(page.description)}">`,
              `<title>${escapeHtml(page.title)}</title>`,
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
        __APP_VERSION__: JSON.stringify(packageJson.version)
      }),
      new HtmlWebpackPlugin({
        template: path.resolve(root, "src/index.html"),
        favicon: path.resolve(root, "src/assets/favicon.svg"),
        chunks: ["app"],
        themeBoot: themeBootScript,
        gaMeasurementId: GA_MEASUREMENT_ID,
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
