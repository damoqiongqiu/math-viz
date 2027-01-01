/**
 * 知识点思维导图数据与布局工具：按教材版本、年级、册次把课程目录整理成「册 → 单元 → 知识点」三级树，
 * 并计算双向思维导图的节点坐标与连线路径（纯函数，确定性输出，供页面与测试共用）。
 */
export type MindMapEdition = "renjiao" | "sujiao" | "beijing" | "shanghai" | "beishida" | "qingdao" | "qingdao54" | "xinan" | "jijiao";
export type MindMapVolume = "上册" | "下册";

export interface MindMapCatalogItem {
  readonly id: string;
  readonly title: string;
  readonly grade: string;
  readonly volume: string;
  readonly unit: string;
  readonly action: string;
  readonly href: string;
  readonly desc: string;
}

export interface MindMapLeaf {
  readonly id: string;
  readonly title: string;
  readonly action: string;
  readonly desc: string;
  readonly href: string;
}

export interface MindMapUnit {
  readonly index: number;
  readonly name: string;
  readonly leaves: readonly MindMapLeaf[];
}

export interface MindMapBook {
  readonly edition: MindMapEdition;
  readonly editionLabel: string;
  readonly key: string;
  readonly grade: string;
  readonly gradeIndex: number;
  readonly volume: MindMapVolume;
  readonly book: string;
  readonly units: readonly MindMapUnit[];
  readonly unitCount: number;
  readonly leafCount: number;
}

export const MINDMAP_EDITIONS = [
  { id: "renjiao", label: "人教版", grades: 6 },
  { id: "sujiao", label: "苏教版", grades: 6 },
  { id: "beijing", label: "北京版", grades: 6 },
  { id: "shanghai", label: "沪教版", grades: 5 },
  { id: "beishida", label: "北师大版", grades: 6 },
  { id: "qingdao", label: "青岛版", grades: 6 },
  { id: "qingdao54", label: "青岛版（五四制）", grades: 5 },
  { id: "xinan", label: "西南大学版", grades: 6 },
  { id: "jijiao", label: "冀教版", grades: 6 }
] as const;

export const MINDMAP_GRADES = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级"] as const;
export const MINDMAP_VOLUMES: readonly MindMapVolume[] = ["上册", "下册"];

/** 册次 deep-link key，例如一年级上册 → g1-shang。 */
export function mindMapBookKey(gradeIndex: number, volume: string): string {
  return `g${gradeIndex + 1}-${volume === "上册" ? "shang" : "xia"}`;
}

export function parseMindMapBookKey(key: string | null | undefined): { gradeIndex: number; volume: MindMapVolume } | null {
  const match = /^g([1-6])-(shang|xia)$/.exec(key ?? "");
  if (!match) return null;
  return { gradeIndex: Number(match[1]) - 1, volume: match[2] === "shang" ? "上册" : "下册" };
}

function buildBook(
  items: readonly MindMapCatalogItem[],
  edition: MindMapEdition,
  editionLabel: string,
  gradeIndex: number,
  volume: MindMapVolume
): MindMapBook | null {
  const grade = MINDMAP_GRADES[gradeIndex];
  if (!grade) return null;
  const scoped = items.filter(item => item.grade === grade && item.volume === volume);
  if (!scoped.length) return null;
  const unitBuckets = new Map<string, MindMapLeaf[]>();
  for (const item of scoped) {
    if (!unitBuckets.has(item.unit)) unitBuckets.set(item.unit, []);
    unitBuckets.get(item.unit)!.push({
      id: item.id,
      title: item.title,
      action: item.action,
      desc: item.desc,
      href: item.href
    });
  }
  const units: MindMapUnit[] = Array.from(unitBuckets.entries()).map(([name, leaves], i) => ({
    index: i + 1,
    name,
    leaves
  }));
  return {
    edition,
    editionLabel,
    key: mindMapBookKey(gradeIndex, volume),
    grade,
    gradeIndex,
    volume,
    book: `${grade}${volume}`,
    units,
    unitCount: units.length,
    leafCount: units.reduce((sum, unit) => sum + unit.leaves.length, 0)
  };
}

