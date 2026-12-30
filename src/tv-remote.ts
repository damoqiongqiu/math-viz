/**
 * 电视遥控器增强（针对小米电视等 Android TV 遥控器）：
 * - 在 TV 模式（?tv=1、TV 浏览器 UA，或收到遥控器方向/OK/返回专用键码）下启用；
 * - 方向键（Arrow* / keyCode 19-22）在可聚焦控件间做空间导航，无目标时滚动页面；
 * - 数值类输入框聚焦后按「确定 / OK」（Enter / keyCode 23）弹出大号屏幕数字键盘：
 *   方向键在键位间移动、OK 输入、退格删除、返回键关闭；支持数字、小数、分数 /、比 :、数对 , 与负号 -；
 * - 滑杆 input[type=range] 用 ◀ ▶ 原生调值，▲ ▼ 跳出到其它控件；
 * - 样式由脚本自注入，随 main.tsx（首页应用）与 page-runtime.tsx（全部 308 个课程页）一起加载。
 */
import "./tv-remote.css";

type Direction = "up" | "down" | "left" | "right";
type KeypadKind = "digit" | "symbol" | "back" | "clear" | "confirm";

interface KeypadKey {
  readonly id: string;
  readonly label: string;
  readonly kind: KeypadKind;
  readonly value?: string;
}

interface KeypadState {
  readonly layer: HTMLDivElement;
  readonly panel: HTMLDivElement;
  readonly valueEl: HTMLSpanElement;
  readonly input: HTMLInputElement;
  readonly keys: HTMLButtonElement[];
  readonly symbols: readonly string[];
  buffer: string;
}

export interface TvRemoteApi {
  enable: () => void;
  disable: () => void;
  isEnabled: () => boolean;
  openKeypadFor: (input: HTMLInputElement) => void;
}

declare global {
  interface Window {
    TvRemote?: TvRemoteApi;
  }
}

const TV_UA_PATTERN =
  /Android TV|Google ?TV|Smart ?TV|MiTV|Mi TV|Xiaomi TV|MIBOX|Tizen|Web0S|NetCast|BRAVIA|HbbTV|TV Bro|Whale TV|Coocaa|Skyworth|Hisense|Changhong/i;

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  "[tabindex]:not([tabindex='-1'])",
  "[role='button']",
  "[role='link']",
  "[role='tab']",
  "[contenteditable='true']"
].join(", ");

const REMOTE_KEY_CODES: Readonly<Record<number, string>> = {
  4: "Escape",
  19: "ArrowUp",
  20: "ArrowDown",
  21: "ArrowLeft",
  22: "ArrowRight",
  23: "Enter"
};

const TV_ONLY_KEY_CODES = new Set([4, 19, 20, 21, 22, 23]);
const SYMBOL_KEYS = [".", "-", "/", ":", ","] as const;

let initialized = false;
let enabled = false;
let keypad: KeypadState | null = null;
let toastEl: HTMLDivElement | null = null;
let toastTimer = 0;

/* ------------------------------------------------------------------ */
/* 基础工具                                                            */
/* ------------------------------------------------------------------ */

function normalizeKey(event: KeyboardEvent): string {
  const code = event.keyCode || event.which || 0;
  const mapped = REMOTE_KEY_CODES[code];
  if (mapped) return mapped;
  const key = event.key;
  if (
    key === "ArrowUp" ||
    key === "ArrowDown" ||
    key === "ArrowLeft" ||
    key === "ArrowRight" ||
    key === "Enter" ||
    key === "Escape" ||
    key === "Backspace" ||
    key === " " ||
    key === "\u00a0" ||
    key === "."
  ) {
    return key;
  }
  if (key === "Select" || key === "DPAD_CENTER" || key === "Accept" || key === "Center") return "Enter";
  if (key === "GoBack" || key === "BrowserBack") return "Escape";
  if (/^[0-9]$/.test(key)) return key;
  if (key === "．") return ".";
  if (key === "：") return ":";
  if (key === "／") return "/";
  if (key === "，") return ",";
  if (key === "－") return "-";
  return key;
}

