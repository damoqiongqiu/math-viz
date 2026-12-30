/**
 * 结构化内容页公共外壳：渲染页面样式引用与内联样式，用 ContentNodes 渲染内容树，并在挂载后按原顺序执行共享脚本与页面行为模块；人教版与苏教版内容页均为各自独立的数据与行为模块，统一套用共享课程侧栏 CourseSidebar（按页面所属版本选择目录）。
 */
import { useEffect, useLayoutEffect, useMemo } from "react";
import type { ContentPageDefinition } from "../../types/content";
import { getCatalog } from "../../data/catalog";
import type { Edition } from "../../data/catalog";
import { compileDarkCss } from "../../dark-css/compile-dark-css";
import sharedCourseVars from "../../generated/shared-course-vars.json";
import {
  displayLessonTitle,
  lessonFromCatalogItem,
  rememberLesson
} from "../../data/learning-progress";
import { CourseSidebar } from "../lesson/CourseSidebar";
import { ContentNodes } from "./ContentNodes";
import { runSharedScript } from "./shared-scripts";
import "./content-page.css";

export interface ContentLessonPageProps {
  readonly page: ContentPageDefinition;
  /** 与 page.scripts 中 kind="page" 的 index 一一对应的行为模块函数。 */
  readonly behaviors?: readonly (() => void)[];
}

const NO_BEHAVIORS: readonly (() => void)[] = [];

/** 内容页所属教材版本：页面 id 形如 renjiao/<id> 或 sujiao/<id>。 */
function editionOf(page: ContentPageDefinition): Edition | null {
  if (page.id.startsWith("renjiao/")) return "renjiao";
  if (page.id.startsWith("sujiao/")) return "sujiao";
  return null;
}

/**
 * 所有结构化课程页共用的 React 外壳：
 * - 用 React 渲染页面样式与内容树（不注入 HTML 字符串）；
 * - 人教版与苏教版内容页各自的数据模块已写入本版本课头、页脚与返回链接，这里只按版本挂载对应目录的侧栏；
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
      <ContentNodes nodes={page.content} />
    </>
  );

  if (!edition) {
    return <div className="page-root">{content}</div>;
  }

  // 课程页文件名就是 catalog id（renjiao/<id>.html 或 sujiao/<id>.html）。
  const currentId = page.sourcePath.split("/").pop()?.replace(/\.html$/, "") ?? "";
  return (
    <div className="course-layout">
      <CourseSidebar currentId={currentId} edition={edition} />
      <div className="course-layout-main">
        <div className="page-root">{content}</div>
      </div>
    </div>
  );
}
