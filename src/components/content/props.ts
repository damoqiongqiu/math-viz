import type { CSSProperties } from "react";
import type { ContentAttrs } from "../../types/content";

/**
 * 旧页面属性名（HTML 小写）→ React props。
 * data-* / aria-* 原样透传，其余只映射会触发 React 警告或语义变化的少量属性。
 */
const ATTR_NAME_MAP: Readonly<Record<string, string>> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  inputmode: "inputMode",
  autocomplete: "autoComplete",
  spellcheck: "spellCheck",
  readonly: "readOnly",
  maxlength: "maxLength",
  minlength: "minLength",
  colspan: "colSpan",
  rowspan: "rowSpan",
  contenteditable: "contentEditable",
  crossorigin: "crossOrigin",
  srcset: "srcSet",
  viewbox: "viewBox",
  preserveaspectratio: "preserveAspectRatio",
  markerwidth: "markerWidth",
  markerheight: "markerHeight",
  markerunits: "markerUnits",
  refx: "refX",
  refy: "refY",
  "stroke-width": "strokeWidth",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-opacity": "strokeOpacity",
  "stroke-miterlimit": "strokeMiterlimit",
  "fill-opacity": "fillOpacity",
  "fill-rule": "fillRule",
  "clip-rule": "clipRule",
  "clip-path": "clipPath",
  "text-anchor": "textAnchor",
  "font-size": "fontSize",
  "font-family": "fontFamily",
  "font-weight": "fontWeight",
  "marker-end": "markerEnd",
  "marker-start": "markerStart",
  "marker-mid": "markerMid",
  "dominant-baseline": "dominantBaseline",
  "alignment-baseline": "alignmentBaseline",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "vector-effect": "vectorEffect",
  "xlink:href": "xlinkHref"
};

const BOOLEAN_ATTRS = new Set([
  "hidden",
  "disabled",
  "checked",
  "selected",
  "readonly",
  "required",
  "multiple",
  "open",
  "autofocus",
  "autoplay",
  "loop",
  "muted",
  "controls",
  "novalidate",
  "playsinline",
  "reversed",
  "default",
  "allowfullscreen",
  "defer",
  "async"
]);

const FORM_VALUE_TAGS = new Set(["input", "textarea", "select"]);

/** 把内联 style 字符串（含 CSS 变量）转成 React style 对象。 */
export function parseInlineStyle(style: string): CSSProperties {
  const result: Record<string, string> = {};
  for (const declaration of style.split(";")) {
    const colon = declaration.indexOf(":");
    if (colon < 0) continue;
    const rawName = declaration.slice(0, colon).trim();
    const value = declaration.slice(colon + 1).trim();
    if (!rawName || !value) continue;
    const name = rawName.startsWith("--")
      ? rawName
      : rawName.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
    result[name] = value;
  }
  return result as CSSProperties;
}

/**
 * 表单的 value / checked 统一走非受控属性（defaultValue / defaultChecked），
 * 避免 React 接管后让旧交互脚本对 input.value 的读写失效。
 */
export function toReactProps(tag: string, attrs: ContentAttrs | null): Record<string, unknown> {
  const props: Record<string, unknown> = {};
  if (!attrs) return props;

  for (const [name, value] of Object.entries(attrs)) {
    if (name === "style") {
      props.style = parseInlineStyle(value);
      continue;
    }
    if (name === "value" && FORM_VALUE_TAGS.has(tag)) {
      props.defaultValue = value;
      continue;
    }
    if (name === "checked" && tag === "input") {
      props.defaultChecked = value !== "false";
      continue;
    }
    if (name === "selected" && tag === "option") {
      // 表单由旧脚本按 DOM 顺序读取，保持默认第一项即可。
      continue;
    }
    const mapped = ATTR_NAME_MAP[name] ?? name;
    if (BOOLEAN_ATTRS.has(name)) {
      props[mapped] = value !== "false";
      continue;
    }
    props[mapped] = value;
  }

  return props;
}
