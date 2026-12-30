/**
 * 应用版本号：构建时由 webpack DefinePlugin 从 package.json 的 version 字段注入为 __APP_VERSION__，
 * 避免在页面里再写一份版本字符串；测试等未经过 webpack 的环境回退到 0.0.0。
 */
declare const __APP_VERSION__: string;

export const APP_VERSION: string =
  typeof __APP_VERSION__ === "string" && __APP_VERSION__.trim() !== "" ? __APP_VERSION__.trim() : "0.0.0";

export function formatVersion(version: string): string {
  const trimmed = String(version ?? "").trim();
  if (trimmed === "") return "v0.0.0";
  return trimmed.startsWith("v") ? trimmed : `v${trimmed}`;
}
