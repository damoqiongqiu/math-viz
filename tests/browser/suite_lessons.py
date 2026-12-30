"""用例集 3：课程页交互回归（人教内容树/手写、苏教内容树/手写、拔高专题/大厅）。"""
from __future__ import annotations

from typing import Any

import harness as H


def _text_snapshot(page, selector: str) -> str:
    return page.locator(selector).first.inner_text()


def _quiz_interaction(page, card_selector: str = ".challenge-card") -> tuple[bool, bool]:
    """在给定三关卡片上执行：展开提示 → 填错误答案 → 判断 → 出现反馈。返回 (提示展开, 判题有反馈)。"""
    card = page.locator(card_selector).first
    hint_before = card.locator(".challenge-hint").evaluate("el => getComputedStyle(el).display")
    card.locator(".hint-toggle").click()
    page.wait_for_timeout(250)
    hint_after = card.locator(".challenge-hint").evaluate("el => ({ display: getComputedStyle(el).display, h: el.getBoundingClientRect().height })")
    hint_opened = hint_before == "none" and hint_after["display"] != "none" and hint_after["h"] > 0
    card.locator("input").first.fill("0")
    card.locator(".check-answer").click()
    page.wait_for_timeout(300)
    feedback = card.locator(".answer-feedback").inner_text().strip()
    feedback_cls = card.locator(".answer-feedback").get_attribute("class") or ""
    return hint_opened, (len(feedback) > 0 and "bad" in feedback_cls)


