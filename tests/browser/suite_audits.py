"""用例集 6：深色/浅色对比度审计 + 响应式布局矩阵（11 视口 × 全部页面）+ 电视遥控器交互。"""
from __future__ import annotations

import json
from typing import Any

from playwright.sync_api import sync_playwright

import harness as H

# ---------------- 深色对比度检查 JS（与 /tmp 版一致的 WCAG 文本对比度审计） ----------------
CONTRAST_JS = r"""() => {
  const parse = s => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = c => {
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const blend = (top, bottom) => {
    const a = top.a;
    return { r: top.r * a + bottom.r * (1 - a), g: top.g * a + bottom.g * (1 - a), b: top.b * a + bottom.b * (1 - a), a: 1 };
  };
  const desc = el => {
    const cls = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 3).join('.');
    return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cls ? '.' + cls : '');
  };
  const vis = el => {
    if (!el.isConnected) return false;
    if (el.closest('script,style,noscript,template,.sr-only,.visually-hidden')) return false;
    if (el.closest('[hidden],details:not([open])') && !el.closest('summary')) return false;
    let n = el;
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
      n = n.parentElement;
    }
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const bgOf = el => {
    const layers = [];
    let n = el;
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') {
        const c = parse(cs.backgroundColor);
        if (!c || c.a === 0) return null;
        layers.push(c);
        if (c.a >= 0.999) break;
        if (c.a > 0) { layers.push({ r: 15, g: 19, b: 27, a: 1 }); break; }
      } else {
        const c = parse(cs.backgroundColor);
        if (c && c.a > 0) {
          layers.push(c);
          if (c.a >= 0.999) break;
        }
      }
      n = n.parentElement;
    }
    let base = { r: 15, g: 19, b: 27, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base);
    return base;
  };
  const out = [];
  const all = document.querySelectorAll('.page-root *, .app-frame *, header *, main *');
  const seen = new Set();
  for (const el of all) {
    if (!(el instanceof HTMLElement)) continue;
    let text = '';
    for (const node of el.childNodes) if (node.nodeType === 3) text += node.textContent;
    text = text.replace(/\s+/g, ' ').trim();
    if (text.length < 1) continue;
    if (!vis(el)) continue;
    const cs = getComputedStyle(el);
    const fg = parse(cs.color);
    if (!fg || fg.a < 0.35) continue;
    const bg = bgOf(el);
    if (!bg) continue;
    const fgC = fg.a < 1 ? blend(fg, bg) : fg;
    const r = ratio(fgC, bg);
    const size = parseFloat(cs.fontSize);
    const bold = parseInt(cs.fontWeight, 10) >= 700;
    const large = size >= 24 || (size >= 18.66 && bold);
    const min = large ? 3.0 : 4.5;
    if (r < min - 0.05) {
      const key = desc(el) + '|' + text.slice(0, 12);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ el: desc(el), text: text.slice(0, 20), ratio: Math.round(r * 100) / 100, min, fg: cs.color, bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`, size: Math.round(size) });
    }
  }
  out.sort((a, b) => a.ratio - b.ratio);
  return { count: out.length, items: out.slice(0, 8) };
}"""

