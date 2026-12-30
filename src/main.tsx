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
import "./styles/app.css";

initTvRemote();

const FONT_FAMILY =
  '"Avenir Next", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

const lightTokens = {
  colorPrimary: "#3157d5",
  colorInfo: "#3157d5",
  colorSuccess: "#16866b",
  colorWarning: "#bf7a09",
  colorText: "#193047",
  colorTextSecondary: "#5d6d7b",
  colorBgBase: "#fbfaf5",
  colorBgContainer: "#fffdf8",
  colorBorder: "#d9dedb",
  borderRadius: 12,
  controlHeight: 42,
  fontFamily: FONT_FAMILY
} as const;

const darkTokens = {
  colorPrimary: "#7c9bff",
  colorInfo: "#7c9bff",
  colorTextLightSolid: "#0b111c",
  colorSuccess: "#4fd1a5",
  colorWarning: "#f0b64a",
  colorError: "#ff8a8a",
  colorText: "#e8edf6",
  colorTextSecondary: "#a7b3c4",
  colorTextTertiary: "#8b98ab",
  colorTextQuaternary: "#6f7c8f",
  colorTextPlaceholder: "#8a97ab",
  colorBgBase: "#0f131b",
  colorBgContainer: "#171d28",
  colorBgElevated: "#1c2432",
  colorBorder: "#2f3a4b",
  colorBorderSecondary: "#273140",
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
