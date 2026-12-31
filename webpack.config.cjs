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
              cssLinks,
              `<script defer src="${escapeHtml(scriptPath)}"></script>`,
              "</head>",
              "<body>",
              `<div id="root" data-page-id="${escapeHtml(page.id)}"></div>`,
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
        minify: isProduction
      }),
      new PageManifestPlugin(pageManifest, themeBootScript),
      new CopyWebpackPlugin({
        patterns: [
          { from: path.resolve(root, "src/static/site"), to: "." },
          { from: path.resolve(root, "src/.nojekyll"), to: ".nojekyll", toType: "file" },
          { from: path.resolve(root, "src/catalog-entry.html"), to: "catalog.html" }
        ]
      }),
      ...(isProduction
        ? [
            new MiniCssExtractPlugin({
              filename: "assets/app.[contenthash:8].css"
            })
          ]
        : [])
    ],
    optimization: {
      minimize: isProduction,
      splitChunks: false,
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
