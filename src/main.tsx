/**
 * 新应用入口：挂载 #root，配置 Ant Design 主题（ConfigProvider / App）并渲染根组件 App。
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App as AntdApp, ConfigProvider } from "antd";
import App from "./App";
import "./styles/app.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("找不到 React 挂载节点 #root");
}

createRoot(root).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        token: {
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
          fontFamily:
            '"Avenir Next", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
        },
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
  </StrictMode>
);