/** 按「年级 → 上册/下册」顺序生成某版本的全部册次思维导图数据。 */
export function listMindMapBooks(
  items: readonly MindMapCatalogItem[],
  edition: MindMapEdition,
  editionLabel: string
): MindMapBook[] {
  const meta = MINDMAP_EDITIONS.find(entry => entry.id === edition);
  const gradeCount = meta?.grades ?? 6;
  const books: MindMapBook[] = [];
  for (let gradeIndex = 0; gradeIndex < gradeCount; gradeIndex += 1) {
    for (const volume of MINDMAP_VOLUMES) {
      const book = buildBook(items, edition, editionLabel, gradeIndex, volume);
      if (book) books.push(book);
    }
  }
  return books;
}

export const MINDMAP_LAYOUT = {
  width: 1262,
  centerX: 631,
  rootWidth: 204,
  rootHeight: 92,
  unitWidth: 196,
  leafWidth: 230,
  gapRoot: 40,
  gapUnitLeaf: 40,
  marginTop: 32,
  marginBottom: 32,
  blockGap: 24,
  leafGap: 10,
  leafOneLineHeight: 34,
  leafTwoLineHeight: 50,
  unitOneLineHeight: 42,
  unitTwoLineHeight: 58,
  leafMaxUnits: 14,
  unitMaxUnits: 10,
  colorCount: 12
} as const;

/** 估算一段文字在 13px 字号下的占位宽度：全角/中文记 1，ASCII 记 0.55。 */
export function visualTextLength(text: string): number {
  let total = 0;
  for (const ch of Array.from(text)) {
    total += /[\u2e80-\u9fff\uff00-\uffef]/.test(ch) ? 1 : 0.55;
  }
  return total;
}

const CLOSING_PUNCTUATION = /[）】、，。：；”」』）》】]/;

/** 把长标题折成最多两行，避免行首出现收尾标点导致阅读别扭。 */
export function wrapMindMapText(text: string, maxUnits: number, maxLines = 2): string[] {
  const chars = Array.from(text);
  const total = visualTextLength(text);
  if (total <= maxUnits) return [text];
  if (total <= maxUnits * maxLines) {
    // 两行以内时按总宽度平均分行，避免末行只剩一两个字。
    const lineCount = Math.ceil(total / maxUnits);
    const target = total / lineCount;
    const lines: string[] = [];
    let current = "";
    let currentWidth = 0;
    for (let i = 0; i < chars.length; i += 1) {
      const ch = chars[i]!;
      const width = visualTextLength(ch);
      const next = chars[i + 1];
      const canBreak =
        current.length > 0 &&
        lines.length < lineCount - 1 &&
        currentWidth >= target &&
        !CLOSING_PUNCTUATION.test(ch) &&
        !(next && CLOSING_PUNCTUATION.test(next));
      if (canBreak) {
        lines.push(current);
        current = "";
        currentWidth = 0;
      }
      current += ch;
      currentWidth += width;
      if (currentWidth > maxUnits && lines.length < lineCount - 1) {
        lines.push(current);
        current = "";
        currentWidth = 0;
      }
    }
    if (current) lines.push(current);
    if (lines.length <= maxLines) return lines;
    return [...lines.slice(0, maxLines - 1), lines.slice(maxLines - 1).join("")];
  }
  const lines: string[] = [];
  let current = "";
  let currentWidth = 0;
  for (const ch of chars) {
    const width = visualTextLength(ch);
    if (current && currentWidth + width > maxUnits && !CLOSING_PUNCTUATION.test(ch)) {
      lines.push(current);
      current = "";
      currentWidth = 0;
    }
    current += ch;
    currentWidth += width;
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const rest = lines.slice(maxLines - 1).join("");
    const trimmed = rest.length > 1 && visualTextLength(rest) > maxUnits + 1 ? `${rest.slice(0, -1)}…` : rest;
    return [...lines.slice(0, maxLines - 1), trimmed];
  }
  return lines;
}

function estimateWidth(text: string, maxUnits: number): number {
  const lines = wrapMindMapText(text, maxUnits);
  return Math.max(...lines.map(line => visualTextLength(line)));
}