def run(ctx: Any) -> None:
    reporter: H.Reporter = ctx.reporter
    browser = ctx.browser
    base = ctx.base

    # ---------------- 人教内容树页 ----------------
    reporter.section("人教内容树页：percent-2（侧栏/模式切换/滑杆/百分格/三关）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/percent-2.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check(page.locator(".math-side").count() == 1, "人教内容页挂载课程侧栏")
    reporter.check("人教版目录" in page.locator(".math-side").inner_text() and "94" in page.locator(".math-side").inner_text(), "侧栏顶部明确显示『人教版目录』与 94 计数")
    reporter.check_equal(page.evaluate("document.body.dataset.grade"), "g6", "按目录设置六年级主题 data-grade=g6")
    reporter.check_equal(page.locator(".back-link").get_attribute("href"), "../index.html", "返回目录链接指向 ../index.html")

    tabs = page.locator(".control-tabs button")
    reporter.check(tabs.count() >= 2, "控制面板含多个模式按钮", str(tabs.count()))
    stage_before = _text_snapshot(page, ".lab-stage")
    tabs.nth(1).click()
    page.wait_for_timeout(350)
    reporter.check("active" in (tabs.nth(1).get_attribute("class") or ""), "点击模式按钮后切换 active 状态")
    reporter.check(stage_before != _text_snapshot(page, ".lab-stage"), "切换模式后实验舞台内容随之变化")

    rate = page.locator("#rateRange")
    reporter.check(rate.count() == 1, "百分率滑杆 #rateRange 存在")
    before_rate = rate.input_value()
    before_stage = _text_snapshot(page, ".lab-stage")
    rate.evaluate(
        """el => { const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, '50'); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }"""
    )
    page.wait_for_timeout(350)
    reporter.check_equal(rate.input_value(), "50", "滑杆值可由 80 调到 50")
    reporter.check(before_stage != _text_snapshot(page, ".lab-stage"), "滑杆变化触发表格与算式更新（原值 %s）" % before_rate)

    cells = page.locator(".percent-cell")
    reporter.check(cells.count() == 100, "百分格共 100 格", str(cells.count()))
    filled_before = page.locator(".percent-cell.filled").count()
    cells.nth(19).click()
    page.wait_for_timeout(300)
    reporter.check_equal(rate.input_value(), "20", "点击第 20 格把百分率设为 20%")
    reporter.check_equal(page.locator(".percent-cell.filled").count(), 20, "点击百分格后涂色格数量随之为 20")
    reporter.check(filled_before != 20, "点击前后涂色格数量发生变化", f"{filled_before} → 20")

    hint_ok, feedback_ok = _quiz_interaction(page)
    reporter.check(hint_ok, "第一关：点击『给一点提示』展开提示内容")
    reporter.check(feedback_ok, "第一关：填写错误答案点『判断』出现错误反馈提示")
    reporter.check_equal(page.locator(".challenge-card").count(), 3, "三关卡片完整渲染 3 张")
    reporter.check("LEVEL 1" in page.locator(".challenge-card").first.inner_text(), "挑战卡带 LEVEL 难度标签")
    page.locator(".reset-quiz").first.click()
    page.wait_for_timeout(250)
    reporter.check(page.locator(".challenge-card").first.locator("input").first.input_value() == "", "『重新作答』后清空输入")
    reporter.check(page.locator(".challenge-card").first.locator(".answer-feedback").inner_text().strip() == "", "『重新作答』后清空反馈")

    side_before = page.locator(".math-side").inner_text()
    page.locator(".math-side-search").fill("分数")
    page.wait_for_timeout(400)
    side_after = page.locator(".math-side").inner_text()
    reporter.check(side_before != side_after and "分数" in side_after, "侧栏搜索『分数』过滤目录条目")
    page.locator(".math-side-search").fill("")
    page.wait_for_timeout(300)
    reporter.check(not H.errors_of(errors), "人教内容页交互无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 人教手写页 ----------------
    reporter.section("人教手写页：addsub-100（实验台/模式/三关）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/addsub-100.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    shell_cls = page.locator(".lesson-shell").get_attribute("class") or ""
    reporter.check("renjiao-lesson-grade-g1" in shell_cls, "手写页课头套用一年级主题类", shell_cls)
    reporter.check_equal(page.locator(".back-link").get_attribute("href"), "../index.html", "手写页返回目录链接")
    stage_before = _text_snapshot(page, ".lab-stage")
    page.locator(".control-tabs button", has_text="不退位减法").click()
    page.wait_for_timeout(350)
    reporter.check("active" in (page.locator(".control-tabs button", has_text="不退位减法").get_attribute("class") or ""), "切换『不退位减法』模式高亮")
    reporter.check(stage_before != _text_snapshot(page, ".lab-stage"), "切换模式后实验舞台内容变化")
    blocks = page.locator(".ten-block.direct-block")
    reporter.check(blocks.count() >= 1, "数位积木可操作元素存在")
    if blocks.count() >= 1:
        before_text = page.locator(".lab-stage").inner_text()
        blocks.first.click()
        page.wait_for_timeout(300)
        reporter.check(before_text != page.locator(".lab-stage").inner_text(), "点击十位积木后模型/算式更新")
    reporter.check_equal(page.locator(".challenge-card").count(), 3, "手写页三关卡片 3 张")
    hint_ok, feedback_ok = _quiz_interaction(page)
    reporter.check(hint_ok and feedback_ok, "手写页三关：提示展开 + 判题反馈正常")
    reporter.check(not H.errors_of(errors), "人教手写页交互无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 苏教内容页 ----------------
    reporter.section("苏教内容页：sj-num-100（独立侧栏/滑杆/模式/三关）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "sujiao/sj-num-100.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    shell_cls = page.locator(".lesson-shell").get_attribute("class") or ""
    reporter.check("sujiao-lesson-grade-g1" in shell_cls, "苏教页课头套用苏教一年级主题类", shell_cls)
    side_text = page.locator(".math-side").inner_text()
    reporter.check("苏教版目录" in side_text and "128" in side_text, "苏教页侧栏为独立苏教目录（128）", side_text[:30])
    reporter.check_equal(page.locator(".back-link").get_attribute("href"), "../index.html#/sujiao", "苏教页返回目录直达 #/sujiao")
    rng = page.locator("main input[type=range]").first
    reporter.check(rng.count() == 1, "苏教实验台含滑杆")
    v0 = rng.input_value()
    main_before = page.locator("main").inner_text()
    rng.focus()
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(350)
    reporter.check(v0 != rng.input_value(), "苏教滑杆键盘右移可调值", f"{v0} → {rng.input_value()}")
    reporter.check(main_before != page.locator("main").inner_text(), "苏教滑杆变化后页面模型/算式更新")
    page.locator(".control-tabs button", has_text="百数表").click()
    page.wait_for_timeout(350)
    reporter.check("active" in (page.locator(".control-tabs button", has_text="百数表").get_attribute("class") or ""), "苏教页切换『百数表』模式")
    hint_ok, feedback_ok = _quiz_interaction(page)
    reporter.check(hint_ok and feedback_ok, "苏教内容页三关：提示展开 + 判题反馈正常")
    reporter.check(not H.errors_of(errors), "苏教内容页交互无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 苏教手写页 ----------------
    reporter.section("苏教手写页：sj-num-1to5（滑杆/点格/三关）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "sujiao/sj-num-1to5.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    shell_cls = page.locator(".lesson-shell").get_attribute("class") or ""
    reporter.check("sujiao-lesson-grade-g1" in shell_cls, "苏教手写页课头主题类正确", shell_cls)
    reporter.check_equal(page.locator(".back-link").get_attribute("href"), "../index.html#/sujiao", "苏教手写页返回目录链接")
    stage_before = _text_snapshot(page, ".lab-stage")
    cells = page.locator(".frame-cell")
    reporter.check(cells.count() >= 3, "苏教手写页点格控件存在", str(cells.count()))
    cells.nth(3).click()
    page.wait_for_timeout(300)
    reporter.check(stage_before != _text_snapshot(page, ".lab-stage"), "点击点格后实验舞台更新")
    rng = page.locator("main input[type=range]").first
    main_before = page.locator("main").inner_text()
    rng.focus()
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(350)
    reporter.check(main_before != page.locator("main").inner_text(), "苏教手写页滑杆调节后内容更新")
    reporter.check_equal(page.locator(".challenge-card").count(), 3, "苏教手写页三关卡片 3 张")
    hint_ok, feedback_ok = _quiz_interaction(page)
    reporter.check(hint_ok and feedback_ok, "苏教手写页三关：提示展开 + 判题反馈正常")
    reporter.check(not H.errors_of(errors), "苏教手写页交互无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 拔高专题页 ----------------
    reporter.section("拔高专题页：proportional-allocation（标签/滑杆/随机/三题）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "boost/proportional-allocation.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator(".top .back").get_attribute("href"), "hub.html", "拔高页返回拨高大厅链接")
    tabs = page.locator("button.tab")
    reporter.check(tabs.count() == 3, "拔高页 3 个题型标签", str(tabs.count()))
    tabs.nth(1).click()
    page.wait_for_timeout(400)
    reporter.check("active" in (tabs.nth(1).get_attribute("class") or "") and tabs.nth(0).get_attribute("class") == "tab", "点击题型标签切换 active 高亮")
    reporter.check("三量按比" in page.locator("body").inner_text(), "切换后页面进入『三量按比』题型")
    total = page.locator("#cTotal")
    reporter.check(total.count() == 1, "总量滑杆 #cTotal 存在")
    before_total = total.input_value()
    total.focus()
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(350)
    reporter.check(total.input_value() != before_total, "总量滑杆键盘右移可调值", f"{before_total} → {total.input_value()}")
    rand_btn = page.locator("button.random").first
    before_stage = page.locator("body").inner_text()
    rand_btn.click()
    page.wait_for_timeout(400)
    reporter.check(before_stage != page.locator("body").inner_text(), "随机按钮可换一组题目")

    reporter.check_equal(page.locator(".question").count(), 3, "拔高页三题区域 3 个 .question")
    q = page.locator(".question").first
    q.locator("input").fill("0")
    q.locator("button", has_text="判断").click()
    page.wait_for_timeout(350)
    feedback = q.locator(".feedback").inner_text().strip()
    reporter.check(len(feedback) > 0 and ("不对" in feedback or "再看" in feedback or "错" in feedback or "提示" in feedback), "拔高题错误答案给出反馈/提示", feedback[:40])
    page.locator("#resetQuiz").click()
    page.wait_for_timeout(300)
    reporter.check(page.locator(".question").first.locator("input").input_value() == "", "『重新作答』清空三题输入")
    reporter.check(not H.errors_of(errors), "拔高专题页交互无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 拔高大厅 ----------------
    reporter.section("拔高大厅：hub（卡片/层级筛选/搜索/章节视图/内部滚动/入口）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "boost/hub.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    reporter.check_equal(page.locator(".topic").count(), 133, "拔高大厅显示 133 张专题卡片")
    reporter.check_equal(page.locator(".tab").count(), 8, "层级筛选标签 8 个（全部 + L1–L7）")
    main = page.locator("main#levels")
    scrollable = main.evaluate("el => el.scrollHeight > el.clientHeight + 20")
    reporter.check(scrollable, "大厅第二屏 main#levels 可内部滚动")
    main.evaluate("el => el.scrollTo(0, 400)")
    page.wait_for_timeout(250)
    reporter.check(main.evaluate("el => el.scrollTop") > 100, "main#levels 内部滚动生效")

    page.locator(".tab", has_text="L2").click()
    page.wait_for_timeout(450)
    level_count = page.locator(".level").count()
    reporter.check_equal(level_count, 1, "筛选 L2 后只展示 L2 一个层级")
    first_topic = page.locator(".topic").first.inner_text()
    reporter.check(len(first_topic) > 5, "筛选后专题卡片仍正常渲染")
    page.locator(".tab", has_text="全部").click()
    page.wait_for_timeout(400)
    reporter.check(page.locator(".level").count() == 7, "切回全部显示 L1–L7 共 7 个层级")

    page.locator("#search").fill("牛吃草")
    page.wait_for_timeout(450)
    filtered = page.locator(".topic").count()
    reporter.check(0 < filtered < 133, "搜索『牛吃草』筛选出少量相关卡片", str(filtered))
    page.locator("#search").fill("")
    page.wait_for_timeout(350)
    reporter.check_equal(page.locator(".topic").count(), 133, "清空搜索恢复 133 张卡片")

    page.locator("#chapterMode").click()
    page.wait_for_timeout(450)
    chapter_active = "active" in (page.locator("#chapterMode").get_attribute("class") or "")
    chapter_topics = page.locator(".topic").count()
    chapter_text = page.locator("main#levels").inner_text()
    reporter.check(chapter_active, "『原始章节视图』按钮切换为选中态")
    reporter.check(chapter_topics != 133 and "个章节" in chapter_text, "『原始章节视图』按原始章节展示（卡片数变为 149 并显示『个章节』）", f"{chapter_topics}")
    page.locator("#topicMode").click()
    page.wait_for_timeout(400)
    reporter.check("active" in (page.locator("#topicMode").get_attribute("class") or ""), "切回『合并专题视图』按钮高亮")
    reporter.check_equal(page.locator(".topic").count(), 133, "切回『合并专题视图』恢复 133 张专题卡片")

    href = page.locator(".open-topic").first.get_attribute("href") or ""
    reporter.check(href.endswith(".html") and H.url_exists(ctx.port, f"boost/{href}"), "专题卡片『打开专题』链接指向存在的页面", href)
    reporter.check(not H.errors_of(errors), "拔高大厅交互无控制台错误", H.errors_of(errors))
    context.close()
