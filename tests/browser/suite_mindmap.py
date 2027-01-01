"""用例集 9：知识点思维导图（人教/苏教/北京/沪教/北师大/青岛/青岛五四/西南大学/冀教 9 版 104 册）—— 首页与目录页入口、书册切换、单元折叠与键盘操作、导图/目录大纲切换、打印按钮、移动端与主题。"""
from __future__ import annotations

import json
import os
from typing import Any

import harness as H

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
EDITION_CATALOGS = {
    "renjiao": "catalog.json",
    "sujiao": "catalog-sujiao.json",
    "beijing": "catalog-beijing.json",
    "shanghai": "catalog-shanghai.json",
    "beishida": "catalog-beishida.json",
    "qingdao": "catalog-qingdao.json",
    "qingdao54": "catalog-qingdao54.json",
    "xinan": "catalog-xinan.json",
    "jijiao": "catalog-jijiao.json",
}
EDITION_LABELS = {"renjiao": "人教版", "sujiao": "苏教版", "beijing": "北京版", "shanghai": "沪教版", "beishida": "北师大版", "qingdao": "青岛版", "qingdao54": "青岛版（五四制）", "xinan": "西南大学版", "jijiao": "冀教版"}


def _load_catalog(edition: str) -> list[dict[str, Any]]:
    with open(os.path.join(REPO_ROOT, "src", "data", EDITION_CATALOGS[edition]), encoding="utf-8") as handle:
        return json.load(handle)


def _expected_book(edition: str, grade: str, volume: str) -> dict[str, Any]:
    items = [item for item in _load_catalog(edition) if item["grade"] == grade and item["volume"] == volume]
    units: list[str] = []
    unit_counts: list[int] = []
    for item in items:
        if not units or units[-1] != item["unit"]:
            units.append(item["unit"])
            unit_counts.append(0)
        unit_counts[-1] += 1
    return {
        "units": units,
        "unit_counts": unit_counts,
        "leaves": len(items),
        "first_href": f"../{items[0]['href']}",
        "first_title": items[0]["title"],
    }


def _book_total(edition: str) -> int:
    return len({(item["grade"], item["volume"]) for item in _load_catalog(edition)})


