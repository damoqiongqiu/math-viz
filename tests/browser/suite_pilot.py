"""用例集 8：北京版 / 沪教版（一年级试点）—— 首页路由与版本切换、目录页、互动课程页实验与三关、期中期末试卷、移动端与主题。"""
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
    reporter.section("四版本入口：北京版 / 沪教版首页路由、版本下拉、目录页与入口卡片")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)

    for edition, label, count, featured, title in (
        ("beijing", "北京版", 16, "beijing/bj-prep-count.html", "数一数 · 比多少"),
        ("shanghai", "沪教版", 13, "shanghai/sh-prep.html", "我是小学生 · 数学游戏"),
    ):
        page.goto(base + f"index.html#/{edition}", wait_until="networkidle")
        page.wait_for_timeout(500)
        kicker = page.locator(".hero-kicker").inner_text()
        reporter.check(label in kicker and "一年级" in kicker, f"{label}首页眉题含版本与一年级试点", kicker)
        reporter.check_equal(page.locator(".desk-feature").get_attribute("href"), featured, f"{label}首页学习入口指向首课")
        reporter.check(title[:3] in page.locator(".desk-feature").inner_text(), f"{label}首页学习入口展示首课标题", page.locator(".desk-feature").inner_text()[:40])
        reporter.check_equal(page.locator(".hero-start").get_attribute("href"), f"{edition}/catalog.html", f"{label}首页【开始学习】指向 {edition}/catalog.html")
        reporter.check(f"{count} 个课内知识点已就绪" in page.locator(".search-caption").inner_text(), f"{label}首页说明展示 {count} 个知识点", page.locator(".search-caption").inner_text())
        footer = page.locator(".site-footer").inner_text()
        reporter.check(label in footer and f"{count} 个课内知识点" in footer, f"{label}首页页脚展示版本与知识点数", footer.replace("\n", " ")[-50:])
        search = page.locator(".hero-search input").first
        search.fill("数")
        page.wait_for_timeout(300)
        reporter.check(f"{edition}/catalog.html?q=" in (page.locator(".hero-start").get_attribute("href") or ""), f"{label}首页搜索【开始学习】带 ?q= 进入目录页")
        search.fill("")
        page.wait_for_timeout(200)

    # 版本下拉：4 个版本可选，切到北京版 / 沪教版
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    page.locator(".edition-nav-button").click()
    page.wait_for_timeout(350)
    open_menu = page.locator(".ant-dropdown:not(.ant-dropdown-hidden)")
    menu_labels = [t.strip() for t in open_menu.locator(".edition-menu-link").all_inner_texts()]
    for label in ("人教版", "苏教版", "北京版", "沪教版"):
        reporter.check(any(label in text for text in menu_labels), f"版本下拉包含『{label}』", str(menu_labels))
    open_menu.locator(".edition-menu-link", has_text="北京版").click()
    page.wait_for_timeout(500)
    reporter.check("#/beijing" in page.url and "北京版" in page.locator(".edition-nav-button").inner_text(), "版本下拉切到北京版后路由与按钮同步", page.url)
    page.locator(".edition-nav-button").click()
    page.wait_for_timeout(300)
    page.locator(".ant-dropdown:not(.ant-dropdown-hidden) .edition-menu-link", has_text="沪教版").click()
    page.wait_for_timeout(500)
    reporter.check("#/shanghai" in page.url and "沪教版" in page.locator(".edition-nav-button").inner_text(), "版本下拉切到沪教版后路由与按钮同步", page.url)

    # 目录页：北京版 16 / 沪教版 13，统计与试卷入口随版本变化
    for edition, label, count, first_href, book_count in (
        ("beijing", "北京版", 16, "beijing/bj-prep-count.html", "2 册教材 1 个年级 16 个知识点"),
        ("shanghai", "沪教版", 13, "shanghai/sh-prep.html", "2 册教材 1 个年级 13 个知识点"),
    ):
        page.goto(base + f"{edition}/catalog.html", wait_until="networkidle")
        page.wait_for_timeout(500)
        reporter.check_equal(page.locator("h1").inner_text().strip(), f"{label}课程目录", f"{label}目录页标题")
        reporter.check_equal(page.locator(".cd-card").count(), count, f"{label}目录页列出 {count} 个知识点")
        reporter.check_equal(page.locator(".cd-grade").count(), 1, f"{label}目录页按 1 个年级分组")
        reporter.check_equal(page.locator(".cd-volume").count(), 2, f"{label}目录页列出上下册 2 册")
        stats = page.locator(".cd-stats").inner_text().replace("\n", " ").replace("  ", " ").strip()
        reporter.check(all(piece in stats for piece in book_count.split(" ")), f"{label}目录页概况显示 {book_count}", stats)
        reporter.check_equal(page.locator(".cd-edition-switch a").count(), 4, f"{label}目录页版本切换提供 4 个版本")
        reporter.check_equal(page.locator(".cd-edition-switch a.is-current").inner_text().strip(), label, f"{label}目录页高亮当前版本")
        reporter.check_equal(page.locator(".cd-exam-vol").count(), 2, f"{label}目录页试卷区按 2 册分组")
        reporter.check_equal(page.locator(".cd-exam-link").count(), 4, f"{label}目录页列出 4 套期中/期末卷入口")
        reporter.check("4 套" in page.locator(".cd-exam-shortcut").inner_text(), f"{label}目录页快捷入口显示 4 套试卷", page.locator(".cd-exam-shortcut").inner_text())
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
    reporter.check(not H.errors_of(errors), "四版本入口与目录页交互无控制台错误", H.errors_of(errors))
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
    reporter.check_equal(page.locator(".practice-section").count(), 3, "试点课尾部 3 屏综合练习")
    reporter.check_equal(page.locator(".practice-section .practice-card").count(), 18, "综合练习每屏 6 题共 18 题")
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

    reporter.check(not H.errors_of(errors), "试点互动课程页流程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 试点试卷与主题/移动端 ----------------
    reporter.section("试点期中/期末试卷：4 套/版选择、直链打开与全对 100 分")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "beijing/exam.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "北京版期中 · 期末检测卷", "北京版试卷页标题")
    reporter.check_equal(page.locator(".exam-paper-card").count(), 4, "北京版试卷页列出 4 套试卷（2 册 × 期中/期末）")
    reporter.check_equal(page.locator(".exam-edition-switch a").count(), 4, "试卷页版本切换含 4 个版本")
    reporter.check_equal(page.locator(".exam-stats b").first.inner_text().strip(), "2", "北京版试卷页概况显示 2 册教材")
    page.locator('.exam-paper-card[data-paper-id="beijing-g1-shang-mid"]').click()
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "北京版 一年级上册 数学期中检测卷", "打开北京版一年级上册期中卷")
    reporter.check("第 1–5 单元" in page.locator(".exam-scope").inner_text(), "北京版一上期中范围覆盖前 5 个单元", page.locator(".exam-scope").inner_text()[:60])
    reporter.check_equal(page.locator(".exam-q").count(), 32, "北京版期中卷 32 小题")
    _answer_exam_all(page)
    page.locator(".exam-toolbar .exam-btn-primary").click()
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator(".exam-result").get_attribute("data-total"), "100", "北京版期中卷全部答对得 100 分")
    page.goto(base + "shanghai/exam.html?paper=shanghai-g1-xia-final", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "沪教版 一年级下册 数学期末检测卷", "沪教版试卷页直链打开一年级下册期末卷")
    reporter.check("第 1–7 单元" in page.locator(".exam-scope").inner_text(), "沪教版一下期末范围覆盖全册 7 个单元", page.locator(".exam-scope").inner_text()[:60])
    reporter.check_equal(page.locator(".exam-q").count(), 32, "沪教版期末卷 32 小题")
    reporter.check(not H.errors_of(errors), "试点试卷流程无控制台错误", H.errors_of(errors))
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
    page.goto(base + "shanghai/sh-pattern.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check(page.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 1, "手机 390 试点课程页无横向溢出")
    page.locator('[data-lab="pattern"] .pilot-btn-option', has_text="▲").first.tap()
    page.wait_for_timeout(150)
    reporter.check("good" in (page.locator('[data-lab="pattern"] .pilot-feedback').get_attribute("class") or ""), "手机端可触屏完成找规律")
    page.goto(base + "beijing/exam.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check(page.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 1, "手机 390 试点试卷页无横向溢出")
    reporter.check_equal(page.locator(".exam-paper-card").count(), 4, "手机端试点试卷页展示 4 套试卷")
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
