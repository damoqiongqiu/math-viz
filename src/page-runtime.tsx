/**
 * 页面运行时入口：根据 #root 上的 data-page-id 懒加载对应的按页 React 页面组件并挂载渲染。
 */
import { createRoot } from "react-dom/client";
import { useLayoutEffect } from "react";
import type { ReactNode } from "react";
import { usePageSnap } from "./components/content/page-snap";
import { initThemeSync } from "./theme";
import { initTvRemote } from "./tv-remote";
import "./styles/design-base.css";
import "./styles/course-dark.generated.css";
import "./styles/course-dark.css";

// 所有课程页共用：先同步首页主题（默认 dark，并通过 storage 事件跟随首页开关实时切换），再接入电视遥控器增强
initThemeSync();
initTvRemote();

declare let __webpack_public_path__: string;

// Every lesson is one directory below the site root. Point async page chunks at
// the shared `assets/` directory without hard-coding the GitHub Pages base path.
__webpack_public_path__ = new URL("../", document.baseURI).href;

async function boot() {
  const container = document.getElementById("root");
  const pageId = container?.dataset.pageId;

  if (!container || !pageId) {
    throw new Error("页面缺少 #root 或 data-page-id");
  }

  // 标记当前页面 id：供只属于单页的深色样式（[data-page-id="..."] 作用域）精确命中，避免跨页污染。
  document.documentElement.dataset.pageId = pageId;

  const module = await import(
    /* webpackChunkName: "page-[request]" */
    `./pages/${pageId}.tsx`
  );
  const Page = module.default as () => ReactNode;
  createRoot(container).render(<PageHost Page={Page} pageId={pageId} />);
}

/** 在页面挂载完成后接入整屏滚动，所有内容页与手写 React 页面共用同一套逻辑。 */
function PageHost({ Page, pageId }: { Page: () => ReactNode; pageId: string }) {
  usePageSnap(pageId);
  // 首屏骨架屏在 React 完成首帧提交前保持显示，内容挂载后立即移除，避免白屏与布局跳动
  useLayoutEffect(() => {
    document.getElementById("page-boot")?.remove();
  }, []);
  return <Page />;
}

void boot();
