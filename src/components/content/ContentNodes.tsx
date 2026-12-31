/**
 * 结构化内容树渲染器：把 [标签, 属性表, 子节点] 递归转换为 React 元素，并过滤表格结构标签之间的空白文本节点。
 */
import { createElement, Fragment } from "react";
import type { ReactNode } from "react";
import type { ContentNode } from "../../types/content";
import { MathHistorySection } from "../lesson/MathHistorySection";
import { UnitPracticeSection } from "../lesson/UnitPracticeSection";
import { toReactProps } from "./props";

/** 表格结构标签之间的缩进空白不能作为文本子节点，否则 React 会报嵌套警告。 */
const TABLE_STRUCTURE_TAGS = new Set(["table", "thead", "tbody", "tfoot", "tr", "colgroup"]);

function renderNodes(nodes: readonly ContentNode[]): ReactNode[] {
  return nodes.map((node, index) => renderNode(node, index));
}

function renderNode(node: ContentNode, key: number): ReactNode {
  if (typeof node === "string") return node;
  const [tag, attrs, children] = node;
  // 运行时注入的占位节点：按页面 slug 渲染“数学小史”整屏（无对应条目时返回 null）
  if (tag === "math-history") {
    return createElement(MathHistorySection, { key, pageId: attrs?.["data-page"] ?? "" });
  }
  if (tag === "unit-practice") {
    return createElement(UnitPracticeSection, { key, pageId: attrs?.["data-practice"] ?? "" });
  }
  const props: Record<string, unknown> = { key, ...toReactProps(tag, attrs) };
  let childNodes = children;
  if (childNodes && TABLE_STRUCTURE_TAGS.has(tag)) {
    childNodes = childNodes.filter(child => typeof child !== "string" || child.trim() !== "");
  }
  if (childNodes && childNodes.length > 0) {
    return createElement(tag, props, renderNodes(childNodes));
  }
  return createElement(tag, props);
}

/** 递归把结构化内容树渲染成 React 元素，不拼接 HTML 字符串。 */
export function ContentNodes({ nodes }: { readonly nodes: readonly ContentNode[] }) {
  return createElement(Fragment, null, renderNodes(nodes));
}
