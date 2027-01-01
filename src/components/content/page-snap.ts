/**
 * 整屏滚动控制器（类 fullPage.js 效果）：
 * 把学习页的课头与各章节区块标记为“整屏”，基于原生 CSS scroll-snap 吸附，
 * 并补充键盘逐屏翻页（PageUp/PageDown/Home/End/方向键）。
 * 不劫持滚轮与触摸，桌面、触控板与 iPad 手指滚动保持原生顺滑。
 */
import { useEffect } from "react";
import "./page-snap.css";

type SnapMode = "lesson" | "boost" | "boost-hub" | "games-hub" | "game" | "home" | "lab";

interface SnapConfig {
  readonly mode: SnapMode;
  readonly screens: HTMLElement[];
  /** 吸附在某个屏之后、与它同屏显示的附属区块（页脚、工具栏等）。 */
  readonly attached: Map<HTMLElement, HTMLElement[]>;
  readonly topbar: HTMLElement | null;
  /** 固定为整屏高度、内部自行滚动的屏（首页目录、游戏大厅列表）。 */
  readonly scrollScreens: Set<HTMLElement>;
}

function visible(el: HTMLElement | null): el is HTMLElement {
  if (!el || !el.isConnected) return false;
  const cs = getComputedStyle(el);
  if (cs.display === "none" || cs.visibility === "hidden") return false;
  return true;
}

function collectMainSections(main: HTMLElement): HTMLElement[] {
  const out: HTMLElement[] = [];
  for (const child of Array.from(main.children)) {
    if (!(child instanceof HTMLElement)) continue;
    if (child.tagName === "SECTION" || child.tagName === "HEADER") {
      if (visible(child)) out.push(child);
      continue;
    }
    if (child instanceof HTMLDivElement && child.classList.contains("wrap")) {
      for (const inner of Array.from(child.children)) {
        if (inner instanceof HTMLElement && (inner.tagName === "SECTION" || inner.tagName === "HEADER") && visible(inner)) {
          out.push(inner);
        }
      }
    }
  }
  return out;
}

function findStickyTopbar(root: ParentNode): HTMLElement | null {
  const candidates = Array.from(root.querySelectorAll<HTMLElement>(".top, nav.top, header.top"));
  for (const el of candidates) {
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    if ((cs.position === "sticky" || cs.position === "fixed") && el.getBoundingClientRect().height < 140) return el;
  }
  return null;
}

/**
 * 三关区“一屏一卡”：把课程页尾部的三关 section（一屏并排 3 张题卡）拆成 3 个整屏，
 * 每屏只显示 1 张题卡；首屏保留原章节标题，后两屏使用去 id 的 aria-hidden 克隆标题保持视觉锚点，
 * 得分条移入末屏。返回新生成的屏容器，供 buildConfig 作为可直接吸附的屏。
 * 结构不符合预期（卡片数不是 3、含额外内容等）时返回空数组，保持原来的单屏整段行为。
 */
