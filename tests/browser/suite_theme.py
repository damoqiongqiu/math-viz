"""用例集 5：课程页主题跟随（默认 dark、首页开关切换后新开/已开课程页同步、首屏引导无闪、无 JS 兜底）。"""
from __future__ import annotations

from typing import Any

import harness as H

BG_JS = """() => {
  const bg = getComputedStyle(document.body).backgroundColor;
  const m = bg.match(/rgba?\\((\\d+), (\\d+), (\\d+)/);
  const rgb = m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
  const lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
  return { theme: document.documentElement.dataset.theme, bg, lum, scheme: getComputedStyle(document.documentElement).colorScheme,
           meta: document.querySelector('meta[name="theme-color"]')?.getAttribute('content') || null };
}"""


def run(ctx: Any) -> None:
    reporter: H.Reporter = ctx.reporter
    browser = ctx.browser
    base = ctx.base
    port = ctx.port

    # 1) 新会话默认 dark
    reporter.section("主题：课程页默认深色")
    context = H.new_context(browser, 1280, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    for path in ("renjiao/percent-2.html", "sujiao/sj-num-1to5.html", "boost/proportional-allocation.html", "games/sokoban.html"):
        H.clear_errors(errors)
        page.goto(base + path, wait_until="networkidle")
        page.wait_for_timeout(400)
        info = page.evaluate(BG_JS)
        reporter.check_equal(info["theme"], "dark", f"{path} 默认 data-theme=dark")
        reporter.check(info["lum"] < 0.25, f"{path} 默认深色底（亮度 {info['lum']:.2f}）")
        reporter.check(info["scheme"] == "dark", f"{path} color-scheme=dark")
        reporter.check(not H.errors_of(errors), f"{path} 无控制台错误", H.errors_of(errors))
    reporter.check_equal(page.evaluate("localStorage.getItem('math-viz:theme')"), None, "未操作开关时不主动写入偏好")
    context.close()

    # 2) 首页切浅色后，新开课程页跟随浅色
    reporter.section("主题：首页切换到浅色后课程页跟随")
    context = H.new_context(browser, 1280, 900)
    home = context.new_page()
    home.goto(base + "index.html", wait_until="networkidle")
    home.wait_for_timeout(450)
    reporter.check_equal(home.evaluate("document.documentElement.dataset.theme"), "dark", "首页初始 dark")
    home.locator(".theme-toggle").click()
    home.wait_for_timeout(350)
    reporter.check_equal(home.evaluate("localStorage.getItem('math-viz:theme')"), "light", "首页开关写入 light")
    course = context.new_page()
    errors = H.attach_error_collectors(course)
    course.goto(base + "boost/proportional-allocation.html", wait_until="networkidle")
    course.wait_for_timeout(500)
    info = course.evaluate(BG_JS)
    reporter.check_equal(info["theme"], "light", "新开课程页读取偏好为 light")
    reporter.check(info["lum"] > 0.6, "浅色课程页底色为浅色", f"亮度 {info['lum']:.2f}")
    reporter.check_equal(info["scheme"], "light", "课程页 color-scheme 跟随 light")
    reporter.check(not H.errors_of(errors), "浅色课程页无控制台错误", H.errors_of(errors))
    context.close()

    # 3) 多标签实时同步：首页点击开关，已打开课程页不刷新即跟随
    reporter.section("主题：多标签实时同步（storage 事件）")
    context = H.new_context(browser, 1280, 900)
    home = context.new_page()
    home.goto(base + "index.html", wait_until="networkidle")
    home.wait_for_timeout(450)
    course = context.new_page()
    errors = H.attach_error_collectors(course)
    course.goto(base + "renjiao/percent-2.html", wait_until="networkidle")
    course.wait_for_timeout(500)
    reporter.check_equal(course.evaluate("document.documentElement.dataset.theme"), "dark", "课程页初始 dark")
    home.bring_to_front()
    home.locator(".theme-toggle").click()
    home.wait_for_timeout(450)
    course.bring_to_front()
    course.wait_for_timeout(450)
    light = course.evaluate(BG_JS)
    reporter.check_equal(light["theme"], "light", "首页切浅色后已开课程页实时跟随 light")
    reporter.check(light["lum"] > 0.6, "已开课程页实时变为浅色底", f"亮度 {light['lum']:.2f}")
    home.bring_to_front()
    home.locator(".theme-toggle").click()
    home.wait_for_timeout(450)
    course.bring_to_front()
    course.wait_for_timeout(450)
    dark = course.evaluate(BG_JS)
    reporter.check_equal(dark["theme"], "dark", "首页切回深色后已开课程页实时跟随 dark")
    reporter.check(dark["lum"] < 0.25, "已开课程页实时变为深色底", f"亮度 {dark['lum']:.2f}")
    reporter.check(not H.errors_of(errors), "实时同步过程无控制台错误", H.errors_of(errors))
    context.close()

    # 4) 首屏引导脚本：即使 JS 分包未加载/被阻断，head 内联脚本已写入主题（不闪白）
    reporter.section("主题：首屏内联引导脚本（不依赖业务 JS）")
    for mode, expect_lum_high in (("light", True), ("dark", False)):
        context = H.new_context(browser, 1280, 900, init_script=f"localStorage.setItem('math-viz:theme','{mode}')")
        context.route("**/assets/chunks/**", lambda route: route.abort())
        page = context.new_page()
        page.goto(base + "renjiao/percent-2.html", wait_until="domcontentloaded")
        page.wait_for_timeout(350)
        info = page.evaluate(BG_JS)
        reporter.check_equal(info["theme"], mode, f"分包 JS 未加载时首屏 data-theme={mode}")
        reporter.check_equal(info["scheme"], mode, f"分包 JS 未加载时首屏 color-scheme={mode}")
        # 业务 JS/CSS 分包被阻断时页面尚无样式，这里只验证首屏内联脚本已把主题写到 <html>（_theme & color-scheme）
        context.close()

    # 5) 每页 HTML 都带 meta theme-color 与引导脚本
    reporter.section("主题：全部页面 HTML 均注入主题引导脚本与 theme-color")
    context = H.new_context(browser, 1280, 900)
    page = context.new_page()
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    # 首页 head 可能还有外部统计脚本（GA4 gtag.js 及其内联 config），这里只取内联主题引导脚本
    home_script = page.locator("head script:not([src])").first.inner_text()
    reporter.check("math-viz:theme" in home_script, "首页 head 含主题引导脚本")
    reporter.check(page.locator('meta[name="theme-color"]').count() == 1, "首页含 meta theme-color")
    manifest = ctx.manifest["pages"]
    missing = []
    for item in manifest:
        with open(f"{H.DIST}/{item['outputPath']}", encoding="utf-8") as fh:
            html = fh.read()
        if "math-viz:theme" not in html or 'name="theme-color"' not in html.replace("name=theme-color", 'name="theme-color"'):
            missing.append(item["id"])
    reporter.check(not missing, f"{len(manifest)} 个页面 HTML 都内联主题引导脚本与 theme-color", str(missing[:5]))
    context.close()

    # 6) 首页主题开关与课程页无开关的设计约束
    reporter.section("主题：开关位置约束")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    page.goto(base + "renjiao/percent-2.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator(".theme-toggle").count(), 0, "课程页不重复放置主题开关（跟随首页即可）")
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator(".theme-toggle").count(), 1, "首页顶部导航保留唯一主题开关")
    box = page.locator(".theme-toggle").bounding_box()
    reporter.check(box is not None and box["x"] > 900 and box["y"] < 80, "主题开关位于顶部导航右上角", str(box))
    context.close()