# ---------------- 响应式布局检查 JS（横向溢出 / 越界元素 / 文字裁切 / 缩放页） ----------------
LAYOUT_JS = r"""() => {
  const vw = window.innerWidth;
  const html = document.documentElement;
  const skipSel = '.tv-keypad-layer,.tv-hint-toast,.sr-only,.visually-hidden,.ant-tooltip,.ant-popover,.ant-message,.ant-notification,.ant-drawer:not(.ant-drawer-open),.ant-dropdown-hidden';
  const visible = el => {
    if (!el || !el.isConnected) return false;
    if (el.closest(skipSel)) return false;
    if (el.closest('[hidden]')) return false;
    if (el.closest('details:not([open])') && !el.closest('summary')) return false;
    let n = el;
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      if (parseFloat(cs.opacity) === 0) return false;
      n = n.parentElement;
    }
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) return false;
    if (r.right <= 0 || r.left >= window.innerWidth) return false;
    return true;
  };
  const desc = el => {
    const tag = el.tagName.toLowerCase();
    const cls = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.');
    return tag + (el.id ? '#' + el.id : '') + (cls ? '.' + cls : '');
  };
  const inScrollX = el => {
    let p = el.parentElement;
    while (p && p !== document.body) {
      const cs = getComputedStyle(p);
      if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && p.scrollWidth > p.clientWidth + 2) return true;
      p = p.parentElement;
    }
    return false;
  };
  const inClipX = el => {
    let p = el.parentElement;
    while (p && p !== document.body) {
      const cs = getComputedStyle(p);
      if (cs.overflowX === 'hidden' || cs.overflowX === 'clip') {
        const r = p.getBoundingClientRect();
        if (r.right <= vw + 2) return true;
      }
      p = p.parentElement;
    }
    return false;
  };
  const offRight = [];
  const offLeft = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!(el instanceof HTMLElement)) continue;
    if (el.closest('svg, canvas') || !visible(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed' && el.closest(skipSel)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    // 正在做位移过渡/关键帧动画的装饰元素（如从屏外滑入的动画列车）允许短暂位于屏外
    const moving = cs.animationName !== 'none' || (cs.transitionDuration !== '0s' && /(^|,)\s*(left|right|transform|translate)\b/.test(cs.transitionProperty));
    if (moving) continue;
    if (r.right > vw + 2) {
      if (inScrollX(el) || inClipX(el)) continue;
      if (offRight.length < 6) offRight.push({ el: desc(el), right: Math.round(r.right), w: Math.round(r.width), text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 18) });
    }
    if (r.left < -2) {
      if (inScrollX(el) || inClipX(el)) continue;
      if (offLeft.length < 4) offLeft.push({ el: desc(el), left: Math.round(r.left), w: Math.round(r.width) });
    }
  }
  const clipped = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!(el instanceof HTMLElement)) continue;
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    if (el.children.length > 0) {
      const hasBlock = [...el.children].some(c => ['DIV','P','SECTION','ARTICLE','UL','OL','TABLE','LI','H1','H2','H3','H4'].includes(c.tagName));
      if (hasBlock) continue;
    }
    const text = (el.textContent || '').trim();
    if (!text) continue;
    if (cs.textOverflow === 'ellipsis' || cs.webkitLineClamp && cs.webkitLineClamp !== 'none') continue;
    if (el.closest('.ant-collapse-content:not(.ant-collapse-content-active)')) continue;
    const cx = (cs.overflowX === 'hidden' || cs.overflowX === 'clip') && el.scrollWidth > el.clientWidth + 2;
    const cy = (cs.overflowY === 'hidden' || cs.overflowY === 'clip') && el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0;
    if (cx || cy) clipped.push({ el: desc(el), type: cx ? 'x' : 'y', text: text.replace(/\s+/g, ' ').slice(0, 20) });
    if (clipped.length > 8) break;
  }
  return {
    ox: Math.max(0, Math.round(html.scrollWidth - innerWidth)),
    offRight,
    offLeft,
    clipped,
    scaled: document.querySelectorAll('.snap-screen-scaled').length,
    snap: html.getAttribute('data-page-snap'),
  };
}"""


def _all_items(manifest: dict[str, Any]) -> list[tuple[str, str]]:
    items = [("home", "index.html"), ("home-sujiao", "index.html#/sujiao"), ("lab", "index.html#/lab")]
    items += [(page["id"], page["outputPath"]) for page in manifest["pages"]]
    return items


def _contrast_worker(task: tuple[int, list[tuple[str, str]], str]) -> dict[str, Any]:
    port, items, theme = task
    failures: list[str] = []
    passed = 0
    loaded = 0
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=H.chrome_executable())
        ctx = H.new_context(browser, 1440, 900, init_script=f"window.localStorage.setItem('math-viz:theme','{theme}');")
        page = ctx.new_page()
        errs: list[str] = []
        page.on("pageerror", lambda err: errs.append(str(err)[:120]))
        for uid, path in items:
            errs.clear()
            try:
                await_timeout = 30000
                page.goto(H.page_url(port, path), wait_until="load", timeout=await_timeout)
                H.wait_page_ready(page)
                page.wait_for_timeout(300)
            except Exception as exc:  # noqa: BLE001
                failures.append(f"{uid}: 打开失败 {str(exc)[:80]}")
                continue
            loaded += 1
            if errs:
                failures.append(f"{uid}: pageerror {errs[:1]}")
                continue
            try:
                result = page.evaluate(CONTRAST_JS)
            except Exception as exc:  # noqa: BLE001
                failures.append(f"{uid}: 审计脚本异常 {str(exc)[:80]}")
                continue
            if result["count"] > 0:
                sample = result["items"][0]
                failures.append(
                    f"{uid}: {result['count']} 处对比度不达标，如 {sample['el']} [{sample['text']}] {sample['ratio']}<{sample['min']} ({sample['fg']} on {sample['bg']})"
                )
            else:
                passed += 1
        ctx.close()
        browser.close()
    return {"failures": failures, "passed": passed, "loaded": loaded}