function looksLikeRemoteKey(event: KeyboardEvent): boolean {
  const code = event.keyCode || event.which || 0;
  if (TV_ONLY_KEY_CODES.has(code)) return true;
  const key = event.key || "";
  return (
    key.startsWith("DPAD_") ||
    key === "Select" ||
    key === "GoBack" ||
    key === "BrowserBack" ||
    key === "Accept" ||
    key === "Center"
  );
}

function shouldAutoEnable(): boolean {
  try {
    if (/(?:^|[?&])tv=1(?:&|$)/.test(window.location.search)) return true;
  } catch {
    // ignore
  }
  try {
    if (TV_UA_PATTERN.test(navigator.userAgent || "")) return true;
  } catch {
    // ignore
  }
  return false;
}

function isVisibleElement(el: HTMLElement): boolean {
  if (!el.isConnected) return false;
  if (el.closest("[hidden], .ant-drawer:not(.ant-drawer-open), .ant-dropdown-hidden, .ant-tooltip-hidden")) {
    return false;
  }
  const cs = getComputedStyle(el);
  if (cs.display === "none" || cs.visibility === "hidden") return false;
  if (parseFloat(cs.opacity) === 0) return false;
  const rect = el.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return false;
  const details = el.closest("details");
  if (details && !details.open && !el.closest("summary")) return false;
  return true;
}

function collectFocusable(scope: ParentNode, includeKeypad = false): HTMLElement[] {
  const out: HTMLElement[] = [];
  for (const node of Array.from(scope.querySelectorAll(FOCUSABLE_SELECTOR))) {
    if (!(node instanceof HTMLElement)) continue;
    if (!includeKeypad && node.closest(".tv-keypad-layer")) continue;
    if (node.closest("[inert]")) continue;
    if (node instanceof HTMLInputElement && (node.type === "hidden" || node.disabled)) continue;
    if (!isVisibleElement(node)) continue;
    out.push(node);
  }
  return out;
}

function centerOf(rect: DOMRect): { x: number; y: number } {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/** 在候选控件里按方向找下一个：优先同轴、近邻；主轴必须朝目标方向。 */
function pickByDirection(from: HTMLElement, direction: Direction, candidates: readonly HTMLElement[]): HTMLElement | null {
  const fromRect = from.getBoundingClientRect();
  const fc = centerOf(fromRect);
  let best: { el: HTMLElement; score: number } | null = null;
  for (const el of candidates) {
    if (el === from || from.contains(el) || el.contains(from)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) continue;
    const cc = centerOf(rect);
    const dx = cc.x - fc.x;
    const dy = cc.y - fc.y;
    let main: number;
    if (direction === "right") main = dx;
    else if (direction === "left") main = -dx;
    else if (direction === "down") main = dy;
    else main = -dy;
    if (main <= 3) continue;
    const horizontal = direction === "left" || direction === "right";
    const cross = horizontal ? Math.abs(dy) : Math.abs(dx);
    const overlap = horizontal
      ? Math.min(rect.bottom, fromRect.bottom) - Math.max(rect.top, fromRect.top) > 0
      : Math.min(rect.right, fromRect.right) - Math.max(rect.left, fromRect.left) > 0;
    const score = main + cross * (overlap ? 1.1 : 3.4);
    if (!best || score < best.score) best = { el, score };
  }
  return best ? best.el : null;
}

function pickInitialTarget(candidates: readonly HTMLElement[]): HTMLElement | null {
  const viewportBottom = window.innerHeight;
  const inMain = candidates.filter(el => el.closest("main"));
  const pool = inMain.length ? inMain : candidates;
  const inView = pool.find(el => {
    const rect = el.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < viewportBottom;
  });
  return inView ?? pool[0] ?? null;
}

function focusElement(el: HTMLElement, scroll = true): void {
  el.focus({ preventScroll: true });
  if (scroll && !el.closest(".tv-keypad-layer")) {
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
  }
}

function scrollPage(direction: Direction): void {
  const smooth = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  if (direction === "down") {
    window.scrollBy({ top: Math.round(window.innerHeight * 0.3), behavior: smooth });
  } else if (direction === "up") {
    window.scrollBy({ top: -Math.round(window.innerHeight * 0.3), behavior: smooth });
  } else if (direction === "left") {
    window.scrollBy({ left: -Math.round(window.innerWidth * 0.2), behavior: smooth });
  } else {
    window.scrollBy({ left: Math.round(window.innerWidth * 0.2), behavior: smooth });
  }
}

function moveFocus(direction: Direction, from: HTMLElement | null): void {
  const candidates = collectFocusable(document);
  const isBody = !from || from === document.body || from === document.documentElement;
  const target = isBody ? pickInitialTarget(candidates) : pickByDirection(from, direction, candidates);
  if (target) {
    focusElement(target);
  } else {
    scrollPage(direction);
  }
}

/* ------------------------------------------------------------------ */
/* 输入框分类                                                          */
/* ------------------------------------------------------------------ */

function isManagedInput(el: Element | null): el is HTMLInputElement {
  if (!(el instanceof HTMLInputElement)) return false;
  if (el.disabled || el.readOnly) return false;
  const type = (el.getAttribute("type") || "text").toLowerCase();
  if (type !== "text" && type !== "number" && type !== "tel") return false;
  if (el.closest(".hero-search")) return false;
  const label = `${el.getAttribute("placeholder") || ""} ${el.getAttribute("aria-label") || ""}`;
  if (/搜索|搜一个|search/i.test(label)) return false;
  return true;
}

function isEditableText(el: Element | null): boolean {
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLElement && el.isContentEditable) return true;
  if (!(el instanceof HTMLInputElement)) return false;
  const type = (el.getAttribute("type") || "text").toLowerCase();
  return ["text", "search", "tel", "email", "url", "password"].includes(type);
}