export interface MindMapLayoutLeaf {
  readonly id: string;
  readonly title: string;
  readonly action: string;
  readonly desc: string;
  readonly href: string;
  readonly lines: readonly string[];
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface MindMapLayoutUnit {
  readonly index: number;
  readonly name: string;
  readonly lines: readonly string[];
  readonly side: "left" | "right";
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly colorIndex: number;
  readonly collapsed: boolean;
  readonly hiddenLeaves: number;
  readonly leaves: readonly MindMapLayoutLeaf[];
  readonly anchorX: number;
  readonly anchorY: number;
}

export interface MindMapLayoutLink {
  readonly id: string;
  readonly kind: "root" | "leaf";
  readonly unitIndex: number;
  readonly leafId?: string;
  readonly colorIndex: number;
  readonly d: string;
}

export interface MindMapLayout {
  readonly width: number;
  readonly height: number;
  readonly root: { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
  readonly units: readonly MindMapLayoutUnit[];
  readonly links: readonly MindMapLayoutLink[];
  readonly visibleLeaves: number;
}

export interface MindMapLayoutOptions {
  readonly collapsed?: ReadonlySet<number>;
}

/** 计算双向（左右分支）思维导图布局；collapsed 中的单元只显示单元节点并隐藏其知识点。 */
export function layoutMindMap(book: MindMapBook, options: MindMapLayoutOptions = {}): MindMapLayout {
  const L = MINDMAP_LAYOUT;
  const collapsed = options.collapsed ?? new Set<number>();
  const rootX = L.centerX - L.rootWidth / 2;
  const rootRight = rootX + L.rootWidth;
  const rootLeft = rootX;
  const rightUnitX = rootRight + L.gapRoot;
  const rightLeafX = rightUnitX + L.unitWidth + L.gapUnitLeaf;
  const leftUnitRight = rootLeft - L.gapRoot;
  const leftUnitX = leftUnitRight - L.unitWidth;
  const leftLeafX = leftUnitX - L.gapUnitLeaf - L.leafWidth;

  interface Block {
    readonly unit: MindMapUnit;
    readonly side: "left" | "right";
    readonly collapsed: boolean;
    readonly unitLines: readonly string[];
    readonly unitHeight: number;
    readonly leafLayouts: ReadonlyArray<{ leaf: MindMapLeaf; lines: readonly string[]; height: number }>;
    readonly leavesHeight: number;
    readonly height: number;
  }

  const blocks: Block[] = book.units.map(unit => {
    const isCollapsed = collapsed.has(unit.index);
    const unitLines = wrapMindMapText(unit.name, L.unitMaxUnits);
    const unitHeight = unitLines.length > 1 ? L.unitTwoLineHeight : L.unitOneLineHeight;
    const leafLayouts = isCollapsed
      ? []
      : unit.leaves.map(leaf => {
          const lines = wrapMindMapText(leaf.title, L.leafMaxUnits);
          return { leaf, lines, height: lines.length > 1 ? L.leafTwoLineHeight : L.leafOneLineHeight };
        });
    const leavesHeight = leafLayouts.length
      ? leafLayouts.reduce((sum, item) => sum + item.height, 0) + L.leafGap * (leafLayouts.length - 1)
      : 0;
    return {
      unit,
      side: unit.index % 2 === 1 ? "right" : "left",
      collapsed: isCollapsed,
      unitLines,
      unitHeight,
      leafLayouts,
      leavesHeight,
      height: Math.max(unitHeight, leavesHeight)
    };
  });

  const rightBlocks = blocks.filter(block => block.side === "right");
  const leftBlocks = blocks.filter(block => block.side === "left");
  const stackHeight = (list: Block[]) =>
    list.length ? list.reduce((sum, block) => sum + block.height, 0) + L.blockGap * (list.length - 1) : 0;
  const rightHeight = stackHeight(rightBlocks);
  const leftHeight = stackHeight(leftBlocks);
  const maxSideHeight = Math.max(rightHeight, leftHeight, L.rootHeight);
  const height = L.marginTop + maxSideHeight + L.marginBottom;
  const rootY = L.marginTop + maxSideHeight / 2 - L.rootHeight / 2;
  const rootCenterY = rootY + L.rootHeight / 2;

  const layoutUnits: MindMapLayoutUnit[] = [];
  const leafLinks: MindMapLayoutLink[] = [];
  const rootLinks: MindMapLayoutLink[] = [];
  let visibleLeaves = 0;

  const layoutSide = (list: Block[], side: "left" | "right") => {
    const total = stackHeight(list);
    let cursorY = L.marginTop + (maxSideHeight - total) / 2;
    list.forEach((block, sideIndex) => {
      const blockTop = cursorY;
      const unit = block.unit;
      const colorIndex = ((unit.index - 1) % L.colorCount) + 1;
      const unitX = side === "right" ? rightUnitX : leftUnitX;
      const leafX = side === "right" ? rightLeafX : leftLeafX;
      const unitY = blockTop + (block.height - block.unitHeight) / 2;
      const unitMidY = unitY + block.unitHeight / 2;

      const leaves: MindMapLayoutLeaf[] = [];
      let leafCursor = blockTop;
      for (const item of block.leafLayouts) {
        const leafY = block.leafLayouts.length === 1 ? blockTop + (block.height - item.height) / 2 : leafCursor;
        leaves.push({
          id: item.leaf.id,
          title: item.leaf.title,
          action: item.leaf.action,
          desc: item.leaf.desc,
          href: item.leaf.href,
          lines: item.lines,
          x: leafX,
          y: leafY,
          width: L.leafWidth,
          height: item.height
        });
        const leafMidY = leafY + item.height / 2;
        const startX = side === "right" ? unitX + L.unitWidth : unitX;
        const endX = side === "right" ? leafX : leafX + L.leafWidth;
        const bend = 22;
        leafLinks.push({
          id: `leaf-${unit.index}-${item.leaf.id}`,
          kind: "leaf",
          unitIndex: unit.index,
          leafId: item.leaf.id,
          colorIndex,
          d:
            side === "right"
              ? `M ${startX} ${unitMidY} C ${startX + bend} ${unitMidY}, ${endX - bend} ${leafMidY}, ${endX} ${leafMidY}`
              : `M ${startX} ${unitMidY} C ${startX - bend} ${unitMidY}, ${endX + bend} ${leafMidY}, ${endX} ${leafMidY}`
        });
        leafCursor = leafY + item.height + L.leafGap;
        visibleLeaves += 1;
      }

      const count = list.length;
      const spread = count === 1 ? 0 : (sideIndex / (count - 1) - 0.5) * Math.min(52, L.rootHeight * 0.58);
      const anchorY = Math.round((rootCenterY + spread) * 10) / 10;
      const rootAnchorX = side === "right" ? rootRight : rootLeft;
      const unitAnchorX = side === "right" ? unitX : unitX + L.unitWidth;
      const bend = 34;
      rootLinks.push({
        id: `root-${unit.index}`,
        kind: "root",
        unitIndex: unit.index,
        colorIndex,
        d:
          side === "right"
            ? `M ${rootAnchorX} ${anchorY} C ${rootAnchorX + bend} ${anchorY}, ${unitAnchorX - bend} ${unitMidY}, ${unitAnchorX} ${unitMidY}`
            : `M ${rootAnchorX} ${anchorY} C ${rootAnchorX - bend} ${anchorY}, ${unitAnchorX + bend} ${unitMidY}, ${unitAnchorX} ${unitMidY}`
      });

      layoutUnits.push({
        index: unit.index,
        name: unit.name,
        lines: block.unitLines,
        side,
        x: unitX,
        y: unitY,
        width: L.unitWidth,
        height: block.unitHeight,
        colorIndex,
        collapsed: block.collapsed,
        hiddenLeaves: block.collapsed ? unit.leaves.length : 0,
        leaves,
        anchorX: unitAnchorX,
        anchorY: unitMidY
      });
      cursorY += block.height + L.blockGap;
    });
  };

  layoutSide(rightBlocks, "right");
  layoutSide(leftBlocks, "left");
  layoutUnits.sort((a, b) => a.index - b.index);

  const root = { x: rootX, y: rootY, width: L.rootWidth, height: L.rootHeight };
  return {
    width: L.width,
    height,
    root,
    units: layoutUnits,
    links: [...rootLinks.sort((a, b) => a.unitIndex - b.unitIndex), ...leafLinks],
    visibleLeaves
  };
}

/** 每个单元的估算文字宽度（供布局/测试检查节点不会溢出）。 */
export function estimatedLabelWidth(text: string, maxUnits: number): number {
  return estimateWidth(text, maxUnits);
}