function splitQuizSection(section: HTMLElement): HTMLElement[] {
  if (section.dataset.quizSplit === "done") {
    return Array.from(section.querySelectorAll<HTMLElement>(":scope > .quiz-screen"));
  }
  const grid = section.querySelector<HTMLElement>(".challenge-grid");
  const heading = section.querySelector<HTMLElement>(":scope > .section-heading");
  if (!grid || !heading || heading.parentElement !== section) return [];
  const gridItems = Array.from(grid.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
  const cards = gridItems.filter(el => el.classList.contains("challenge-card"));
  if (cards.length !== 3 || gridItems.length !== cards.length) return [];
  const quizDeck = grid.parentElement?.classList.contains("quiz-deck") ? grid.parentElement : null;
  const scoreBar = section.querySelector<HTMLElement>(".score-bar");
  const allowed = new Set<HTMLElement>([heading, grid, quizDeck, scoreBar].filter((el): el is HTMLElement => !!el));
  if (grid.parentElement !== section && grid.parentElement !== quizDeck) return [];
  if (quizDeck && quizDeck.parentElement !== section) return [];
  if (scoreBar && scoreBar.parentElement !== section && scoreBar.parentElement !== quizDeck) return [];
  for (const child of Array.from(section.children)) {
    if (!(child instanceof HTMLElement) || !allowed.has(child)) return [];
  }

  const gridClass = grid.className;
  // 原章节编号（如 03）拆屏后写成 3-1、3-2、3-3，明确当前处在第几屏
  const numberSource = heading.querySelector<HTMLElement>(".section-number");
  const baseNumber = (numberSource?.textContent ?? "").trim().replace(/^0+(?=\d)/, "");
  const screens: HTMLElement[] = [];
  cards.forEach((card, index) => {
    const screen = document.createElement("div");
    screen.className =
      "quiz-screen" + (index === 0 ? " quiz-screen-first" : "") + (index === cards.length - 1 ? " quiz-screen-last" : "");
    let titleNode: HTMLElement;
    if (index === 0) {
      titleNode = heading;
    } else {
      titleNode = heading.cloneNode(true) as HTMLElement;
      titleNode.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
      titleNode.setAttribute("aria-hidden", "true");
    }
    const numberNode = titleNode.querySelector<HTMLElement>(".section-number");
    if (numberNode && baseNumber) numberNode.textContent = `${baseNumber}-${index + 1}`;
    screen.appendChild(titleNode);
    const singleGrid = document.createElement("div");
    singleGrid.className = `${gridClass} challenge-grid-single quiz-step-${index + 1}`;
    singleGrid.appendChild(card);
    screen.appendChild(singleGrid);
    if (index === cards.length - 1 && scoreBar) screen.appendChild(scoreBar);
    screens.push(screen);
  });
  section.replaceChildren(...screens);
  section.classList.add("quiz-split-section");
  section.dataset.quizSplit = "done";
  return screens;
}

function buildConfig(modeKey: string): SnapConfig | null {
  const root = document.querySelector<HTMLElement>(".page-root") ?? document.body;
  const pageId = modeKey.startsWith("app:") ? modeKey : document.getElementById("root")?.dataset.pageId ?? modeKey;
  const attached = new Map<HTMLElement, HTMLElement[]>();
  const scrollScreens = new Set<HTMLElement>();
  const attach = (screen: HTMLElement | null, ...els: (HTMLElement | null)[]) => {
    if (!screen) return;
    const list = els.filter((el): el is HTMLElement => !!el && visible(el));
    if (list.length) attached.set(screen, [...(attached.get(screen) ?? []), ...list]);
  };

  if (pageId === "app:home" || pageId.startsWith("app:home:")) {
    // 首页已精简为单屏落地页（hero + 页脚）：不再有目录工作区第二屏
    const hero = document.querySelector<HTMLElement>(".catalog-hero");
    const footer = document.querySelector<HTMLElement>(".site-footer");
    const topbar = document.querySelector<HTMLElement>(".site-header");
    if (!hero) return null;
    attach(hero, footer);
    return { mode: "home", screens: [hero], attached, topbar, scrollScreens };
  }

  if (pageId === "app:lab") {
    const page = document.querySelector<HTMLElement>(".lab-page");
    if (!page) return null;
    const screens = Array.from(page.children).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && (el.tagName === "HEADER" || el.tagName === "SECTION") && visible(el)
    );
    if (!screens.length) return null;
    attach(screens[screens.length - 1] ?? null, document.querySelector<HTMLElement>(".site-footer"));
    return {
      mode: "lab",
      screens,
      attached,
      topbar: document.querySelector<HTMLElement>(".site-header"),
      scrollScreens
    };
  }

  if (pageId.startsWith("renjiao/") || pageId.startsWith("sujiao/")) {
    const shell = root.querySelector<HTMLElement>(".lesson-shell");
    if (!shell) return null;
    const hero = shell.querySelector<HTMLElement>(".lesson-hero");
    const sections = Array.from(shell.querySelectorAll<HTMLElement>("main > .lesson-section, main > section")).filter(visible);
    // 三关 section 拆成 3 个整屏（一屏一卡）；其余章节维持原有单屏
    const screens: HTMLElement[] = [];
    if (visible(hero)) screens.push(hero);
    for (const section of sections) {
      const quizScreens = splitQuizSection(section);
      if (quizScreens.length) screens.push(...quizScreens);
      else screens.push(section);
    }
    if (!screens.length) return null;
    attach(
      screens[screens.length - 1] ?? null,
      shell.querySelector<HTMLElement>(".lesson-footer"),
      root.querySelector<HTMLElement>(".lesson-pager")
    );
    return { mode: "lesson", screens, attached, topbar: null, scrollScreens };
  }

  if (pageId === "boost/page-001") {
    const header = root.querySelector<HTMLElement>(".wrap > header");
    const toolbar = root.querySelector<HTMLElement>(".wrap > .toolbar");
    const main = root.querySelector<HTMLElement>(".wrap > main, main");
    const footer = root.querySelector<HTMLElement>(".wrap > footer, footer");
    if (!header || !main) return null;
    // 与思维训练营大厅一致：首屏 = 课头 + 筛选工具栏；第二屏 = 固定视口高度、内部滚动的专题库（大卡片按能力层排列）
    const screens = [header, main];
    attach(header, toolbar);
    attach(main, footer);
    scrollScreens.add(main);
    return { mode: "boost-hub", screens, attached, topbar: null, scrollScreens };
  }

  if (pageId === "games/page-003") {
    const header = root.querySelector<HTMLElement>(".page > .camp-header");
    const resume = root.querySelector<HTMLElement>(".page > .resume-strip");
    const filter = root.querySelector<HTMLElement>(".page > .filter-shell");
    const main = root.querySelector<HTMLElement>(".page > main");
    const quality = root.querySelector<HTMLElement>(".page > .quality-band");
    const footer = root.querySelector<HTMLElement>(".page > footer, footer");
    if (!header || !main) return null;
    attach(header, resume, filter);
    attach(main, quality, footer);
    scrollScreens.add(main);
    return { mode: "games-hub", screens: [header, main], attached, topbar: null, scrollScreens };
  }

  if (pageId.startsWith("games/")) {
    return { mode: "game", screens: [], attached, topbar: null, scrollScreens };
  }

  if (pageId.startsWith("boost/")) {
    const main = root.querySelector<HTMLElement>("main");
    if (!main) return null;
    const sections = collectMainSections(main);
    if (!sections.length) return null;
    const footer = root.querySelector<HTMLElement>("footer");
    // 末尾“一句话带走 / 本页小结”通常只有一两行：不单独占一屏，与上一屏（练习）和页脚合并成收尾屏。
    const lastSection = sections[sections.length - 1];
    const isSummary =
      sections.length > 1 &&
      !!lastSection &&
      (lastSection.tagName === "SUMMARY" ||
        lastSection.classList.contains("summary") ||
        lastSection.classList.contains("summary-strip"));
    const screens = isSummary ? sections.slice(0, -1) : sections;
    const tail = screens[screens.length - 1] ?? null;
    if (isSummary && lastSection) attach(tail, lastSection);
    attach(tail, footer);
    return { mode: "boost", screens, attached, topbar: findStickyTopbar(root), scrollScreens };
  }

  return null;
}