function isNavControl(el: HTMLElement): boolean {
  return el.matches(
    "a[href], button, input, select, textarea, summary, [role='button'], [role='link'], [role='tab'], [contenteditable='true']"
  );
}

function isClickableControl(el: HTMLElement): boolean {
  return el.matches("a[href], button, summary, [role='button'], [role='link'], input[type='checkbox'], input[type='radio']");
}

/** 只有 sokoban 用方向键在文档级操控棋盘，TV 模式下保留给游戏本身。 */
function isArrowDrivenGamePage(): boolean {
  return document.getElementById("root")?.dataset.pageId === "games/page-009";
}

/** 根据输入框用途给出可用的符号键（小数 / 分数 / 比 / 数对 / 负号）。 */
function symbolsFor(input: HTMLInputElement): string[] {
  const type = (input.getAttribute("type") || "text").toLowerCase();
  const mode = (input.getAttribute("inputmode") || "").toLowerCase();
  const placeholder = input.getAttribute("placeholder") || "";
  const aria = input.getAttribute("aria-label") || "";
  const card = input.closest(".challenge-card, .question, .qc, article, li");
  const answer = card?.getAttribute("data-answer") || "";
  const text = `${placeholder} ${aria} ${answer}`;
  const out: string[] = [];
  const add = (key: string) => {
    if (!out.includes(key)) out.push(key);
  };

  if (type === "number") {
    const step = input.getAttribute("step") || "1";
    if (mode === "decimal" || /\.\d/.test(answer) || /小数|保留|约|π|周长|面积|体积|升|千克|吨/.test(text) || (Number(step) > 0 && Number(step) % 1 !== 0)) {
      add(".");
    }
    add("-");
    return out;
  }

  if (mode === "decimal" || /\d\.\d/.test(answer) || /小数|保留两位|保留一位|π|≈/.test(text)) add(".");
  if (/[/／]/.test(answer) || /分数/.test(text)) add("/");
  if (/[:：]/.test(answer) || /填写比|如\d+:/.test(placeholder) || /时刻|时间|时半|几时|写时间/.test(text)) add(":");
  if (/[，,(（]/.test(answer) || /数对|坐标|位置|如\(\d/.test(text)) add(",");
  if (/[-－]/.test(answer) || /负|零下|温度|盈亏|亏/.test(text) || mode === "decimal") add("-");
  // 保持固定顺序，过滤掉不存在的键
  return SYMBOL_KEYS.filter(key => out.includes(key));
}

/* ------------------------------------------------------------------ */
/* 写入输入框（兼容 React 受控组件与原始 DOM 行为）                     */
/* ------------------------------------------------------------------ */

function writeInputValue(input: HTMLInputElement, value: string): void {
  const proto = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
  if (descriptor?.set) descriptor.set.call(input, value);
  else input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

function isNumberAcceptable(next: string): boolean {
  return next === "" || next === "-" || /^-?\d*\.?\d*$/.test(next);
}

function normalizeBufferForInput(input: HTMLInputElement, buffer: string): string {
  const type = (input.getAttribute("type") || "text").toLowerCase();
  if (type !== "number") return buffer;
  const trimmed = buffer.replace(/\.+$/, "").replace(/^-$/, "");
  if (trimmed === "" || !isNumberAcceptable(trimmed)) return "";
  return trimmed;
}

/* ------------------------------------------------------------------ */
/* 提示条（toast）                                                     */
/* ------------------------------------------------------------------ */

function hideToast(): void {
  window.clearTimeout(toastTimer);
  toastEl?.classList.remove("is-visible");
}

function showToast(text: string, duration = 2400): void {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "tv-hint-toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = text;
  toastEl.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl?.classList.remove("is-visible"), duration);
}

/* ------------------------------------------------------------------ */
/* 数字键盘                                                            */
/* ------------------------------------------------------------------ */

function maxLengthFor(input: HTMLInputElement): number {
  const attr = input.maxLength;
  if (Number.isFinite(attr) && attr > 0) return Math.min(attr, 16);
  return 12;
}

function syncKeypad(): void {
  if (!keypad) return;
  const { input, buffer, valueEl } = keypad;
  valueEl.textContent = buffer;
  const type = (input.getAttribute("type") || "text").toLowerCase();
  if (type === "number") {
    const normalized = normalizeBufferForInput(input, buffer);
    input.value = normalized;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  } else {
    writeInputValue(input, buffer);
  }
}

function pressKeypadKey(kind: KeypadKind, value?: string): void {
  if (!keypad) return;
  const limit = maxLengthFor(keypad.input);
  if (kind === "digit" || kind === "symbol") {
    if (value === undefined || keypad.buffer.length >= limit) return;
    const next = keypad.buffer + value;
    const type = (keypad.input.getAttribute("type") || "text").toLowerCase();
    if (type === "number" && !isNumberAcceptable(next)) return;
    if (type === "number" && value === "-" && keypad.buffer.length > 0) return;
    if (type === "number" && value === "." && keypad.buffer.includes(".")) return;
    keypad.buffer = next;
  } else if (kind === "back") {
    keypad.buffer = keypad.buffer.slice(0, -1);
  } else if (kind === "clear") {
    keypad.buffer = "";
  } else if (kind === "confirm") {
    const target = keypad.input;
    closeKeypad(true);
    if (target.isConnected) focusElement(target);
    return;
  }
  syncKeypad();
}

function buildKeypadKey(id: string, label: string, kind: KeypadKind, value?: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `tv-key tv-key-${kind}${kind === "digit" || kind === "symbol" ? " tv-key-char" : ""}`;
  button.dataset.tvKey = id;
  button.tabIndex = -1;
  button.setAttribute("aria-label", label);
  if (value !== undefined) button.dataset.tvValue = value;
  button.textContent = label;
  button.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    pressKeypadKey(kind, value);
  });
  return button;
}