def _layout_worker(task: tuple[int, int, int, bool, bool, list[tuple[str, str]]]) -> dict[str, Any]:
    port, width, height, mobile, touch, items = task
    failures: list[str] = []
    passed = 0
    loaded = 0
    scaled_pages: list[str] = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=H.chrome_executable())
        ctx = H.new_context(browser, width, height, touch=touch, mobile=mobile)
        page = ctx.new_page()
        for uid, path in items:
            try:
                page.goto(H.page_url(port, path), wait_until="load", timeout=30000)
                H.wait_page_ready(page)
                page.wait_for_timeout(160)
            except Exception as exc:  # noqa: BLE001
                failures.append(f"{uid}: 打开失败 {str(exc)[:70]}")
                continue
            loaded += 1
            try:
                r = page.evaluate(LAYOUT_JS)
                # 并行审计时极少数页面首次测量可能撞上样式/整屏吸附过渡帧，稍候复测一次再判定
                if r["ox"] > 1 or r["offRight"] or r["offLeft"] or r["clipped"]:
                    page.wait_for_timeout(350)
                    r = page.evaluate(LAYOUT_JS)
            except Exception as exc:  # noqa: BLE001
                failures.append(f"{uid}: 布局检查异常 {str(exc)[:70]}")
                continue
            problems = []
            if r["ox"] > 1:
                problems.append(f"页面横向溢出 {r['ox']}px")
            if r["offRight"]:
                problems.append(f"右侧越界 {r['offRight'][:1]}")
            if r["offLeft"]:
                problems.append(f"左侧越界 {r['offLeft'][:1]}")
            if r["clipped"]:
                problems.append(f"文字裁切 {r['clipped'][:1]}")
            if r["scaled"] > 0:
                scaled_pages.append(path)
                if width <= 820:
                    problems.append(f"窄屏不应整屏缩放（scaled={r['scaled']}）")
                elif not path.startswith("boost/"):
                    problems.append(f"仅拔高页允许轻量缩放（scaled={r['scaled']}）")
            if problems:
                failures.append(f"{uid}: " + "；".join(problems))
            else:
                passed += 1
        ctx.close()
        browser.close()
    return {"failures": failures, "passed": passed, "loaded": loaded, "scaled": scaled_pages}