def run(ctx: Any) -> None:
    reporter: H.Reporter = ctx.reporter
    browser = ctx.browser
    base = ctx.base

    # ---------------- 首页入口 ----------------
    reporter.section("思维导图入口：首页学习入口卡片 + 目录页年级标题栏“年级思维导图”与每册“本册思维导图”")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    for edition, route in (("renjiao", ""), ("sujiao", "sujiao"), ("beijing", "beijing"), ("shanghai", "shanghai"), ("beishida", "beishida"), ("qingdao", "qingdao"), ("qingdao54", "qingdao54"), ("xinan", "xinan"), ("jijiao", "jijiao")):
        page.goto(base + (f"index.html#/{route}" if route else "index.html"), wait_until="networkidle")
        page.wait_for_timeout(450)
        link = page.locator(".desk-map-link")
        reporter.check_equal(link.count(), 1, f"{EDITION_LABELS[edition]}首页学习入口包含知识点思维导图卡片")
        reporter.check_equal(link.get_attribute("href"), f"{edition}/mindmap.html", f"{EDITION_LABELS[edition]}首页思维导图入口指向 {edition}/mindmap.html")
        link_text = link.inner_text().replace("\n", " ")
        reporter.check("知识点思维导图" in link_text and str(_book_total(edition)) in link_text, f"{EDITION_LABELS[edition]}首页思维导图卡片显示册数 {_book_total(edition)}", link_text[:60])

    for edition, label in EDITION_LABELS.items():
        books = _book_total(edition)
        grades = list(dict.fromkeys(item["grade"] for item in _load_catalog(edition)))
        page.goto(base + f"{edition}/catalog.html", wait_until="networkidle")
        page.wait_for_timeout(450)
        reporter.check_equal(page.locator(".cd-map-shortcut").count(), 0, f"{label}目录页不再放独立的思维导图快捷入口")
        reporter.check_equal(page.locator(".cd-volume-map").count(), books, f"{label}目录页每册标题行都有“本册思维导图”入口（{books} 个）")
        reporter.check_equal(page.locator(".cd-volume-map").first.get_attribute("href"), "mindmap.html?book=g1-shang", f"{label}目录页首册「本册思维导图」指向一年级上册")
        reporter.check_equal(page.locator(".cd-volume-map").first.inner_text().strip(), "本册思维导图", f"{label}目录页每册思维导图入口文案")
        grade_links = page.locator(".cd-grade-map")
        reporter.check_equal(grade_links.count(), len(grades), f"{label}目录页每个年级标题栏都有思维导图入口（{len(grades)} 个）")
        for index, grade in enumerate(grades):
            link = grade_links.nth(index)
            reporter.check_equal(link.get_attribute("href"), f"mindmap.html?book=g{index + 1}-shang", f"{label}目录页{grade}思维导图入口指向该年级上册")
            reporter.check_equal(link.inner_text().strip(), f"{grade}思维导图 →", f"{label}目录页{grade}思维导图入口文案")
            head = link.locator("xpath=ancestor::header[contains(@class,'cd-grade-head')]")
            reporter.check(head.locator("h2").inner_text().strip() == grade, f"{label}目录页{grade}思维导图入口位于{grade}年级标题栏")
        page.locator(".cd-grade-map").first.click()
        page.wait_for_timeout(500)
        reporter.check(page.url.endswith(f"/{edition}/mindmap.html?book=g1-shang"), f"{label}目录页点击一年级思维导图进入该年级思维导图页", page.url)
        reporter.check_equal(page.locator("h1").inner_text().strip(), f"{label}知识点思维导图", f"{label}思维导图页标题")
        reporter.check_equal(page.locator(".mm-book-row").first.locator(".mm-book-link").count(), 2, f"{label}从年级入口进入后可切换该年级上/下册")
    reporter.check(not H.errors_of(errors), "首页与目录页思维导图入口流程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 思维导图页面交互 ----------------
    reporter.section("思维导图页：5 版书册切换、单元折叠/展开、键盘操作、全折叠与目录大纲视图")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    samples = [
        ("renjiao", "一年级上册", "g1-shang", "三年级下册", "g3-xia"),
        ("sujiao", "一年级上册", "g1-shang", "三年级上册", "g3-shang"),
        ("beijing", "一年级上册", "g1-shang", "二年级上册", "g2-shang"),
        ("shanghai", "一年级上册", "g1-shang", "五年级下册", "g5-xia"),
        ("beishida", "一年级上册", "g1-shang", "二年级上册", "g2-shang"),
        ("qingdao", "一年级上册", "g1-shang", "二年级上册", "g2-shang"),
        ("qingdao54", "一年级上册", "g1-shang", "五年级下册", "g5-xia"),
        ("xinan", "一年级上册", "g1-shang", "二年级下册", "g2-xia"),
        ("jijiao", "一年级上册", "g1-shang", "二年级下册", "g2-xia"),
    ]
    for edition, first_grade, first_key, sample_grade, sample_key in samples:
        label = EDITION_LABELS[edition]
        first_expected = _expected_book(edition, first_grade[:3], first_grade[3:])
        default_expected_units = first_expected["units"]
        default_expected_leaves = first_expected["leaves"]
        page.goto(base + f"{edition}/mindmap.html?book={sample_key}", wait_until="networkidle")
        page.wait_for_timeout(450)
        expected = _expected_book(edition, sample_grade[:3], sample_grade[3:])
        reporter.check_equal(page.locator(".mm-edition-button .mm-edition-current").inner_text().strip(), label, f"{label}思维导图页版本下拉显示当前版本")
        reporter.check_equal(page.locator(".mm-edition-menu").count(), 0, f"{label}思维导图页版本下拉默认收起")
        page.locator(".mm-edition-button").click()
        page.wait_for_timeout(200)
        reporter.check_equal(page.locator(".mm-edition-menu a").count(), 9, f"{label}思维导图页版本下拉提供 9 个版本")
        reporter.check_equal(page.locator(".mm-edition-menu a.is-current .mm-edition-name").inner_text().strip(), label, f"{label}思维导图页版本下拉高亮当前版本")
        page.keyboard.press("Escape")
        page.wait_for_timeout(150)
        reporter.check_equal(page.locator(".mm-edition-menu").count(), 0, f"{label}思维导图页版本下拉按 Esc 收起")
        reporter.check_equal(page.locator(".mm-book-link").count(), _book_total(edition), f"{label}思维导图页列出全部 {_book_total(edition)} 册")
        reporter.check_equal(page.locator(".mm-book-link.is-current").count(), 1, f"{label}思维导图页仅高亮当前册")
        reporter.check_equal(page.locator(".mm-book-link.is-current strong").inner_text().strip(), sample_grade[3:], f"{label}当前册高亮为 {sample_grade[3:]}")
        reporter.check_equal(page.locator("h2").first.inner_text().strip(), f"{label}{sample_grade} 知识点思维导图", f"{label}思维导图 h2 显示当前册")
        reporter.check_equal(page.locator(".mm-root-title").text_content().strip(), sample_grade, f"{label}思维导图中心主题为 {sample_grade}")
        reporter.check_equal(page.locator(".mm-unit").count(), len(expected["units"]), f"{label}{sample_grade}单元节点数 {len(expected['units'])}")
        reporter.check_equal(page.locator(".mm-leaf").count(), expected["leaves"], f"{label}{sample_grade}知识点节点数 {expected['leaves']}")
        reporter.check_equal(page.locator(".mm-leaf").first.get_attribute("href"), expected["first_href"], f"{label}{sample_grade}首个知识点链接指向 {expected['first_href']}")
        reporter.check_equal(page.locator(".mm-link").count(), len(expected["units"]) + expected["leaves"], f"{label}{sample_grade}连线数量 = 单元数 + 知识点数")
        reporter.check_equal(page.locator(".mm-collapsed-badge").count(), 0, f"{label}{sample_grade}初始全部展开")

        # 折叠第 1 单元 → 知识点减少、显示折叠计数徽标、aria-expanded 变化
        unit1 = page.locator(".mm-unit[data-unit='1']")
        reporter.check_equal(unit1.get_attribute("aria-expanded"), "true", f"{label}{sample_grade}第 1 单元初始 aria-expanded=true")
        unit1.click()
        page.wait_for_timeout(150)
        reporter.check_equal(unit1.get_attribute("aria-expanded"), "false", f"{label}{sample_grade}点击第 1 单元后 aria-expanded=false")
        reporter.check_equal(unit1.get_attribute("data-collapsed"), "true", f"{label}{sample_grade}点击第 1 单元后 data-collapsed=true")
        reporter.check_equal(page.locator(".mm-leaf").count(), expected["leaves"] - expected["unit_counts"][0], f"{label}{sample_grade}折叠第 1 单元隐藏 {expected['unit_counts'][0]} 个知识点")
        reporter.check_equal(page.locator(".mm-collapsed-badge").count(), 1, f"{label}{sample_grade}折叠后显示 1 个折叠计数徽标")
        reporter.check_equal(page.locator(".mm-collapsed-badge text").first.text_content().strip(), f"+{expected['unit_counts'][0]}", f"{label}{sample_grade}折叠徽标显示 +{expected['unit_counts'][0]}")
        # 键盘：聚焦第 2 单元按 Enter 折叠、按空格展开
        unit2 = page.locator(".mm-unit[data-unit='2']")
        unit2.focus()
        page.keyboard.press("Enter")
        page.wait_for_timeout(120)
        reporter.check_equal(unit2.get_attribute("data-collapsed"), "true", f"{label}{sample_grade}键盘 Enter 折叠第 2 单元")
        page.keyboard.press("Space")
        page.wait_for_timeout(120)
        reporter.check_equal(unit2.get_attribute("data-collapsed"), "false", f"{label}{sample_grade}键盘空格展开第 2 单元")
        # 展开第 1 单元
        unit1.click()
        page.wait_for_timeout(120)
        reporter.check_equal(page.locator(".mm-leaf").count(), expected["leaves"], f"{label}{sample_grade}再次点击第 1 单元恢复全部知识点")

        # 全部折叠 / 展开
        collapse_all = page.locator(".mm-control-btn", has_text="折叠全部")
        collapse_all.click()
        page.wait_for_timeout(150)
        reporter.check_equal(page.locator(".mm-leaf").count(), 0, f"{label}{sample_grade}“折叠全部”后不显示知识点")
        reporter.check_equal(page.locator(".mm-collapsed-badge").count(), len(expected["units"]), f"{label}{sample_grade}“折叠全部”后每个单元显示折叠徽标")
        expand_all = page.locator(".mm-control-btn", has_text="展开全部")
        reporter.check_equal(expand_all.count(), 1, f"{label}{sample_grade}全部折叠后按钮变为“展开全部”")
        expand_all.click()
        page.wait_for_timeout(150)
        reporter.check_equal(page.locator(".mm-leaf").count(), expected["leaves"], f"{label}{sample_grade}“展开全部”恢复知识点")

        # 目录大纲视图
        page.locator(".mm-view-toggle button", has_text="目录大纲").click()
        page.wait_for_timeout(150)
        reporter.check_equal(page.locator(".mm-canvas-scroll").count(), 0, f"{label}{sample_grade}切换大纲视图后隐藏导图画布")
        reporter.check_equal(page.locator(".mm-outline-unit").count(), len(expected["units"]), f"{label}{sample_grade}大纲视图列出 {len(expected['units'])} 个单元")
        reporter.check_equal(page.locator(".mm-outline-leaf").count(), expected["leaves"], f"{label}{sample_grade}大纲视图列出 {expected['leaves']} 个知识点")
        reporter.check(page.locator(".mm-outline").inner_text().find("个知识点") >= 0, f"{label}{sample_grade}大纲视图每条列出内容说明")
        first_head = page.locator(".mm-outline-head").first
        first_head.click()
        page.wait_for_timeout(120)
        reporter.check_equal(first_head.get_attribute("aria-expanded"), "false", f"{label}{sample_grade}大纲视图点击单元标题可收起")
        reporter.check_equal(page.locator(".mm-outline-leaf").count(), expected["leaves"] - expected["unit_counts"][0], f"{label}{sample_grade}大纲视图收起第 1 单元后隐藏其知识点")
        first_head.click()
        page.wait_for_timeout(120)
        page.locator(".mm-view-toggle button", has_text="导图视图").click()
        page.wait_for_timeout(150)
        reporter.check_equal(page.locator(".mm-leaf").count(), expected["leaves"], f"{label}{sample_grade}切回导图视图恢复知识点节点")

        # 通过册次链接切换到另一册（链接跳转）
        target = page.locator(f'.mm-book-link[href="mindmap.html?book={first_key}"]')
        reporter.check_equal(target.count(), 1, f"{label}思维导图页册次链接存在")
        target.click()
        page.wait_for_timeout(450)
        reporter.check(page.url.endswith(f"/{edition}/mindmap.html?book={first_key}"), f"{label}思维导图页切换到 {first_grade}", page.url)
        reporter.check_equal(page.locator("h2").first.inner_text().strip(), f"{label}{first_grade} 知识点思维导图", f"{label}切换册次后标题更新")
        reporter.check_equal(page.locator(".mm-unit").count(), len(default_expected_units), f"{label}{first_grade}切换后单元节点数量一致")
        reporter.check_equal(page.locator(".mm-leaf").count(), default_expected_leaves, f"{label}{first_grade}切换后知识点节点数量一致")

        # 回到首册默认链接，并检查打印按钮
        page.goto(base + f"{edition}/mindmap.html", wait_until="networkidle")
        page.wait_for_timeout(400)
        default_expected = _expected_book(edition, first_grade[:3], first_grade[3:])
        reporter.check_equal(page.locator("h2").first.inner_text().strip(), f"{label}{first_grade} 知识点思维导图", f"{label}思维导图默认展示 {first_grade}")
        reporter.check_equal(page.locator(".mm-leaf").count(), default_expected["leaves"], f"{label}{first_grade}默认册知识点数量正确")
        reporter.check_equal(page.locator(".mm-control-btn", has_text="打印").count(), 1, f"{label}思维导图页提供打印按钮")
        # 非法 book 参数回落到首册
        page.goto(base + f"{edition}/mindmap.html?book=g9-xia", wait_until="networkidle")
        page.wait_for_timeout(400)
        reporter.check_equal(page.locator("h2").first.inner_text().strip(), f"{label}{first_grade} 知识点思维导图", f"{label}非法 book 参数回落到默认册")
        page.goto(base + f"{edition}/mindmap.html?book={first_key}", wait_until="networkidle")
        page.wait_for_timeout(350)
        reporter.check_equal(page.locator(".mm-leaf").count(), default_expected["leaves"], f"{label}显式 book={first_key} 正常渲染")

    # 从大纲视图点击知识点进入课程页
    page.goto(base + "beijing/mindmap.html?book=g2-shang", wait_until="networkidle")
    page.wait_for_timeout(400)
    page.locator(".mm-view-toggle button", has_text="目录大纲").click()
    page.wait_for_timeout(150)
    outline_leaf = page.locator(".mm-outline-leaf").first
    leaf_href = outline_leaf.get_attribute("href")
    reporter.check(leaf_href is not None and leaf_href.startswith("../beijing/") and leaf_href.endswith(".html"), "大纲视图知识点链接指向对应课程页", str(leaf_href))
    outline_leaf.click()
    page.wait_for_timeout(500)
    reporter.check(page.url.endswith("/beijing/bj2-cm-m.html"), "点击大纲知识点进入对应课程页", page.url)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "认识厘米和米 · 身体上的尺子", "进入的课程页标题正确")

    reporter.check(not H.errors_of(errors), "思维导图页交互流程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 移动端与浅色主题 ----------------
    reporter.section("思维导图移动端：390 默认目录大纲、无溢出、可切回导图并内部横向滚动")
    context = H.new_context(browser, 390, 844, mobile=True, touch=True)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "shanghai/mindmap.html?book=g5-xia", wait_until="networkidle")
    page.wait_for_timeout(450)
    expected = _expected_book("shanghai", "五年级", "下册")
    reporter.check_equal(page.locator(".mm-outline-unit").count(), len(expected["units"]), "手机端思维导图默认展示目录大纲视图")
    reporter.check_equal(page.locator(".mm-canvas-scroll").count(), 0, "手机端默认不渲染导图画布")
    reporter.check_equal(page.locator(".mm-outline-leaf").count(), expected["leaves"], "手机端大纲列出全部知识点")
    reporter.check(page.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 1, "手机 390 思维导图页无横向溢出")
    reporter.check_equal(page.locator(".mm-book-link").count(), 10, "手机端列出沪教版 10 册")
    view_btn = page.locator(".mm-view-toggle button", has_text="导图视图")
    btn_box = view_btn.bounding_box()
    reporter.check(bool(btn_box) and btn_box["height"] >= 40, "手机端视图切换按钮触控高度 ≥40px", str(btn_box))
    view_btn.tap()
    page.wait_for_timeout(250)
    reporter.check_equal(page.locator(".mm-canvas-scroll").count(), 1, "手机端可切换到导图视图")
    reporter.check(page.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 1, "手机端导图视图页面级无横向溢出（画布内部可横向滑动）")
    scroll_info = page.evaluate("() => { const el = document.querySelector('.mm-canvas-scroll'); return el ? { sw: el.scrollWidth, cw: el.clientWidth } : null; }")
    reporter.check(bool(scroll_info) and scroll_info["sw"] > scroll_info["cw"], "手机端导图画布在自身容器内横向滚动", str(scroll_info))
    unit1 = page.locator(".mm-unit[data-unit='1']")
    unit1.tap()
    page.wait_for_timeout(150)
    reporter.check_equal(unit1.get_attribute("data-collapsed"), "true", "手机端可触屏折叠单元")
    reporter.check(not H.errors_of(errors), "手机端思维导图流程无控制台错误", H.errors_of(errors))
    context.close()

    context = H.new_context(browser, 1440, 900, init_script="window.localStorage.setItem('math-viz:theme','light');")
    page = context.new_page()
    page.goto(base + "renjiao/mindmap.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "light", "思维导图页跟随浅色主题")
    reporter.check_equal(page.evaluate("getComputedStyle(document.body).backgroundColor"), "rgb(246, 242, 233)", "思维导图页浅色主题使用晨光纸底")
    reporter.check_equal(page.locator(".mm-leaf").count(), _expected_book("renjiao", "一年级", "上册")["leaves"], "浅色主题下思维导图知识点渲染完整")
    context.close()

    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    page.goto(base + "renjiao/mindmap.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "dark", "思维导图页默认深色主题")
    reporter.check_equal(page.evaluate("getComputedStyle(document.body).backgroundColor"), "rgb(18, 24, 33)", "思维导图页深色主题使用夜墨画布")
    context.close()
