/**
 * 课程页深色样式编译器：把浅色 CSS（共享样式文件、内容页内联 <style>）编译成只作用于
 * `html[data-theme="dark"]` 的深色覆盖 CSS。
 *
 * 同一份纯函数同时供浏览器运行时（ContentLessonPage 编译页面内联样式）与构建脚本
 * （scripts/build-course-dark-css.mjs 编译共享 CSS → src/styles/course-dark.generated.css）使用，
 * 308 个课程页共用一套配色规则，不再逐页手写深色样式。
 *
 * 规则概述：
 * - 每条选择器前加 `html[data-theme="dark"]` 前缀，特异性高于原浅色规则，因此无论原样式在后
 *   还是在 body 内联都能覆盖；`!important` 原样保留。
 * - 颜色按属性语义转换：背景/表面（纸面、卡片、浅色底纹 → 深色表面）、文字（深墨/彩色字 → 浅色字）、
 *   边框（浅色线 → 深色线）、强调色（深色强调提亮，饱和填充压暗避免刺眼）。
 * - CSS 变量按名称语义 + 使用语境（color / background / border）转换。
 * - 字体、阴影、动画与 @font-face 原样跳过；透明网格线等低透明度深色叠加转为浅色叠加。
 */

export interface RGBA {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

interface HSL {
  readonly h: number;
  readonly s: number;
  readonly l: number;
  readonly a: number;
}

type VarUsage = { text: number; bg: number; border: number; other: number };

interface TransformContext {
  readonly usage: Record<string, VarUsage>;
  /** 深色值变量集合：被 `color: var(--x)` 引用时会改为浅色文字（避免深色面板变量被当文字色时看不清）。 */
  darkVars: Set<string>;
  /** 唯一一次定义、值为纯颜色的自定义属性原文：可在使用处按属性语义（文字 / 背景 / 边框）直接解析为深色值。 */
  readonly rawVars: Map<string, RGBA>;
  /** 别名变量（如 --tone: var(--blue)）：解析到最终颜色变量，供使用处字面量替换。 */
  readonly rawRefs: Map<string, string>;
  /** 在多处（如 body[data-grade]）重复定义的变量不做使用处字面量替换，继续走作用域内的变量覆盖。 */
  readonly multiVars: Set<string>;
  /** 本文本中已定义过的变量（用于让本文本内定义覆盖 externalVars，重复定义则记为 multi）。 */
  readonly inlineDefined: Set<string>;
  /** 额外作用域前缀（拼在 html[data-theme="dark"] 之后），用于只服务单个页面的样式文件。 */
  readonly scopePrefix: string;
}

export interface CompileDarkOptions {
  /** 来自共享样式的外部变量（名 → 原始浅色值文本），仅用于解析内联样式里的 var(--x)，不会生成变量覆盖。 */
  readonly externalVars?: Readonly<Record<string, string>>;
  /** 追加在 html[data-theme="dark"] 后的作用域（例如 `:where([data-page-id="boost/page-026"])`）。 */
  readonly scopePrefix?: string;
}

interface Declaration {
  readonly prop: string;
  readonly value: string;
  readonly important: boolean;
}

interface RuleNode {
  readonly kind: "rule";
  readonly selector: string;
  readonly decls: readonly Declaration[];
}

interface AtNode {
  readonly kind: "at";
  readonly prelude: string;
  readonly children: readonly CssNode[];
}

type CssNode = RuleNode | AtNode;

const RECURSIVE_AT = /^@(?:media|supports|layer|container|document)\b/i;
const SKIP_AT = /^@(?:keyframes|-webkit-keyframes|-moz-keyframes|font-face|page|property|charset|import|namespace)\b/i;
const DARK_PREFIX = 'html[data-theme="dark"]';
/** 原本是深色面板变量、却被直接当文字色写在亮色块上的兜底文字色（块底压暗后仍保持可读）。 */
const LIGHT_TEXT_FOR_DARK_VAR = "#eef2f8";

const NON_COLOR_PROPS = new Set([
  "animation",
  "animation-name",
  "animation-duration",
  "animation-delay",
  "animation-timing-function",
  "animation-iteration-count",
  "animation-direction",
  "animation-fill-mode",
  "animation-play-state",
  "transition",
  "transition-property",
  "transition-duration",
  "transition-delay",
  "transition-timing-function",
  "font",
  "font-family",
  "font-size",
  "font-weight",
  "font-style",
  "font-variant",
  "line-height",
  "letter-spacing",
  "word-spacing",
  "display",
  "position",
  "width",
  "height",
  "min-width",
  "min-height",
  "max-width",
  "max-height",
  "margin",
  "padding",
  "gap",
  "row-gap",
  "column-gap",
  "grid-template-columns",
  "grid-template-rows",
  "grid-column",
  "grid-row",
  "flex",
  "flex-direction",
  "justify-content",
  "align-items",
  "text-align",
  "text-transform",
  "text-decoration",
  "text-decoration-line",
  "white-space",
  "overflow",
  "overflow-x",
  "overflow-y",
  "opacity",
  "z-index",
  "cursor",
  "pointer-events",
  "transform",
  "transform-origin",
  "border-radius",
  "box-sizing",
  "content",
  "visibility",
  "touch-action",
  "user-select",
  "object-fit",
  "object-position",
  "aspect-ratio",
  "list-style",
  "vertical-align"
]);

/** 常见 CSS 命名色 → 十六进制（只收课程样式里会出现的浅/深底色与强调色）。 */
const NAMED_COLORS: Readonly<Record<string, string>> = {
  white: "#ffffff",
  black: "#000000",
  ivory: "#fffff0",
  beige: "#f5f5dc",
  linen: "#faf0e6",
  snow: "#fffafa",
  whitesmoke: "#f5f5f5",
  ghostwhite: "#f8f8ff",
  floralwhite: "#fffaf0",
  oldlace: "#fdf5e6",
  seashell: "#fff5ee",
  cornsilk: "#fff8dc",
  honeydew: "#f0fff0",
  mintcream: "#f5fffa",
  aliceblue: "#f0f8ff",
  gainsboro: "#dcdcdc",
  silver: "#c0c0c0",
  gray: "#808080",
  grey: "#808080",
  gold: "#ffd700",
  navy: "#000080",
  teal: "#008080",
  red: "#ff0000",
  green: "#008000",
  blue: "#0000ff",
  yellow: "#ffff00",
  orange: "#ffa500",
  purple: "#800080",
  pink: "#ffc0cb",
  brown: "#a52a2a",
  maroon: "#800000",
  olive: "#808000",
  lime: "#00ff00",
  aqua: "#00ffff",
  cyan: "#00ffff",
  magenta: "#ff00ff",
  coral: "#ff7f50",
  salmon: "#fa8072",
  tomato: "#ff6347",
  violet: "#ee82ee",
  indigo: "#4b0082",
  khaki: "#f0e68c",
  wheat: "#f5deb3",
  tan: "#d2b48c",
  plum: "#dda0dd",
  lavender: "#e6e6fa",
  crimson: "#dc143c",
  turquoise: "#40e0d0",
  skyblue: "#87ceeb",
  steelblue: "#4682b4",
  chocolate: "#d2691e",
  sienna: "#a0522d",
  peru: "#cd853f"
};

const NAMED_PATTERN = `(?<![\\w-])(?:${Object.keys(NAMED_COLORS).join("|")})(?![\\w-])`;
const COLOR_TOKEN_RE = new RegExp(`#[0-9a-fA-F]{3,8}\\b|rgba?\\(\\s*[^()]*\\)|${NAMED_PATTERN}`, "gi");

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function hexToRgba(hex: string, withAlpha = true): RGBA | null {
  const digits = hex.replace(/^#/, "");
  if (![3, 4, 6, 8].includes(digits.length)) return null;
  const expand = digits.length <= 4 ? [...digits].map(ch => ch + ch).join("") : digits;
  const r = parseInt(expand.slice(0, 2), 16);
  const g = parseInt(expand.slice(2, 4), 16);
  const b = parseInt(expand.slice(4, 6), 16);
  const a = expand.length === 8 ? parseInt(expand.slice(6, 8), 16) / 255 : 1;
  if ([r, g, b].some(n => Number.isNaN(n))) return null;
  return { r, g, b, a: withAlpha ? a : 1 };
}

function parseRgbFunction(token: string): RGBA | null {
  const match = /^rgba?\(\s*([^)]*)\)$/i.exec(token.trim());
  if (!match) return null;
  const parts = (match[1] ?? "").split(/[,/\s]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const channel = (part: string): number => {
    if (part.endsWith("%")) return Math.round((parseFloat(part) / 100) * 255);
    return Math.round(parseFloat(part));
  };
  const r = channel(parts[0] ?? "0");
  const g = channel(parts[1] ?? "0");
  const b = channel(parts[2] ?? "0");
  if ([r, g, b].some(n => Number.isNaN(n))) return null;
  let a = 1;
  if (parts.length >= 4) {
    const alphaRaw = parts[3] ?? "1";
    a = alphaRaw.endsWith("%") ? parseFloat(alphaRaw) / 100 : parseFloat(alphaRaw);
    if (Number.isNaN(a)) a = 1;
  }
  return { r: clamp(r, 0, 255), g: clamp(g, 0, 255), b: clamp(b, 0, 255), a: clamp(a, 0, 1) };
}

export function parseColor(token: string): RGBA | null {
  const trimmed = token.trim();
  if (trimmed.startsWith("#")) return hexToRgba(trimmed);
  if (/^rgba?\(/i.test(trimmed)) return parseRgbFunction(trimmed);
  const named = NAMED_COLORS[trimmed.toLowerCase()];
  if (named) return hexToRgba(named);
  return null;
}

function rgbToHsl(color: RGBA): HSL {
  const r = color.r / 255;
  const g = color.g / 255;
  const b = color.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l, a: color.a };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return { h: h * 360, s, l, a: color.a };
}

function hslToRgb(hsl: HSL): RGBA {
  const h = ((hsl.h % 360) + 360) % 360 / 360;
  const s = clamp(hsl.s, 0, 1);
  const l = clamp(hsl.l, 0, 1);
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v, a: hsl.a };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (t: number): number => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return {
    r: Math.round(channel(h + 1 / 3) * 255),
    g: Math.round(channel(h) * 255),
    b: Math.round(channel(h - 1 / 3) * 255),
    a: hsl.a
  };
}

function toHexByte(n: number): string {
  const v = clamp(Math.round(n), 0, 255);
  return v.toString(16).padStart(2, "0");
}

export function formatColor(color: RGBA): string {
  if (color.a >= 0.999) return `#${toHexByte(color.r)}${toHexByte(color.g)}${toHexByte(color.b)}`;
  const alpha = Math.round(clamp(color.a, 0, 1) * 1000) / 1000;
  return `rgba(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)}, ${alpha})`;
}

function relativeLuminance(color: RGBA): number {
  const lin = (v: number): number => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(color.r) + 0.7152 * lin(color.g) + 0.0722 * lin(color.b);
}

/** 把颜色压暗到相对亮度不超过 maxLum（保持色相/饱和度），保证压在上面的浅色字达到可读对比度。 */
function capLuminance(color: RGBA, maxLum: number): RGBA {
  if (color.a <= 0.001 || relativeLuminance(color) <= maxLum) return color;
  const hsl = rgbToHsl(color);
  let low = 0.01;
  let high = hsl.l;
  for (let i = 0; i < 22; i += 1) {
    const mid = (low + high) / 2;
    if (relativeLuminance(hslToRgb({ h: hsl.h, s: hsl.s, l: mid, a: 1 })) > maxLum) high = mid;
    else low = mid;
  }
  return hslToRgb({ h: hsl.h, s: hsl.s, l: low, a: hsl.a });
}

/** 近白/浅灰的半透明叠加（如纸面高光）在深色画面上只剩刺眼白雾，压低成极淡光晕。 */
function softenLightOverlay(hsl: HSL): HSL {
  return { h: 220, s: 0.28, l: 0.78, a: Math.min(0.14, hsl.a * 0.07) };
}

/** 低透明度深色叠加（纸面网格线、纹理）在深色底上不可见，转为淡蓝白细线。 */
function liftDarkOverlay(hsl: HSL): HSL {
  return { h: 220, s: 0.45, l: 0.74, a: Math.min(0.16, Math.max(0.035, hsl.a * 1.5)) };
}

function isNeutral(hsl: HSL): boolean {
  return hsl.s < 0.14;
}

/** 暖纸色（米白 / 奶油 / 木色纸面）统一改用与首页一致的深蓝黑表面色系（hue 220），不再保留黄棕色相。 */
function isWarmPaperHue(hsl: HSL): boolean {
  return hsl.h >= 18 && hsl.h <= 62;
}

/** 背景 / 表面色（与首页 dark 同一套深蓝黑 paper 色系：#0f131b / #171d28 / #1e2736）。 */
function mapSurface(color: RGBA): RGBA {
  if (color.a <= 0.001) return color;
  const hsl = rgbToHsl(color);
  if (isNeutral(hsl)) {
    if (hsl.l >= 0.68) {
      const l = clamp(0.072 + (hsl.l - 0.68) * 0.28, 0.07, 0.17);
      return hslToRgb({ h: 220, s: 0.24, l, a: hsl.a });
    }
    if (hsl.l >= 0.4) return hslToRgb({ h: 220, s: 0.22, l: 0.23, a: hsl.a });
    if (hsl.a < 0.35 && hsl.a > 0) return hslToRgb(liftDarkOverlay(hsl));
    return color;
  }
  if (hsl.l >= 0.86) {
    if (isWarmPaperHue(hsl)) {
      // 暖纸面 / 白卡 / 奶油底 → 深蓝黑纸面（明度阶梯与首页 .app 一致：越高越亮）
      const l = clamp(0.075 + (hsl.l - 0.7) * 0.25, 0.07, 0.16);
      return capLuminance(hslToRgb({ h: 220, s: 0.25, l, a: hsl.a }), 0.07);
    }
    // 其它浅色底纹（黄/绿/粉笔标记底）：保留色相做深色底纹，但压低饱和避免发黄发脏
    const l = clamp(0.08 + (hsl.l - 0.7) * 0.28, 0.075, 0.17);
    const s = Math.min(hsl.s * 0.38, 0.34);
    return capLuminance(hslToRgb({ h: hsl.h, s, l, a: hsl.a }), 0.07);
  }
  if (hsl.l >= 0.72) {
    // 浅色底纹（wash / soft）：压成带轻微色相的深色底
    const l = clamp(0.12 + (1 - hsl.l) * 0.42, 0.10, 0.2);
    return capLuminance(hslToRgb({ h: hsl.h, s: Math.min(hsl.s * 0.55, 0.36), l, a: hsl.a }), 0.07);
  }
  if (hsl.l >= 0.45) {
    // 中亮色块（色带、亮按钮底、彩色卡片底）：压暗到低明度，浅色字/白字都能保持足够对比度
    const l = clamp(hsl.l - 0.32, 0.24, 0.34);
    return capLuminance(hslToRgb({ h: hsl.h, s: Math.min(hsl.s, 0.85), l, a: hsl.a }), 0.07);
  }
  if (hsl.l >= 0.28) {
    // 中暗色块：再压一点，保证压在上面的浅色文字达到可读对比度
    return capLuminance(hslToRgb({ h: hsl.h, s: Math.min(hsl.s, 0.85), l: hsl.l - 0.07, a: hsl.a }), 0.07);
  }
  if (hsl.a < 0.4) return hslToRgb(liftDarkOverlay(hsl));
  // 深色暖棕面板（如拔高页深棕顶栏）也统一到深蓝黑，与首页色系一致；高饱和强调填充（金/红/绿）保持原色相
  if (hsl.l < 0.3 && hsl.s < 0.4 && isWarmPaperHue(hsl)) {
    return hslToRgb({ h: 220, s: 0.26, l: clamp(hsl.l + 0.04, 0.13, 0.19), a: hsl.a });
  }
  return capLuminance(color, 0.07);
}

/** 文字色。 */
function mapText(color: RGBA): RGBA {
  if (color.a <= 0.001) return color;
  const hsl = rgbToHsl(color);
  if (isNeutral(hsl)) {
    // 已经是亮白字保持；偏暗的浅灰字（深色下原本压在深底上的辅助字）略提亮到可读
    if (hsl.l >= 0.82) return color;
    if (hsl.l >= 0.6 && hsl.s < 0.4) {
      return hslToRgb({ h: hsl.h, s: Math.min(hsl.s, 0.18), l: 0.85, a: hsl.a });
    }
    const l = clamp(0.88 - (hsl.l - 0.2) * 0.45, 0.7, 0.92);
    return hslToRgb({ h: hsl.h, s: Math.min(hsl.s, 0.14), l, a: hsl.a });
  }
  if (hsl.l >= 0.82) return color;
  if (hsl.l >= 0.6) {
    // 浅色辅助字（常见于深色面板/色块上）：略提亮且降低饱和度，保证深色底上的对比度
    return hslToRgb({ h: hsl.h, s: Math.min(hsl.s * 0.6, 0.3), l: Math.max(hsl.l, 0.84), a: hsl.a });
  }
  const l = clamp(0.8 + (0.62 - hsl.l) * 0.14, 0.72, 0.88);
  // 偏灰的深墨色转为近中性浅灰白（在彩色块上也清晰）；高饱和强调色保留色相提亮
  const s = hsl.s >= 0.6 ? clamp(hsl.s, 0.6, 0.86) : Math.min(hsl.s * 0.5, 0.22);
  return hslToRgb({ h: hsl.h, s, l, a: hsl.a });
}

/** 边框 / 分隔线色。 */
function mapBorder(color: RGBA): RGBA {
  if (color.a <= 0.001) return color;
  const hsl = rgbToHsl(color);
  if (isNeutral(hsl)) {
    if (hsl.l >= 0.6) return hslToRgb({ h: 220, s: 0.2, l: clamp(0.2 + (hsl.l - 0.6) * 0.15, 0.2, 0.3), a: hsl.a });
    if (hsl.l >= 0.32) return hslToRgb({ h: 220, s: 0.2, l: 0.36, a: hsl.a });
    return hslToRgb({ h: 220, s: 0.22, l: clamp(hsl.l + 0.3, 0.42, 0.58), a: hsl.a });
  }
  if (hsl.l >= 0.72) {
    // 浅色边框（纸线 / 卡边）统一转为与首页一致的深蓝灰线；饱和强调色边框保留色相
    if (hsl.s < 0.62) {
      return hslToRgb({ h: 220, s: 0.23, l: clamp(0.2 + (hsl.l - 0.6) * 0.14, 0.2, 0.3), a: hsl.a });
    }
    return hslToRgb({ h: hsl.h, s: Math.min(hsl.s, 0.6), l: 0.36, a: hsl.a });
  }
  if (hsl.l < 0.42) return hslToRgb({ h: hsl.h, s: Math.min(hsl.s, 0.7), l: 0.56, a: hsl.a });
  return color;
}

/** 填充 / 线条（SVG CSS 的 fill、stroke）：深色墨线提亮，彩色保持。 */
function mapInk(color: RGBA): RGBA {
  if (color.a <= 0.001) return color;
  const hsl = rgbToHsl(color);
  if (isNeutral(hsl) && hsl.l < 0.45) return hslToRgb({ h: 220, s: 0.18, l: 0.8, a: hsl.a });
  if (!isNeutral(hsl) && hsl.l < 0.42) return hslToRgb({ ...hsl, l: 0.62 });
  return color;
}

/** 作为文字使用的强调色：深色提亮到深底上可读的浅强调色，浅色保持。 */
function mapAccentText(color: RGBA): RGBA {
  if (color.a <= 0.001) return color;
  const hsl = rgbToHsl(color);
  if (hsl.s < 0.14) return mapText(color);
  if (hsl.l >= 0.62) return color;
  const l = clamp(0.78 + (0.6 - hsl.l) * 0.14, 0.72, 0.88);
  const s = hsl.s >= 0.6 ? clamp(hsl.s, 0.6, 0.86) : Math.min(hsl.s * 0.55, 0.24);
  return hslToRgb({ h: hsl.h, s, l, a: hsl.a });
}

/** 作为填充/色块使用的强调色：与背景表面同一套压暗规则（亮填充/中暗填充都略微压深，保证浅色字对比度）。 */
function mapAccentFill(color: RGBA): RGBA {
  return mapSurface(color);
}

function hasColorToken(value: string): boolean {
  COLOR_TOKEN_RE.lastIndex = 0;
  const hit = COLOR_TOKEN_RE.test(value);
  COLOR_TOKEN_RE.lastIndex = 0;
  return hit || /#[0-9a-fA-F]{3,8}\b|rgba?\(/i.test(value);
}

const TEXT_VAR = /(?:^|[-_])(?:ink(?!-warm)|text|muted|faint|fg)(?:$|[-_\d])/i;
const LINE_VAR = /(?:^|[-_])(?:line|rule|border|grid|divider)(?:$|[-_\d])/i;
const SURFACE_VAR = /(?:^|[-_])(?:paper|bg|background|cream|card|surface|page|ground|linen|canvas|wall|board)(?:$|[-_\d])/i;
const WASH_VAR = /(?:wash|soft|tint)(?:$|[-_\d])/i;
const SKIP_VAR = /shadow|font|display|radius|emoji|family|mono|time|ease|duration/i;

/** 按变量名语义与使用语境，把变量原始浅色映射为深色值。 */
function mapGenericVar(name: string, color: RGBA, ctx: TransformContext): RGBA {
  const usage = ctx.usage[name];
  const textCount = usage?.text ?? 0;
  const bgCount = usage?.bg ?? 0;
  // 文字与边框都需要"在深底上看得见的强调色"，归为亮色用途；只有 background 才是填充色块
  const brightCount = textCount + (usage?.border ?? 0);
  const hsl = rgbToHsl(color);
  if (TEXT_VAR.test(name)) return mapText(color);
  if (LINE_VAR.test(name)) return mapBorder(color);
  if (SURFACE_VAR.test(name)) return mapSurface(color);
  if (WASH_VAR.test(name)) return hsl.l > 0.62 ? mapSurface(color) : mapAccentFill(color);
  if (/(?:^|[-_])dark(?:$|[-_\d])|navy|warm|darker|panel|felt/i.test(name)) {
    // 深色语义名多用于深色条 / 徽标底；若主要被当作文字色使用，则按文字提亮
    if (brightCount > bgCount) return mapText(color);
    return hsl.l < 0.55 ? color : mapSurface(color);
  }
  if (hsl.l >= 0.62) {
    // 浅色变量：作为文字色保留（白字 / 极浅灰字，常配在彩色块或按键上）；其余当作表面 / 填充压暗
    if (brightCount > 0 && (bgCount === 0 || hsl.l >= 0.88)) return color;
    return mapSurface(color);
  }
  if (brightCount > bgCount) return mapAccentText(color);
  if (bgCount > brightCount) return mapAccentFill(color);
  if (brightCount === 0 && bgCount === 0) {
    if (hsl.l >= 0.78) return mapSurface(color);
    if (hsl.l < 0.45) return mapText(color);
    return mapAccentFill(color);
  }
  // 文字/边框与背景用量相同：深色按面板底保留，中亮按填充压暗
  return hsl.l < 0.45 ? color : mapAccentFill(color);
}

function transformVarValue(name: string, value: string, ctx: TransformContext): string {
  if (SKIP_VAR.test(name)) return value;
  // 别名变量（如 --tone: var(--blue)）：按别名的使用语境解析目标变量后输出深色字面量
  const refName = varRefName(value);
  if (refName) {
    const raw = resolveRawColor(refName, ctx);
    if (!raw) return value;
    return formatColor(mapGenericVar(name, raw, ctx));
  }
  if (!hasColorToken(value)) return value;
  return replaceColors(value, color => mapGenericVar(name, color, ctx));
}

/** 替换值中的颜色 token，自动跳过 url(...) 内的 SVG 引用（如 url(#mah)）。 */
function replaceColors(value: string, mapper: (color: RGBA) => RGBA): string {
  const segments = value.split(/(url\([^)]*\))/i);
  return segments
    .map(segment => {
      if (/^url\(/i.test(segment)) return segment;
      return segment.replace(COLOR_TOKEN_RE, token => {
        const parsed = parseColor(token);
        if (!parsed) return token;
        const mapped = mapper(parsed);
        if (mapped === parsed) return token;
        if (
          Math.round(parsed.r) === Math.round(mapped.r) &&
          Math.round(parsed.g) === Math.round(mapped.g) &&
          Math.round(parsed.b) === Math.round(mapped.b) &&
          Math.abs(parsed.a - mapped.a) < 0.002
        ) {
          return token;
        }
        return formatColor(mapped);
      });
    })
    .join("");
}

function mapBackgroundColor(color: RGBA): RGBA {
  if (color.a <= 0.001) return color;
  const hsl = rgbToHsl(color);
  if (!isNeutral(hsl) && hsl.l >= 0.72) return mapSurface(color);
  if (isNeutral(hsl) && hsl.l >= 0.7 && hsl.a < 0.95) return hslToRgb(softenLightOverlay(hsl));
  if (isNeutral(hsl) && hsl.l >= 0.93 && hsl.a < 0.98) return hslToRgb(softenLightOverlay(hsl));
  return mapSurface(color);
}

const VAR_REF_RE = /var\(\s*(--[\w-]+)\s*(?:,[^()]*(?:\([^()]*\)[^()]*)*)?\)/g;

/**
 * 按属性语义转换值：先按上下文把 `var(--x)` 解析为对应的深色字面量（同一变量用在文字与深色面板上也不会互相打架），
 * 再转换剩余的硬编码颜色。唯一颜色变量被替换为字面量后，先用占位符保护，避免二次映射。
 */
function resolveRawColor(name: string, ctx: TransformContext, seen: Set<string> = new Set()): RGBA | null {
  if (ctx.multiVars.has(name) || seen.has(name)) return null;
  const direct = ctx.rawVars.get(name);
  if (direct) return direct;
  const ref = ctx.rawRefs.get(name);
  if (!ref) return null;
  seen.add(name);
  return resolveRawColor(ref, ctx, seen);
}

function mapValueByContext(value: string, mapper: (color: RGBA) => RGBA, ctx: TransformContext): string {
  const resolved: string[] = [];
  const withPlaceholders = value.replace(VAR_REF_RE, (match, name: string) => {
    const raw = resolveRawColor(name, ctx);
    if (!raw) return match;
    const mapped = mapper(raw);
    resolved.push(formatColor(mapped));
    return `\u0000${resolved.length - 1}\u0000`;
  });
  const transformed = replaceColors(withPlaceholders, mapper);
  return transformed.replace(/\u0000(\d+)\u0000/g, (_m, idx: string) => resolved[Number(idx)] ?? "");
}

function transformValue(prop: string, value: string, ctx: TransformContext): string {
  const lower = prop.toLowerCase();
  if (lower.startsWith("--")) return transformVarValue(prop, value, ctx);
  if (NON_COLOR_PROPS.has(lower)) return value;
  if (lower === "color" || lower === "-webkit-text-fill-color" || lower === "caret-color" || lower === "text-decoration-color") {
    return mapValueByContext(value, mapText, ctx);
  }
  if (lower === "background" || lower === "background-color" || lower === "background-image") {
    return mapValueByContext(value, mapBackgroundColor, ctx);
  }
  if (
    lower === "border" ||
    lower === "border-color" ||
    lower === "border-top" ||
    lower === "border-right" ||
    lower === "border-bottom" ||
    lower === "border-left" ||
    lower === "border-top-color" ||
    lower === "border-right-color" ||
    lower === "border-bottom-color" ||
    lower === "border-left-color" ||
    lower === "border-block" ||
    lower === "border-inline" ||
    lower === "border-block-color" ||
    lower === "border-inline-color" ||
    lower === "outline" ||
    lower === "outline-color" ||
    lower === "column-rule" ||
    lower === "column-rule-color"
  ) {
    return mapValueByContext(value, mapBorder, ctx);
  }
  if (lower === "fill" || lower === "stroke") return mapValueByContext(value, mapInk, ctx);
  if (lower === "box-shadow" || lower === "text-shadow") return value;
  if (/color$/.test(lower)) return mapValueByContext(value, mapText, ctx);
  if (/^background/.test(lower)) return mapValueByContext(value, mapBackgroundColor, ctx);
  if (/^border|^outline|^column-rule/.test(lower)) return mapValueByContext(value, mapBorder, ctx);
  return value;
}

function stripComments(css: string): string {
  let out = "";
  let i = 0;
  const n = css.length;
  while (i < n) {
    const ch = css[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      out += ch;
      i += 1;
      while (i < n) {
        out += css[i];
        if (css[i] === "\\") {
          i += 1;
          if (i < n) out += css[i];
          i += 1;
          continue;
        }
        if (css[i] === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end === -1 ? n : end + 2;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function findBlockEnd(css: string, openIndex: number): number {
  let depth = 0;
  let i = openIndex;
  const n = css.length;
  while (i < n) {
    const ch = css[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i += 1;
      while (i < n) {
        if (css[i] === "\\") {
          i += 2;
          continue;
        }
        if (css[i] === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return i;
    }
    i += 1;
  }
  return n - 1;
}

function parseDeclarations(text: string): Declaration[] {
  const decls: Declaration[] = [];
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  let i = 0;
  const n = text.length;
  while (i < n) {
    const ch = text[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      current += ch;
      i += 1;
      while (i < n) {
        current += text[i];
        if (text[i] === "\\") {
          i += 1;
          if (i < n) current += text[i];
          i += 1;
          continue;
        }
        if (text[i] === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    if (ch === "(") depth += 1;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    if (ch === ";" && depth === 0) {
      parts.push(current);
      current = "";
      i += 1;
      continue;
    }
    current += ch;
    i += 1;
  }
  if (current.trim() !== "") parts.push(current);
  for (const part of parts) {
    const colon = part.indexOf(":");
    if (colon === -1) continue;
    const prop = part.slice(0, colon).trim();
    if (prop === "" || prop.startsWith("//")) continue;
    const rawValue = part.slice(colon + 1).trim();
    if (rawValue === "") continue;
    const important = /!\s*important\s*$/i.test(rawValue);
    const value = important ? rawValue.replace(/!\s*important\s*$/i, "").trim() : rawValue;
    decls.push({ prop, value, important });
  }
  return decls;
}

function parseCss(css: string): CssNode[] {
  const source = stripComments(css);
  const nodes: CssNode[] = [];
  let i = 0;
  const n = source.length;
  while (i < n) {
    while (i < n && /\s/.test(source[i] ?? "")) i += 1;
    if (i >= n) break;
    const ch = source[i];
    if (ch === "}" || ch === ";") {
      i += 1;
      continue;
    }
    let j = i;
    let depth = 0;
    let found = -1;
    while (j < n) {
      const c = source[j];
      if (c === '"' || c === "'") {
        const quote = c;
        j += 1;
        while (j < n) {
          if (source[j] === "\\") {
            j += 2;
            continue;
          }
          if (source[j] === quote) {
            j += 1;
            break;
          }
          j += 1;
        }
        continue;
      }
      if (c === "(") depth += 1;
      else if (c === ")") depth = Math.max(0, depth - 1);
      if (depth === 0 && (c === "{" || c === ";")) {
        found = j;
        break;
      }
      j += 1;
    }
    if (found === -1) break;
    const prelude = source.slice(i, found).trim();
    if (source[found] === ";") {
      i = found + 1;
      continue;
    }
    const blockEnd = findBlockEnd(source, found);
    const inner = source.slice(found + 1, blockEnd);
    if (RECURSIVE_AT.test(prelude)) {
      nodes.push({ kind: "at", prelude, children: parseCss(inner) });
    } else if (SKIP_AT.test(prelude)) {
      // 关键帧 / 字体定义等：不生成深色覆盖
    } else if (prelude.startsWith("@")) {
      // 其它未知 at-rule 保守跳过
    } else if (prelude !== "") {
      nodes.push({ kind: "rule", selector: prelude, decls: parseDeclarations(inner) });
    }
    i = blockEnd + 1;
  }
  return nodes;
}

function scopeSelector(selector: string, prefix: string): string {
  const scope = prefix === "" ? DARK_PREFIX : `${DARK_PREFIX}${prefix}`;
  const list = selector
    .split(",")
    .map(part => part.trim())
    .filter(Boolean)
    .map(sel => {
      if (sel === ":root" || sel === "html") return scope;
      if (/^:root(?![-\w])/.test(sel)) return sel.replace(/^:root/, scope);
      if (/^html(?![-\w])/.test(sel)) return sel.replace(/^html/, scope);
      return `${scope} ${sel}`;
    });
  return list.join(", ");
}

function collectVarUsage(nodes: readonly CssNode[], usage: Record<string, VarUsage>): void {
  for (const node of nodes) {
    if (node.kind === "at") {
      collectVarUsage(node.children, usage);
      continue;
    }
    for (const decl of node.decls) {
      if (decl.prop.startsWith("--")) continue;
      const lower = decl.prop.toLowerCase();
      const matches = decl.value.matchAll(/var\(\s*(--[\w-]+)/g);
      for (const match of matches) {
        const name = match[1];
        if (!name) continue;
        const entry = usage[name] ?? (usage[name] = { text: 0, bg: 0, border: 0, other: 0 });
        if (lower === "color" || lower === "fill" || lower === "stroke") entry.text += 1;
        else if (lower.startsWith("background")) entry.bg += 1;
        else if (/^border|^outline|^column-rule/.test(lower)) entry.border += 1;
        else entry.other += 1;
      }
    }
  }
}

function emitNodes(nodes: readonly CssNode[], ctx: TransformContext): string[] {
  const chunks: string[] = [];
  for (const node of nodes) {
    if (node.kind === "at") {
      const inner = emitNodes(node.children, ctx);
      if (inner.length > 0) chunks.push(`${node.prelude}{${inner.join("")}}`);
      continue;
    }
    const emitted: string[] = [];
    for (const decl of node.decls) {
      const next = transformValue(decl.prop, decl.value, ctx);
      if (next === decl.value) continue;
      emitted.push(`${decl.prop}:${next}${decl.important ? " !important" : ""}`);
    }
    if (emitted.length === 0) continue;
    const selector = scopeSelector(node.selector, ctx.scopePrefix);
    if (selector === "") continue;
    chunks.push(`${selector}{${emitted.join(";")}}`);
  }
  return chunks;
}

/** 变量原文是否为单个颜色（十六进制 / rgb / 命名色，或单个 var(--x) 已解引用不值得再查时跳过）。 */
function rawVarColor(value: string): RGBA | null {
  const trimmed = value.trim();
  if (trimmed === "" || /[\s,()]/.test(trimmed.replace(/^rgba?\(|^hsla?\(/i, ""))) {
    if (!/^rgba?\([^()]*\)$/i.test(trimmed)) return null;
  }
  return parseColor(trimmed);
}

function varRefName(value: string): string | null {
  const match = /^var\(\s*(--[\w-]+)\s*\)$/.exec(value.trim());
  return match?.[1] ?? null;
}

/** 收集自定义属性的原始纯颜色值 / 别名引用（记录重复定义，重复定义的不做使用处字面量替换）。 */
function collectRawVars(nodes: readonly CssNode[], ctx: TransformContext): void {
  for (const node of nodes) {
    if (node.kind === "at") {
      collectRawVars(node.children, ctx);
      continue;
    }
    for (const decl of node.decls) {
      if (!decl.prop.startsWith("--")) continue;
      if (SKIP_VAR.test(decl.prop)) continue;
      const raw = rawVarColor(decl.value);
      const ref = raw ? null : varRefName(decl.value);
      if (!raw && !ref) continue;
      if (ctx.inlineDefined.has(decl.prop)) {
        ctx.multiVars.add(decl.prop);
        continue;
      }
      ctx.inlineDefined.add(decl.prop);
      if (raw) {
        ctx.rawVars.set(decl.prop, raw);
        ctx.rawRefs.delete(decl.prop);
      } else if (ref) {
        ctx.rawRefs.set(decl.prop, ref);
        ctx.rawVars.delete(decl.prop);
      }
    }
  }
}

/** 预扫描所有自定义属性的深色转换结果，记录转换后仍是深色（HSL 明度 < 0.5）的变量名。 */
function collectDarkVars(nodes: readonly CssNode[], ctx: TransformContext): void {
  for (const node of nodes) {
    if (node.kind === "at") {
      collectDarkVars(node.children, ctx);
      continue;
    }
    for (const decl of node.decls) {
      if (!decl.prop.startsWith("--")) continue;
      const mapped = transformVarValue(decl.prop, decl.value, ctx);
      if (!hasColorToken(mapped)) continue;
      let darkest = 1;
      const segments = mapped.split(/(url\([^)]*\))/i);
      for (const segment of segments) {
        if (/^url\(/i.test(segment)) continue;
        COLOR_TOKEN_RE.lastIndex = 0;
        const tokens = segment.match(COLOR_TOKEN_RE) ?? [];
        COLOR_TOKEN_RE.lastIndex = 0;
        for (const token of tokens) {
          const parsed = parseColor(token);
          if (parsed) darkest = Math.min(darkest, rgbToHsl(parsed).l);
        }
      }
      if (darkest < 0.5) ctx.darkVars.add(decl.prop);
    }
  }
}

/**
 * 编译浅色 CSS 为深色覆盖 CSS。没有颜色变化时返回空字符串。
 * @param css 浅色样式文本（共享 CSS 文件或页面内联 <style> 内容）
 * @param options 外部变量表（内联样式引用共享 token 时用于解析）与可选作用域前缀
 */
export function compileDarkCss(css: string, options: CompileDarkOptions = {}): string {
  if (!css || !/color|background|border|fill|stroke|#[0-9a-fA-F]{3,8}|rgba?\(/i.test(css)) return "";
  const nodes = parseCss(css);
  if (nodes.length === 0) return "";
  const usage: Record<string, VarUsage> = {};
  collectVarUsage(nodes, usage);
  const ctx: TransformContext = {
    usage,
    darkVars: new Set<string>(),
    rawVars: new Map<string, RGBA>(),
    rawRefs: new Map<string, string>(),
    multiVars: new Set<string>(),
    inlineDefined: new Set<string>(),
    scopePrefix: options.scopePrefix ?? ""
  };
  for (const [name, value] of Object.entries(options.externalVars ?? {})) {
    if (SKIP_VAR.test(name)) continue;
    const raw = rawVarColor(value);
    if (raw) ctx.rawVars.set(name, raw);
    else if (varRefName(value)) ctx.rawRefs.set(name, value.trim());
  }
  collectRawVars(nodes, ctx);
  collectDarkVars(nodes, ctx);
  return emitNodes(nodes, ctx).join("\n");
}
