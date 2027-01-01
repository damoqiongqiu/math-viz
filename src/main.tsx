/**
 * 应用入口：挂载 #root，套用主题上下文（默认 dark，可在浅色/深色间切换）与 Ant Design 配置
 * （ConfigProvider 按当前主题切换 darkAlgorithm / defaultAlgorithm），再渲染根组件 App。
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App as AntdApp, ConfigProvider, theme as antdTheme } from "antd";
import App from "./App";
import { ThemeProvider, useTheme } from "./components/ThemeProvider";
import { initTvRemote } from "./tv-remote";
import "./styles/design-base.css";
import "./styles/app.css";

initTvRemote();

const FONT_FAMILY =
  '"Avenir Next", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

const lightTokens = {
  colorPrimary: "#2e63c4",
  colorInfo: "#2e63c4",
  colorSuccess: "#2b7356",
  colorWarning: "#8f5d06",
  colorText: "#1d3245",
  colorTextSecondary: "#536574",
  colorBgBase: "#f6f2e9",
  colorBgContainer: "#fffdf8",
  colorBorder: "#d3d9d6",
  borderRadius: 12,
  controlHeight: 42,
  fontFamily: FONT_FAMILY
} as const;

const darkTokens = {
  colorPrimary: "#8aabf5",
  colorInfo: "#8aabf5",
  colorTextLightSolid: "#121821",
  colorSuccess: "#5fd0aa",
  colorWarning: "#ecc05a",
  colorError: "#ff9a9a",
  colorText: "#e9eef6",
  colorTextSecondary: "#a9b5c5",
  colorTextTertiary: "#909fb3",
  colorTextQuaternary: "#76859a",
  colorTextPlaceholder: "#8f9db1",
  colorBgBase: "#121821",
  colorBgContainer: "#1a222e",
  colorBgElevated: "#222c3b",
  colorBorder: "#2f3a4b",
  colorBorderSecondary: "#2b3545",
  borderRadius: 12,
  controlHeight: 42,
  fontFamily: FONT_FAMILY
} as const;

function ThemedApp() {
  const { mode } = useTheme();
  const dark = mode === "dark";

  return (
    <ConfigProvider
      theme={{
        algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: dark ? darkTokens : lightTokens,
        components: {
          Button: {
            fontWeight: 700
          },
          Collapse: {
            headerBg: "transparent",
            contentBg: "transparent"
          }
        }
      }}
    >
      <AntdApp>
        <App />
      </AntdApp>
    </ConfigProvider>
  );
}

const root = document.getElementById("root");

if (!root) {
  throw new Error("找不到 React 挂载节点 #root");
}

createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <ThemedApp />
    </ThemeProvider>
  </StrictMode>
);
