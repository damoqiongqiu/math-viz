/**
 * 主题（深色 / 浅色）持久化与 DOM 标记：默认采用深色；选择写入 localStorage 的 `math-viz:theme`
 * 并同步写入 cookie `math-viz-theme`（localStorage 被清理/禁用时作为首屏回退），
 * 并把结果同步到 `<html data-theme>`、`color-scheme` 与 `<meta name="theme-color">`。
 */
import { readCookie, writeCookie } from "./storage/client-store.ts";

export type ThemeMode = "dark" | "light";

export const THEME_STORAGE_KEY = "math-viz:theme";
export const THEME_COOKIE_KEY = "math-viz-theme";
export const DEFAULT_THEME: ThemeMode = "dark";
export const THEME_COLORS: Readonly<Record<ThemeMode, string>> = {
  dark: "#121821",
  light: "#1d3245"
};

export interface ThemeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function browserStorage(): ThemeStorage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

/** 只接受 dark / light，其余非法值与缺省值一律回落到默认的 dark。 */
export function normalizeTheme(value: unknown): ThemeMode {
  return value === "light" ? "light" : "dark";
}

export function readStoredTheme(storage: ThemeStorage | null = browserStorage()): ThemeMode {
  let raw: string | null = null;
  try {
    raw = storage?.getItem(THEME_STORAGE_KEY) ?? null;
  } catch {
    raw = null;
  }
  if (raw === "light" || raw === "dark") return raw;
  const cookie = readCookie(THEME_COOKIE_KEY);
  return cookie === "light" || cookie === "dark" ? cookie : DEFAULT_THEME;
}

export function writeStoredTheme(
  mode: ThemeMode,
  storage: ThemeStorage | null = browserStorage()
): void {
  try {
    storage?.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // 本地存储不可用时不影响主题切换。
  }
  writeCookie(THEME_COOKIE_KEY, mode, 365);
}

export function applyTheme(
  mode: ThemeMode,
  root: HTMLElement | null = typeof document !== "undefined" ? document.documentElement : null
): void {
  if (!root) return;
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
  const meta = root.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = THEME_COLORS[mode];
}

/**
 * 无主题开关的页面（308 个课程页）共用的主题同步：
 * - 立即按 localStorage 中的首页主题偏好应用；
 * - 监听 `storage` 事件：在首页切换 dark / light 时，其它已打开的标签页（课程页）实时跟随；
 * - `pageshow` / `visibilitychange` 时再核对一次，覆盖往返缓存与后台标签页。
 */
export function initThemeSync(
  root: HTMLElement | null = typeof document !== "undefined" ? document.documentElement : null
): () => void {
  if (typeof window === "undefined") return () => undefined;
  const applyStored = () => applyTheme(readStoredTheme(), root);
  applyStored();
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === THEME_STORAGE_KEY) applyStored();
  };
  const onVisibility = () => {
    if (document.visibilityState === "visible") applyStored();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", applyStored);
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", applyStored);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