def _tv_remote_cases(ctx: Any) -> None:
    reporter: H.Reporter = ctx.reporter
    browser = ctx.browser
    base = ctx.base

    reporter.section("电视遥控器：TV 模式启用 / 数字键盘输入 / 滑杆 / 首页方向键")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)

    # A. 内容页：TV 模式 + 数字键盘
    page.goto(base + "renjiao/percent-2.html?tv=1", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.evaluate("document.documentElement.dataset.tvMode"), "1", "?tv=1 启用 TV 模式")
    reporter.check(page.evaluate("!!window.TvRemote && window.TvRemote.isEnabled()"), "window.TvRemote.isEnabled() 为真")
    first_input = page.locator(".challenge-card input").first
    first_input.focus()
    page.wait_for_timeout(150)
    page.keyboard.press("Enter")
    page.wait_for_timeout(300)
    reporter.check_equal(page.locator(".tv-keypad").count(), 1, "聚焦数字输入框按 OK 弹出数字键盘")
    active_key = page.evaluate("document.activeElement?.dataset?.tvKey || ''")
    reporter.check_equal(active_key, "5", "数字键盘默认焦点在 5")
    page.keyboard.press("ArrowUp")
    page.wait_for_timeout(120)
    reporter.check_equal(page.evaluate("document.activeElement?.dataset?.tvKey || ''"), "2", "方向键上移到数字 2")
    page.keyboard.press("ArrowDown")
    page.wait_for_timeout(120)
    page.keyboard.press("4")
    page.wait_for_timeout(120)
    reporter.check("4" in page.inner_text(".tv-keypad-value"), "直接按数字键可输入", page.inner_text(".tv-keypad-value"))
    page.locator('.tv-key[data-tv-key="confirm"]').focus()
    page.keyboard.press("Enter")
    page.wait_for_timeout(350)
    reporter.check_equal(page.locator(".tv-keypad").count(), 0, "按『确定』关闭数字键盘")
    reporter.check("4" in first_input.input_value(), "确定后数值写回输入框", first_input.input_value())

    second_input = page.locator(".challenge-card input").nth(1)
    second_input.focus()
    page.wait_for_timeout(150)
    page.keyboard.press("Enter")
    page.wait_for_timeout(300)
    reporter.check_equal(page.locator(".tv-keypad").count(), 1, "第二个输入框同样可弹出键盘")
    page.keyboard.press("Escape")
    page.wait_for_timeout(300)
    reporter.check_equal(page.locator(".tv-keypad").count(), 0, "Escape/返回键关闭数字键盘")

    # B. 滑杆遥控器操作（苏教手写页 RangeControl）
    page.goto(base + "sujiao/sj-num-1to5.html?tv=1", wait_until="networkidle")
    page.wait_for_timeout(500)
    rng = page.locator("main input[type=range]").first
    rng.focus()
    page.wait_for_timeout(200)
    v0 = rng.input_value()
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(300)
    v1 = rng.input_value()
    reporter.check(v0 != v1, "滑杆聚焦后方向右键可调整数值", f"{v0} → {v1}")
    page.keyboard.press("ArrowDown")
    page.wait_for_timeout(300)
    still_range = page.evaluate("document.activeElement?.type === 'range'")
    reporter.check(not still_range, "滑杆上按下方向键跳出滑杆焦点")

    # C. 首页：方向键空间导航 + 主题开关可操作
    page.goto(base + "index.html?tv=1", wait_until="networkidle")
    page.wait_for_timeout(500)
    page.keyboard.press("ArrowDown")
    page.wait_for_timeout(350)
    focused = page.evaluate(
        "() => { const a = document.activeElement; return a ? { tag: a.tagName, cls: (a.className || '').toString().slice(0, 30), inMain: !!a.closest('.app-frame') } : null; }"
    )
    reporter.check(bool(focused) and focused["tag"] != "BODY" and focused["inMain"], "首页方向键可把焦点移入页面内容", str(focused))
    page.locator(".theme-toggle").focus()
    page.wait_for_timeout(200)
    theme_before = page.evaluate("document.documentElement.dataset.theme")
    page.keyboard.press("Enter")
    page.wait_for_timeout(400)
    theme_after = page.evaluate("document.documentElement.dataset.theme")
    reporter.check(theme_before != theme_after, "遥控器 OK 可切换首页主题开关", f"{theme_before} → {theme_after}")
    page.keyboard.press("Enter")
    page.wait_for_timeout(350)

    reporter.check(not H.errors_of(errors), "TV 遥控器流程无控制台错误", H.errors_of(errors))
    context.close()

    # D. 目录页版本下拉：1920×1080 电视视口 + 遥控器操作
    tv_context = H.new_context(browser, 1920, 1080)
    tv_page = tv_context.new_page()
    tv_errors = H.attach_error_collectors(tv_page)
    tv_page.goto(base + "jijiao/catalog.html?tv=1", wait_until="networkidle")
    tv_page.wait_for_timeout(500)
    reporter.check_equal(tv_page.evaluate("document.documentElement.dataset.tvMode"), "1", "目录页 ?tv=1 启用 TV 模式")
    reporter.check_equal(tv_page.evaluate("document.documentElement.scrollWidth - window.innerWidth"), 0, "1920×1080 目录页无横向溢出")
    reporter.check_equal(tv_page.locator(".cd-edition-button .cd-edition-current").inner_text().strip(), "冀教版", "电视视口目录页按钮显示当前版本")
    tv_page.locator(".cd-edition-button").focus()
    tv_page.keyboard.press("Enter")
    tv_page.wait_for_timeout(300)
    reporter.check_equal(tv_page.locator(".cd-edition-menu a").count(), 9, "遥控器 OK 展开目录页版本下拉 9 项")
    reporter.check_equal(tv_page.evaluate("document.activeElement?.className || ''"), "is-current", "展开后焦点落在当前版本")
    tv_page.keyboard.press("Escape")
    tv_page.wait_for_timeout(250)
    reporter.check_equal(tv_page.locator(".cd-edition-menu").count(), 0, "遥控器返回键关闭版本下拉")
    reporter.check(not H.errors_of(tv_errors), "电视视口目录页版本下拉无控制台错误", H.errors_of(tv_errors))
    tv_context.close()


