/** 旧 HTML 页面迁移后的结构化内容模型：纯数据、可序列化，由 React 组件渲染。 */

export type ContentAttrs = Readonly<Record<string, string>>;

/**
 * 元素节点：[标签名, 属性表（无属性为 null）, 子节点列表]。
 * 文本节点直接用字符串表示，保留原始空白。
 */
export type ContentElement = readonly [
  tag: string,
  attrs: ContentAttrs | null,
  children?: readonly ContentNode[]
];

export type ContentNode = string | ContentElement;

export type ContentPageScript =
  | {
      readonly kind: "shared";
      readonly src: string;
      readonly shared: string;
    }
  | {
      readonly kind: "page";
      readonly index: number;
    };

export interface ContentPageDefinition {
  readonly id: string;
  readonly sourcePath: string;
  readonly title: string;
  readonly description: string;
  /** 原 headHtml 中的样式表引用（相对页面路径，如 ../assets/ordinary-lesson.css）。 */
  readonly styleLinks: readonly string[];
  /** 原 headHtml 中的 <style> 样式文本。 */
  readonly inlineStyles: readonly string[];
  readonly content: readonly ContentNode[];
  readonly scripts: readonly ContentPageScript[];
}