function closeKeypad(refocus: boolean): void {
  if (!keypad) return;
  const { layer, input } = keypad;
  const active = document.activeElement;
  layer.remove();
  document.documentElement.removeAttribute("data-tv-keypad");
  keypad = null;
  if (refocus && input.isConnected) {
    focusElement(input);
  } else if (active instanceof HTMLElement && active !== document.body && !active.isConnected) {
    focusElement(input);
  }
}

function openKeypad(input: HTMLInputElement): void {
  if (keypad) closeKeypad(false);
  hideToast();
  const symbols = symbolsFor(input);
  const label = (input.getAttribute("placeholder") || input.getAttribute("aria-label") || "输入答案").trim();

  const layer = document.createElement("div");
  layer.className = "tv-keypad-layer";
  layer.addEventListener("click", event => {
    if (event.target === layer) closeKeypad(true);
  });

  const panel = document.createElement("div");
  panel.className = "tv-keypad";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", `数字键盘：${label}`);

  const head = document.createElement("div");
  head.className = "tv-keypad-head";
  const title = document.createElement("span");
  title.className = "tv-keypad-title";
  title.textContent = label;
  const hint = document.createElement("span");
  hint.className = "tv-keypad-hint";
  hint.textContent = "方向键选数字 · OK 输入 · 退格删除 · 返回键关闭";
  head.append(title, hint);

  const display = document.createElement("div");
  display.className = "tv-keypad-display";
  display.setAttribute("aria-live", "polite");
  const valueEl = document.createElement("span");
  valueEl.className = "tv-keypad-value";
  display.append(valueEl);

  const pad = document.createElement("div");
  pad.className = "tv-keypad-pad";
  const keys: HTMLButtonElement[] = [];
  const addKey = (id: string, text: string, kind: KeypadKind, value?: string, parent: HTMLElement = pad) => {
    const button = buildKeypadKey(id, text, kind, value);
    keys.push(button);
    parent.append(button);
    return button;
  };
  for (const digit of ["1", "2", "3", "4", "5", "6", "7", "8", "9"]) {
    addKey(digit, digit, "digit", digit);
  }
  addKey("back", "⌫ 退格", "back");
  addKey("0", "0", "digit", "0");
  addKey("clear", "清空", "clear");

  let symbolsRow: HTMLDivElement | null = null;
  if (symbols.length > 0) {
    symbolsRow = document.createElement("div");
    symbolsRow.className = "tv-keypad-symbols";
    symbolsRow.style.setProperty("--tv-sym-cols", String(symbols.length));
    for (const symbol of symbols) {
      addKey(`sym-${symbol}`, symbol, "symbol", symbol, symbolsRow);
    }
  }

  const confirm = document.createElement("button");
  confirm.type = "button";
  confirm.className = "tv-key tv-key-confirm";
  confirm.dataset.tvKey = "confirm";
  confirm.tabIndex = -1;
  confirm.textContent = "确定";
  confirm.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    pressKeypadKey("confirm");
  });
  keys.push(confirm);

  panel.append(head, display, pad);
  if (symbolsRow) panel.append(symbolsRow);
  panel.append(confirm);
  layer.append(panel);
  document.body.append(layer);
  document.documentElement.dataset.tvKeypad = "1";

  // 先创建状态再同步初始值，避免 sync 时 keypad 为空
  keypad = {
    layer,
    panel,
    valueEl,
    input,
    keys,
    symbols,
    buffer: input.value || ""
  };
  valueEl.textContent = keypad.buffer;

  const defaultKey = keys.find(key => key.dataset.tvKey === "5") ?? keys[0];
  if (defaultKey) focusElement(defaultKey, false);
}

