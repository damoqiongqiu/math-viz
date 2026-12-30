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

  if (pageId === "app:home") {
    const hero = document.querySelector<HTMLElement>(".catalog-hero");
    const workspace = document.querySelector<HTMLElement>(".catalog-workspace");
    const footer = document.querySelector<HTMLElement>(".site-footer");
    const topbar = document.querySelector<HTMLElement>(".site-header");
    if (!hero || !workspace) return null;
    attach(workspace, footer);
    scrollScreens.add(workspace);
    return { mode: "home", screens: [hero, workspace], attached, topbar, scrollScreens };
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

  if (pageId.startsWith("ordinary/")) {
    const shell = root.querySelector<HTMLElement>(".lesson-shell");
    if (!shell) return null;
    const hero = shell.querySelector<HTMLElement>(".lesson-hero");
    const sections = Array.from(shell.querySelectorAll<HTMLElement>("main > .lesson-section, main > section")).filter(visible);
    const screens = [hero, ...sections].filter((el): el is HTMLElement => visible(el));
    if (!screens.length) return null;
    attach(screens[screens.length - 1] ?? null, shell.querySelector<HTMLElement>(".lesson-footer"));
    return { mode: "lesson", screens, attached, topbar: null, scrollScreens };
  }

  if (pageId === "boost/page-001") {
    const header = root.querySelector<HTMLElement>(".wrap > header");
    const toolbar = root.querySelector<HTMLElement>(".wrap > .toolbar");
    const main = root.querySelector<HTMLElement>(".wrap > main, main");
    const footer = root.querySelector<HTMLElement>(".wrap > footer, footer");
    const sections = main ? Array.from(main.children).filter((el): el is HTMLElement => el instanceof HTMLElement && el.tagName === "SECTION" && visible(el)) : [];
    const screens = [header, ...sections].filter((el): el is HTMLElement => visible(el));
    if (!screens.length) return null;
    attach(screens[0] ?? null, toolbar);
    attach(screens[screens.length - 1] ?? null, footer);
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
    const screens = collectMainSections(main);
    if (!screens.length) return null;
    attach(screens[screens.length - 1] ?? null, root.querySelector<HTMLElement>("footer"));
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

    // 普通区：优先压缩实验模型画布（保持标题与控制文字原始字号）
    if (config.mode === "lesson") {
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
    }

    // 兜底：对整个屏做等比缩放并收回占位高度（按 transform 缩放不会触发内部重新换行）
    if (actual > allotted + 2 && actual > 0) {
      const minZoom = config.mode === "lesson" ? 0.74 : config.mode === "boost" ? 0.72 : 0.78;
      const raw = (allotted - 2) / actual;
      if (raw >= minZoom) {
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
