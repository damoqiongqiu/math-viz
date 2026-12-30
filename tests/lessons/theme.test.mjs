import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_THEME,
  THEME_COLORS,
  THEME_STORAGE_KEY,
  applyTheme,
  normalizeTheme,
  readStoredTheme,
  writeStoredTheme
} from "../../src/theme.ts";

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    dump: () => Object.fromEntries(map)
  };
}

test("主题：默认深色，空存储或非法值都回落到 dark", () => {
  assert.equal(DEFAULT_THEME, "dark");
  assert.equal(normalizeTheme(null), "dark");
  assert.equal(normalizeTheme(undefined), "dark");
  assert.equal(normalizeTheme("light"), "light");
  assert.equal(normalizeTheme("dark"), "dark");
  assert.equal(normalizeTheme("blue"), "dark");
  assert.equal(readStoredTheme(memoryStorage()), "dark");
  assert.equal(readStoredTheme(memoryStorage({ [THEME_STORAGE_KEY]: "light" })), "light");
  assert.equal(readStoredTheme(memoryStorage({ [THEME_STORAGE_KEY]: "garbage" })), "dark");
});

test("主题：写入与读取使用同一存储键，存储异常时静默降级", () => {
  const storage = memoryStorage();
  writeStoredTheme("light", storage);
  assert.equal(storage.dump()[THEME_STORAGE_KEY], "light");
  assert.equal(readStoredTheme(storage), "light");
  writeStoredTheme("dark", storage);
  assert.equal(readStoredTheme(storage), "dark");
  const broken = {
    getItem() {
      throw new Error("denied");
    },
    setItem() {
      throw new Error("denied");
    }
  };
  assert.equal(readStoredTheme(broken), "dark");
  assert.doesNotThrow(() => writeStoredTheme("dark", broken));
});

test("主题：applyTheme 把模式同步到 data-theme、color-scheme 与 theme-color", () => {
  const meta = { content: "" };
  const root = {
    dataset: {},
    style: {},
    querySelector: selector => (selector === 'meta[name="theme-color"]' ? meta : null)
  };
  applyTheme("light", root);
  assert.equal(root.dataset.theme, "light");
  assert.equal(root.style.colorScheme, "light");
  assert.equal(meta.content, THEME_COLORS.light);
  applyTheme("dark", root);
  assert.equal(root.dataset.theme, "dark");
  assert.equal(root.style.colorScheme, "dark");
  assert.equal(meta.content, THEME_COLORS.dark);
  assert.equal(THEME_COLORS.dark, "#0f131b");
  assert.doesNotThrow(() => applyTheme("dark", null));
});
