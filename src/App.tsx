/**
 * 应用根组件：读取 URL hash 路由，在首页课程目录与可视化实验台之间切换，并提供全站页头、页脚与主题容器。
 */
import { Suspense, lazy } from "react";
import { GithubOutlined } from "@ant-design/icons";
import { AppHeader } from "./components/AppHeader";
import { CatalogPage } from "./components/CatalogPage";
import { useHashRoute } from "./hooks/useHashRoute";
import { usePageSnap } from "./components/content/page-snap";
import { EDITIONS, editionFromRoute, getCatalog, getEditionMeta } from "./data/catalog";
import type { Edition } from "./data/catalog";

declare const __GITHUB_URL__: string;

// 实验台只在 #/lab 路由需要，懒加载把 ECharts / ICE3 从首页首屏包中拆出。
const LabPage = lazy(() => import("./components/LabPage").then(module => ({ default: module.LabPage })));

/** 首页路由：目录内容同步渲染，挂载后立即接入整屏吸附。 */
function HomeRoute({ edition }: { readonly edition: Edition }) {
  usePageSnap(`app:home:${edition}`);
  return <CatalogPage key={edition} edition={edition} />;
}

/** 实验台路由：放在 Suspense 内，等懒加载组件真正挂载后再初始化整屏吸附。 */
function LabRoute() {
  usePageSnap("app:lab");
  return <LabPage />;
}

export default function App() {
  const route = useHashRoute();
  const isLab = route === "/lab";
  const edition = editionFromRoute(route);
  const editionMeta = getEditionMeta(edition);

  return (
    <div className="app-frame">
      <AppHeader route={isLab ? "/lab" : route} />
      <main>
        <Suspense fallback={null}>{isLab ? <LabRoute /> : <HomeRoute edition={edition} />}</Suspense>
      </main>
      <footer className="site-footer">
        <div>
          <strong>看得见的数学</strong>
          <span>静态发布，无后端，无运行时外部请求。</span>
          <a
            className="footer-github"
            href={__GITHUB_URL__}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="在 GitHub 查看项目源码"
            title="GitHub 项目仓库"
          >
            <GithubOutlined aria-hidden="true" />
          </a>
        </div>
        <span>
          {isLab
            ? `小学数学 · 多版本教材（${EDITIONS.map(item => item.label).join("、")}）· ${EDITIONS.reduce((sum, item) => sum + getCatalog(item.id).length, 0)} 个课内知识点 · 76 个拔高专题`
            : `小学数学 · ${editionMeta.label} · ${editionMeta.stageLabel} · ${getCatalog(edition).length} 个课内知识点 · 76 个拔高专题`}
        </span>
      </footer>
    </div>
  );
}