def run(ctx: Any) -> None:
    reporter: H.Reporter = ctx.reporter
    items = _all_items(ctx.manifest)

    # 1) 深色对比度
    reporter.section(f"深色主题对比度审计（{len(items)} 页 WCAG：正文≥4.5 / 大字≥3.0）")
    shards = [items[i::4] for i in range(4)]
    results = H.run_pool(_contrast_worker, [(ctx.port, shard, "dark") for shard in shards], max_workers=4)
    loaded = sum(r["loaded"] for r in results)
    reporter.check(loaded == len(items), f"{len(items)} 个页面全部完成深色对比度审计", f"实际 {loaded}")
    for r in results:
        reporter.merge(r["failures"], r["passed"])
    reporter.check(sum(len(r["failures"]) for r in results) == 0, "深色模式下 0 处文字对比度不达标", f"{sum(len(r['failures']) for r in results)} 处")

    # 1b) 浅色主题对比度：首页 + 目录页 + 试卷页 + 222 个课程页（拔高区/游戏区保留各自浅色内联画板，不在此门禁）
    light_items = [(uid, path) for uid, path in items if not uid.startswith(("boost/", "games/"))]
    light_shards = [light_items[i::4] for i in range(4)]
    light_results = H.run_pool(_contrast_worker, [(ctx.port, shard, "light") for shard in light_shards], max_workers=4)
    light_loaded = sum(r["loaded"] for r in light_results)
    light_failures = [f for r in light_results for f in r["failures"]]
    reporter.check(
        light_loaded == len(light_items) and not light_failures,
        f"浅色主题对比度审计（{len(light_items)} 页：首页/目录页/试卷页/222 课程页，WCAG AA 0 处不达标）",
        f"loaded={light_loaded}/{len(light_items)} failures={light_failures[:4]}",
    )

    # 2) 响应式矩阵
    reporter.section(f"响应式布局矩阵（11 视口 × {len(items)} 页：溢出 / 越界 / 裁切 / 缩放策略）")
    viewports = [
        (320, 568, True, True),
        (360, 800, True, True),
        (390, 844, True, True),
        (430, 932, True, True),
        (844, 390, True, True),
        (915, 412, True, True),
        (768, 1024, False, True),
        (820, 1180, False, True),
        (1024, 768, False, True),
        (1440, 900, False, False),
        (1920, 1080, False, False),
    ]
    layout_tasks = []
    for width, height, mobile, touch in viewports:
        for i in range(2):
            layout_tasks.append((ctx.port, width, height, mobile, touch, items[i::2]))
    all_layout = H.run_pool(_layout_worker, layout_tasks, max_workers=6)
    for vp_index, (width, height, mobile, touch) in enumerate(viewports):
        vp_results = all_layout[vp_index * 2: vp_index * 2 + 2]
        vp_failures = [f for r in vp_results for f in r["failures"]]
        vp_passed = sum(r["passed"] for r in vp_results)
        vp_loaded = sum(r["loaded"] for r in vp_results)
        vp_scaled = sorted(set(p for r in vp_results for p in r["scaled"]))
        reporter.check(vp_loaded == len(items), f"{width}×{height}：{len(items)} 页全部完成布局检查", f"实际 {vp_loaded}")
        reporter.merge(vp_failures, vp_passed)
        reporter.check(not vp_failures, f"{width}×{height}：0 溢出 / 0 越界 / 0 文字裁切 / 缩放策略符合预期", f"{len(vp_failures)} 个问题，缩放页 {vp_scaled[:5]}")
        if width == 1024:
            reporter.check(len(vp_scaled) <= 15, "1024×768 仅少量拔高页轻量缩放（≤15 页）", str(vp_scaled))
        if width == 1440:
            reporter.check(len(vp_scaled) <= 2, "1440×900 仅个别拔高页缩放（≤2 页）", str(vp_scaled))

    # 3) TV 遥控器
    _tv_remote_cases(ctx)
