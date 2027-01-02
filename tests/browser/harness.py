"""浏览器回归测试公共支架：本地静态服务、浏览器启动、断言记录与并行工具。

仅依赖 Python 标准库 + Playwright（Python 版）。运行环境：
  - 先 `npm run build` 生成 `dist/`
  - 入口脚本 `tests/browser/run_regression.py` 会自动在随机端口启动 `dist/` 的静态服务
"""
from __future__ import annotations

import contextlib
import functools
import http.server
import json
import os
import re
import sys
import threading
import time
import urllib.parse
import urllib.request
from concurrent.futures import ProcessPoolExecutor
from typing import Any, Callable, Iterable

HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DIST = os.path.join(PROJECT_ROOT, "dist")
MANIFEST_PATH = os.path.join(PROJECT_ROOT, "src", "generated", "page-manifest.json")
DEFAULT_CHROME = (
    "/Users/felix/Library/Caches/ms-playwright/chromium_headless_shell-1248/"
    "chrome-headless-shell-mac-arm64/chrome-headless-shell"
)


def chrome_executable() -> str:
    exe = os.environ.get("CHROME_PATH") or DEFAULT_CHROME
    if not os.path.exists(exe):
        raise RuntimeError(
            f"找不到 Chromium：{exe}；请通过环境变量 CHROME_PATH 指定 chrome-headless-shell / chromium 可执行文件"
        )
    return exe


def load_manifest() -> dict[str, Any]:
    with open(MANIFEST_PATH, encoding="utf-8") as fh:
        return json.load(fh)


def package_version() -> str:
    with open(os.path.join(PROJECT_ROOT, "package.json"), encoding="utf-8") as fh:
        return json.load(fh)["version"]


def page_url(port: int, path: str) -> str:
    return f"http://127.0.0.1:{port}/" + urllib.parse.quote(path, safe="/#?=&%")


