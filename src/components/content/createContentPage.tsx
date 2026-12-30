/**
 * 页面组件工厂：把结构化内容页定义与行为模块包装成按页懒加载的 React 页面组件，供内容树页面统一复用。
 */
import type { ComponentType } from "react";
import type { ContentPageDefinition } from "../../types/content";
import { ContentLessonPage } from "./ContentLessonPage";

/**
 * 把结构化内容页定义包装成按页懒加载的 React 页面组件。
 * 页面文件只需要导入内容树和行为模块，不再重复写外壳代码。
 */
export function createContentPage(
  page: ContentPageDefinition,
  behaviors: readonly (() => void)[] = []
): ComponentType {
  return function ContentPage() {
    return <ContentLessonPage page={page} behaviors={behaviors} />;
  };
}
