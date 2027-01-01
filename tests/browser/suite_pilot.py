"""用例集 8：北京版（1–6 年级 12 册）/ 沪教版（1–5 年级 10 册）—— 首页路由与版本切换、目录页、互动课程页实验与三关、期中期末试卷、移动端与主题。"""
from __future__ import annotations

from typing import Any

import harness as H


def _solve_challenge(card, wrong_first: bool = False) -> None:
    if card.get_attribute("data-state") == "correct":
        return
    kind = card.get_attribute("data-kind") or "fill"
    answer = card.get_attribute("data-answer") or ""
    if kind == "choice":
        buttons = card.locator("button.pilot-btn-option")
        values = []
        for i in range(buttons.count()):
            btn = buttons.nth(i)
            label = btn.get_attribute("aria-label") or ""
            text = btn.inner_text().strip()
            value = label.split(" ", 1)[1] if " " in label else text
            values.append((btn, value))
        if wrong_first:
            for btn, value in values:
                if value != answer:
                    btn.click()
                    break
            card.locator("button.pilot-btn-primary").click()
            card.page.wait_for_timeout(80)
        for btn, value in values:
            if value == answer:
                btn.click()
                break
    else:
        inp = card.locator("input")
        if wrong_first:
            inp.fill("999999")
            inp.press("Enter")
            card.page.wait_for_timeout(80)
        inp.fill(answer.split("|")[0])
        inp.press("Enter")
    card.page.wait_for_timeout(100)


def _solve_all_challenges(page, wrong_first_on_first: bool = False) -> None:
    cards = page.locator(".challenge-card")
    for i in range(cards.count()):
        _solve_challenge(cards.nth(i), wrong_first=wrong_first_on_first and i == 0)


def _answer_exam_all(page) -> None:
    questions = page.locator(".exam-q")
    for i in range(questions.count()):
        q = questions.nth(i)
        kind = q.get_attribute("data-kind")
        answer = q.get_attribute("data-answer") or ""
        if kind == "choice":
            buttons = q.locator("button")
            for j in range(buttons.count()):
                b = buttons.nth(j)
                label = b.get_attribute("aria-label")
                text = b.inner_text().strip()
                value = label.split(" ", 1)[1] if label and " " in label else text
                if value == answer:
                    b.click()
                    break
        else:
            q.locator("input").fill(answer.split("|")[0])
    page.wait_for_timeout(120)


