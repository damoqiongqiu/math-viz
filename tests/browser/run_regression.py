#!/usr/bin/env python3
"""看得见的数学 · 本机浏览器完整回归测试入口。

用法（先 npm run build）：
  python3 tests/browser/run_regression.py                 # 跑全部用例集
  python3 tests/browser/run_regression.py --list          # 列出用例集
  python3 tests/browser/run_regression.py --only pages,games
  python3 tests/browser/run_regression.py --base-url http://127.0.0.1:4173/   # 复用已启动的静态服务

需要：Python 3 + playwright（Python 版）+ 本机 Chromium（默认用 ms-playwright 缓存，可用 CHROME_PATH 覆盖）。
脚本会自动为 dist/ 启动一个随机端口的多线程静态服务，不会占用或依赖 4173 端口。
"""
from __future__ import annotations

import argparse
import os
import sys
import time
import types

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

from playwright.sync_api import sync_playwright  # noqa: E402

import harness as H  # noqa: E402

SUITES = [
    ("pages", "页面全量冒烟（全部页面 URL 渲染/主题/标题/资源/死链）", "suite_pages"),
    ("home_lab", "首页目录/筛选/搜索/主题开关/学习进度/移动端抽屉 + 实验台 ICE3/ECharts", "suite_home_lab"),
    ("lessons", "课程页交互（人教/苏教 内容树与手写页、拔高专题与大厅）", "suite_lessons"),
    ("games", "思维训练营大厅 + 10 个游戏交互", "suite_games"),
    ("theme", "课程页主题跟随（默认 dark / 首页开关同步 / 首屏引导 / 无 JS 兜底）", "suite_theme"),
    ("audits", "深色/浅色对比度审计（全部页面）+ 响应式矩阵（11 视口）+ 电视遥控器", "suite_audits"),
    ("exams", "期中/期末在线试卷（入口、24 套选择、作答阅卷、重做与最好成绩、主题与手机端）", "suite_exams"),
    ("mindmap", "知识点思维导图（4 版 46 册：入口、书册切换、折叠/大纲视图、键盘、移动端与主题）", "suite_mindmap"),
    ("pilot", "北京版 1–6 年级 / 沪教版 1–5 年级（首页路由、4 版切换、目录、互动实验、三关、综合练习、试卷与移动端）", "suite_pilot"),
]


def print_suites() -> None:
    print("可用用例集：")
    for key, desc, _ in SUITES:
        print(f"  {key:10s} {desc}")


def main() -> int:
    parser = argparse.ArgumentParser(description="看得见的数学 · 本机浏览器完整回归")
    parser.add_argument("--only", default="", help="只跑指定用例集，逗号分隔：" + ",".join(k for k, _, _ in SUITES))
    parser.add_argument("--list", action="store_true", help="列出用例集后退出")
    parser.add_argument("--base-url", default="", help="复用已启动的静态服务（如 http://127.0.0.1:4173/）")
    args = parser.parse_args()

    if args.list:
        print_suites()
        return 0
    if not os.path.isfile(os.path.join(H.DIST, "index.html")):
        print("未找到 dist/index.html，请先执行 npm run build", file=sys.stderr)
        return 2

    selected = [s for s in SUITES if not args.only or s[0] in {part.strip() for part in args.only.split(",") if part.strip()}]
    if not selected:
        print(f"未知用例集：{args.only}", file=sys.stderr)
        print_suites()
        return 2

    manifest = H.load_manifest()
    version = H.package_version()
    reporter = H.Reporter()
    started_all = time.time()

    with H.static_server() as port:
        base = args.base_url.rstrip("/") + "/" if args.base_url else f"http://127.0.0.1:{port}/"
        print(f"静态服务：{base}  |  页面清单：{len(manifest['pages'])} 页  |  版本：v{version}")
        print(f"Chromium：{H.chrome_executable()}")
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True, executable_path=H.chrome_executable())
            ctx = types.SimpleNamespace(
                port=port,
                base=base,
                manifest=manifest,
                version=version,
                reporter=reporter,
                pw=pw,
                browser=browser,
            )
            try:
                for key, desc, module_name in selected:
                    print(f"\n▶ [{key}] {desc} …")
                    started = time.time()
                    suite = __import__(module_name)
                    suite.run(ctx)
                    print(f"  用时 {time.time() - started:.1f}s")
            finally:
                browser.close()

    print(f"\n总用时 {time.time() - started_all:.1f}s")
    return reporter.summary()


if __name__ == "__main__":
    sys.exit(main())