@contextlib.contextmanager
def static_server(directory: str = DIST, port: int = 0):
    """多线程静态文件服务（避免默认单线程在并发下复位连接）。"""

    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, *args: Any) -> None:  # noqa: D401
            pass

    class ConcurrentHTTPServer(http.server.ThreadingHTTPServer):
        # 页面拆分共享 chunk 后单页并行请求数增加，默认 listen backlog=5 在 4 并发冒烟 worker 下会偶发连接复位
        daemon_threads = True
        allow_reuse_address = True
        request_queue_size = 256

    handler = functools.partial(QuietHandler, directory=directory)
    httpd = ConcurrentHTTPServer(("127.0.0.1", port), handler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    try:
        yield httpd.server_address[1]
    finally:
        httpd.shutdown()
        httpd.server_close()


class Reporter:
    """记录断言结果：每个 check 一行，末尾汇总。"""

    def __init__(self) -> None:
        self.section_name = ""
        self.passed = 0
        self.failed: list[str] = []
        self.sections: list[dict[str, Any]] = []
        self._current_section: dict[str, Any] | None = None

    def section(self, name: str) -> None:
        self.section_name = name
        self._current_section = {"name": name, "passed": 0, "failed": [], "started": time.time()}
        self.sections.append(self._current_section)

    def check(self, condition: bool, name: str, detail: str = "") -> bool:
        if condition:
            self.passed += 1
            if self._current_section is not None:
                self._current_section["passed"] += 1
            return True
        message = f"{self.section_name} / {name}" + (f" — {detail}" if detail else "")
        self.failed.append(message)
        if self._current_section is not None:
            self._current_section["failed"].append(message)
        print(f"  FAIL: {message}")
        return False

    def check_equal(self, actual: Any, expected: Any, name: str) -> bool:
        return self.check(actual == expected, name, f"期望 {expected!r}，实际 {actual!r}")

    def merge(self, failures: Iterable[str], passed: int) -> None:
        self.passed += passed
        if self._current_section is not None:
            self._current_section["passed"] += passed
        for item in failures:
            message = f"{self.section_name} / {item}"
            self.failed.append(message)
            if self._current_section is not None:
                self._current_section["failed"].append(message)
            print(f"  FAIL: {message}")

    def summary(self) -> int:
        total = self.passed + len(self.failed)
        print("\n================ 浏览器回归汇总 ================")
        for section in self.sections:
            status = "PASS" if not section["failed"] else f"FAIL({len(section['failed'])})"
            print(f"  {status:9s}  {section['name']}  （通过 {section['passed']} 条断言）")
        print(f"  合计：{self.passed} 条通过，{len(self.failed)} 条失败，共 {total} 条")
        return 0 if not self.failed else 1


def attach_error_collectors(page) -> dict[str, list[str]]:
    """收集页面控制台错误、未捕获异常与失败的资源请求。"""
    bucket: dict[str, list[str]] = {"console": [], "pageerror": [], "bad": []}
    page.on("console", lambda msg: bucket["console"].append(msg.text[:200]) if msg.type == "error" else None)
    page.on("pageerror", lambda err: bucket["pageerror"].append(str(err)[:200]))
    page.on(
        "response",
        lambda res: bucket["bad"].append(f"{res.status} {res.url[-70:]}")
        if res.status >= 400 and not res.url.startswith("data:") and not res.url.endswith("/favicon.ico")
        else None,
    )
    return bucket


def clear_errors(bucket: dict[str, list[str]]) -> None:
    for values in bucket.values():
        values.clear()


def errors_of(bucket: dict[str, list[str]]) -> str:
    parts = []
    for key, label in (("console", "console"), ("pageerror", "pageerror"), ("bad", "HTTP")):
        if bucket[key]:
            parts.append(f"{label}: {bucket[key][:2]}")
    return "; ".join(parts)


def new_context(browser, width: int = 1440, height: int = 900, *, touch: bool = False, mobile: bool = False, init_script: str | None = None):
    kwargs: dict[str, Any] = {"viewport": {"width": width, "height": height}}
    if mobile:
        kwargs.update({"has_touch": True, "is_mobile": True, "device_scale_factor": 2})
    elif touch:
        kwargs["has_touch"] = True
    ctx = browser.new_context(**kwargs)
    # 本地回归不依赖外网：GA4 脚本与收集请求替换成空响应，避免离线/代理环境下 console error 干扰其他断言
    ctx.route(re.compile(r"https://(?:www\.)?googletagmanager\.com/.*"), lambda route: route.fulfill(status=200, content_type="application/javascript", body=""))
    ctx.route(re.compile(r"https://(?:www\.|region1\.)?google-analytics\.com/.*"), lambda route: route.fulfill(status=204, body=""))
    if init_script:
        ctx.add_init_script(init_script)
    return ctx


def wait_page_ready(page: Any, timeout: int = 5000) -> None:
    """等待页面完成挂载（生成页的 #page-boot 由 PageHost 在首帧渲染后移除；首页无骨架屏直接通过）。"""
    try:
        page.wait_for_function(
            "() => { const root = document.getElementById('root'); return !!root && root.children.length > 0 && !document.getElementById('page-boot') && [...document.querySelectorAll('link[rel=stylesheet]')].every(link => link.sheet); }",
            timeout=timeout,
        )
    except Exception:  # noqa: BLE001
        pass


def url_exists(port: int, relative_path: str) -> bool:
    try:
        with urllib.request.urlopen(page_url(port, relative_path), timeout=5) as resp:
            return resp.status == 200
    except Exception:
        return False


def run_pool(func: Callable[[Any], Any], tasks: list[Any], max_workers: int = 4) -> list[Any]:
    """在线程/子进程池中并行执行顶层 worker 函数（每个 worker 自己启动一个 Chromium）。"""
    if not tasks:
        return []
    if max_workers <= 1 or len(tasks) == 1:
        return [func(task) for task in tasks]
    # 保证子进程（spawn）能 import 到调用方模块
    if HERE not in sys.path:
        sys.path.insert(0, HERE)
    with ProcessPoolExecutor(max_workers=max_workers) as pool:
        return list(pool.map(func, tasks))
