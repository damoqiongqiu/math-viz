"""用例集 2：首页落地页（搜索 + 【开始学习】跳目录页、主题开关、学习进度、版本下拉、移动端抽屉）与实验台（ICE3 立方体 + ECharts 图表）。"""
from __future__ import annotations

import hashlib
from typing import Any

import harness as H

CUBE_SAMPLE_JS = r"""() => {
  const stage = document.querySelector('.cube-stage');
  if (!stage) return { error: 'no .cube-stage' };
  const canvases = [...stage.querySelectorAll('canvas')];
  const scene = stage.querySelector('canvas[data-layer="scene"]');
  if (!scene) return { error: 'no scene canvas', canvases: canvases.length };
  const w = scene.width, h = scene.height;
  const c2 = document.createElement('canvas');
  c2.width = w; c2.height = h;
  const ctx = c2.getContext('2d');
  ctx.drawImage(scene, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;
  let opaque = 0;
  const colors = new Set();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 16) {
      opaque += 1;
      colors.add(`${data[i] >> 5},${data[i + 1] >> 5},${data[i + 2] >> 5}`);
    }
  }
  return { canvases: canvases.length, layers: canvases.map(c => c.dataset.layer || ''), w, h, opaque, colors: colors.size };
}"""


def _shot_hash(page, selector: str) -> str:
    return hashlib.sha1(page.locator(selector).screenshot()).hexdigest()