def run(ctx: Any) -> None:
    reporter: H.Reporter = ctx.reporter
    browser = ctx.browser
    base = ctx.base

    # ---------------- 首页路由与版本切换 ----------------
    reporter.section("多版本入口：冀教版 / 西南大学版 / 青岛版 / 青岛版五四制 / 北师大版 / 北京版 / 沪教版首页路由、版本下拉、目录页与入口卡片")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)

    for edition, label, count, featured, title, stage in (
        ("beijing", "北京版", 110, "beijing/bj-prep-count.html", "数一数 · 比多少", "1–6 年级"),
        ("shanghai", "沪教版", 72, "shanghai/sh-prep.html", "我是小学生 · 数学游戏", "1–5 年级"),
        ("beishida", "北师大版", 110, "beishida/bsd1-prep-count.html", "我上学啦 · 数一数比多少", "1–6 年级"),
        ("qingdao", "青岛版", 111, "qingdao/qd1-kindergarten.html", "我的幼儿园 · 数一数比多少", "1–6 年级"),
        ("qingdao54", "青岛版（五四制）", 94, "qingdao54/qd54-1-kindergarten.html", "我的幼儿园 · 数一数比多少", "1–5 年级"),
        ("xinan", "西南大学版", 90, "xinan/xn1-kindergarten.html", "我的幼儿园（开学了）", "1–6 年级"),
        ("jijiao", "冀教版", 82, "jijiao/jj1-kindergarten.html", "我上学了 · 认识新朋友", "1–6 年级"),
    ):
        page.goto(base + f"index.html#/{edition}", wait_until="networkidle")
        page.wait_for_timeout(500)
        kicker = page.locator(".hero-kicker").inner_text()
        reporter.check(label in kicker and stage in kicker, f"{label}首页眉题含版本与{stage}", kicker)
        reporter.check_equal(page.locator(".desk-feature").get_attribute("href"), featured, f"{label}首页学习入口指向首课")
        reporter.check(title[:3] in page.locator(".desk-feature").inner_text(), f"{label}首页学习入口展示首课标题", page.locator(".desk-feature").inner_text()[:40])
        reporter.check_equal(page.locator(".hero-start").get_attribute("href"), f"{edition}/catalog.html", f"{label}首页【开始学习】指向 {edition}/catalog.html")
        reporter.check(f"{count} 个课内知识点已就绪" in page.locator(".search-caption").inner_text(), f"{label}首页说明展示 {count} 个知识点", page.locator(".search-caption").inner_text())
        footer = page.locator(".site-footer").inner_text()
        reporter.check(label in footer and f"{count} 个课内知识点" in footer, f"{label}首页页脚展示版本与知识点数", footer.replace("\n", " ")[-50:])
        expected_exam_total = {"beijing": "120", "shanghai": "89", "beishida": "131", "qingdao": "132", "qingdao54": "110", "xinan": "112", "jijiao": "98"}[edition]
        exam_link_text = page.locator(".desk-exam-link").inner_text().replace("\n", " ")
        reporter.check("单元测试" in exam_link_text and expected_exam_total in exam_link_text, f"{label}首页学习入口含单元测试与期中期末试卷（{expected_exam_total} 套）", exam_link_text[:60])
        search = page.locator(".hero-search input").first
        search.fill("数")
        page.wait_for_timeout(300)
        reporter.check(f"{edition}/catalog.html?q=" in (page.locator(".hero-start").get_attribute("href") or ""), f"{label}首页搜索【开始学习】带 ?q= 进入目录页")
        search.fill("")
        page.wait_for_timeout(200)

    # 版本下拉：9 个版本可选，切到北京版 / 沪教版 / 北师大版 / 青岛版 / 青岛版五四制 / 西南大学版 / 冀教版
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    page.locator(".edition-nav-button").click()
    page.wait_for_timeout(350)
    open_menu = page.locator(".ant-dropdown:not(.ant-dropdown-hidden)")
    menu_labels = [t.strip() for t in open_menu.locator(".edition-menu-link").all_inner_texts()]
    for label in ("人教版", "苏教版", "北京版", "沪教版", "北师大版", "青岛版", "青岛版（五四制）", "西南大学版", "冀教版"):
        reporter.check(any(label in text for text in menu_labels), f"版本下拉包含『{label}』", str(menu_labels))
    open_menu.locator(".edition-menu-link", has_text="北京版").click()
    page.wait_for_timeout(500)
    reporter.check("#/beijing" in page.url and "北京版" in page.locator(".edition-nav-button").inner_text(), "版本下拉切到北京版后路由与按钮同步", page.url)
    page.locator(".edition-nav-button").click()
    page.wait_for_timeout(300)
    page.locator(".ant-dropdown:not(.ant-dropdown-hidden) .edition-menu-link", has_text="沪教版").click()
    page.wait_for_timeout(500)
    reporter.check("#/shanghai" in page.url and "沪教版" in page.locator(".edition-nav-button").inner_text(), "版本下拉切到沪教版后路由与按钮同步", page.url)
    page.locator(".edition-nav-button").click()
    page.wait_for_timeout(300)
    page.locator(".ant-dropdown:not(.ant-dropdown-hidden) .edition-menu-link", has_text="北师大版").click()
    page.wait_for_timeout(500)
    reporter.check("#/beishida" in page.url and "北师大版" in page.locator(".edition-nav-button").inner_text(), "版本下拉切到北师大版后路由与按钮同步", page.url)
    page.locator(".edition-nav-button").click()
    page.wait_for_timeout(300)
    page.locator(".ant-dropdown:not(.ant-dropdown-hidden) .edition-menu-link[href=\"#/qingdao\"]").click()
    page.wait_for_timeout(500)
    reporter.check("#/qingdao" in page.url and "青岛版" in page.locator(".edition-nav-button").inner_text(), "版本下拉切到青岛版后路由与按钮同步", page.url)
    page.locator(".edition-nav-button").click()
    page.wait_for_timeout(300)
    page.locator(".ant-dropdown:not(.ant-dropdown-hidden) .edition-menu-link[href=\"#/qingdao54\"]").click()
    page.wait_for_timeout(500)
    reporter.check("#/qingdao54" in page.url and "青岛版（五四制）" in page.locator(".edition-nav-button").inner_text(), "版本下拉切到青岛版（五四制）后路由与按钮同步", page.url)
    page.locator(".edition-nav-button").click()
    page.wait_for_timeout(300)
    page.locator(".ant-dropdown:not(.ant-dropdown-hidden) .edition-menu-link[href=\"#/xinan\"]").click()
    page.wait_for_timeout(500)
    reporter.check("#/xinan" in page.url and "西南大学版" in page.locator(".edition-nav-button").inner_text(), "版本下拉切到西南大学版后路由与按钮同步", page.url)
    page.locator(".edition-nav-button").click()
    page.wait_for_timeout(300)
    page.locator(".ant-dropdown:not(.ant-dropdown-hidden) .edition-menu-link[href=\"#/jijiao\"]").click()
    page.wait_for_timeout(500)
    reporter.check("#/jijiao" in page.url and "冀教版" in page.locator(".edition-nav-button").inner_text(), "版本下拉切到冀教版后路由与按钮同步", page.url)

    # 目录页：北京版 1–6 年级 110 页 12 册 / 沪教版 1–5 年级 72 页 10 册，统计与试卷入口随版本变化
    for edition, label, count, first_href, book_count, grade_count, volume_count, exam_count in (
        ("beijing", "北京版", 110, "beijing/bj-prep-count.html", "12 册教材 6 个年级 110 个知识点", 6, 12, 24),
        ("shanghai", "沪教版", 72, "shanghai/sh-prep.html", "10 册教材 5 个年级 72 个知识点", 5, 10, 20),
        ("beishida", "北师大版", 110, "beishida/bsd1-prep-count.html", "12 册教材 6 个年级 110 个知识点", 6, 12, 24),
        ("qingdao", "青岛版", 111, "qingdao/qd1-kindergarten.html", "12 册教材 6 个年级 111 个知识点", 6, 12, 24),
        ("qingdao54", "青岛版（五四制）", 94, "qingdao54/qd54-1-kindergarten.html", "10 册教材 5 个年级 94 个知识点", 5, 10, 20),
        ("xinan", "西南大学版", 90, "xinan/xn1-kindergarten.html", "12 册教材 6 个年级 90 个知识点", 6, 12, 24),
        ("jijiao", "冀教版", 82, "jijiao/jj1-kindergarten.html", "12 册教材 6 个年级 82 个知识点", 6, 12, 24),
    ):
        page.goto(base + f"{edition}/catalog.html", wait_until="networkidle")
        page.wait_for_timeout(500)
        reporter.check_equal(page.locator("h1").inner_text().strip(), f"{label}课程目录", f"{label}目录页标题")
        reporter.check_equal(page.locator(".cd-card").count(), count, f"{label}目录页列出 {count} 个知识点")
        reporter.check_equal(page.locator(".cd-grade").count(), grade_count, f"{label}目录页按 {grade_count} 个年级分组")
        reporter.check_equal(page.locator(".cd-volume").count(), volume_count, f"{label}目录页列出上下册 {volume_count} 册")
        stats = page.locator(".cd-stats").inner_text().replace("\n", " ").replace("  ", " ").strip()
        reporter.check(all(piece in stats for piece in book_count.split(" ")), f"{label}目录页概况显示 {book_count}", stats)
        reporter.check_equal(page.locator(".cd-edition-button .cd-edition-current").inner_text().strip(), label, f"{label}目录页版本下拉显示当前版本")
        reporter.check_equal(page.locator(".cd-edition-menu").count(), 0, f"{label}目录页版本下拉默认收起")
        page.locator(".cd-edition-button").click()
        page.wait_for_timeout(200)
        reporter.check_equal(page.locator(".cd-edition-menu a").count(), 9, f"{label}目录页版本下拉提供 9 个版本")
        reporter.check_equal(page.locator(".cd-edition-menu a.is-current .cd-edition-name").inner_text().strip(), label, f"{label}目录页版本下拉高亮当前版本")
        page.keyboard.press("Escape")
        page.wait_for_timeout(150)
        reporter.check_equal(page.locator(".cd-edition-menu").count(), 0, f"{label}目录页版本下拉按 Esc 收起")
        reporter.check_equal(page.locator(".cd-exam-vol").count(), volume_count, f"{label}目录页试卷区按 {volume_count} 册分组")
        reporter.check_equal(page.locator(".cd-exam-link").count(), exam_count, f"{label}目录页列出 {exam_count} 套期中/期末卷入口")
        unit_links = {"beijing": 96, "shanghai": 69, "beishida": 107, "qingdao": 108, "qingdao54": 90, "xinan": 88, "jijiao": 74}[edition]
        reporter.check_equal(page.locator(".cd-unit-link").count(), unit_links, f"{label}目录页列出 {unit_links} 个单元测试卷入口")
        reporter.check_equal(page.locator(".cd-unit-links").count(), volume_count, f"{label}目录页每册都有单元测试分区")
        unit_label = page.locator(".cd-unit-label").first.inner_text().strip()
        reporter.check(unit_label == "单元测试" and page.locator(".cd-unit-label").count() == volume_count and "单元测试" in page.locator(".cd-exam-shortcut").inner_text(), f"{label}目录页每册单元测试分区标签与快捷入口包含单元测试", unit_label)
        reporter.check_equal(page.locator(".cd-unit-link").first.get_attribute("href"), f"exam.html?paper={edition}-g1-shang-u1", f"{label}目录页首个单元测试链接指向第 1 册第 1 单元")
        reporter.check(f"{exam_count} 套" in page.locator(".cd-exam-shortcut").inner_text(), f"{label}目录页快捷入口显示 {exam_count} 套期中期末试卷", page.locator(".cd-exam-shortcut").inner_text())
        first_href_attr = page.locator(".cd-card").first.get_attribute("href")
        reporter.check(first_href_attr == f"../{first_href}", f"{label}目录页首张卡片指向 {first_href}", str(first_href_attr))
        page.locator(".cd-card").first.click()
        page.wait_for_timeout(550)
        reporter.check(page.url.endswith(f"/{first_href}"), f"{label}目录页点击卡片进入试点课程页", page.url)
        reporter.check_equal(page.locator(".pilot-back").get_attribute("href"), "catalog.html", f"{label}试点课程页【返回目录】指向 catalog.html")
        # 目录页搜索过滤
        page.goto(base + f"{edition}/catalog.html?q=" + "数", wait_until="networkidle")
        page.wait_for_timeout(400)
        reporter.check(page.locator(".cd-card").count() >= 1, f"{label}目录页支持 ?q= 关键词筛选", str(page.locator(".cd-card").count()))

    # 版本下拉绘制 4 项
    reporter.check(not H.errors_of(errors), "多版本入口与目录页交互无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 试点互动课程页 ----------------
    reporter.section("试点互动课程页：数一数/比多少、三关挑战、综合练习与上一课/下一课")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "beijing/bj-prep-count.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "数一数 · 比多少", "北京版试点课标题")
    reporter.check_equal(page.locator(".pilot-lab").count(), 2, "试点课渲染 2 个互动实验")
    reporter.check_equal(page.locator(".challenge-card").count(), 3, "试点课渲染 3 张三关挑战卡")
    reporter.check_equal(page.locator(".practice-section").count(), 6, "试点课尾部 6 屏综合练习")
    reporter.check_equal(page.locator(".practice-section .practice-card").count(), 36, "综合练习每屏 6 题共 36 题")
    reporter.check_equal(page.locator(".practice-section .practice-card").first.get_attribute("data-state"), "idle", "综合练习初始未作答")
    reporter.check_equal(page.locator(".lesson-pager-link.next").get_attribute("href"), "bj-num-1to5.html", "试点课底部下一课指向 bj-num-1to5.html")

    # 实验 1：数一数
    objs = page.locator('[data-lab="count"][data-mode="count"] .pilot-object')
    objs.nth(0).click()
    page.wait_for_timeout(120)
    reporter.check_equal(page.locator("[data-counted]").get_attribute("data-counted"), "1", "点 1 个气球后已数出 1 个")
    objs.nth(1).click()
    page.wait_for_timeout(120)
    reporter.check_equal(page.locator("[data-counted]").get_attribute("data-counted"), "2", "点第 2 个气球后已数出 2 个")
    page.locator('[data-lab="count"][data-mode="count"] .pilot-btn', has_text="重新数").click()
    page.wait_for_timeout(120)
    reporter.check_equal(page.locator("[data-counted]").get_attribute("data-counted"), "0", "『重新数』清零")

    # 实验 2：比多少
    compare = page.locator('[data-lab="count"][data-mode="compare"]')
    compare.locator(".pilot-btn-symbol", has_text=">").click()
    page.wait_for_timeout(120)
    reporter.check("good" in (compare.locator(".pilot-feedback").get_attribute("class") or ""), "5 和 3 选『>』答对")
    compare.locator(".pilot-btn-symbol", has_text="<").click()
    page.wait_for_timeout(120)
    reporter.check("bad" in (compare.locator(".pilot-feedback").get_attribute("class") or ""), "5 和 3 选『<』提示再想想")
    compare.locator('[aria-label="左边 增加 1"]').click()
    page.wait_for_timeout(120)
    reporter.check_equal(compare.locator(".pilot-compare-row b").first.inner_text().strip(), "6", "左边加一后显示 6")

    # 三关：先答错一题再改对，其余直接答对
    first_card = page.locator(".challenge-card").first
    _solve_challenge(first_card, wrong_first=True)
    reporter.check_equal(first_card.get_attribute("data-state"), "correct", "三关第一题先答错再改对后状态正确")
    _solve_all_challenges(page)
    reporter.check_equal(page.locator('.challenge-card[data-state="correct"]').count(), 3, "三关 3 题全部答对")
    reporter.check("答对了" in page.locator(".challenge-card .pilot-feedback").first.inner_text(), "答对后展示解析反馈")

    # 综合练习：填空判定与重做本屏
    practice_card = page.locator(".practice-section .practice-card").first
    answer_text = practice_card.get_attribute("data-answer") or ""
    practice_card.locator("input").fill(answer_text.split("|")[0])
    practice_card.locator(".practice-check").click()
    page.wait_for_timeout(150)
    reporter.check_equal(practice_card.get_attribute("data-state"), "correct", "试点页综合练习填空答对标记正确")
    reporter.check_equal(page.locator(".practice-section .practice-scorebar").first.get_attribute("data-correct-count"), "1", "本屏已答对计数为 1")
    page.locator(".practice-section .practice-reset").first.click()
    page.wait_for_timeout(150)
    reporter.check_equal(page.locator(".practice-section .practice-scorebar").first.get_attribute("data-correct-count"), "0", "『重做本屏』清空计分")

    # 上一课/下一课与学习进度
    stored = page.evaluate("() => JSON.parse(localStorage.getItem('math-viz:last-lesson') || 'null')")
    reporter.check(bool(stored) and stored.get("href") == "beijing/bj-prep-count.html" and stored.get("kind") == "beijing", "进入试点课写入最近学习记录", str(stored)[:80])
    page.locator(".lesson-pager-link.next").click()
    page.wait_for_timeout(550)
    reporter.check(page.url.endswith("/beijing/bj-num-1to5.html"), "点击下一课进入 bj-num-1to5", page.url)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "1~5的认识与比大小", "下一课标题正确")
    page.locator(".lesson-pager-link.prev").click()
    page.wait_for_timeout(550)
    reporter.check(page.url.endswith("/beijing/bj-prep-count.html"), "点击上一课回到 bj-prep-count", page.url)
    page.goto(base + "index.html#/beijing", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check("继续上次学习" in page.locator(".desk-feature").inner_text(), "北京版首页学习入口显示『继续上次学习』")

    # 各实验交互
    labs = [
        ("beijing/bj-num-6to10.html", "split", "分与合", lambda p: p.locator('[aria-label="左边增加 1"]').click()),
    ]
    page.goto(base + "beijing/bj-num-6to10.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    split = page.locator('[data-lab="split"]')
    before_left = split.locator("[data-left]").inner_text().strip()
    split.locator('[aria-label="左边增加 1"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(split.locator("[data-left]").inner_text().strip(), str(int(before_left) + 1), "分与合调大左边后左边计数 +1")

    page.goto(base + "beijing/bj-addsub-5.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    eq = page.locator('[data-lab="addsub"] .pilot-equation')
    r0 = eq.get_attribute("data-result")
    page.locator('[aria-label="第二个数 增加 1"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(eq.get_attribute("data-result"), str(int(r0 or "0") + 1), "加减法舞台第二个数 +1 后得数 +1")

    page.goto(base + "beijing/bj-carry-add.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    carry = page.locator('[data-lab="addsub"][data-mode="carry"]').first
    reporter.check("凑十" in carry.locator(".pilot-tip").inner_text(), "进位加法展示凑十过程")
    reporter.check_equal(carry.locator(".pilot-equation").get_attribute("data-result"), "13", "9＋4 得 13")

    page.goto(base + "beijing/bj-shapes-solid.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    shapes = page.locator('[data-lab="shapes"]').first
    for name in ("正方体", "长方体", "圆柱", "球"):
        shapes.locator(f'.pilot-shape[aria-label="{name}"]').click()
        page.wait_for_timeout(50)
    reporter.check("good" in (shapes.locator(".pilot-feedback").get_attribute("class") or ""), "找出全部立体图形后反馈正确")

    page.goto(base + "beijing/bj-clock.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    clock = page.locator('[data-lab="clock"]')
    reporter.check_equal(clock.locator(".pilot-equation").get_attribute("data-clock"), "3:00", "钟表初始 3 时")
    clock.locator('[aria-label="拨快 1 小时"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(clock.locator(".pilot-equation").get_attribute("data-clock"), "4:00", "拨快 1 小时后 4 时")

    page.goto(base + "beijing/bj-money.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    money = page.locator('[data-lab="money"]')
    money.locator('[aria-label="放入 1 元"]').click()
    money.locator('[aria-label="放入 1 角"]').click()
    money.locator('[aria-label="放入 1 角"]').click()
    page.wait_for_timeout(120)
    reporter.check_equal(money.locator("[data-total]").get_attribute("data-total"), "12", "1 元 + 1 角 + 1 角 = 12 角")
    reporter.check("正好付清" in money.locator(".pilot-feedback").inner_text(), "凑出 12 角后提示正好付清")

    page.goto(base + "beijing/bj-classify.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    classify = page.locator('[data-lab="classify"]')
    mapping = {"小鸟": "会飞的", "蝴蝶": "会飞的", "蜻蜓": "会飞的", "小鱼": "不会飞的", "小猫": "不会飞的", "乌龟": "不会飞的"}
    for item, bin_name in mapping.items():
        classify.locator(".pilot-item-chip", has_text=item).click()
        classify.locator(f'.pilot-bin[aria-label="把{item}放入{bin_name}"]').click()
        page.wait_for_timeout(50)
    reporter.check("good" in (classify.locator(".pilot-feedback").get_attribute("class") or ""), "6 个动物全部分类正确")

    page.goto(base + "beijing/bj-pattern.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    pattern = page.locator('[data-lab="pattern"]')
    pattern.locator(".pilot-btn-option", has_text="△").click()
    page.wait_for_timeout(100)
    reporter.check("good" in (pattern.locator(".pilot-feedback").get_attribute("class") or ""), "找规律第 1 组选 △ 正确")
    pattern.locator(".pilot-btn", has_text="下一组").click()
    page.wait_for_timeout(120)
    pattern.locator(".pilot-btn-option", has_text="10").click()
    page.wait_for_timeout(100)
    reporter.check("good" in (pattern.locator(".pilot-feedback").get_attribute("class") or ""), "找规律第 2 组选 10 正确")

    page.goto(base + "shanghai/sh-shapes.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    flat = page.locator('[data-lab="shapes"][data-mode="flat"]')
    for name in ("正方形", "长方形", "三角形", "圆"):
        flat.locator(f'.pilot-shape[aria-label="{name}"]').click()
        page.wait_for_timeout(40)
    reporter.check("good" in (flat.locator(".pilot-feedback").get_attribute("class") or ""), "沪教版找出全部平面图形正确")

    page.goto(base + "shanghai/sh-add-carry.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator('[data-lab="addsub"][data-mode="carry"] .pilot-equation').first.get_attribute("data-result"), "14", "沪教版 9＋5 得 14")

    page.goto(base + "shanghai/sh-sub-borrow.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    borrow = page.locator('[data-lab="addsub"][data-mode="borrow"]').first
    reporter.check_equal(borrow.locator(".pilot-equation").get_attribute("data-result"), "6", "沪教版 14－8 得 6")
    reporter.check("破十" in borrow.locator(".pilot-tip").inner_text(), "退位减法展示破十过程")

    page.goto(base + "shanghai/sh-time.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    sh_clock = page.locator('[data-lab="clock"]')
    sh_clock.locator('[aria-label="拨快半时"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(sh_clock.locator(".pilot-equation").get_attribute("data-clock"), "3:30", "拨快半时后显示 3 时半")

    page.goto(base + "shanghai/sh-measure.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    measure = page.locator('[data-lab="measure"][data-mode="ruler"]')
    measure.locator(".pilot-btn-option", has_text="右边长").click()
    page.wait_for_timeout(100)
    reporter.check("good" in (measure.locator(".pilot-feedback").get_attribute("class") or ""), "测量彩带选出右边长正确")

    page.goto(base + "shanghai/sh-body-ruler.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    body_lab = page.locator('[data-lab="measure"][data-mode="body"]')
    body_lab.locator(".pilot-btn-option", has_text="用拃量").click()
    page.wait_for_timeout(100)
    reporter.check("good" in (body_lab.locator(".pilot-feedback").get_attribute("class") or ""), "课桌的长选『用拃量』正确")
    body_lab.locator(".pilot-btn", has_text="下一题").click()
    page.wait_for_timeout(120)
    body_lab.locator(".pilot-btn-option", has_text="用步量").click()
    page.wait_for_timeout(100)
    reporter.check("good" in (body_lab.locator(".pilot-feedback").get_attribute("class") or ""), "教室的长选『用步量』正确")

    # ---------------- 沪教版二至五年级：高级互动实验抽样 ----------------
    reporter.section("沪教版二至五年级：13 类高级互动实验（乘除、大数、分钟、小数、分数、面积、统计、因数、长方体、数对、搭配、计算器）")

    page.goto(base + "shanghai/sh2-mult-basic.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    table_lab = page.locator('[data-lab="multdiv"][data-mode="table"]').first
    reporter.check_equal(table_lab.locator(".pilot-equation").get_attribute("data-result"), "12", "沪教版二上 3×4 点阵得 12")
    reporter.check_equal(table_lab.locator(".adv-dot-row").count(), 3, "乘法点阵按行摆出 3 行")
    table_lab.locator('[aria-label="第一个乘数 增加 1"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(table_lab.locator(".pilot-equation").get_attribute("data-result"), "16", "第一个乘数 +1 后 4×4 得 16")

    page.goto(base + "shanghai/sh2-div-intro.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    div_lab = page.locator('[data-lab="multdiv"][data-mode="divide"]').first
    reporter.check_equal(div_lab.locator(".pilot-equation").get_attribute("data-result"), "4", "沪教版二下 24÷6 得 4")
    reporter.check_equal(div_lab.locator(".adv-group-box").count(), 6, "除法按 6 份平均分")

    page.goto(base + "shanghai/sh2-addsub-10000.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    big_add = page.locator('[data-lab="addsub"][data-mode="big"]').first
    reporter.check_equal(big_add.locator(".pilot-equation").get_attribute("data-result"), "734", "沪教版二下 456＋278 得 734")
    big_add.locator('[aria-label="第二个数 增加 1"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(big_add.locator(".pilot-equation").get_attribute("data-result"), "735", "三位数加法第二个数 +1 得数 +1")

    page.goto(base + "shanghai/sh2-time.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    minute_clock = page.locator('[data-lab="clock"][data-mode="minute"]').first
    reporter.check_equal(minute_clock.locator(".pilot-equation").get_attribute("data-clock"), "3:20", "沪教版二下分钟钟面初始 3:20")
    minute_clock.locator('[aria-label="拨快 5 分钟"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(minute_clock.locator(".pilot-equation").get_attribute("data-clock"), "3:25", "拨快 5 分钟后 3:25")

    page.goto(base + "shanghai/sh3-calendar.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    cal = page.locator('[data-lab="calendar"]').first
    reporter.check_equal(cal.locator("[data-days]").get_attribute("data-days"), "31", "2026 年 3 月有 31 天")
    cal.locator('[aria-label="下一个月"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(cal.locator("[data-days]").get_attribute("data-days"), "30", "4 月有 30 天")

    page.goto(base + "shanghai/sh3-perimeter.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    rect_lab = page.locator('[data-lab="geometry"][data-mode="rect"]').first
    reporter.check_equal(rect_lab.locator(".pilot-equation").get_attribute("data-perimeter"), "20", "长 6 宽 4 的周长是 20")
    reporter.check_equal(rect_lab.locator(".pilot-equation").get_attribute("data-area"), "24", "长 6 宽 4 的面积是 24")

    page.goto(base + "shanghai/sh3-calculator.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    calc = page.locator('[data-lab="calculator"]')
    for key in ("7", "乘", "8", "等于"):
        calc.locator(f'[aria-label="{key}"]').click()
        page.wait_for_timeout(40)
    reporter.check_equal(calc.locator("[data-display]").get_attribute("data-display"), "56", "计算器 7×8 得 56")

    page.goto(base + "shanghai/sh4-direction.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    coords = page.locator('[data-lab="direction"][data-mode="coords"]')
    reporter.check_equal(coords.locator(".pilot-equation").get_attribute("data-result"), "3,4", "沪教版四上数对初始 (3,4)")
    coords.locator('[aria-label="向右移动一列"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(coords.locator(".pilot-equation").get_attribute("data-result"), "4,4", "向右移一列后数对 (4,4)")

    page.goto(base + "shanghai/sh4-dec.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    dec_place = page.locator('[data-lab="decimals"][data-mode="place"]')
    reporter.check_equal(dec_place.locator(".pilot-equation").get_attribute("data-result"), "3.45", "小数数位表 3 个一、4 个十分之一、5 个百分之一是 3.45")
    dec_add = page.locator('[data-lab="decimals"][data-mode="addsub"]')
    reporter.check_equal(dec_add.locator(".pilot-equation").get_attribute("data-result"), "4.6", "3.4＋1.2 得 4.6")

    page.goto(base + "shanghai/sh4-sports.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    rr = page.locator('[data-lab="combo"][data-mode="roundrobin"]')
    reporter.check_equal(rr.locator(".pilot-equation").get_attribute("data-result"), "10", "5 队单循环赛共 10 场")
    ko = page.locator('[data-lab="combo"][data-mode="knockout"]')
    reporter.check_equal(ko.locator(".pilot-equation").get_attribute("data-result"), "7", "8 队淘汰赛共 7 场")

    page.goto(base + "shanghai/sh4-line-chart.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    line = page.locator('[data-lab="stats"][data-mode="line"]').first
    reporter.check_equal(line.locator(".adv-line-dot").count(), 5, "折线图有 5 个数据点")
    line.locator('[aria-label="1月 增加 1"]').click()
    page.wait_for_timeout(100)
    reporter.check("13" in line.locator(".adv-stat-ctl").first.inner_text(), "折线图 1 月数据 +1 后显示 13", line.locator(".adv-stat-ctl").first.inner_text())

    page.goto(base + "shanghai/sh5-average.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    avg = page.locator('[data-lab="stats"][data-mode="average"]').first
    reporter.check_equal(avg.locator(".pilot-equation").get_attribute("data-result"), "8", "6、9、7、10 的平均数是 8")
    avg.locator('[aria-label="第一组 增加 1"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(avg.locator(".pilot-equation").get_attribute("data-result"), "8.25", "第一组加 1 后平均数变为 8.25")

    page.goto(base + "shanghai/sh5-area.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    para = page.locator('[data-lab="geometry"][data-mode="parallelogram"]')
    reporter.check_equal(para.locator(".pilot-equation").get_attribute("data-result"), "24", "平行四边形 6×4 面积 24")
    tri = page.locator('[data-lab="geometry"][data-mode="triangle"]')
    reporter.check_equal(tri.locator(".pilot-equation").get_attribute("data-result"), "20", "三角形 8×5÷2 面积 20")
    trap = page.locator('[data-lab="geometry"][data-mode="trapezoid"]')
    reporter.check_equal(trap.locator(".pilot-equation").get_attribute("data-result"), "20", "梯形（3＋7）×4÷2 面积 20")

    page.goto(base + "shanghai/sh5-factor.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    fac = page.locator('[data-lab="factors"]').first
    reporter.check_equal(fac.locator(".pilot-tip").first.get_attribute("data-factors"), "1,2,3,4,6,12", "12 的因数是 1、2、3、4、6、12")
    fac.locator('[aria-label="研究的数 增加 1"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(fac.locator(".pilot-tip").first.get_attribute("data-factors"), "1,13", "13 是素数，因数只有 1 和 13")

    page.goto(base + "shanghai/sh5-frac-basic.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    frac_concept = page.locator('[data-lab="fractions"][data-mode="concept"]')
    reporter.check_equal(frac_concept.locator(".pilot-equation").get_attribute("data-result"), "3/4", "分数条 4 份取 3 份是 3/4")
    reporter.check_equal(frac_concept.locator(".adv-frac-cell.is-filled").count(), 3, "分数条涂色 3 格")

    page.goto(base + "shanghai/sh5-cuboid-volume.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    solid = page.locator('[data-lab="solid"][data-mode="volume"]').first
    reporter.check_equal(solid.locator(".pilot-equation").get_attribute("data-result"), "24", "长 4 宽 3 高 2 的长方体体积 24")

    # ---------------- 北京版二至六年级：高级互动实验抽样 ----------------
    reporter.section("北京版二至六年级：乘法口诀、有余数除法、大数加减、钟面、分数、小数、运算律、面积、长方体、圆与比例抽样")

    page.goto(base + "beijing/bj2-mult-1.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_table = page.locator('[data-lab="multdiv"][data-mode="table"]').first
    reporter.check_equal(bj_table.locator(".pilot-equation").get_attribute("data-result"), "12", "北京版二上 3×4 点阵得 12")
    bj_table.locator('[aria-label="第一个乘数 增加 1"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(bj_table.locator(".pilot-equation").get_attribute("data-result"), "16", "北京版二上第一个乘数 +1 后 4×4 得 16")

    page.goto(base + "beijing/bj2-remainder.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_rem = page.locator('[data-lab="multdiv"][data-mode="remainder"]').first
    reporter.check_equal(bj_rem.locator(".pilot-equation").get_attribute("data-result"), "3-2", "北京版二下 14÷4＝3……2")

    page.goto(base + "beijing/bj2-addsub-10000.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator('[data-lab="addsub"][data-mode="big"]').first.locator(".pilot-equation").get_attribute("data-result"), "734", "北京版二下 456＋278 得 734")

    page.goto(base + "beijing/bj2-time.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_clock = page.locator('[data-lab="clock"][data-mode="minute"]').first
    reporter.check_equal(bj_clock.locator(".pilot-equation").get_attribute("data-clock"), "3:20", "北京版二下分钟钟面初始 3:20")
    bj_clock.locator('[aria-label="拨快 5 分钟"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(bj_clock.locator(".pilot-equation").get_attribute("data-clock"), "3:25", "北京版二下拨快 5 分钟后 3:25")

    page.goto(base + "beijing/bj2-garden.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_pattern = page.locator('[data-lab="pattern"]')
    bj_pattern.locator(".pilot-btn-option", has_text="●").first.click()
    page.wait_for_timeout(100)
    reporter.check("good" in (bj_pattern.locator(".pilot-feedback").get_attribute("class") or ""), "北京版二上找规律第 1 组选 ● 正确")

    page.goto(base + "beijing/bj3-calendar.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_cal = page.locator('[data-lab="calendar"]').first
    reporter.check_equal(bj_cal.locator("[data-days]").get_attribute("data-days"), "28", "北京版三下 2026 年 2 月有 28 天")
    bj_cal.locator('[aria-label="下一个月"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(bj_cal.locator("[data-days]").get_attribute("data-days"), "31", "北京版三下 3 月有 31 天")

    page.goto(base + "beijing/bj3-frac.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator('[data-lab="fractions"][data-mode="concept"]').locator(".pilot-equation").get_attribute("data-result"), "1/4", "北京版三下四份取一份是 1/4")
    reporter.check_equal(page.locator('[data-lab="fractions"][data-mode="compare"]').locator(".pilot-equation").get_attribute("data-result"), "＞", "北京版三下 1/2 大于 1/4")

    page.goto(base + "beijing/bj3-motion.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_motion = page.locator('[data-lab="motion"]')
    reporter.check_equal(bj_motion.locator(".pilot-equation").get_attribute("data-result"), "0,0,0,normal", "北京版三上图形运动初始状态")
    bj_motion.locator('[aria-label="顺时针旋转 90 度"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(bj_motion.locator(".pilot-equation").get_attribute("data-result"), "0,0,90,normal", "北京版三上旋转 90° 后状态更新")

    page.goto(base + "beijing/bj4-dec-compare.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_dec_cmp = page.locator('[data-lab="decimals"][data-mode="compare"]')
    reporter.check_equal(bj_dec_cmp.locator(".pilot-equation").get_attribute("data-result"), "3.4＜3.45", "北京版四下小数比较 3.4＜3.45")
    bj_dec_cmp.locator('[aria-label="第二个数（百分位） 减少 1"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(bj_dec_cmp.locator(".pilot-equation").get_attribute("data-result"), "3.4＜3.44", "北京版四下小数比较调整后 3.4＜3.44")

    page.goto(base + "beijing/bj4-laws.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator('[data-lab="algebra"][data-mode="commute"]').locator(".pilot-equation").get_attribute("data-result"), "8", "北京版四上加法交换律 3＋5＝8")
    reporter.check_equal(page.locator('[data-lab="algebra"][data-mode="distribute"]').locator(".pilot-equation").get_attribute("data-result"), "18", "北京版四上乘法分配律 3×（4＋2）＝18")

    page.goto(base + "beijing/bj4-pattern-calc.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_calc = page.locator('[data-lab="calculator"]')
    for key in ("1", "2", "加", "3", "等于"):
        bj_calc.locator(f'[aria-label="{key}"]').click()
        page.wait_for_timeout(40)
    reporter.check_equal(bj_calc.locator("[data-display]").get_attribute("data-display"), "15", "北京版四上计算器 12＋3 得 15")

    page.goto(base + "beijing/bj4-bar.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_bar = page.locator('[data-lab="stats"][data-mode="bar"]').first
    reporter.check_equal(bj_bar.locator(".pilot-equation").get_attribute("data-result"), "12", "北京版四上条形统计图最高直条是 12")
    bj_bar.locator('[aria-label="1月 增加 1"]').click()
    page.wait_for_timeout(100)
    reporter.check("9" in bj_bar.locator(".adv-stat-ctl").first.inner_text(), "北京版四上 1 月数据 +1 后显示 9", bj_bar.locator(".adv-stat-ctl").first.inner_text())

    page.goto(base + "beijing/bj4-direction.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_coords = page.locator('[data-lab="direction"][data-mode="coords"]')
    reporter.check_equal(bj_coords.locator(".pilot-equation").get_attribute("data-result"), "3,4", "北京版四上数对初始 (3,4)")
    bj_coords.locator('[aria-label="向右移动一列"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(bj_coords.locator(".pilot-equation").get_attribute("data-result"), "4,4", "北京版四上数对右移一列后 (4,4)")

    page.goto(base + "beijing/bj5-area.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator('[data-lab="geometry"][data-mode="parallelogram"]').locator(".pilot-equation").get_attribute("data-result"), "24", "北京版五上平行四边形 6×4 面积 24")
    reporter.check_equal(page.locator('[data-lab="geometry"][data-mode="triangle"]').locator(".pilot-equation").get_attribute("data-result"), "20", "北京版五上三角形 8×5÷2 面积 20")
    reporter.check_equal(page.locator('[data-lab="geometry"][data-mode="trapezoid"]').locator(".pilot-equation").get_attribute("data-result"), "20", "北京版五上梯形（3＋7）×4÷2 面积 20")

    page.goto(base + "beijing/bj5-cuboid.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_solid = page.locator('[data-lab="solid"][data-mode="area"]').first
    reporter.check_equal(bj_solid.locator(".pilot-equation").get_attribute("data-result"), "52", "北京版五下长 4 宽 3 高 2 的长方体表面积 52")
    bj_solid.locator('[aria-label="长 增加 1"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(bj_solid.locator(".pilot-equation").get_attribute("data-result"), "62", "北京版五下长 +1 后表面积变为 62")

    page.goto(base + "beijing/bj5-dec-mul.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator('[data-lab="decimals"][data-mode="muldiv"]').first.locator(".pilot-equation").get_attribute("data-result"), "7.2", "北京版五上 2.4×3 得 7.2")

    page.goto(base + "beijing/bj5-factors.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_fac = page.locator('[data-lab="factors"]').first
    reporter.check_equal(bj_fac.locator(".pilot-tip").first.get_attribute("data-factors"), "1,2,3,4,6,12", "北京版五下 12 的因数是 1、2、3、4、6、12")
    bj_fac.locator('[aria-label="研究的数 增加 1"]').click()
    page.wait_for_timeout(100)
    reporter.check_equal(bj_fac.locator(".pilot-tip").first.get_attribute("data-factors"), "1,13", "北京版五下 13 是素数，因数只有 1 和 13")

    page.goto(base + "beijing/bj5-fraction.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator('[data-lab="fractions"][data-mode="concept"]').locator(".pilot-equation").get_attribute("data-result"), "3/4", "北京版五下分数条 4 份取 3 份是 3/4")
    reporter.check_equal(page.locator('[data-lab="fractions"][data-mode="addsub"]').locator(".pilot-equation").get_attribute("data-result"), "5/6", "北京版五下 1/2＋1/3＝5/6")

    page.goto(base + "beijing/bj6-circle.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator('[data-lab="geometry"][data-mode="circle"]').first.locator(".pilot-equation").get_attribute("data-result"), "28.26", "北京版六上半径 3 的圆面积 28.26")
    reporter.check("18.84" in page.locator('[data-lab="geometry"][data-mode="circle"]').first.locator(".pilot-equation").inner_text(), "北京版六上半径 3 的圆周长 18.84")

    page.goto(base + "beijing/bj6-percent.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator('[data-lab="decimals"][data-mode="place"]').locator(".pilot-equation").get_attribute("data-result"), "3.45", "北京版六上百分数页小数数位表 3.45")

    page.goto(base + "beijing/bj6-golden.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    bj_gold = page.locator('[data-lab="geometry"][data-mode="rect"]').first
    reporter.check_equal(bj_gold.locator(".pilot-equation").get_attribute("data-area"), "40", "北京版六下黄金矩形 8×5 面积 40")
    reporter.check_equal(bj_gold.locator(".pilot-equation").get_attribute("data-perimeter"), "26", "北京版六下黄金矩形 8×5 周长 26")

    reporter.check(not H.errors_of(errors), "试点互动课程页流程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 试点试卷与主题/移动端 ----------------
    reporter.section("单元测试与期中期末试卷：北京版 96 套单元卷 + 24 套期中期末 / 沪教版 69 套单元卷 + 20 套期中期末（选择、直链与全对 100 分）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "beijing/exam.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "北京版单元测试 · 期中期末检测卷", "北京版试卷页标题含单元测试")
    reporter.check_equal(page.locator(".exam-paper-card").count(), 120, "北京版试卷页列出 120 套试卷（12 册 × 期中/期末 24 套 + 96 套单元测试卷）")
    reporter.check_equal(page.locator(".exam-unit-card").count(), 96, "北京版试卷页列出 96 套单元测试卷（按教材单元）")
    reporter.check_equal(page.locator('.exam-paper-card[data-term="mid"]').count(), 12, "北京版期中检测卷 12 套")
    reporter.check_equal(page.locator('.exam-paper-card[data-term="final"]').count(), 12, "北京版期末检测卷 12 套")
    reporter.check_equal(page.locator('.exam-unit-card[data-paper-id="beijing-g1-shang-u1"]').count(), 1, "北京版单元测试卷卡片包含一年级上册第 1 单元")
    reporter.check_equal(page.locator(".exam-edition-button .exam-edition-current").inner_text().strip(), "北京版", "北京版试卷页版本下拉按钮显示当前版本")
    page.locator(".exam-edition-button").click()
    page.wait_for_timeout(250)
    reporter.check_equal(page.locator(".exam-edition-menu a").count(), 9, "试卷页版本下拉含 9 个版本")
    reporter.check_equal(page.locator(".exam-edition-menu a.is-current .exam-edition-name").inner_text().strip(), "北京版", "试卷页版本下拉高亮当前北京版")
    page.keyboard.press("Escape")
    page.wait_for_timeout(200)
    reporter.check_equal(page.locator(".exam-edition-menu").count(), 0, "试卷页版本下拉按 Esc 收起")
    reporter.check_equal(page.locator(".exam-stats b").first.inner_text().strip(), "12", "北京版试卷页概况显示 12 册教材")
    reporter.check_equal(page.locator(".exam-stats b").nth(1).inner_text().strip(), "96", "北京版试卷页概况显示 96 套单元卷")
    reporter.check_equal(page.locator(".exam-stats b").nth(2).inner_text().strip(), "24", "北京版试卷页概况显示 24 套期中期末")
    page.locator('.exam-paper-card[data-paper-id="beijing-g1-shang-mid"]').click()
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "北京版 一年级上册 数学期中检测卷", "打开北京版一年级上册期中卷")
    reporter.check("第 1–5 单元" in page.locator(".exam-scope").inner_text(), "北京版一上期中范围覆盖前 5 个单元", page.locator(".exam-scope").inner_text()[:60])
    reporter.check_equal(page.locator(".exam-q").count(), 32, "北京版期中卷 32 小题")
    _answer_exam_all(page)
    page.locator(".exam-toolbar .exam-btn-primary").click()
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator(".exam-result").get_attribute("data-total"), "100", "北京版期中卷全部答对得 100 分")
    page.goto(base + "beijing/exam.html?paper=beijing-g6-xia-final", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "北京版 六年级下册 数学期末检测卷", "北京版试卷页直链打开六年级下册期末卷")
    reporter.check("第 1–5 单元" in page.locator(".exam-scope").inner_text(), "北京版六下期末范围覆盖全册 5 个单元", page.locator(".exam-scope").inner_text()[:60])
    page.goto(base + "beijing/exam.html?paper=beijing-g4-shang-mid", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "北京版 四年级上册 数学期中检测卷", "北京版试卷页直链打开四年级上册期中卷")
    reporter.check("第 1–5 单元" in page.locator(".exam-scope").inner_text(), "北京版四上期中范围覆盖前 5 个单元", page.locator(".exam-scope").inner_text()[:60])
    page.goto(base + "beijing/exam.html?paper=beijing-g1-shang-u1", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "北京版 一年级上册 数学第1单元测试卷", "北京版试卷页直链打开一年级上册第 1 单元测试卷")
    reporter.check("第 1 单元：我是小学生" in page.locator(".exam-scope").inner_text(), "北京版一上第 1 单元测试卷范围覆盖该单元", page.locator(".exam-scope").inner_text()[:60])
    reporter.check_equal(page.locator(".exam-q").count(), 20, "北京版单元测试卷 20 小题")
    unit_sections = page.locator(".exam-section").count()
    reporter.check(3 <= unit_sections <= 4, "北京版单元测试卷 3–4 道大题（不足 4 道时自动合并题型）", str(unit_sections))
    _answer_exam_all(page)
    page.locator(".exam-toolbar .exam-btn-primary").click()
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator(".exam-result").get_attribute("data-total"), "100", "北京版单元测试卷全部答对得 100 分")
    page.goto(base + "beijing/exam.html?paper=beijing-g2-shang-u5", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "北京版 二年级上册 数学第5单元测试卷", "北京版试卷页直链打开二年级上册第 5 单元测试卷")
    reporter.check("第 5 单元：表内除法" in page.locator(".exam-scope").inner_text(), "北京版二上第 5 单元测试卷范围覆盖表内除法", page.locator(".exam-scope").inner_text()[:60])
    page.goto(base + "shanghai/exam.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "沪教版单元测试 · 期中期末检测卷", "沪教版试卷页标题含单元测试")
    reporter.check_equal(page.locator(".exam-paper-card").count(), 89, "沪教版试卷页列出 89 套试卷（10 册 × 期中/期末 20 套 + 69 套单元测试卷）")
    reporter.check_equal(page.locator(".exam-unit-card").count(), 69, "沪教版试卷页列出 69 套单元测试卷（按教材单元）")
    reporter.check_equal(page.locator(".exam-stats b").first.inner_text().strip(), "10", "沪教版试卷页概况显示 10 册教材")
    reporter.check_equal(page.locator(".exam-stats b").nth(1).inner_text().strip(), "69", "沪教版试卷页概况显示 69 套单元卷")
    reporter.check_equal(page.locator(".exam-stats b").nth(2).inner_text().strip(), "20", "沪教版试卷页概况显示 20 套期中期末")
    page.locator('.exam-paper-card[data-paper-id="shanghai-g5-xia-final"]').click()
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "沪教版 五年级下册 数学期末检测卷", "沪教版试卷页可打开五年级下册期末卷")
    reporter.check("第 1–5 单元" in page.locator(".exam-scope").inner_text(), "沪教版五下期末范围覆盖全册 5 个单元", page.locator(".exam-scope").inner_text()[:60])
    page.goto(base + "shanghai/exam.html?paper=shanghai-g1-xia-final", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "沪教版 一年级下册 数学期末检测卷", "沪教版试卷页直链打开一年级下册期末卷")
    reporter.check("第 1–7 单元" in page.locator(".exam-scope").inner_text(), "沪教版一下期末范围覆盖全册 7 个单元", page.locator(".exam-scope").inner_text()[:60])
    reporter.check_equal(page.locator(".exam-q").count(), 32, "沪教版期末卷 32 小题")
    page.goto(base + "shanghai/exam.html?paper=shanghai-g2-shang-mid", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "沪教版 二年级上册 数学期中检测卷", "沪教版试卷页直链打开二年级上册期中卷")
    reporter.check("第 1–4 单元" in page.locator(".exam-scope").inner_text(), "沪教版二上期中范围覆盖前 4 个单元", page.locator(".exam-scope").inner_text()[:60])
    page.goto(base + "shanghai/exam.html?paper=shanghai-g5-xia-u4", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "沪教版 五年级下册 数学第4单元测试卷", "沪教版试卷页直链打开五年级下册第 4 单元测试卷")
    reporter.check("第 4 单元：长方体与正方体" in page.locator(".exam-scope").inner_text(), "沪教版五下第 4 单元测试卷范围覆盖长方体与正方体", page.locator(".exam-scope").inner_text()[:60])
    reporter.check_equal(page.locator(".exam-q").count(), 20, "沪教版单元测试卷 20 小题")
    page.goto(base + "shanghai/exam.html?paper=shanghai-g2-shang-u3", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "沪教版 二年级上册 数学第3单元测试卷", "沪教版试卷页直链打开二年级上册第 3 单元测试卷")
    reporter.check("第 3 单元：表内乘法" in page.locator(".exam-scope").inner_text(), "沪教版二上第 3 单元测试卷范围覆盖表内乘法", page.locator(".exam-scope").inner_text()[:60])
    reporter.check(not H.errors_of(errors), "试点试卷流程无控制台错误", H.errors_of(errors))
    context.close()

    # 北师大版：新实验模式与试卷入口抽样
    reporter.section("北师大版：互动实验舞台（数一数、乘法点阵、等量代换、用字母表示、圆柱、按比分配）与线上试卷")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "beishida/bsd1-prep-count.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator('[data-lab="count"][data-mode="count"]').count(), 1, "北师大版数一数实验存在")
    reporter.check_equal(page.locator('[data-lab="count"][data-mode="compare"]').count(), 1, "北师大版比多少实验存在")
    page.goto(base + "beishida/bsd2-mult-intro.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator('[data-lab="multdiv"][data-mode="table"]').count(), 2, "北师大版乘法点阵实验存在 2 个")
    page.goto(base + "beishida/bsd4x-substitute.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator('[data-lab="algebra"][data-mode="balance"] .pilot-equation').get_attribute("data-result"), "8", "北师大版等量代换实验 1 个西瓜换 8 个橘子")
    page.goto(base + "beishida/bsd5-letters-1.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator('[data-lab="algebra"][data-mode="letter"] .pilot-equation').get_attribute("data-result"), "7", "北师大版用字母表示实验 3n＋1 在 n=2 时为 7")
    page.goto(base + "beishida/bsd6x-cylinder.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator('[data-lab="solid"][data-mode="cylinder"]').count(), 1, "北师大版圆柱实验存在")
    page.goto(base + "beishida/bsd6x-ratio-app.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator('[data-lab="ratio"][data-mode="split"] .pilot-equation').get_attribute("data-result"), "40-60", "北师大版按比分配实验 100 按 2:3 分成 40 和 60")
    page.goto(base + "beishida/exam.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "北师大版单元测试 · 期中期末检测卷", "北师大版试卷页标题含单元测试")
    reporter.check_equal(page.locator(".exam-paper-card").count(), 131, "北师大版试卷页列出 131 套试卷（24 套期中期末 + 107 套单元测试卷）")
    reporter.check_equal(page.locator(".exam-unit-card").count(), 107, "北师大版试卷页列出 107 套单元测试卷")
    reporter.check_equal(page.locator(".exam-stats b").first.inner_text().strip(), "12", "北师大版试卷页概况显示 12 册教材")
    reporter.check_equal(page.locator(".exam-stats b").nth(1).inner_text().strip(), "107", "北师大版试卷页概况显示 107 套单元卷")
    reporter.check_equal(page.locator(".exam-stats b").nth(2).inner_text().strip(), "24", "北师大版试卷页概况显示 24 套期中期末")
    page.locator('.exam-paper-card[data-paper-id="beishida-g6-xia-final"]').click()
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "北师大版 六年级下册 数学期末检测卷", "北师大版试卷页可打开六年级下册期末卷")
    reporter.check_equal(page.locator(".exam-q").count(), 32, "北师大版期末卷 32 小题")
    page.goto(base + "beishida/exam.html?paper=beishida-g1-shang-u1", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "北师大版 一年级上册 数学第1单元测试卷", "北师大版试卷页直链打开一年级上册第 1 单元测试卷")
    reporter.check("第 1 单元：我上学啦" in page.locator(".exam-scope").inner_text(), "北师大版一上第 1 单元测试卷范围覆盖我上学啦", page.locator(".exam-scope").inner_text()[:60])
    reporter.check_equal(page.locator(".exam-q").count(), 20, "北师大版单元测试卷 20 小题")
    unit_sections = page.locator(".exam-section").count()
    reporter.check(3 <= unit_sections <= 4, "北师大版单元测试卷 3–4 道大题", str(unit_sections))
    _answer_exam_all(page)
    page.locator(".exam-toolbar .exam-btn-primary").click()
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator(".exam-result").get_attribute("data-total"), "100", "北师大版单元测试卷全部答对得 100 分")
    reporter.check(not H.errors_of(errors), "北师大版抽样流程无控制台错误", H.errors_of(errors))
    context.close()

    # 青岛版：解比例实验与试卷入口抽样
    reporter.section("青岛版：解比例实验与线上试卷抽样")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "qingdao/qd6x-proportion.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator('[data-lab="ratio"][data-mode="proportion"] .pilot-equation').get_attribute("data-result"), "9", "青岛版解比例实验 2:3＝6:x 得 x＝9")
    page.goto(base + "qingdao/qd5x-defective.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator('[data-lab="classify"]').count(), 1, "青岛版找次品分类实验存在")
    page.goto(base + "qingdao/exam.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "青岛版单元测试 · 期中期末检测卷", "青岛版试卷页标题含单元测试")
    reporter.check_equal(page.locator(".exam-paper-card").count(), 132, "青岛版试卷页列出 132 套试卷（24 套期中期末 + 108 套单元测试卷）")
    reporter.check_equal(page.locator(".exam-unit-card").count(), 108, "青岛版试卷页列出 108 套单元测试卷")
    reporter.check_equal(page.locator(".exam-stats b").nth(1).inner_text().strip(), "108", "青岛版试卷页概况显示 108 套单元卷")
    page.goto(base + "qingdao/exam.html?paper=qingdao-g1-shang-u1", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "青岛版 一年级上册 数学第1单元测试卷", "青岛版试卷页直链打开一年级上册第 1 单元测试卷")
    reporter.check_equal(page.locator(".exam-q").count(), 20, "青岛版单元测试卷 20 小题")
    reporter.check(not H.errors_of(errors), "青岛版抽样流程无控制台错误", H.errors_of(errors))
    context.close()

    # 主题与移动端
    reporter.section("试点页主题与移动端：深浅主题跟随、390 无溢出与目录/试卷触屏")
    context = H.new_context(browser, 390, 844, mobile=True, touch=True)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "shanghai/catalog.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check(page.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 1, "手机 390 试点目录页无横向溢出")
    reporter.check(page.evaluate("document.querySelector('.cd-topbar').scrollWidth - document.querySelector('.cd-topbar').clientWidth") <= 1, "手机 390 目录页 4 版本切换不撑破顶栏")
    reporter.check_equal(page.locator(".cd-card").count(), 72, "手机 390 沪教版目录仍列出 72 个知识点")
    reporter.check_equal(page.locator(".cd-unit-link").count(), 69, "手机 390 沪教版目录列出 69 个单元测试入口")
    page.goto(base + "shanghai/sh-pattern.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check(page.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 1, "手机 390 试点课程页无横向溢出")
    page.locator('[data-lab="pattern"] .pilot-btn-option', has_text="▲").first.tap()
    page.wait_for_timeout(150)
    reporter.check("good" in (page.locator('[data-lab="pattern"] .pilot-feedback').get_attribute("class") or ""), "手机端可触屏完成找规律")
    page.goto(base + "beijing/exam.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check(page.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 1, "手机 390 试点试卷页无横向溢出")
    reporter.check_equal(page.locator(".exam-paper-card").count(), 120, "手机端北京版试卷页展示 120 套试卷")
    reporter.check_equal(page.locator(".exam-unit-card").count(), 96, "手机端北京版试卷页展示 96 套单元测试卷")
    page.goto(base + "shanghai/exam.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check(page.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 1, "手机 390 沪教版试卷页无横向溢出")
    reporter.check_equal(page.locator(".exam-paper-card").count(), 89, "手机端沪教版试卷页展示 89 套试卷")
    reporter.check_equal(page.locator(".exam-unit-card").count(), 69, "手机端沪教版试卷页展示 69 套单元测试卷")
    reporter.check(not H.errors_of(errors), "手机端试点页流程无控制台错误", H.errors_of(errors))
    context.close()

    context = H.new_context(browser, 1440, 900, init_script="window.localStorage.setItem('math-viz:theme','light');")
    page = context.new_page()
    page.goto(base + "beijing/bj-prep-count.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "light", "试点课程页跟随浅色主题")
    light_bg = page.evaluate("getComputedStyle(document.body).backgroundColor")
    reporter.check_equal(light_bg, "rgb(246, 242, 233)", "试点课程页浅色主题使用晨光纸底")
    context.close()

    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    page.goto(base + "beijing/bj-prep-count.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "dark", "试点课程页默认深色主题")
    dark_bg = page.evaluate("getComputedStyle(document.body).backgroundColor")
    reporter.check_equal(dark_bg, "rgb(18, 24, 33)", "试点课程页深色主题使用夜墨画布")
    context.close()
