/**
 * 主题上下文组件：维护 dark / light 模式（默认 dark），切换时更新 `<html data-theme>` 与 localStorage，
 * 并向导航栏开关、首页目录、可视化实验台画布等提供当前模式。
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { DEFAULT_THEME, THEME_STORAGE_KEY, applyTheme, readStoredTheme, writeStoredTheme } from "../theme";
import type { ThemeMode } from "../theme";

interface ThemeContextValue {
  readonly mode: ThemeMode;
  readonly toggle: () => void;
  readonly setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: DEFAULT_THEME,
  toggle: () => undefined,
  setMode: () => undefined
});

export function ThemeProvider({ children }: { readonly children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(() => readStoredTheme());

  useEffect(() => {
    applyTheme(mode);
    writeStoredTheme(mode);
  }, [mode]);

  // 其它标签页（如课程页或另一个首页）切换主题时，本页也跟随更新。
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === THEME_STORAGE_KEY) setMode(readStoredTheme());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = useCallback(() => {
    setMode(current => (current === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo<ThemeContextValue>(() => ({ mode, toggle, setMode }), [mode, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
