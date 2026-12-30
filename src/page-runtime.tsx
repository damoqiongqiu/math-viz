/**
 * 页面运行时入口：根据 #root 上的 data-page-id 懒加载对应的按页 React 页面组件并挂载渲染。
 */
import { createRoot } from "react-dom/client";
import type { ReactNode } from "react";
import { usePageSnap } from "./components/content/page-snap";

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
  return <Page />;
}

void boot();
