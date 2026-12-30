/**
 * 结构化内容页公共外壳：渲染页面样式引用与内联样式，用 ContentNodes 渲染内容树，并在挂载后按原顺序执行共享脚本与页面行为模块；普通区页面统一复用共享课程侧栏 CourseSidebar。
 */
import { useEffect, useLayoutEffect } from "react";
import type { ContentPageDefinition } from "../../types/content";
import { catalog } from "../../data/catalog";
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

/**
 * 所有结构化课程页共用的 React 外壳：
 * - 用 React 渲染页面样式与内容树（不注入 HTML 字符串）；
 * - 普通区页面复用共享的 React 课程侧栏，保持与手写页一致的目录、搜索与上一课/下一课；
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

  // 进入任意课程页即记录“上次学到哪里”，供首页“继续上次学习”直接跳回。
  useEffect(() => {
    if (page.id.startsWith("ordinary/")) {
      const item = catalog.find(entry => entry.href === page.sourcePath);
      if (item) {
        rememberLesson(lessonFromCatalogItem(item));
        return;
      }
      rememberLesson({
        id: page.id,
        kind: "ordinary",
        title: displayLessonTitle(page.title),
        href: page.sourcePath,
        subtitle: "普通区"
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
  }, [page]);

  const content = (
    <>
      {page.styleLinks.map(href => (
        <link key={href} rel="stylesheet" href={href} />
      ))}
      {page.inlineStyles.map((css, index) => (
        <style key={`inline-style-${index}`}>{css}</style>
      ))}
      <ContentNodes nodes={page.content} />
    </>
  );

  if (!page.id.startsWith("ordinary/")) {
    return <div className="page-root">{content}</div>;
  }

  // 普通区页面文件名就是 catalog id（ordinary/<id>.html），侧栏据此定位当前课。
  const currentId = (page.sourcePath.split("/").pop() ?? "").replace(/\.html$/, "");
  return (
    <div className="course-layout">
      <CourseSidebar currentId={currentId} />
      <div className="course-layout-main">
        <div className="page-root">{content}</div>
      </div>
    </div>
  );
}
