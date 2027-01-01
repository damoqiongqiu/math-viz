/**
 * 应用根组件：读取 URL hash 路由，在首页课程目录与可视化实验台之间切换，并提供全站页头、页脚与主题容器。
 */
import { AppHeader } from "./components/AppHeader";
import { CatalogPage } from "./components/CatalogPage";
import { LabPage } from "./components/LabPage";
import { useHashRoute } from "./hooks/useHashRoute";
import { usePageSnap } from "./components/content/page-snap";
import { EDITIONS, editionFromRoute, getCatalog, getEditionMeta } from "./data/catalog";

export default function App() {
  const route = useHashRoute();
  const isLab = route === "/lab";
  const edition = editionFromRoute(route);
  const editionMeta = getEditionMeta(edition);

  usePageSnap(isLab ? "app:lab" : `app:home:${edition}`);

  return (
    <div className="app-frame">
      <AppHeader route={isLab ? "/lab" : route} />
      <main>
        {isLab ? <LabPage /> : <CatalogPage key={edition} edition={edition} />}
      </main>
      <footer className="site-footer">
        <div>
          <strong>看得见的数学</strong>
          <span>静态发布，无后端，无运行时外部请求。</span>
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