function initPageSnap(modeKey: string): () => void {
  const html = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const config = buildConfig(modeKey);

  if (!config) {
    html.removeAttribute("data-page-snap");
    return () => undefined;
  }

  html.setAttribute("data-page-snap", config.mode);
  const allAttached: HTMLElement[] = [];
  const { screens, attached, topbar, scrollScreens } = config;

  if (config.mode !== "game") {
    screens.forEach((screen, index) => {
      screen.classList.add("snap-screen");
      screen.dataset.snapIndex = String(index);
      if (index === 0) screen.classList.add("snap-first");
      if (index === screens.length - 1) screen.classList.add("snap-last");
      if (scrollScreens.has(screen)) screen.classList.add("snap-screen-scroll");
      screen.style.removeProperty("--snap-extra-h");
    });
    for (const list of attached.values()) {
      for (const el of list) {
        el.classList.add("snap-attached");
        allAttached.push(el);
      }
    }
    if (topbar) topbar.classList.add("snap-topbar");
  }

  let frame = 0;
  const zoomed: HTMLElement[] = [];
  const resetZoom = () => {
    for (const el of zoomed) el.style.removeProperty("zoom");
    zoomed.length = 0;
    for (const screen of screens) {
      screen.style.removeProperty("zoom");
      screen.style.removeProperty("min-height");
      screen.style.removeProperty("height");
      screen.style.removeProperty("margin-bottom");
      screen.style.removeProperty("transform");
      screen.style.removeProperty("transform-origin");
      screen.style.removeProperty("padding-top");
      screen.classList.remove("snap-screen-scaled");
    }
  };

  const extraOf = (screen: HTMLElement) => {
    let extraH = 0;
    for (const el of attached.get(screen) ?? []) extraH += Math.ceil(el.getBoundingClientRect().height);
    return extraH;
  };

  const fitScreen = (screen: HTMLElement, allotted: number) => {
    let actual = screen.getBoundingClientRect().height;
    if (actual <= allotted + 2) return;
    const local: HTMLElement[] = [];

    // 单栏窄屏（≤900px 主流大屏手机与平板竖屏，或高度 ≤520px 的手机横屏）：课程页 / 实验台 / 首页 /
    // 拔高大厅 / 游戏大厅不缩小整屏、也不压缩模型画布，改为自然高度 + 接近吸附（page-snap-soft），
    // 保持正文字号与触控尺寸；桌面与横屏平板仍按整屏缩放。
    const narrowSingleColumn = window.innerWidth <= 900 || window.innerHeight <= 520;
    const narrowMode =
      narrowSingleColumn &&
      (config.mode === "lesson" || config.mode === "boost" || config.mode === "lab" || config.mode === "home" ||
        config.mode === "boost-hub" || config.mode === "games-hub");
    const boostNarrow = config.mode === "boost" && window.innerWidth < 960;
    const allowInnerZoom = !narrowMode;

    // 人教版/苏教版课程页：优先压缩实验模型画布（保持标题与控制文字原始字号）
    if (config.mode === "lesson" && allowInnerZoom) {
      const canvas = screen.querySelector<HTMLElement>(".stage-canvas");
      if (canvas) {
        const ch = canvas.getBoundingClientRect().height;
        const need = actual - allotted;
        const factor = Math.max(0.55, Math.min(1, (ch - need - 8) / Math.max(1, ch)));
        if (factor < 0.995) {
          canvas.style.setProperty("zoom", factor.toFixed(3));
          local.push(canvas);
          actual = screen.getBoundingClientRect().height;
        }
      }
      if (actual > allotted + 2) {
        const grid = screen.querySelector<HTMLElement>(".lab-grid");
        if (grid) {
          const gh = grid.getBoundingClientRect().height;
          const need = actual - allotted;
          const factor = Math.max(0.82, Math.min(1, (gh - need - 4) / Math.max(1, gh)));
          if (factor < 0.995) {
            grid.style.setProperty("zoom", factor.toFixed(3));
            local.push(grid);
            actual = screen.getBoundingClientRect().height;
          }
        }
      }
      // 三关屏没有实验台栅格可压：顶部已为固定【返回目录】预留空间，触屏下 44px 按钮会让内容再高几像素，
      // 这里优先轻缩三关栅格而不是整屏 transform 缩放（后者在 1024×768 触屏上会落到 0.99 的无谓缩放）。
      if (actual > allotted + 2) {
        const quizGrid = screen.querySelector<HTMLElement>(".challenge-grid");
        if (quizGrid) {
          const qh = quizGrid.getBoundingClientRect().height;
          const need = actual - allotted;
          const factor = Math.max(0.86, Math.min(1, (qh - need - 4) / Math.max(1, qh)));
          if (factor < 0.995) {
            quizGrid.style.setProperty("zoom", factor.toFixed(3));
            local.push(quizGrid);
            actual = screen.getBoundingClientRect().height;
          }
        }
      }
    }

    // 拔高专题页：内容偏高时优先略缩实验台/练习区，保留课头与说明文字原始字号
    if (config.mode === "boost" && !boostNarrow && allowInnerZoom) {
      const blocks = [
        screen.querySelector<HTMLElement>(".lab"),
        screen.querySelector<HTMLElement>(".practice"),
        screen.querySelector<HTMLElement>(".hero-field, .hero-tool, .demo, .pack")
      ];
      for (const block of blocks) {
        if (!block || actual <= allotted + 2) continue;
        const bh = block.getBoundingClientRect().height;
        if (bh < 180) continue;
        const need = actual - allotted;
        const factor = Math.max(0.78, Math.min(1, (bh - need - 4) / bh));
        if (factor < 0.995) {
          block.style.setProperty("zoom", factor.toFixed(3));
          local.push(block);
          actual = screen.getBoundingClientRect().height;
        }
      }
    }

    // 兜底：对整个屏做等比缩放并收回占位高度（按 transform 缩放不会触发内部重新换行）
    if (!narrowMode && !boostNarrow && actual > allotted + 2 && actual > 0) {
      const minZoom = config.mode === "lesson" ? 0.74 : config.mode === "boost" ? 0.72 : 0.78;
      // 拔高页进入整屏缩放前先撤销内层实验台的 zoom，避免同一屏被缩放两次导致文字过小
      if (config.mode === "boost" && local.length > 0) {
        for (const el of local) el.style.removeProperty("zoom");
        local.length = 0;
        actual = screen.getBoundingClientRect().height;
      }
      const raw = (allotted - 2) / actual;
      if (actual > allotted + 2 && raw >= minZoom) {
        const layoutH = Math.ceil(allotted / raw);
        screen.style.setProperty("min-height", "0");
        screen.style.setProperty("height", `${layoutH}px`);
        screen.style.setProperty("margin-bottom", `${-(layoutH - allotted)}px`);
        screen.style.setProperty("transform", `scale(${raw.toFixed(4)})`);
        screen.style.setProperty("transform-origin", "top center");
        screen.classList.add("snap-screen-scaled");
        if (!local.includes(screen)) local.push(screen);
        actual = allotted;
      }
    }

    if (actual > allotted + 3) {
      // 压不进一屏（例如手机窄屏）：恢复原始尺寸，交给 proximity 软吸附与正常滚动，避免文字无谓缩小
      for (const el of local) el.style.removeProperty("zoom");
      screen.style.removeProperty("zoom");
      screen.style.removeProperty("min-height");
      screen.style.removeProperty("height");
      screen.style.removeProperty("margin-bottom");
      screen.style.removeProperty("transform");
      screen.style.removeProperty("transform-origin");
      screen.classList.remove("snap-screen-scaled");
      return;
    }
    zoomed.push(...local);
  };

  const measure = () => {
    frame = 0;
    if (!html.hasAttribute("data-page-snap")) return;
    resetZoom();

    const topbarH = topbar && visible(topbar) ? Math.ceil(topbar.getBoundingClientRect().height) : 0;
    html.style.setProperty("--snap-topbar-h", `${topbarH}px`);

    for (const screen of screens) {
      screen.style.setProperty("--snap-extra-h", `${extraOf(screen)}px`);
    }

    const vh = window.innerHeight;

    // 拔高大厅：把课头标题区与筛选工具栏视为一个整体，在首屏垂直居中（避免两者之间出现大片空白）
    if (config.mode === "boost-hub" && screens[0]) {
      const first = screens[0];
      first.style.removeProperty("padding-top");
      const cs = getComputedStyle(first);
      const padTop = parseFloat(cs.paddingTop) || 0;
      const padBottom = parseFloat(cs.paddingBottom) || 0;
      const contentH = first.getBoundingClientRect().height - padTop - padBottom;
      const extraH = extraOf(first);
      const room = vh - topbarH - extraH - contentH - padBottom;
      first.style.paddingTop = `${Math.max(Math.ceil(padTop), Math.floor(room / 2))}px`;
    }

    for (const screen of screens) {
      if (scrollScreens.has(screen)) continue;
      const allotted = vh - topbarH - extraOf(screen);
      fitScreen(screen, allotted);
    }

    let fits = true;
    for (const screen of screens) {
      if (scrollScreens.has(screen)) continue;
      const allotted = vh - topbarH - extraOf(screen);
      if (screen.getBoundingClientRect().height > allotted + 3) {
        fits = false;
        break;
      }
    }
    html.classList.toggle("page-snap-strict", fits && config.mode !== "game");
    html.classList.toggle("page-snap-soft", !fits && config.mode !== "game");
    lastSignature = stateSignature();
  };

  let lastSignature = "";
  const stateSignature = () => {
    const parts: (string | number)[] = [window.innerWidth, window.innerHeight];
    parts.push(topbar && visible(topbar) ? Math.ceil(topbar.getBoundingClientRect().height) : 0);
    for (const screen of screens) {
      parts.push(Math.round(screen.getBoundingClientRect().height), screen.style.getPropertyValue("zoom"));
    }
    for (const el of allAttached) parts.push(Math.round(el.getBoundingClientRect().height));
    return parts.join(",");
  };

  const scheduleMeasure = (force = false) => {
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      if (!html.hasAttribute("data-page-snap")) return;
      if (!force && stateSignature() === lastSignature) return;
      measure();
    });
  };

  const observer = new ResizeObserver(() => scheduleMeasure(false));
  if (config.mode !== "game") {
    observer.observe(document.documentElement);
    for (const screen of screens) observer.observe(screen);
    for (const el of allAttached) observer.observe(el);
    if (topbar) observer.observe(topbar);
  }
  const onResize = () => scheduleMeasure(true);
  window.addEventListener("resize", onResize);
  scheduleMeasure(true);
  const timers = [window.setTimeout(() => scheduleMeasure(true), 120), window.setTimeout(() => scheduleMeasure(true), 600)];

  const scrollToScreen = (index: number) => {
    const target = screens[Math.max(0, Math.min(screens.length - 1, index))];
    if (!target) return;
    const topbarH = topbar && visible(topbar) ? topbar.getBoundingClientRect().height : 0;
    const y = target.getBoundingClientRect().top + window.scrollY - topbarH;
    window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? "auto" : "smooth" });
  };

  const currentIndex = () => {
    const topbarH = topbar && visible(topbar) ? topbar.getBoundingClientRect().height : 0;
    const probe = window.scrollY + topbarH + 6;
    let idx = 0;
    screens.forEach((screen, index) => {
      const top = screen.getBoundingClientRect().top + window.scrollY;
      if (top <= probe) idx = index;
    });
    return idx;
  };

  const goPage = (direction: 1 | -1) => {
    const idx = currentIndex();
    const cur = screens[idx];
    if (!cur) return;
    const vh = window.innerHeight;
    const rect = cur.getBoundingClientRect();
    if (direction > 0) {
      const bottom = rect.bottom + window.scrollY;
      if (bottom - window.scrollY > vh + 4 && rect.height > vh - 40) {
        window.scrollTo({
          top: Math.min(bottom - vh, window.scrollY + vh),
          behavior: reduceMotion ? "auto" : "smooth"
        });
        return;
      }
      if (idx < screens.length - 1) scrollToScreen(idx + 1);
      else window.scrollTo({ top: document.documentElement.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
    } else {
      const topbarH = topbar && visible(topbar) ? topbar.getBoundingClientRect().height : 0;
      const screenTop = rect.top + window.scrollY;
      if (rect.height > vh - 40 && window.scrollY > screenTop - topbarH + 4) {
        window.scrollTo({ top: Math.max(0, window.scrollY - vh), behavior: reduceMotion ? "auto" : "smooth" });
        return;
      }
      if (idx > 0) scrollToScreen(idx - 1);
      else window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (config.mode === "game" || screens.length === 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest?.("input, textarea, select, [contenteditable='true'], [role='textbox']")) return;
    if (event.key === "PageDown" || event.key === "PageUp") {
      event.preventDefault();
      goPage(event.key === "PageDown" ? 1 : -1);
      return;
    }
    if (event.key === "Home") {
      if (target && target !== document.body && target !== document.documentElement) return;
      event.preventDefault();
      scrollToScreen(0);
      return;
    }
    if (event.key === "End") {
      if (target && target !== document.body && target !== document.documentElement) return;
      event.preventDefault();
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (target && target !== document.body && target !== document.documentElement) return;
      if (document.activeElement && document.activeElement !== document.body) return;
      event.preventDefault();
      goPage(event.key === "ArrowDown" ? 1 : -1);
    }
  };
  window.addEventListener("keydown", onKeyDown);

  return () => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("resize", onResize);
    if (frame) window.cancelAnimationFrame(frame);
    for (const timer of timers) window.clearTimeout(timer);
    observer.disconnect();
    resetZoom();
    lastSignature = "";
    html.removeAttribute("data-page-snap");
    html.classList.remove("page-snap-strict", "page-snap-soft");
    html.style.removeProperty("--snap-topbar-h");
    screens.forEach(screen => {
      screen.classList.remove("snap-screen", "snap-first", "snap-last", "snap-screen-scroll", "snap-screen-scaled");
      delete screen.dataset.snapIndex;
      screen.style.removeProperty("--snap-extra-h");
    });
    allAttached.forEach(el => el.classList.remove("snap-attached"));
    topbar?.classList.remove("snap-topbar");
  };
}

export function usePageSnap(modeKey: string): void {
  useEffect(() => {
    if (typeof window === "undefined") return;
    return initPageSnap(modeKey);
  }, [modeKey]);
}
