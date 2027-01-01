/**
 * 结构化内容页公共外壳：渲染页面样式引用与内联样式，用 ContentNodes 渲染内容树，并在挂载后按原顺序执行共享脚本与页面行为模块；人教版与苏教版内容页均为各自独立的数据与行为模块，课程目录已抽成独立目录页，详情页不再挂载侧栏，只在底部提供上一课/下一课导航。
 */
import { useEffect, useLayoutEffect, useMemo } from "react";
import type { ContentNode, ContentPageDefinition } from "../../types/content";
import { getMathHistory, historySlugOf } from "../../data/math-history";
import { getCatalog } from "../../data/catalog";
import type { Edition } from "../../data/catalog";
import { compileDarkCss } from "../../dark-css/compile-dark-css";
import sharedCourseVars from "../../generated/shared-course-vars.json";
import {
  displayLessonTitle,
  lessonFromCatalogItem,
  rememberLesson
} from "../../data/learning-progress";
import { CoursePager } from "../lesson/CoursePager";
import { ContentNodes } from "./ContentNodes";
import { runSharedScript } from "./shared-scripts";
import "./content-page.css";

export interface ContentLessonPageProps {
  readonly page: ContentPageDefinition;
  /** 与 page.scripts 中 kind="page" 的 index 一一对应的行为模块函数。 */
  readonly behaviors?: readonly (() => void)[];
}

const NO_BEHAVIORS: readonly (() => void)[] = [];

/**
 * 在 <main> 末尾依次注入“数学小史”与“单元综合练习”占位节点，
 * 由 ContentNodes 渲染成整屏 section（不修改各页数据模块）。
 */
function withEndMatter(nodes: readonly ContentNode[], sourcePath: string): readonly ContentNode[] {
  const slug = historySlugOf(sourcePath);
  const practiceKey = sourcePath.replace(/\.html$/, "");
  const hasHistory = Boolean(getMathHistory(sourcePath));
  let injected = false;
  const walk = (list: readonly ContentNode[]): ContentNode[] =>
    list.map(node => {
      if (typeof node === "string") return node;
      const [tag, attrs, children] = node;
      if (tag === "main" && children && !injected) {
        injected = true;
        const extra: ContentNode[] = [];
        if (hasHistory) extra.push(["math-history", { "data-page": slug }, []]);
        extra.push(["unit-practice", { "data-practice": practiceKey }, []]);
        return [tag, attrs, [...children, ...extra]] as const;
      }
      if (children) return [tag, attrs, walk(children)] as const;
      return node;
    });
  return walk(nodes);
}


/** 内容页所属教材版本：页面 id 形如 renjiao/<id> 或 sujiao/<id>。 */
function editionOf(page: ContentPageDefinition): "renjiao" | "sujiao" | null {
  if (page.id.startsWith("renjiao/")) return "renjiao";
  if (page.id.startsWith("sujiao/")) return "sujiao";
  return null;
}

/**
 * 所有结构化课程页共用的 React 外壳：
 * - 用 React 渲染页面样式与内容树（不注入 HTML 字符串）；
 * - 人教版与苏教版内容页各自的数据模块已写入本版本课头、页脚与返回链接（返回 catalog.html），这里只在页面底部挂载上一课/下一课导航；
 * - 按原脚本顺序执行共享脚本与页面行为模块（直接操作、小游戏、三关判题）。
 */
export function ContentLessonPage({ page, behaviors = NO_BEHAVIORS }: ContentLessonPageProps) {
  useLayoutEffect(() => {
    for (const script of page.scripts) {
      if (script.kind === "shared") {
        runSharedScript(script.shared);
      } else {
        behaviors[script.index]?.();
      }
    }
    // page 与 behaviors 都是模块级常量，只在挂载时运行一次。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const edition = editionOf(page);

  // 进入任意课程页即记录“上次学到哪里”，供首页“继续上次学习”直接跳回。
  useEffect(() => {
    if (edition) {
      const item = getCatalog(edition).find(entry => entry.href === page.sourcePath);
      if (item) {
        rememberLesson(lessonFromCatalogItem(item));
        return;
      }
      rememberLesson({
        id: page.id,
        kind: edition,
        title: displayLessonTitle(page.title),
        href: page.sourcePath,
        subtitle: edition === "sujiao" ? "苏教版" : "人教版"
      });
      return;
    }
    const kind = page.id.startsWith("boost/") ? "boost" : "games";
    rememberLesson({
      id: page.id,
      kind,
      title: displayLessonTitle(page.title),
      href: page.sourcePath,
      subtitle: kind === "boost" ? "拔高专题" : "思维训练营"
    });
  }, [page, edition]);

  // 详情页内联样式可能引用共享课程 token（如 var(--accent)）：传入共享变量表让编译器按属性上下文解析。
  const darkInlineStyles = useMemo(
    () => page.inlineStyles.map(css => compileDarkCss(css, { externalVars: sharedCourseVars })),
    [page]
  );

  const contentNodes = useMemo(() => withEndMatter(page.content, page.sourcePath), [page]);

  const content = (
    <>
      {page.styleLinks.map(href => (
        <link key={href} rel="stylesheet" href={href} />
      ))}
      {page.inlineStyles.map((css, index) => (
        <style key={`inline-style-${index}`}>{css}</style>
      ))}
      {/* 深色主题：同一份内联样式经共享编译器转为 html[data-theme="dark"] 作用域的覆盖样式（跟随首页开关即时生效） */}
      {darkInlineStyles.map((css, index) =>
        css === "" ? null : <style key={`dark-inline-style-${index}`}>{css}</style>
      )}
      <ContentNodes nodes={contentNodes} />
    </>
  );

  if (!edition) {
    return <div className="page-root">{content}</div>;
  }

  // 课程页文件名就是 catalog id（renjiao/<id>.html 或 sujiao/<id>.html）。
  const currentId = page.sourcePath.split("/").pop()?.replace(/\.html$/, "") ?? "";
  return (
    <div className="page-root">
      {content}
      <CoursePager edition={edition} currentId={currentId} />
    </div>
  );
}