/* ------------------------------------------------------------------ */
/* 键盘事件分发                                                        */
/* ------------------------------------------------------------------ */

function handleKeypadKey(event: KeyboardEvent, key: string): void {
  if (!keypad) return;
  const active = document.activeElement;
  const insideKeypad = active instanceof HTMLElement && keypad.panel.contains(active);

  if (key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    closeKeypad(true);
    return;
  }
  if (key === "Backspace") {
    event.preventDefault();
    event.stopPropagation();
    pressKeypadKey("back");
    return;
  }
  if (key === "ArrowUp" || key === "ArrowDown" || key === "ArrowLeft" || key === "ArrowRight") {
    event.preventDefault();
    event.stopPropagation();
    if (!(active instanceof HTMLElement) || !insideKeypad) {
      const first = keypad.keys.find(k => k.dataset.tvKey === "5") ?? keypad.keys[0];
      if (first) focusElement(first, false);
      return;
    }
    const direction: Direction =
      key === "ArrowUp" ? "up" : key === "ArrowDown" ? "down" : key === "ArrowLeft" ? "left" : "right";
    const target = pickByDirection(active, direction, collectFocusable(keypad.panel, true));
    if (target) focusElement(target, false);
    return;
  }
  if (key === "Enter" || key === " ") {
    event.preventDefault();
    event.stopPropagation();
    if (active instanceof HTMLButtonElement && insideKeypad) {
      active.click();
    }
    return;
  }
  if (/^[0-9]$/.test(key) || (SYMBOL_KEYS as readonly string[]).includes(key)) {
    if (/^[0-9]$/.test(key) || keypad.symbols.includes(key)) {
      event.preventDefault();
      event.stopPropagation();
      pressKeypadKey("digit", key);
    }
  }
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (!enabled) {
    if (!looksLikeRemoteKey(event)) return;
    enableTvMode();
  }
  const key = normalizeKey(event);

  if (keypad) {
    handleKeypadKey(event, key);
    return;
  }

  const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  if (key === "Enter") {
    if (active instanceof HTMLInputElement && isManagedInput(active)) {
      event.preventDefault();
      event.stopPropagation();
      openKeypad(active);
      return;
    }
    // 部分 TV 浏览器 OK 键只给 keyCode 23 / Select，不触发原生 click，这里补一次
    if ((event.keyCode || event.which) === 23 || event.key === "Select" || event.key === "DPAD_CENTER") {
      if (active && isClickableControl(active)) {
        event.preventDefault();
        event.stopPropagation();
        active.click();
      }
    }
    return;
  }

  if (key !== "ArrowUp" && key !== "ArrowDown" && key !== "ArrowLeft" && key !== "ArrowRight") return;
  const direction: Direction =
    key === "ArrowUp" ? "up" : key === "ArrowDown" ? "down" : key === "ArrowLeft" ? "left" : "right";

  // 滑杆：◀ ▶ 让原生 Range 调值，▲ ▼ 跳出到其它控件
  if (active instanceof HTMLInputElement && active.type === "range") {
    if (direction === "left" || direction === "right") return;
    event.preventDefault();
    event.stopPropagation();
    moveFocus(direction, active);
    return;
  }

  // 非托管文本输入框（搜索框等）：◀ ▶ 留给光标，▲ ▼ 切换控件
  if (isEditableText(active) && !isManagedInput(active)) {
    if (direction === "up" || direction === "down") {
      event.preventDefault();
      event.stopPropagation();
      moveFocus(direction, active);
    }
    return;
  }

  // 画布 / 自定义组件（非标准控件）：方向键留给组件自身（如立体观察、游戏棋盘）
  const isBody = !active || active === document.body || active === document.documentElement;
  if (!isBody && !isNavControl(active)) return;

  // 推箱子等方向键游戏：保留方向键给游戏
  if (isArrowDrivenGamePage()) return;

  event.preventDefault();
  event.stopPropagation();
  moveFocus(direction, isBody ? null : active);
}