def run(ctx: Any) -> None:
    reporter: H.Reporter = ctx.reporter
    browser = ctx.browser
    port = ctx.port
    base = ctx.base

    # ---------------- 首页目录与导航 ----------------
    reporter.section("首页：落地页（搜索 + 【开始学习】跳目录页/旧目录区已删除/版本徽标）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(500)

    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "dark", "首页默认主题 dark")
    reporter.check_equal(page.locator(".brand-version").inner_text().strip(), f"v{ctx.version}", "左上角版本徽标与 package.json 一致")
    reporter.check_equal(page.locator("h1").first.inner_text().strip(), "看得见的数学", "首页主标题")
    hero_kicker = page.locator(".hero-kicker").inner_text()
    reporter.check("小学数学" in hero_kicker and "人教版" in hero_kicker and "人教版小学数学" not in hero_kicker, "首页眉题不把整站写成『人教版小学数学』", hero_kicker)
    reporter.check_equal(page.locator(".site-footer").inner_text().count("人教版小学数学"), 0, "页脚不含『人教版小学数学』误导文案")
    github = page.locator(".site-footer .footer-github")
    reporter.check_equal(github.count(), 1, "首页页脚提供 GitHub 项目链接")
    reporter.check_equal(github.get_attribute("href"), "https://github.com/damoqiongqiu/math-viz", "页脚 GitHub 链接指向项目仓库")
    reporter.check(
      github.get_attribute("target") == "_blank"
      and "noopener" in (github.get_attribute("rel") or "")
      and github.locator("svg").count() >= 1
      and github.is_visible(),
      "页脚 GitHub 链接以新窗口图标形式展示",
      f"target={github.get_attribute('target')} rel={github.get_attribute('rel')}",
    )

    # 旧首页课程浏览区已彻底删除：按年级找课侧栏、年级筛选、折叠分组与知识点卡片都不再存在
    removed = page.evaluate(
        "() => [...document.querySelectorAll('.catalog-workspace, .grade-rail, .grade-filter, .grade-collapse, .topic-link, .topic-grid, .catalog-empty, .catalog-all-link')].length"
    )
    reporter.check_equal(removed, 0, "旧首页课程浏览区（按年级找课 + 折叠课程列表）已从 DOM 彻底删除")
    reporter.check_equal(page.locator(".catalog-workspace").count(), 0, "首页不再渲染 catalog-workspace 区域")
    reporter.check_equal(page.locator(".hero-search input").count(), 1, "首页保留搜索框")

    # 【开始学习】按钮位于搜索框下方，默认指向本版本目录页
    start_btn = page.locator(".hero-start")
    reporter.check_equal(start_btn.inner_text().strip(), "开始学习", "【开始学习】按钮文案")
    reporter.check_equal(start_btn.get_attribute("href"), "renjiao/catalog.html", "【开始学习】默认指向 renjiao/catalog.html")
    search_box = page.locator(".hero-search .ant-input-affix-wrapper").first.bounding_box()
    start_box = start_btn.bounding_box()
    reporter.check(
        bool(search_box and start_box) and start_box["y"] >= search_box["y"] + search_box["height"] - 2 and abs(start_box["x"] - search_box["x"]) <= 4,
        "【开始学习】按钮位于搜索框正下方",
        f"search={search_box} start={start_box}",
    )
    reporter.check_equal(page.locator(".search-caption").inner_text().strip(), "94 个课内知识点已就绪", "默认说明展示人教版 94 个知识点")

    # 搜索框输入关键词：按钮链接带 ?q=，点击后目录页预填搜索并筛出结果
    search = page.locator(".hero-search input").first
    search.fill("百分数")
    page.wait_for_timeout(350)
    reporter.check_equal(start_btn.get_attribute("href"), "renjiao/catalog.html?q=%E7%99%BE%E5%88%86%E6%95%B0", "输入关键词后【开始学习】链接带上 ?q= 关键词")
    reporter.check("2 个相关知识点" in page.locator(".search-caption").inner_text(), "输入关键词后说明展示匹配数量（2 个）", page.locator(".search-caption").inner_text())
    start_btn.click()
    page.wait_for_timeout(700)
    reporter.check("renjiao/catalog.html?q=" in page.url and "%E7%99%BE%E5%88%86%E6%95%B0" in page.url, "点击【开始学习】跳转到 renjiao/catalog.html 并携带关键词", page.url)
    reporter.check_equal(page.locator(".cd-search input").input_value(), "百分数", "目录页搜索框预填首页带入的关键词")
    reporter.check_equal(page.locator(".cd-card").count(), 2, "目录页按关键词筛出 2 张人教版卡片")

    # 无关键词直接点按钮 → 目录页完整 94 个知识点
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    page.locator(".hero-start").click()
    page.wait_for_timeout(700)
    reporter.check(page.url.endswith("/renjiao/catalog.html"), "未输入关键词时【开始学习】直接进入 renjiao/catalog.html", page.url)
    reporter.check_equal(page.locator(".cd-card").count(), 94, "目录页列出人教版 94 个知识点")

    # 顶部导航与学习入口（学习入口卡片保留）
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    hrefs_attr = page.evaluate(
        "() => [...document.querySelectorAll('.header-end a, .header-end button')].map(e => e.getAttribute('href')).filter(Boolean)"
    )
    for expected_href in ("boost/hub.html", "games/hub.html", "#/lab"):
        reporter.check(expected_href in hrefs_attr, f"顶部导航入口 {expected_href} 存在", str(hrefs_attr))
    reporter.check_equal(page.locator(".desk-feature").get_attribute("href"), "renjiao/frac-intro.html", "默认学习入口指向『分数是什么』")

    # 苏教版路由（下拉菜单切换）
    page.locator(".desktop-nav button", has_text="小学数学").hover()
    page.wait_for_timeout(350)
    sujiao_item = page.locator(".ant-dropdown-menu-item a", has_text="苏教版")
    if sujiao_item.count() == 0:
        page.locator(".desktop-nav button", has_text="小学数学").click()
        page.wait_for_timeout(350)
        sujiao_item = page.locator(".ant-dropdown-menu-item a", has_text="苏教版")
    reporter.check(sujiao_item.count() >= 1, "『小学数学』下拉菜单包含苏教版入口")
    if sujiao_item.count() >= 1:
        sujiao_item.first.click()
        page.wait_for_timeout(500)
    reporter.check("#/sujiao" in page.url, "点击苏教版后路由切到 #/sujiao", page.url)
    hero_text = page.locator(".catalog-hero").inner_text()
    reporter.check("苏教版" in hero_text and "128" in hero_text, "苏教版首页展示 128 个知识点", hero_text[:60])
    sj_kicker = page.locator(".hero-kicker").inner_text()
    reporter.check("小学数学" in sj_kicker and "苏教版" in sj_kicker and "苏教版小学数学" not in sj_kicker, "苏教版首页眉题同样采用“小学数学 · 年级 · 版本”通用写法", sj_kicker)
    reporter.check_equal(page.locator(".hero-start").get_attribute("href"), "sujiao/catalog.html", "苏教版首页【开始学习】指向 sujiao/catalog.html")
    reporter.check_equal(page.locator(".search-caption").inner_text().strip(), "128 个课内知识点已就绪", "苏教版首页说明展示 128 个知识点")
    page.locator(".hero-start").click()
    page.wait_for_timeout(700)
    reporter.check(page.url.endswith("/sujiao/catalog.html"), "苏教版首页【开始学习】跳转到 sujiao/catalog.html", page.url)
    reporter.check_equal(page.locator(".cd-card").count(), 128, "苏教版目录页列出 128 个知识点")

    # 苏教版首页搜索框回车同样带关键词进入目录页
    page.goto(base + "index.html#/sujiao", wait_until="networkidle")
    page.wait_for_timeout(450)
    sj_search = page.locator(".hero-search input").first
    sj_search.fill("百分数")
    page.wait_for_timeout(300)
    sj_search.press("Enter")
    page.wait_for_timeout(800)
    reporter.check("sujiao/catalog.html?q=" in page.url and "%E7%99%BE%E5%88%86%E6%95%B0" in page.url, "首页搜索框回车带关键词进入苏教版目录页", page.url)
    reporter.check_equal(page.locator(".cd-search input").input_value(), "百分数", "苏教版目录页预填回车带入的关键词")
    reporter.check(page.locator(".cd-card").count() >= 1, "苏教版目录页按关键词筛出结果", str(page.locator(".cd-card").count()))
    reporter.check(not H.errors_of(errors), "首页交互过程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 全站搜索：IndexedDB 倒排索引 + 搜索历史 + 最近学习 ----------------
    reporter.section("首页全站搜索：IndexedDB 倒排索引（979 条）、跨版本结果、搜索历史与最近学习")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    gs_input = page.locator(".hero-search input").first
    gs_input.click()
    gs_input.fill("观察物体")
    page.wait_for_selector(".hero-search-result", timeout=8000)
    page.wait_for_timeout(300)
    gs_head = page.locator(".hero-global-head").inner_text().replace("\n", " ")
    reporter.check("找到" in gs_head and "17 条" in gs_head, "全站搜索跨九版教材/拔高/游戏返回 17 条结果", gs_head)
    reporter.check("本地索引 979 条" in gs_head and "IndexedDB 已缓存" in gs_head, "搜索结果面板展示 IndexedDB 本地索引状态", gs_head)
    reporter.check_equal(page.locator(".hero-search-result").count(), 8, "全站搜索面板展示前 8 条结果")
    gs_editions = sorted(set(page.locator(".hero-search-result").evaluate_all("els => els.map(e => e.dataset.edition)")))
    reporter.check(len(gs_editions) >= 3, "全站搜索结果跨多个教材版本", str(gs_editions))
    first_gs = page.locator(".hero-search-result").first
    first_href = first_gs.get_attribute("href")
    reporter.check(bool(first_href and first_href.endswith(".html")), "全站搜索结果链接指向具体页面", str(first_href))
    # IndexedDB 持久化结构
    idb_info = page.evaluate("""() => new Promise(resolve => {
      const req = indexedDB.open("math-viz-client");
      req.onsuccess = () => {
        const db = req.result;
        const out = { stores: [...db.objectStoreNames].sort() };
        const tx = db.transaction(["meta", "searchPostings", "searchEntries"], "readonly");
        tx.objectStore("meta").get("searchIndex").onsuccess = e => { out.meta = e.target.result && e.target.result.value; };
        tx.objectStore("searchPostings").count().onsuccess = e => { out.postings = e.target.result; };
        tx.objectStore("searchEntries").count().onsuccess = e => { out.entries = e.target.result; };
        tx.oncomplete = () => resolve(out);
        tx.onerror = () => resolve(out);
      };
      req.onerror = () => resolve({ err: "open-failed" });
    })""")
    reporter.check(
        idb_info.get("stores") == ["activity", "meta", "searchEntries", "searchHistory", "searchPostings"]
        and idb_info.get("entries") == 979 and idb_info.get("postings", 0) > 1000
        and idb_info.get("meta", {}).get("entries") == 979,
        "IndexedDB 持久化 979 条语料与倒排表（searchEntries/searchPostings/meta 等 5 个 store）",
        str(idb_info)[:220],
    )
    first_gs.click()
    page.wait_for_timeout(700)
    reporter.check(page.url.endswith("/" + first_href), "点击全站搜索结果跳转到对应课程页", page.url)
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    recent_text = page.locator(".hero-recent").inner_text().replace("\n", " ")
    reporter.check("最近搜索" in recent_text and "观察物体" in recent_text, "返回首页后显示最近搜索（搜索历史持久化）", recent_text[:120])
    reporter.check("最近看过" in recent_text, "返回首页后显示最近学习活动（IndexedDB activity）", recent_text[:120])
    reporter.check("math-viz-edition=" in page.evaluate("document.cookie"), "访问课程后写入最近教材版本 Cookie", page.evaluate("document.cookie"))
    page.locator(".hero-recent-clear").click()
    page.wait_for_timeout(350)
    after_clear = page.locator(".hero-recent").inner_text().replace("\n", " ")
    reporter.check("最近搜索" not in after_clear and "最近看过" in after_clear, "清除最近搜索后保留最近学习记录", after_clear[:120])
    history_count = page.evaluate("""() => new Promise(resolve => {
      const req = indexedDB.open("math-viz-client");
      req.onsuccess = () => {
        const tx = req.result.transaction("searchHistory", "readonly");
        tx.objectStore("searchHistory").count().onsuccess = e => resolve(e.target.result);
      };
      req.onerror = () => resolve(-1);
    })""")
    reporter.check_equal(history_count, 0, "清除最近搜索同时清空 IndexedDB searchHistory")
    reporter.check(not H.errors_of(errors), "全站搜索与本地状态流程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 主题开关（首页） ----------------
    reporter.section("首页：主题开关与持久化")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    toggle = page.locator(".theme-toggle")
    reporter.check_equal(toggle.get_attribute("aria-checked"), "true", "深色模式下开关 aria-checked=true")
    toggle_box = toggle.bounding_box()
    reporter.check(toggle_box is not None and toggle_box["width"] <= 48, "主题按钮为紧凑圆形按钮（≤48px，节省导航空间）", str(toggle_box and toggle_box["width"]))
    icons_dark = page.evaluate(
        "() => { const g = s => getComputedStyle(document.querySelector(s)); return { sun: g('.theme-toggle-sun').opacity, moon: g('.theme-toggle-moon').opacity }; }"
    )
    reporter.check(icons_dark["moon"] == "1" and icons_dark["sun"] == "0", "深色模式下显示月亮图标、太阳隐藏", str(icons_dark))
    toggle.click()
    page.wait_for_timeout(700)
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "light", "点击开关切到浅色")
    icons_light = page.evaluate(
        "() => { const g = s => getComputedStyle(document.querySelector(s)); return { sun: g('.theme-toggle-sun').opacity, moon: g('.theme-toggle-moon').opacity }; }"
    )
    reporter.check(icons_light["sun"] == "1" and icons_light["moon"] == "0", "浅色模式下太阳图标变换到正面、月亮隐藏", str(icons_light))
    reporter.check_equal(page.evaluate("localStorage.getItem('math-viz:theme')"), "light", "浅色偏好写入 math-viz:theme")
    reporter.check("math-viz-theme=light" in page.evaluate("document.cookie"), "浅色偏好同步写入 Cookie（本地存储兜底）", page.evaluate("document.cookie"))
    light_bg = page.evaluate("getComputedStyle(document.body).backgroundColor")
    reporter.check(light_bg in ("rgb(246, 242, 233)", "rgb(255, 253, 248)") or light_bg.startswith("rgb(24"), "浅色模式下页面底色变浅", light_bg)
    page.evaluate("localStorage.removeItem('math-viz:theme')")
    page.reload(wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "light", "清除 localStorage 后刷新仍由 Cookie 保持浅色")
    page.locator(".theme-toggle").click()
    page.wait_for_timeout(350)
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "dark", "再次点击切回深色")
    reporter.check("math-viz-theme=dark" in page.evaluate("document.cookie"), "深色偏好同步回写 Cookie", page.evaluate("document.cookie"))
    reporter.check(not H.errors_of(errors), "主题切换过程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 学习进度 ----------------
    reporter.section("首页：学习进度（继续上次学习）")
    context = H.new_context(browser, 1280, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/percent-2.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    stored = page.evaluate("() => JSON.parse(localStorage.getItem('math-viz:last-lesson') || 'null')")
    reporter.check(bool(stored) and stored.get("href") == "renjiao/percent-2.html", "访问课程页后写入最近学习记录", str(stored))
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    feature = page.locator(".desk-feature")
    feature_text = feature.inner_text()
    reporter.check("继续上次学习" in feature_text and "百分数" in feature_text, "首页学习入口显示『继续上次学习』与上次课程", feature_text[:50])
    reporter.check_equal(feature.get_attribute("href"), "renjiao/percent-2.html", "『继续上次学习』链接指向最近课程")
    reporter.check(not H.errors_of(errors), "学习进度流程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 版本下拉：当前版本显示 + hover / click / 键盘 ----------------
    reporter.section("首页：教材版本下拉（当前版本徽标 / hover / 点击 / 键盘）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    edition_btn = page.locator(".edition-nav-button")
    edition_text = edition_btn.inner_text()
    reporter.check("小学数学" in edition_text and "人教版" in edition_text, "版本按钮显示『小学数学』与当前版本『人教版』", edition_text)
    reporter.check("人教版" in (edition_btn.get_attribute("aria-label") or ""), "版本按钮 aria-label 包含当前版本")
    reporter.check_equal(edition_btn.get_attribute("aria-expanded"), "false", "初始 aria-expanded=false")
    open_menu = page.locator(".ant-dropdown:not(.ant-dropdown-hidden)")

    edition_btn.hover()
    page.wait_for_timeout(400)
    reporter.check(open_menu.count() == 1 and edition_btn.get_attribute("aria-expanded") == "true", "鼠标悬停展开版本菜单")
    menu_text = open_menu.inner_text() if open_menu.count() else ""
    reporter.check("人民教育出版社" in menu_text and "江苏凤凰教育出版社" in menu_text and "当前" in menu_text, "菜单项含出版社说明与当前版本标记", menu_text.replace("\n", " / ")[:80])
    page.mouse.move(180, 500)
    page.wait_for_timeout(450)
    reporter.check(open_menu.count() == 0, "鼠标移出后菜单自动收起")

    edition_btn.click()
    page.wait_for_timeout(300)
    reporter.check(open_menu.count() == 1, "鼠标点击同样可以展开版本菜单")
    page.keyboard.press("Escape")
    page.wait_for_timeout(300)
    reporter.check(open_menu.count() == 0, "按 Escape 关闭版本菜单")
    reporter.check("edition-nav-button" in (page.evaluate("document.activeElement?.className") or ""), "Escape 关闭后焦点回到版本按钮")

    edition_btn.click()
    page.wait_for_timeout(300)
    open_menu.locator(".edition-menu-link", has_text="苏教版").click()
    page.wait_for_timeout(500)
    reporter.check("#/sujiao" in page.url, "点击菜单项『苏教版』切到苏教版目录", page.url)
    edition_text_sj = edition_btn.inner_text()
    reporter.check("小学数学" in edition_text_sj and "苏教版" in edition_text_sj and "人教版" not in edition_text_sj, "切换后按钮更新显示当前版本『苏教版』", edition_text_sj)
    reporter.check("苏教版" in (edition_btn.get_attribute("aria-label") or ""), "切换后 aria-label 同步为苏教版")
    reporter.check(open_menu.count() == 0, "选择版本后菜单自动收起")

    edition_btn.click()
    page.wait_for_timeout(350)
    menu_items = open_menu.locator(".edition-menu-link").all_inner_texts()
    sujiao_item = next((t for t in menu_items if "苏教版" in t), "")
    renjiao_item = next((t for t in menu_items if "人教版" in t), "")
    reporter.check("当前" in sujiao_item and "当前" not in renjiao_item, "菜单中的『当前』标记跟随选中版本", f"{sujiao_item!r} / {renjiao_item!r}")
    page.mouse.click(240, 560)
    page.wait_for_timeout(350)
    reporter.check(open_menu.count() == 0, "点击菜单外部可收起版本菜单")

    edition_btn.focus()
    page.keyboard.press("ArrowDown")
    page.wait_for_timeout(350)
    reporter.check(open_menu.count() == 1, "键盘方向下键可展开版本菜单")
    page.keyboard.press("Escape")
    page.wait_for_timeout(300)
    reporter.check(not H.errors_of(errors), "版本下拉交互无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 触屏（1024 平板）：点按展开 / 再点按收起 / 选择切换 ----------------
    reporter.section("首页：触屏平板的版本下拉（点按展开/收起/选择）")
    context = H.new_context(browser, 1024, 768, touch=True)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    tap_btn = page.locator(".edition-nav-button")
    reporter.check(page.locator(".desktop-nav").is_visible(), "1024 平板横屏显示桌面导航与版本按钮")
    tap_btn.tap()
    page.wait_for_timeout(350)
    reporter.check(page.locator(".ant-dropdown:not(.ant-dropdown-hidden)").count() == 1, "触屏点按版本按钮展开菜单")
    tap_btn.tap()
    page.wait_for_timeout(300)
    reporter.check(page.locator(".ant-dropdown:not(.ant-dropdown-hidden)").count() == 0, "再次点按版本按钮收起菜单")
    tap_btn.tap()
    page.wait_for_timeout(350)
    page.locator(".ant-dropdown:not(.ant-dropdown-hidden) .edition-menu-link", has_text="苏教版").tap()
    page.wait_for_timeout(500)
    reporter.check("#/sujiao" in page.url and "苏教版" in tap_btn.inner_text(), "触屏点按菜单项可切换版本并更新按钮显示", tap_btn.inner_text())
    reporter.check(not H.errors_of(errors), "触屏版本下拉无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 移动端抽屉 ----------------
    reporter.section("首页：手机端导航抽屉")
    context = H.new_context(browser, 390, 844, mobile=True)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    menu_btn = page.locator(".mobile-menu-button")
    reporter.check(menu_btn.is_visible(), "手机端菜单按钮可见")
    reporter.check(page.locator(".theme-toggle").is_visible(), "手机端主题开关仍在顶部导航")
    reporter.check_equal(page.locator(".desktop-nav").evaluate("el => getComputedStyle(el).display"), "none", "手机端桌面导航隐藏")
    menu_btn.click()
    page.wait_for_timeout(450)
    drawer = page.locator(".drawer-nav")
    reporter.check(page.locator(".ant-drawer-open").count() == 1 and drawer.is_visible(), "点击菜单按钮打开导航抽屉")
    drawer_text = drawer.inner_text()
    for label in ("苏教版", "拔高专题", "思维训练营", "可视化实验台"):
        reporter.check(label in drawer_text, f"抽屉包含导航项『{label}』", drawer_text[:80])
    page.locator(".drawer-nav a, .drawer-nav button", has_text="可视化实验台").first.click()
    page.wait_for_timeout(450)
    reporter.check("#/lab" in page.url, "抽屉内点击『可视化实验台』跳转到 #/lab", page.url)
    reporter.check(not H.errors_of(errors), "手机端抽屉流程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 可视化实验台 ----------------
    reporter.section("可视化实验台：ICE3 立方体 + ECharts 图表")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "index.html#/lab", wait_until="networkidle")
    page.wait_for_timeout(900)
    reporter.check_equal(page.locator("h1").first.inner_text().strip(), "可视化实验台", "实验台标题")
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "dark", "实验台默认深色")
    cube = page.evaluate(CUBE_SAMPLE_JS)
    reporter.check(cube.get("canvases", 0) >= 2 and cube.get("opaque", 0) > 2000, "ICE3 立方体画布已完成绘制", str(cube))
    reporter.check(cube.get("colors", 0) >= 4, "立方体渲染出多个面色与棱线", str(cube.get("colors")))

    # 自动旋转 → 暂停稳定 → 回到初始角度 → 拖动
    h1 = _shot_hash(page, ".cube-stage")
    page.wait_for_timeout(700)
    h2 = _shot_hash(page, ".cube-stage")
    reporter.check(h1 != h2, "自动旋转状态下立方体画面持续变化")
    pause_btn = page.locator("button", has_text="暂停自动旋转")
    reporter.check(pause_btn.count() >= 1, "存在『暂停自动旋转』按钮")
    pause_btn.first.click()
    page.wait_for_timeout(450)
    p1 = _shot_hash(page, ".cube-stage")
    page.wait_for_timeout(650)
    p2 = _shot_hash(page, ".cube-stage")
    reporter.check_equal(p1, p2, "暂停后立方体画面保持静止")
    box = page.locator(".cube-stage").bounding_box()
    if box:
        cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
        page.mouse.move(cx, cy)
        page.mouse.down()
        page.mouse.move(cx + 80, cy + 30, steps=8)
        page.mouse.up()
        page.wait_for_timeout(400)
    p3 = _shot_hash(page, ".cube-stage")
    reporter.check(p3 != p2, "暂停状态下拖动可旋转立方体")
    page.locator("button", has_text="回到初始角度").click()
    page.wait_for_timeout(450)
    p4 = _shot_hash(page, ".cube-stage")
    reporter.check(p4 != p3, "『回到初始角度』重置立方体视角")

    # ECharts 图表 + 滑杆
    chart_canvas = page.locator(".chart-stage canvas").count()
    reporter.check(chart_canvas >= 1, "ECharts 统计图画布存在", str(chart_canvas))
    slider = page.locator("[role=slider]").first
    if slider.count() == 0:
        slider = page.locator(".ant-slider-handle").first
    before_value = slider.get_attribute("aria-valuenow")
    slider.focus()
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(350)
    after_value = slider.get_attribute("aria-valuenow")
    reporter.check(before_value != after_value, "实验台滑杆可用键盘调节数值", f"{before_value} → {after_value}")

    # 实验台主题切换
    page.locator(".theme-toggle").click()
    page.wait_for_timeout(600)
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "light", "实验台跟随主题开关切到浅色")
    cube_light = page.evaluate(CUBE_SAMPLE_JS)
    reporter.check(cube_light.get("opaque", 0) > 2000, "浅色主题下 ICE3 立方体仍正常绘制", str(cube_light))
    page.locator(".theme-toggle").click()
    page.wait_for_timeout(400)
    reporter.check(not H.errors_of(errors), "实验台交互与主题切换无控制台错误", H.errors_of(errors))
    context.close()