function onFocusIn(event: FocusEvent): void {
  if (!enabled || keypad) return;
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  if (target.closest(".tv-keypad-layer")) return;
  if (target instanceof HTMLInputElement && target.type === "range") {
    showToast("◀ ▶ 键调整数值，▲ ▼ 键切换到其他控件", 2600);
  } else if (target instanceof HTMLInputElement && isManagedInput(target)) {
    showToast("按「确定 / OK」键打开数字键盘", 2400);
  }
}

function onDocumentClick(event: MouseEvent): void {
  if (!keypad) return;
  const target = event.target;
  if (target instanceof Node && !keypad.panel.contains(target)) {
    closeKeypad(false);
  }
}

/* ------------------------------------------------------------------ */
/* 启用 / 关闭与初始化                                                  */
/* ------------------------------------------------------------------ */

function enableTvMode(): void {
  if (enabled) return;
  enabled = true;
  document.documentElement.dataset.tvMode = "1";
}

function disableTvMode(): void {
  if (!enabled) return;
  enabled = false;
  delete document.documentElement.dataset.tvMode;
  closeKeypad(false);
}

function openKeypadFor(input: HTMLInputElement): void {
  enableTvMode();
  openKeypad(input);
}

export function initTvRemote(): void {
  if (initialized || typeof window === "undefined" || typeof document === "undefined") return;
  initialized = true;
  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("focusin", onFocusIn, true);
  document.addEventListener("click", onDocumentClick, true);
  window.TvRemote = {
    enable: enableTvMode,
    disable: disableTvMode,
    isEnabled: () => enabled,
    openKeypadFor
  };
  if (shouldAutoEnable()) enableTvMode();
}
