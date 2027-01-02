"""用例集 3：课程页交互回归（人教内容树/手写、苏教内容树/手写、拔高专题/大厅）。"""
from __future__ import annotations

from typing import Any

import urllib.parse

import harness as H


def _contrast_ratio(fg: str, bg: str) -> float:
    """解析 rgb()/rgba() 前景与背景色，返回 WCAG 对比度。"""
    def luminance(color: str) -> float:
        nums = [float(x) for x in color[color.index("(") + 1:color.index(")")].replace("/", ",").split(",")[:3]]
        channels = []
        for value in nums[:3]:
            v = value / 255
            channels.append(v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4)
        return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
    a, b = luminance(fg), luminance(bg)
    return (max(a, b) + 0.05) / (min(a, b) + 0.05)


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
    reporter.section("人教内容树页：percent-2（无侧栏/模式切换/滑杆/百分格/三关/底部导航）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/percent-2.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator(".math-side, .math-side-toggle").count(), 0, "详情页不再挂载左侧边栏或悬浮目录按钮")
    reporter.check_equal(page.evaluate("document.body.dataset.grade"), "g6", "按目录设置六年级主题 data-grade=g6")
    reporter.check_equal(page.locator(".back-link").get_attribute("href"), "catalog.html", "【返回目录】指向独立目录页 catalog.html")
    reporter.check_equal(page.locator(".lesson-pager").count(), 1, "详情页底部渲染上一课/下一课导航")
    reporter.check_equal(page.locator(".lesson-pager .prev").get_attribute("href"), "negative.html", "底部『上一课』指向目录上一课")
    reporter.check_equal(page.locator(".lesson-pager .next").get_attribute("href"), "cylinder-cone.html", "底部『下一课』指向目录下一课")
    reporter.check_equal(page.locator(".lesson-pager-home").get_attribute("href"), "catalog.html", "底部『查看完整目录』指向 catalog.html")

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
    reporter.check_equal(page.locator(".back-link").get_attribute("href"), "catalog.html", "手写页【返回目录】指向独立目录页")
    reporter.check_equal(page.locator(".math-side, .math-side-toggle").count(), 0, "手写页详情页不再挂载侧栏")
    reporter.check_equal(page.locator(".lesson-pager").count(), 1, "手写页挂载底部上一课/下一课导航")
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
    reporter.section("苏教内容页：sj-num-100（无侧栏/滑杆/模式/三关/底部导航）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "sujiao/sj-num-100.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    shell_cls = page.locator(".lesson-shell").get_attribute("class") or ""
    reporter.check("sujiao-lesson-grade-g1" in shell_cls, "苏教页课头套用苏教一年级主题类", shell_cls)
    reporter.check_equal(page.locator(".math-side, .math-side-toggle").count(), 0, "苏教详情页不再挂载侧栏")
    reporter.check_equal(page.locator(".back-link").get_attribute("href"), "catalog.html", "苏教页【返回目录】指向苏教版独立目录页")
    reporter.check_equal(page.locator(".lesson-pager").count(), 1, "苏教页挂载底部上一课/下一课导航")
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
    reporter.check_equal(page.locator(".back-link").get_attribute("href"), "catalog.html", "苏教手写页【返回目录】指向苏教版独立目录页")
    reporter.check_equal(page.locator(".math-side, .math-side-toggle").count(), 0, "苏教手写页不再挂载侧栏")
    reporter.check_equal(page.locator(".lesson-pager").count(), 1, "苏教手写页挂载底部上一课/下一课导航")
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

    # ---------------- 独立课程目录页 ----------------
    reporter.section("独立课程目录页：renjiao/catalog.html 与 sujiao/catalog.html")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/catalog.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "人教版课程目录", "人教版独立目录页标题")
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "dark", "目录页默认跟随 dark 主题")
    reporter.check_equal(page.locator(".cd-card").count(), 94, "人教版目录页列出 94 个知识点")
    reporter.check_equal(page.locator(".cd-grade").count(), 6, "人教版目录页按 6 个年级分组")
    reporter.check_equal(page.locator(".cd-home").get_attribute("href"), "../index.html", "目录页『返回首页』链接")
    reporter.check_equal(page.locator(".cd-edition-button .cd-edition-current").inner_text().strip(), "人教版", "版本下拉按钮显示当前人教版")
    SWITCH_STYLE_JS = r"""() => {
      const parse = s => s.match(/rgba?\(([^)]+)\)/)[1].split(/[,\s/]+/).map(Number);
      const lum = c => {
        const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
      };
      const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
      const btn = document.querySelector('.cd-edition-button');
      const cs = getComputedStyle(btn);
      const btnBg = parse(cs.backgroundColor);
      const out = { bg: cs.backgroundColor, ratios: {} };
      for (const sel of ['.cd-edition-label', '.cd-edition-current', '.cd-edition-caret']) {
        out.ratios[sel] = Math.round(ratio(parse(getComputedStyle(btn.querySelector(sel)).color), btnBg) * 100) / 100;
      }
      const menu = document.querySelector('.cd-edition-menu');
      if (menu) {
        const menuBg = parse(getComputedStyle(menu).backgroundColor);
        for (const a of menu.querySelectorAll('a')) {
          const acs = getComputedStyle(a);
          const own = parse(acs.backgroundColor);
          const bg = own.length === 3 || own[3] > 0.05 ? own : menuBg;
          out.ratios['menu:' + a.textContent.trim()] = Math.round(ratio(parse(acs.color), bg) * 100) / 100;
        }
      }
      return out;
    }"""
    dark_switch = page.evaluate(SWITCH_STYLE_JS)
    reporter.check(
        "rgba(0, 0, 0, 0)" not in dark_switch["bg"] and all(v >= 4.5 for v in dark_switch["ratios"].values()),
        "深色下版本下拉按钮为实底醒目配色且文字对比度 ≥4.5",
        dark_switch,
    )
    page.locator(".cd-edition-button").click()
    page.wait_for_timeout(250)
    reporter.check_equal(page.locator(".cd-edition-menu a").count(), 9, "深色下版本下拉展开 9 个版本")
    reporter.check_equal(page.locator(".cd-edition-menu a.is-current .cd-edition-name").inner_text().strip(), "人教版", "深色下版本下拉高亮当前人教版")
    dark_menu_switch = page.evaluate(SWITCH_STYLE_JS)
    reporter.check(
        all(v >= 4.5 for k, v in dark_menu_switch["ratios"].items() if k.startswith("menu:")),
        "深色下版本下拉菜单各项文字对比度 ≥4.5",
        dark_menu_switch,
    )
    page.locator(".cd-topbar").click(position={"x": 320, "y": 6})
    page.wait_for_timeout(200)
    reporter.check_equal(page.locator(".cd-edition-menu").count(), 0, "点击版本下拉外部自动收起")
    page.evaluate("() => { document.documentElement.dataset.theme = 'light'; }")
    page.wait_for_timeout(200)
    light_switch = page.evaluate(SWITCH_STYLE_JS)
    reporter.check(
        all(v >= 4.5 for v in light_switch["ratios"].values()),
        "浅色下版本下拉按钮文字对比度 ≥4.5",
        light_switch,
    )
    page.locator(".cd-edition-button").click()
    page.wait_for_timeout(250)
    light_menu_switch = page.evaluate(SWITCH_STYLE_JS)
    reporter.check(
        all(v >= 4.5 for k, v in light_menu_switch["ratios"].items() if k.startswith("menu:")),
        "浅色下版本下拉菜单各项文字对比度 ≥4.5",
        light_menu_switch,
    )
    page.keyboard.press("Escape")
    page.wait_for_timeout(200)
    reporter.check_equal(page.locator(".cd-edition-menu").count(), 0, "版本下拉按 Esc 收起")
    page.evaluate("() => { document.documentElement.dataset.theme = 'dark'; }")
    page.wait_for_timeout(200)
    grid_cols = page.evaluate("getComputedStyle(document.querySelector('.cd-cards')).gridTemplateColumns.split(' ').filter(Boolean).length")
    reporter.check_equal(grid_cols, 2, "桌面目录页卡片网格一行 2 张（>760px）")
    max_per_row = page.evaluate("""() => {
      const tops = new Map();
      for (const c of document.querySelectorAll('.cd-cards .cd-card')) {
        const r = c.getBoundingClientRect();
        if (r.width < 2) continue;
        const key = Math.round(r.top);
        tops.set(key, (tops.get(key) || 0) + 1);
      }
      return Math.max(0, ...tops.values());
    }""")
    reporter.check_equal(max_per_row, 2, "目录页所有册次的卡片行最多并排 2 张")
    toolbar_top = page.evaluate("""() => {
      const el = document.querySelector('.cd-toolbar');
      const cs = getComputedStyle(el);
      return { stuck: el.classList.contains('is-stuck'), bg: cs.backgroundColor, border: cs.borderTopColor };
    }""")
    reporter.check(
      not toolbar_top["stuck"] and toolbar_top["bg"] in ("rgba(0, 0, 0, 0)", "transparent"),
      "目录页工具栏在页面顶部透明融入背景，不出现突兀深色横条",
      str(toolbar_top),
    )
    page.evaluate("() => window.scrollTo(0, 900)")
    page.wait_for_timeout(350)
    toolbar_stuck = page.evaluate("""() => {
      const el = document.querySelector('.cd-toolbar');
      const cs = getComputedStyle(el);
      return { stuck: el.classList.contains('is-stuck'), bg: cs.backgroundColor, border: cs.borderTopColor };
    }""")
    reporter.check(
      toolbar_stuck["stuck"] and toolbar_stuck["bg"] not in ("rgba(0, 0, 0, 0)", "transparent"),
      "目录页滚动吸顶后工具栏显示毛玻璃卡片底",
      str(toolbar_stuck),
    )
    page.evaluate("() => window.scrollTo(0, 0)")
    page.wait_for_timeout(300)
    reporter.check(
      not page.locator(".cd-toolbar.is-stuck").count(),
      "目录页回到顶部后工具栏恢复透明背景",
    )
    page.locator(".cd-search input").fill("百分数")
    page.wait_for_timeout(350)
    reporter.check_equal(page.locator(".cd-card").count(), 2, "目录页搜索『百分数』命中 2 个知识点")
    page.locator(".cd-search input").fill("")
    page.wait_for_timeout(300)
    page.locator(".cd-grade-chips button", has_text="一年级").click()
    page.wait_for_timeout(350)
    reporter.check_equal(page.locator(".cd-card").count(), 15, "目录页按一年级筛选显示 15 个知识点")
    page.locator(".cd-grade-chips button", has_text="全部").click()
    page.wait_for_timeout(300)
    page.locator(".cd-card").first.click()
    page.wait_for_timeout(600)
    reporter.check(page.url.endswith("/renjiao/prep-count.html"), "点击目录卡片进入对应课程详情页", page.url)
    reporter.check_equal(page.locator(".math-side, .math-side-toggle").count(), 0, "从目录进入的详情页同样没有侧栏")
    page.locator(".back-link").click()
    page.wait_for_timeout(550)
    reporter.check(page.url.endswith("/renjiao/catalog.html"), "详情页【返回目录】回到独立目录页", page.url)

    page.goto(base + "renjiao/percent-2.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    page.locator(".lesson-pager .next").click()
    page.wait_for_timeout(600)
    reporter.check(page.url.endswith("/renjiao/cylinder-cone.html"), "底部『下一课』跳到目录下一课", page.url)
    page.locator(".lesson-pager .prev").click()
    page.wait_for_timeout(600)
    reporter.check(page.url.endswith("/renjiao/percent-2.html"), "底部『上一课』回到目录上一课", page.url)
    page.locator(".lesson-pager-home").click()
    page.wait_for_timeout(550)
    reporter.check(page.url.endswith("/renjiao/catalog.html"), "底部『查看完整目录』回到独立目录页", page.url)
    reporter.check(not H.errors_of(errors), "人教版目录页与底部导航无控制台错误", H.errors_of(errors))
    context.close()

    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "sujiao/catalog.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "苏教版课程目录", "苏教版独立目录页标题")
    reporter.check_equal(page.locator(".cd-card").count(), 128, "苏教版目录页列出 128 个知识点")
    reporter.check_equal(page.locator(".cd-home").get_attribute("href"), "../index.html#/sujiao", "苏教版目录页『返回首页』指向 #/sujiao")
    page.locator(".cd-search input").fill("百分数")
    page.wait_for_timeout(350)
    reporter.check(page.locator(".cd-card").count() >= 1, "苏教版目录页搜索可用", str(page.locator(".cd-card").count()))
    page.locator(".cd-search input").fill("")
    page.wait_for_timeout(250)
    page.locator(".cd-card").first.click()
    page.wait_for_timeout(600)
    reporter.check(page.url.endswith("/sujiao/sj-prep-count.html"), "苏教版目录卡片进入对应课程页", page.url)
    reporter.check_equal(page.locator(".back-link").get_attribute("href"), "catalog.html", "苏教版课程页返回目录指向 catalog.html")
    page.locator(".back-link").click()
    page.wait_for_timeout(550)
    reporter.check(page.url.endswith("/sujiao/catalog.html"), "苏教版详情页返回独立目录页", page.url)
    page.locator(".cd-edition-button").click()
    page.wait_for_timeout(250)
    page.locator(".cd-edition-menu a", has_text="人教版").click()
    page.wait_for_timeout(650)
    reporter.check(page.url.endswith("/renjiao/catalog.html"), "目录页版本切换控件可切到人教版目录", page.url)
    reporter.check(not H.errors_of(errors), "苏教版目录页无控制台错误", H.errors_of(errors))
    context.close()

    # 根目录 catalog.html：默认进入苏教版目录页（保留 ?q= 关键词）
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "catalog.html", wait_until="networkidle")
    page.wait_for_timeout(800)
    reporter.check(page.url.endswith("/sujiao/catalog.html"), "根目录 catalog.html 默认跳转到苏教版目录页", page.url)
    reporter.check_equal(page.locator(".cd-edition-button .cd-edition-current").inner_text().strip(), "苏教版", "根入口默认选中【苏教版】")
    reporter.check_equal(page.locator(".cd-card").count(), 128, "根入口默认展示苏教版 128 个知识点")
    page.goto(base + "catalog.html?q=" + urllib.parse.quote("百分数"), wait_until="networkidle")
    page.wait_for_timeout(800)
    reporter.check("/sujiao/catalog.html?q=" in page.url and "百分数" in urllib.parse.unquote(page.url), "根入口跳转保留 ?q= 关键词", page.url)
    reporter.check_equal(page.locator(".cd-search input").input_value(), "百分数", "根入口带入的关键词预填到目录页搜索框")
    reporter.check(page.locator(".cd-card").count() >= 1, "根入口带入关键词后目录页筛选出结果", str(page.locator(".cd-card").count()))
    reporter.check(not H.errors_of(errors), "根 catalog.html 默认跳转无控制台错误", H.errors_of(errors))
    context.close()

    # 目录页记住上次滚动位置：滚到中部 → 进入课程 → 返回目录 → 恢复
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    for ed, target_idx in (("renjiao", 35), ("sujiao", 50)):
        page.goto(base + f"{ed}/catalog.html", wait_until="networkidle")
        page.wait_for_timeout(500)
        card = page.locator(".cd-card").nth(target_idx)
        card.scroll_into_view_if_needed()
        page.wait_for_timeout(350)
        saved_y = page.evaluate("Math.round(window.scrollY)")
        reporter.check(saved_y > 800, f"{ed} 目录页可滚动到中部（滚动记忆测试前置）", str(saved_y))
        card.click()
        page.wait_for_timeout(600)
        reporter.check("/catalog.html" not in page.url and page.url.endswith(".html"), f"{ed} 点击目录卡片进入课程页", page.url)
        page.locator(".back-link").click()
        page.wait_for_timeout(650)
        restored_y = page.evaluate("Math.round(window.scrollY)")
        reporter.check(abs(restored_y - saved_y) <= 2, f"{ed} 目录页【返回目录】恢复上次滚动位置（{saved_y}px）", f"restored={restored_y}")
        page.goto(base + f"{ed}/catalog.html?q=" + urllib.parse.quote("百分数"), wait_until="networkidle")
        page.wait_for_timeout(600)
        q_y = page.evaluate("Math.round(window.scrollY)")
        reporter.check(q_y == 0 and page.locator(".cd-search input").input_value() == "百分数", f"{ed} 带 ?q= 从首页搜索进入目录页时不恢复旧滚动位置", f"y={q_y}")
    reporter.check(not H.errors_of(errors), "目录页滚动记忆交互无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 固定返回目录按钮 ----------------
    reporter.section("课程页固定【返回目录】：整屏滚动中始终浮动在视口左上角")
    BACK_PROBE = r"""() => {
      const back = document.querySelector('.back-link');
      const b = back.getBoundingClientRect();
      const el = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      const hit = el === back || back.contains(el);
      const screen = Array.from(document.querySelectorAll('.snap-screen')).find(sc => Math.abs(sc.getBoundingClientRect().top) < 8);
      let overlap = 0;
      if (screen) {
        for (const n of screen.querySelectorAll('*')) {
          if (!(n instanceof HTMLElement)) continue;
          const hasText = Array.from(n.childNodes).some(x => x.nodeType === 3 && x.textContent.trim().length > 0);
          if (!hasText) continue;
          const st = getComputedStyle(n);
          if (st.display === 'none' || st.visibility === 'hidden') continue;
          const r = n.getBoundingClientRect();
          if (Math.min(r.right, b.right) - Math.max(r.left, b.left) > 1 && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 1) overlap++;
        }
      }
      return { top: Math.round(b.top), left: Math.round(b.left), bottom: Math.round(b.bottom), hit, overlap };
    }"""

    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/percent-2.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(
        page.evaluate("getComputedStyle(document.querySelector('.back-link')).position"),
        "fixed",
        "【返回目录】采用 fixed 定位固定在视口",
    )
    screen_count = page.locator(".snap-screen").count()
    reporter.check(screen_count >= 3, "percent-2 具备多个整屏章节", str(screen_count))
    for idx in range(screen_count):
        page.evaluate("i => document.querySelectorAll('.snap-screen')[i].scrollIntoView({ block: 'start', behavior: 'instant' })", idx)
        page.wait_for_timeout(220)
        pos = page.evaluate(BACK_PROBE)
        reporter.check(
            pos["hit"] and 0 <= pos["top"] <= 12 and pos["bottom"] <= 56,
            f"滚到第 {idx + 1} 屏后返回按钮仍固定在视口左上角且可点击",
            pos,
        )
        reporter.check_equal(pos["overlap"], 0, f"第 {idx + 1} 屏返回按钮不与章节文字重叠")
    # 滚到中间屏后点击返回按钮，仍能回到独立目录页
    page.evaluate("() => document.querySelectorAll('.snap-screen')[1].scrollIntoView({ block: 'start', behavior: 'instant' })")
    page.wait_for_timeout(250)
    page.locator(".back-link").click()
    page.wait_for_timeout(550)
    reporter.check(page.url.endswith("/renjiao/catalog.html"), "滚到中间屏后点击【返回目录】回到独立目录页", page.url)
    reporter.check(not H.errors_of(errors), "固定返回目录按钮交互无控制台错误", H.errors_of(errors))
    context.close()

    context = H.new_context(browser, 390, 844, touch=True, mobile=True)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "sujiao/sj-num-100.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(
        page.evaluate("getComputedStyle(document.querySelector('.back-link')).position"),
        "fixed",
        "窄屏（390×844 触屏）【返回目录】同样 fixed 定位",
    )
    page.evaluate("() => document.querySelectorAll('.snap-screen')[1].scrollIntoView({ block: 'start', behavior: 'instant' })")
    page.wait_for_timeout(300)
    pos = page.evaluate(BACK_PROBE)
    reporter.check(pos["hit"] and 0 <= pos["top"] <= 12, "窄屏滚到第二屏后返回按钮仍在左上角可点击", pos)
    reporter.check_equal(pos["overlap"], 0, "窄屏第二屏返回按钮不与章节文字重叠")
    reporter.check(not H.errors_of(errors), "窄屏固定返回按钮无控制台错误", H.errors_of(errors))
    page.goto(base + "sujiao/catalog.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    mobile_cols = page.evaluate("getComputedStyle(document.querySelector('.cd-cards')).gridTemplateColumns.split(' ').filter(Boolean).length")
    reporter.check_equal(mobile_cols, 1, "手机（390×844）目录页卡片网格保持单列")
    context.close()

    # ---------------- 三关一屏一卡 ----------------
    reporter.section("三关一屏一卡：3 张题卡拆成 3 个整屏（内容树页 / 手写页 / 知识卡片页）")
    QUIZ_INFO_JS = r"""() => {
      const qs = Array.from(document.querySelectorAll('.quiz-screen'));
      return {
        quizCount: qs.length,
        cls: qs.map(q => q.className),
        snap: qs.map(q => q.classList.contains('snap-screen')),
        cards: qs.map(q => q.querySelectorAll('.challenge-card').length),
        headings: qs.map(q => q.querySelectorAll('.section-heading').length),
        hidden: qs.map(q => q.querySelector('.section-heading')?.getAttribute('aria-hidden') ?? null),
        scores: qs.map(q => q.querySelectorAll('.score-bar').length),
        steps: qs.map(q => q.querySelector('.challenge-grid')?.className || ''),
        nums: qs.map(q => q.querySelector('.section-number')?.innerText.trim() || ''),
      };
    }"""

    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/percent-2.html", wait_until="networkidle")
    page.wait_for_timeout(650)
    info = page.evaluate(QUIZ_INFO_JS)
    reporter.check_equal(info["quizCount"], 3, "三关拆成 3 个 quiz-screen 整屏")
    reporter.check(all(info["snap"]), "3 个 quiz-screen 都挂上 .snap-screen（参与整屏吸附与键盘翻页）", info["cls"])
    reporter.check_equal(info["cards"], [1, 1, 1], "每屏只包含 1 张 challenge-card")
    reporter.check_equal(info["headings"], [1, 1, 1], "每屏保留 1 个章节标题作为视觉锚点")
    reporter.check(info["hidden"][0] is None and info["hidden"][1:] == ["true", "true"], "仅首屏原章节标题可读，后两屏克隆标题 aria-hidden", info["hidden"])
    reporter.check_equal(info["scores"], [0, 0, 1], "得分条只出现在末屏")
    reporter.check(all("quiz-step-" in step for step in info["steps"]), "每屏卡片网格带 quiz-step-N 序号类", info["steps"])
    reporter.check_equal(page.locator(".lesson-section.quiz-split-section").count(), 1, "三关 section 标记 quiz-split-section")
    reporter.check_equal(info["nums"], ["3-1", "3-2", "3-3"], "三关三屏编号明确写成 03→3-1/3-2/3-3")
    width_gap = page.evaluate("""() => { const card = document.querySelector('.quiz-screen .challenge-card'); const lab = document.querySelector('.lab-grid'); return { card: Math.round(card.getBoundingClientRect().width), lab: Math.round(lab.getBoundingClientRect().width) }; }""")
    reporter.check(abs(width_gap["card"] - width_gap["lab"]) <= 2, "03 关题卡宽度与 02 关实验台一致（同为内容全宽）", width_gap)
    for idx in range(3):
        page.evaluate("i => { const q = document.querySelectorAll('.quiz-screen')[i]; window.scrollTo({ top: q.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }", idx)
        page.wait_for_timeout(280)
        visible_cards = page.evaluate("""() => Array.from(document.querySelectorAll('.challenge-card')).map((c, i) => { const r = c.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight ? i : -1; }).filter(i => i >= 0)""")
        reporter.check_equal(visible_cards, [idx], f"第 {idx + 1} 屏视口内只出现第 {idx + 1} 张题卡")
    page.evaluate("() => { const s = [...document.querySelectorAll('.snap-screen')].pop(); window.scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }")
    page.wait_for_timeout(300)
    last_vis = page.evaluate("""() => { const qs = document.querySelectorAll('.quiz-screen'); const score = qs[2].querySelector('.score-bar'); const foot = document.querySelector('.lesson-footer'); const pager = document.querySelector('.lesson-pager'); const inView = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 2; }; return { score: !!score, foot: inView(foot), pager: inView(pager) }; }""")
    reporter.check(last_vis["score"] and last_vis["foot"] and last_vis["pager"], "三关末屏保留得分条，页面最后一屏（含数学小史）内同时显示页脚与底部导航", last_vis)
    card2 = page.locator(".quiz-screen").nth(1).locator(".challenge-card")
    card2.locator(".hint-toggle").click()
    page.wait_for_timeout(300)
    reporter.check("open" in (card2.locator(".challenge-hint").get_attribute("class") or ""), "第 2 屏题卡可展开提示")
    card2.locator("input").fill("999")
    card2.locator(".check-answer").click()
    page.wait_for_timeout(320)
    reporter.check("bad" in (card2.locator(".answer-feedback").get_attribute("class") or ""), "第 2 屏题卡可判题并给出错误反馈")
    reporter.check("/ 3" in page.locator(".quiz-screen").nth(2).locator(".score-bar").inner_text(), "末屏得分条正常显示分数")
    page.evaluate("() => { const qs = document.querySelectorAll('.quiz-screen'); window.scrollTo({ top: qs[0].getBoundingClientRect().top + scrollY, behavior: 'instant' }); }")
    page.wait_for_timeout(300)
    page.keyboard.press("PageDown")
    page.wait_for_timeout(950)
    after1 = page.evaluate("() => Array.from(document.querySelectorAll('.quiz-screen')).map(q => Math.round(q.getBoundingClientRect().top)).findIndex(t => Math.abs(t) < 8)")
    reporter.check_equal(after1, 1, "PageDown 从第 1 关翻到第 2 关整屏")
    page.keyboard.press("PageDown")
    page.wait_for_timeout(950)
    after2 = page.evaluate("() => Array.from(document.querySelectorAll('.quiz-screen')).map(q => Math.round(q.getBoundingClientRect().top)).findIndex(t => Math.abs(t) < 8)")
    reporter.check_equal(after2, 2, "PageDown 再翻到第 3 关整屏")
    reporter.check(not H.errors_of(errors), "内容树页三关拆屏交互无控制台错误", H.errors_of(errors))
    context.close()

    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/percent-1.html", wait_until="networkidle")
    page.wait_for_timeout(650)
    info_h = page.evaluate(QUIZ_INFO_JS)
    reporter.check_equal(info_h["quizCount"], 3, "手写页三关同样拆成 3 个整屏")
    reporter.check_equal(info_h["cards"], [1, 1, 1], "手写页每屏只包含 1 张题卡")
    reporter.check_equal(info_h["nums"], ["2-1", "2-2", "2-3"], "手写页三关编号按原章节号写成 2-1/2-2/2-3")
    width_gap_h = page.evaluate("""() => { const card = document.querySelector('.quiz-screen .challenge-card'); const lab = document.querySelector('.lab-grid'); return { card: Math.round(card.getBoundingClientRect().width), lab: Math.round(lab.getBoundingClientRect().width) }; }""")
    reporter.check(abs(width_gap_h["card"] - width_gap_h["lab"]) <= 2, "手写页三关题卡与实验台同宽", width_gap_h)
    reporter.check(all(info_h["snap"]), "手写页 3 个 quiz-screen 都参与吸附", info_h["cls"])
    card2 = page.locator(".quiz-screen").nth(1).locator(".challenge-card")
    page.evaluate("() => { const q = document.querySelectorAll('.quiz-screen')[1]; window.scrollTo({ top: q.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }")
    page.wait_for_timeout(300)
    card2.locator("input").fill("999")
    card2.locator(".check-answer").click()
    page.wait_for_timeout(380)
    reporter.check("bad" in (card2.locator(".answer-feedback").get_attribute("class") or ""), "手写页第 2 屏题卡判题反馈正常（React 状态）")
    reporter.check("本页得分" in page.locator(".quiz-screen").nth(2).locator(".score-bar").inner_text(), "手写页末屏保留得分条")
    page.goto(base + "renjiao/ratio.html", wait_until="networkidle")
    page.wait_for_timeout(650)
    reporter.check_equal(page.locator(".challenge-grid .knowledge-card").count(), 3, "知识卡片区（knowledge-card）保持 3 张同屏，不被拆成整屏")
    reporter.check_equal(page.locator(".quiz-screen").count(), 3, "含知识卡片区的页面三关仍拆成 3 屏")
    reporter.check_equal(page.locator(".challenge-grid .challenge-card").count(), 3, "含知识卡片区的页面三关卡片仍为 3 张")
    reporter.check(not H.errors_of(errors), "手写页三关拆屏与知识卡片页无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 第一屏描述：多行短句 + 规则修正 ----------------
    reporter.section("第一屏描述：长句拆成多行短句，修正不完整的运算规则与串题描述")
    ctx_lead = H.new_context(browser, 1440, 900)
    page = ctx_lead.new_page()
    errs_lead = H.attach_error_collectors(page)

    def lead_lines(path: str) -> list[str]:
        page.goto(base + path, wait_until="networkidle")
        page.wait_for_timeout(550)
        return page.evaluate("() => { const el = document.querySelector('.lesson-lead'); return el ? el.innerText.split('\\n').map(s => s.trim()).filter(Boolean) : []; }")

    RULES = [
        "1、有括号时，先算括号里的内容；",
        "2、没有括号时，先算乘法、除法，再算加法、减法；",
        "3、只有同一级运算时，从左往右依次计算。",
    ]
    for path in ("renjiao/mixed-ops-2.html", "sujiao/sj-mixed-ops-2.html", "sujiao/sj-mixed-ops-2-2.html"):
        lines = lead_lines(path)
        reporter.check_equal(lines, RULES, f"{path} 三行运算顺序规则完整准确（含括号规则）")
    page.goto(base + "sujiao/sj-mixed-ops-2.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    ws = page.evaluate("getComputedStyle(document.querySelector('.lesson-lead')).whiteSpace")
    reporter.check_equal(ws, "pre-line", "第一屏描述 white-space:pre-line 让换行生效")

    lines = lead_lines("renjiao/four-operations.html")
    reporter.check(lines[:3] == RULES and len(lines) == 4, "四则运算页同样采用三行规则 + 每算一步说明", str(lines))
    lines = lead_lines("sujiao/sj-triangle.html")
    reporter.check(len(lines) == 3 and "按角分" in lines[0] and "按边分" in lines[1] and "180°" in lines[2], "三角形页描述补齐按角分类与内角和 180°", str(lines))
    lines = lead_lines("sujiao/sj-date-calendar.html")
    reporter.check(len(lines) >= 3 and any("24" in l for l in lines) and not any("31天" in l or "31 天" in l for l in lines), "一天的时间页描述改为 24 时记时法（不再写年月日）", str(lines))
    lines = lead_lines("sujiao/sj-dec-div.html")
    reporter.check(len(lines) >= 2 and any("小数除以整数" in l for l in lines) and any("小数点" in l for l in lines), "小数除以整数页描述不再写除数是小数", str(lines))
    lines = lead_lines("sujiao/sj-cuboid-3.html")
    reporter.check(len(lines) >= 3 and any("涂上颜色" in l for l in lines) and any("小正方体" in l for l in lines), "表面涂色的正方体页描述不再复述普通长方体体积", str(lines))
    lines = lead_lines("renjiao/percent-1.html")
    reporter.check(len(lines) >= 3 and page.evaluate("getComputedStyle(document.querySelector('.lesson-lead')).whiteSpace") == "pre-line", "手写页第一屏描述同样分多行（React 字符串换行）", str(lines))
    reporter.check(not H.errors_of(errs_lead), "第一屏描述检查过程无控制台错误", H.errors_of(errs_lead))
    ctx_lead.close()

    # ---------------- 数学小史整屏 ----------------
    reporter.section("数学小史整屏：多屏历史背景（内容页/手写页注入、维基共享资源历史图片、末屏含页脚与导航）")
    ctx_hist = H.new_context(browser, 1440, 900)
    page = ctx_hist.new_page()
    errs_hist = H.attach_error_collectors(page)
    HIST_JS = r"""() => {
      const secs = Array.from(document.querySelectorAll('.history-section'));
      if (!secs.length) return { has: false };
      const screens = Array.from(document.querySelectorAll('.snap-screen'));
      const snap = secs.every(s => s.classList.contains('snap-screen'));
      const last = screens[screens.length - 1] === secs[secs.length - 1];
      const lastHistory = secs[secs.length - 1];
      const next = lastHistory ? lastHistory.nextElementSibling : null;
      const practiceAfter = !!next && next.classList.contains('practice-section') && next.classList.contains('snap-screen');
      const read = s => ({
        kicker: s.querySelector('.history-kicker')?.innerText.trim(),
        part: s.querySelector('.history-part')?.innerText.trim() || '',
        title: s.querySelector('.history-title')?.innerText.trim(),
        paras: Array.from(s.querySelectorAll('.history-text')).map(p => p.innerText.trim()),
        imgs: s.querySelectorAll('img.history-photo').length,
        imgSrc: s.querySelector('img.history-photo')?.getAttribute('src'),
        imgAlt: s.querySelector('img.history-photo')?.getAttribute('alt'),
        imgLoaded: (() => { const img = s.querySelector('img.history-photo'); return !!img && img.complete && img.naturalWidth > 0; })(),
        credit: s.querySelector('.history-credit')?.innerText.trim(),
        caption: s.querySelector('figcaption')?.innerText.trim(),
        source: s.querySelector('.history-source')?.innerText.trim(),
      });
      const first = read(secs[0]);
      return { has: true, count: secs.length, snap, last, practiceAfter, part: first.part, screens: secs.map(read), ...first };
    }"""

    page.goto(base + "sujiao/sj-mixed-ops-2.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    hist = page.evaluate(HIST_JS)
    reporter.check(hist.get("has") and hist.get("snap") and hist.get("practiceAfter") and hist.get("count") == 1, "sj-mixed-ops-2 末尾增补数学小史整屏（单屏吸附，其后紧接综合练习）", str({k: hist.get(k) for k in ("has", "count", "snap", "practiceAfter")}))
    reporter.check_equal(hist.get("kicker"), "数学小史", "小史屏带『数学小史』标签")
    reporter.check_equal(hist.get("title"), "圆括号是怎么来的？", "括号主题标题")
    paras = hist.get("paras", [])
    reporter.check(len(paras) == 5 and all(len(p) <= 52 for p in paras), "正文拆成 5 段短段落（每段 ≤52 字）", str([len(p) for p in paras]))
    joined = " ".join(paras)
    reporter.check("1544" in joined and "1556" in joined and "塔尔塔利亚" in joined, "括号历史含 1544 年施蒂费尔、1556 年塔尔塔利亚等关键事实", joined[:80])
    reporter.check("先算括号" in joined, "小史说明圆括号用来表示先算括号里面")
    reporter.check_equal(hist.get("imgs"), 1, "小史屏含 1 张维基共享资源历史图片（本地 assets/history/）")
    reporter.check_equal(hist.get("imgSrc"), "../assets/history/parentheses.jpg", "括号小史使用本地化的塔尔塔利亚肖像 parentheses.jpg")
    reporter.check_equal(hist.get("imgAlt"), "尼科洛·塔尔塔利亚肖像版画", "历史图片带中文 alt 描述")
    reporter.check(hist.get("imgLoaded"), "历史图片实际加载成功（naturalWidth > 0）")
    reporter.check("Rijksmuseum" in (hist.get("credit") or "") and "CC0" in (hist.get("credit") or ""), "历史图片显示作者与许可署名", str(hist.get("credit")))
    reporter.check(bool(hist.get("caption")) and "维基百科" in (hist.get("source") or ""), "插图有图注且正文标注维基百科资料来源", str(hist.get("source")))
    reporter.check(page.locator(".history-section").count() == 1 and page.locator(".history-part").count() == 0 and "括号家族" not in page.locator("main").inner_text(), "括号主题精简为 1 屏：不再出现超纲的括号家族第二屏与进度标签")
    page.evaluate("() => { const s = [...document.querySelectorAll('.practice-section')].pop(); window.scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }")
    page.wait_for_timeout(350)
    foot_fit = page.evaluate("""() => { const inView = sel => { const els = [...document.querySelectorAll(sel)]; if (!els.length) return false; const el = els[els.length - 1]; const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 2; }; return { foot: inView('.lesson-footer'), pager: inView('.lesson-pager'), practice: inView('.practice-section'), history: inView('.history-section') }; }""")
    reporter.check(foot_fit["practice"] and foot_fit["foot"] and foot_fit["pager"] and not foot_fit["history"], "页脚与底部上一课/下一课挂在最后一屏（综合练习末屏），小史屏不再承担收尾", foot_fit)

    page.goto(base + "renjiao/mixed-ops-2.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    reporter.check_equal(page.locator(".history-section").count(), 0, "去重校验：人教版混合运算页不再重复出现同一括号小史")
    page.goto(base + "sujiao/sj-circle.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    reporter.check_equal(page.locator(".history-title").first.inner_text().strip(), "圆周率 π 的千年探索", "圆页小史第一屏标题为圆周率千年探索")
    reporter.check_equal(page.locator(".history-title").count(), 2, "圆页小史拆成 2 屏（阿基米德/刘徽 + 祖冲之）")
    reporter.check_equal(page.locator(".history-title").nth(1).inner_text().strip(), "祖冲之与圆周率", "圆页小史第二屏标题为祖冲之与圆周率")
    reporter.check_equal(page.locator(".history-part").count(), 2, "多屏小史每屏都带进度标签")
    reporter.check(
        page.locator(".history-part").first.inner_text().strip() == "第 1 / 2 屏" and page.locator(".history-part").nth(1).inner_text().strip() == "第 2 / 2 屏",
        "多屏小史显示『第 1 / 2 屏』『第 2 / 2 屏』进度标签",
        page.locator(".history-part").all_inner_texts(),
    )
    reporter.check("祖冲之" in page.locator(".history-section").last.inner_text() and page.locator(".history-section img.history-photo").count() == 2, "圆周率第二屏讲祖冲之，两屏各配 1 张图")
    reporter.check(
        page.locator(".history-section img.history-photo").first.get_attribute("src") == "../assets/history/circle.jpg"
        and page.locator(".history-section img.history-photo").nth(1).get_attribute("src") == "../assets/history/circle-2.jpg",
        "圆周率两屏分别使用 circle.jpg 与 circle-2.jpg",
    )
    page.goto(base + "sujiao/sj-num-1to5.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    reporter.check_equal(page.locator(".history-title").first.inner_text().strip(), "数字 0 是谁想出来的？", "手写页 sj-num-1to5 同样挂载小史（0 的来历）")
    reporter.check_equal(page.locator(".history-section.snap-screen").count(), 2, "手写页小史 2 屏都进入整屏吸附")
    reporter.check(page.locator(".history-section img.history-photo").count() == 2 and "公有领域" in (page.locator(".history-credit").first.inner_text() or ""), "手写页小史同样渲染历史图片与许可署名")
    page.goto(base + "sujiao/sj-gram-kg.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    reporter.check_equal(page.locator(".history-title").first.inner_text().strip(), "称大象的故事：曹冲称象", "曹冲称象小史标题保持不变")
    kg_hist = page.evaluate("""() => {
      const sec = document.querySelector('.history-section');
      const img = sec ? sec.querySelector('img.history-photo') : null;
      return {
        src: img ? img.getAttribute('src') : '',
        alt: img ? img.getAttribute('alt') : '',
        loaded: !!img && img.complete && img.naturalWidth > 0,
        credit: sec ? (sec.querySelector('.history-credit')?.innerText || '') : '',
        caption: sec ? (sec.querySelector('figcaption')?.innerText || '') : '',
      };
    }""")
    reporter.check(
        kg_hist["src"] == "../assets/history/measurement.jpg" and kg_hist["loaded"] and "亚洲象" in kg_hist["alt"] and "Basile Morin" in kg_hist["credit"] and "曹冲" in kg_hist["caption"] and "大象" in kg_hist["caption"],
        "图文相符：曹冲称象配图换成水中亚洲象（不再用 19 世纪黄铜天平），alt/署名/图注与图片一致",
        str(kg_hist),
    )
    page.goto(base + "sujiao/sj-position-dir-2.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    pos_hist = page.evaluate("""() => {
      const secs = [...document.querySelectorAll('.history-section')];
      return secs.map(sec => {
        const img = sec.querySelector('img.history-photo');
        return { title: sec.querySelector('.history-title')?.innerText.trim(), src: img?.getAttribute('src'), alt: img?.getAttribute('alt'), loaded: !!img && img.complete && img.naturalWidth > 0, credit: sec.querySelector('.history-credit')?.innerText || '', caption: sec.querySelector('figcaption')?.innerText || '' };
      });
    }""")
    reporter.check(
        len(pos_hist) == 2 and pos_hist[1]["title"] == "没有坐标时，人们怎样辨认方向？" and pos_hist[1]["src"] == "../assets/history/coordinates-2.jpg" and pos_hist[1]["loaded"] and "司南" in pos_hist[1]["alt"] and "Relammik" in pos_hist[1]["credit"] and "司南" in pos_hist[1]["caption"],
        "图文相符：辨认方向配图换成司南模型（不再用现代指南针），alt/署名/图注与图片一致",
        str(pos_hist[1] if len(pos_hist) > 1 else pos_hist),
    )
    page.goto(base + "sujiao/sj-frac-intro.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    frac_first = page.evaluate("""() => { const sec = document.querySelector('.history-section'); return { caption: sec ? sec.querySelector('figcaption')?.innerText.trim() : '', alt: sec ? sec.querySelector('img.history-photo')?.getAttribute('alt') : '' }; }""")
    reporter.check("莱因德纸草书" in frac_first["caption"] and "圆" not in frac_first["caption"], "图文相符：分数第一屏图注改为描述《莱因德纸草书》，不再描述图中不存在的等分圆", str(frac_first))
    page.goto(base + "sujiao/sj-decimal-meaning.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    reporter.check_equal(page.locator(".history-title").count(), 1, "小数的意义和性质页挂载单屏小史（小数来历）")
    reporter.check_equal(page.locator(".history-title").first.inner_text().strip(), "小数是怎样写出来的？", "小数主题标题")
    reporter.check(
        "decimal.jpg" in (page.locator(".history-section img.history-photo").first.get_attribute("src") or "")
        and page.evaluate("() => { const i = document.querySelector('.history-section img.history-photo'); return !!i && i.complete && i.naturalWidth > 0; }"),
        "小数主题使用本地化的斯蒂文肖像 decimal.jpg 且加载成功",
    )
    page.goto(base + "sujiao/sj-mult-one-digit-2.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    reporter.check_equal(page.locator(".history-title").count(), 2, "两、三位数乘一位数页挂载 2 屏小史（九九表 + 纳皮尔筹）")
    reporter.check_equal(page.locator(".history-title").nth(1).inner_text().strip(), "纳皮尔筹怎样帮人做乘法？", "乘法小史第二屏为纳皮尔筹")
    page.goto(base + "sujiao/sj-motion-1.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    reporter.check_equal(page.locator(".history-title").count(), 2, "图形的运动页挂载 2 屏小史（对称 + 密铺）")
    reporter.check_equal(page.locator(".history-title").nth(1).inner_text().strip(), "瓷砖为什么要摆成密铺？", "对称小史第二屏讲瓷砖密铺")
    page.goto(base + "renjiao/observe-1.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    reporter.check_equal(page.locator(".history-section").count(), 0, "未配置小史条目的页面不渲染空屏")
    reporter.check(not H.errors_of(errs_hist), "数学小史整屏无控制台错误", H.errors_of(errs_hist))
    ctx_hist.close()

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

    # ---------------- 视觉一致性：等宽网格 / 同排控件尺寸 ----------------
    reporter.section("视觉一致性：等宽控件与运算符号按钮尺寸一致（桌面 1440 + 手机 390）")

    def _box_metrics(pg: Any, selector: str) -> list[dict[str, float]]:
        return pg.evaluate(
            """(sel) => [...document.querySelectorAll(sel)].filter(el => {
                 const cs = getComputedStyle(el);
                 if (cs.display === 'none' || cs.visibility === 'hidden') return false;
                 const r = el.getBoundingClientRect();
                 return r.width > 1 && r.height > 1;
               }).map(el => {
                 const r = el.getBoundingClientRect();
                 const cs = getComputedStyle(el);
                 return { w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, r: parseFloat(cs.borderTopLeftRadius) || 0 };
               })""",
            selector,
        )

    def _spread(items: list[dict[str, float]], key: str) -> float:
        if len(items) < 2:
            return 0.0
        return max(item[key] for item in items) - min(item[key] for item in items)

    ctx_box = H.new_context(browser, 1440, 900)
    page = ctx_box.new_page()
    errs_box = H.attach_error_collectors(page)
    page.goto(base + "sujiao/sj-mixed-ops-2.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    paren_btns = _box_metrics(page, ".parentheses-workbench button")
    reporter.check(
        len(paren_btns) == 2 and _spread(paren_btns, "h") <= 1 and _spread(paren_btns, "w") <= 1 and all(abs(b["w"] - b["h"]) <= 1 for b in paren_btns),
        "括号工作台运算符按钮 ＋ / × 为等宽等高方框",
        str(paren_btns),
    )
    order_tokens = _box_metrics(page, ".order-track .expression-token")
    reporter.check(
        len(order_tokens) == 5 and _spread(order_tokens, "h") <= 1 and _spread(order_tokens, "r") <= 1,
        "算式符号按钮与数字格等高且圆角一致（无全角符号撑高）",
        str(order_tokens),
    )
    page.goto(base + "sujiao/sj-shapes-compose.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    compose_tools = _box_metrics(page, ".sj-compose-tools button")
    reporter.check(
        len(compose_tools) == 4 and _spread(compose_tools, "h") <= 1 and all(t["h"] <= 54 for t in compose_tools),
        "图形拼组工具栏 4 个按钮等高且文字不竖排折行",
        str(compose_tools),
    )
    page.goto(base + "games/make-24.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    go_btn = page.evaluate(
        """() => {
          const el = document.getElementById('btn-go');
          if (!el) return null;
          const r = el.getBoundingClientRect();
          const c = getComputedStyle(el);
          return { w: Math.round(r.width), h: Math.round(r.height), r: parseFloat(c.borderTopLeftRadius) || 0, weight: parseInt(c.fontWeight, 10) || 0 };
        }"""
    )
    reporter.check(
        bool(go_btn) and go_btn["w"] >= 64 and 44 <= go_btn["h"] <= 56 and go_btn["r"] >= 12 and go_btn["weight"] >= 700,
        "凑 24 点『检查』按钮有内边距与圆角（未被默认按钮样式压成细窄方框）",
        str(go_btn),
    )
    reporter.check(not H.errors_of(errs_box), "视觉一致性桌面检查无控制台错误", H.errors_of(errs_box))
    ctx_box.close()

    ctx_m = H.new_context(browser, 390, 844, touch=True, mobile=True)
    page = ctx_m.new_page()
    errs_m = H.attach_error_collectors(page)
    page.goto(base + "sujiao/sj-mixed-ops-2.html", wait_until="networkidle")
    page.wait_for_timeout(550)
    paren_m = _box_metrics(page, ".parentheses-workbench button")
    reporter.check(
        len(paren_m) == 2 and _spread(paren_m, "h") <= 1 and _spread(paren_m, "w") <= 1 and all(abs(b["w"] - b["h"]) <= 1 for b in paren_m),
        "手机 390：括号工作台运算符按钮等宽等高",
        str(paren_m),
    )
    order_m = _box_metrics(page, ".order-track .expression-token")
    reporter.check(len(order_m) == 5 and _spread(order_m, "h") <= 1, "手机 390：算式符号按钮与数字格等高", str(order_m))
    page.goto(base + "sujiao/sj-factor-multiple-2.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    hundred = _box_metrics(page, ".hundred-chart button")
    reporter.check(len(hundred) >= 100 and _spread(hundred, "w") <= 1, "手机 390：百数表 10 列格子等宽（10/100 不撑宽列）", str(hundred[:3]))
    stat_cards = _box_metrics(page, ".stat-strip > div")
    reporter.check(len(stat_cards) >= 3 and len(stat_cards) % 3 == 0 and _spread(stat_cards, "w") <= 1, "手机 390：统计条卡片等宽（每组 3 张）", str(stat_cards[:3]))
    page.goto(base + "renjiao/mult-2.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    multi_cells = _box_metrics(page, ".mini-times-table > *")
    reporter.check(len(multi_cells) >= 100 and _spread(multi_cells, "w") <= 1, "手机 390：九九乘法表 10 列格子等宽", str(multi_cells[:3]))
    page.goto(base + "sujiao/sj-addsub-100b.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    vgrid_results = _box_metrics(page, ".vertical-grid .digit.result")
    vgrid_action = _box_metrics(page, ".vertical-action")
    reporter.check(
        len(vgrid_results) == 2 and _spread(vgrid_results, "h") <= 1 and len(vgrid_action) == 1 and vgrid_action[0]["h"] <= 44,
        "手机 390：竖式『算个位』按钮单行显示，结果格与 ? 格等高",
        f"{vgrid_results} {vgrid_action}",
    )
    page.goto(base + "sujiao/sj-num-10000-2.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    digit_btns = _box_metrics(page, ".digit-controls button")
    reporter.check(len(digit_btns) == 8 and _spread(digit_btns, "w") <= 1, "手机 390：数位加减 − / ＋ 按钮等宽", str(digit_btns[:2]))
    page.goto(base + "renjiao/times-meaning.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    seg_btns = _box_metrics(page, ".segment-track button")
    reporter.check(len(seg_btns) >= 2 and _spread(seg_btns, "h") <= 1, "手机 390：倍数条『3』与『＋一份』按钮等高", str(seg_btns[:3]))
    page.goto(base + "renjiao/num-100.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    bundle_btns = _box_metrics(page, ".bundle-grid button")
    reporter.check(len(bundle_btns) >= 2 and _spread(bundle_btns, "h") <= 1, "手机 390：小棒捆绑格与『放一捆』格子等高", str(bundle_btns[:3]))
    reporter.check(not H.errors_of(errs_m), "视觉一致性手机检查无控制台错误", H.errors_of(errs_m))
    ctx_m.close()

    # ---------------- 苏教版三年级上册：交互增强（拖拽投放 / 拖动倍数条 / 落点反馈） ----------------
    reporter.section("苏教版三年级上册交互增强：拖拽月份/砝码/调查卡/运算符/倍数条，保留点击流程")

    def _mouse_drag(pg: Any, source_sel: str, target_sel: str | None = None, dx: float = 0.0, dy: float = 0.0) -> None:
        src = pg.locator(source_sel).first
        src.scroll_into_view_if_needed()
        pg.wait_for_timeout(200)
        box = src.bounding_box()
        assert box is not None
        sx, sy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
        if target_sel:
            tgt = pg.locator(target_sel).first
            tbox = tgt.bounding_box()
            assert tbox is not None
            tx, ty = tbox["x"] + tbox["width"] / 2, tbox["y"] + tbox["height"] / 2
        else:
            tx, ty = sx + dx, sy + dy
        pg.mouse.move(sx, sy)
        pg.mouse.down()
        for i in range(1, 13):
            pg.mouse.move(sx + (tx - sx) * i / 12, sy + (ty - sy) * i / 12)
            pg.wait_for_timeout(12)
        pg.mouse.up()
        pg.wait_for_timeout(260)

    ctx_g3 = H.new_context(browser, 1440, 900)
    page = ctx_g3.new_page()
    errs_g3 = H.attach_error_collectors(page)

    page.goto(base + "sujiao/sj-date-calendar.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    _mouse_drag(page, '[data-month="1"]', '[data-month-bin="big"]')
    reporter.check_equal(page.locator(".month-card.placed").count(), 1, "拖拽月份卡投放：1月拖进31天盒成功归类")
    reporter.check_equal(page.locator("#stageLabel").inner_text().strip(), "已整理 1 / 12", "拖拽月份卡后整理进度更新为 1 / 12")
    reporter.check(page.locator(".drag-ghost, .drop-ready, .drop-hover").count() == 0 and page.evaluate("!document.documentElement.classList.contains('is-drag-placing')"), "拖拽结束后拖影与投放高亮清理干净")
    _mouse_drag(page, '[data-month="4"]', '[data-month-bin="feb"]')
    reporter.check("不属于该天数盒" in page.locator("#stageMessage").inner_text() and page.locator(".month-card.placed").count() == 1, "拖到错误天数盒：保留提示且不误归类")
    page.locator('[data-month="2"]').click()
    page.wait_for_timeout(150)
    page.locator('[data-month-bin="feb"]').click()
    page.wait_for_timeout(200)
    reporter.check_equal(page.locator(".month-card.placed").count(), 2, "点击流程保留：点2月再点二月盒同样归类")

    # ---------- 互动反馈增强：三态提示 / 就近气泡 / 完成庆祝 / 音效开关（sj-date-calendar 为样板页） ----------
    page.locator("#resetLab").click()
    page.wait_for_timeout(200)
    fb_initial = page.evaluate("""() => {
      const el = document.getElementById('stageMessage');
      const before = getComputedStyle(el, '::before');
      const toggle = document.querySelector('.lesson-sound-toggle');
      return { role: el.getAttribute('role'), live: el.getAttribute('aria-live'), atomic: el.getAttribute('aria-atomic'),
        kind: el.dataset.feedbackKind, cls: el.className, icon: before.content, text: el.textContent.trim(),
        toggle: !!toggle, togglePressed: toggle ? toggle.getAttribute('aria-pressed') : null };
    }""")
    reporter.check(fb_initial["role"] == "status" and fb_initial["live"] == "polite" and fb_initial["atomic"] == "true",
                   "互动反馈无障碍：stage-message 带 role=status / aria-live=polite / aria-atomic", str(fb_initial))
    reporter.check(fb_initial["kind"] == "info" and "is-info" in fb_initial["cls"] and "?" in fb_initial["icon"],
                   "互动反馈三态：重置后为引导态 is-info 并显示 ? 徽标", str(fb_initial))
    reporter.check(fb_initial["toggle"] and fb_initial["togglePressed"] == "false", "互动音效：右下角出现开启状态的静音开关", str(fb_initial))

    page.locator('[data-month="1"]').click()
    page.wait_for_timeout(280)
    fb_select = page.evaluate("""() => {
      const el = document.getElementById('stageMessage');
      const b = document.querySelector('.stage-bubble');
      const card = document.querySelector('[data-month="1"]');
      const br = b ? b.getBoundingClientRect() : null, cr = card ? card.getBoundingClientRect() : null;
      return { kind: el.dataset.feedbackKind, text: el.textContent.trim(),
        bubble: b ? { cls: b.className, text: b.textContent.trim(), pe: getComputedStyle(b).pointerEvents,
          bottom: br.bottom, cx: br.left + br.width / 2, top: br.top } : null,
        card: cr ? { top: cr.top, cx: cr.left + cr.width / 2 } : null };
    }""")
    reporter.check(fb_select["kind"] == "info" and fb_select["text"] == "请选择1月对应的天数盒。", "选中月份卡：提示为引导态并更新文案", str(fb_select))
    fb_sel_bubble, fb_sel_card = fb_select["bubble"], fb_select["card"]
    reporter.check(fb_sel_bubble is not None and "is-info" in fb_sel_bubble["cls"] and "is-in" in fb_sel_bubble["cls"]
                   and fb_sel_bubble["text"] == fb_select["text"] and fb_sel_bubble["pe"] == "none",
                   "就近气泡：选中月份卡后弹出引导气泡且不拦截点击", str(fb_sel_bubble))
    reporter.check(fb_sel_bubble is not None and fb_sel_card is not None
                   and abs(fb_sel_bubble["cx"] - fb_sel_card["cx"]) <= 30 and fb_sel_bubble["bottom"] <= fb_sel_card["top"] + 2,
                   "就近气泡锚定月份卡：水平居中对齐、位于卡片上方", f"{fb_sel_bubble} {fb_sel_card}")

    page.locator('[data-month-bin="feb"]').click()
    page.wait_for_timeout(140)
    fb_bad = page.evaluate("""() => {
      const el = document.getElementById('stageMessage');
      const bin = document.querySelector('[data-month-bin="feb"]');
      const b = document.querySelector('.stage-bubble');
      const before = getComputedStyle(el, '::before');
      const br = b ? b.getBoundingClientRect() : null;
      return { kind: el.dataset.feedbackKind, cls: el.className, text: el.textContent.trim(), icon: before.content,
        binCls: bin.className, binAnim: getComputedStyle(bin).animationName, binTop: bin.getBoundingClientRect().top,
        bubble: br ? { cls: b.className, text: b.textContent.trim(), bottom: br.bottom } : null,
        placed: document.querySelectorAll('.month-card.placed').length };
    }""")
    reporter.check(fb_bad["kind"] == "bad" and "is-bad" in fb_bad["cls"] and "不属于该天数盒" in fb_bad["text"] and "✕" in fb_bad["icon"],
                   "错误反馈：stage-message 切到错误态 is-bad 并显示 ✕ 徽标", str({k: fb_bad[k] for k in ("kind", "cls", "text", "icon")}))
    reporter.check("stage-shake" in fb_bad["binCls"] and fb_bad["binAnim"] == "stageShake" and fb_bad["placed"] == 0,
                   "错误反馈：被点错的天数盒抖动（stageShake）且不误归类", str({k: fb_bad[k] for k in ("binCls", "binAnim", "placed")}))
    reporter.check(fb_bad["bubble"] is not None and "is-bad" in fb_bad["bubble"]["cls"] and fb_bad["bubble"]["bottom"] <= fb_bad["binTop"] + 2,
                   "错误反馈：红色气泡紧贴错误天数盒上方弹出", str(fb_bad["bubble"]))

    page.locator('[data-month-bin="big"]').click()
    page.wait_for_timeout(240)
    fb_after_ok = page.evaluate("""() => { const el = document.getElementById('stageMessage'); return { kind: el.dataset.feedbackKind, cls: el.className, text: el.textContent.trim(), placed: document.querySelectorAll('.month-card.placed').length }; }""")
    reporter.check(fb_after_ok["placed"] == 1 and fb_after_ok["kind"] == "info" and "is-bad" not in fb_after_ok["cls"],
                   "放对月份：回到引导态且错误样式清除", str(fb_after_ok))

    rest = {2: "feb", 3: "big", 4: "small", 5: "big", 6: "small", 7: "big", 8: "big", 9: "small", 10: "big", 11: "small", 12: "big"}
    for month, key in rest.items():
        page.locator('[data-month="%d"]' % month).click()
        page.wait_for_timeout(40)
        page.locator('[data-month-bin="%s"]' % key).click()
        page.wait_for_timeout(60)
    page.wait_for_timeout(280)
    fb_done = page.evaluate("""() => {
      const el = document.getElementById('stageMessage');
      const stage = document.querySelector('.lab-stage');
      const banner = document.querySelector('.stage-celebrate');
      const stat = document.querySelector('.stat-strip > div');
      return { kind: el.dataset.feedbackKind, cls: el.className, text: el.textContent.trim(),
        stageCls: stage ? stage.className : '', banner: banner ? banner.textContent.trim() : null,
        bannerAnim: banner ? getComputedStyle(banner).animationName : null,
        statAnim: stat ? getComputedStyle(stat).animationName : null,
        bubble: document.querySelectorAll('.stage-bubble').length,
        stats: ['bigStat', 'smallStat', 'febStat'].map(id => document.getElementById(id).textContent.trim()) };
    }""")
    reporter.check(fb_done["kind"] == "ok" and "is-ok" in fb_done["cls"] and "全部归位" in fb_done["text"],
                   "12 个月全部归位：stage-message 切到成功态 is-ok", str({k: fb_done[k] for k in ("kind", "cls", "text")}))
    reporter.check("is-complete" in fb_done["stageCls"] and fb_done["banner"] == "全部归位！7 个大月 · 4 个小月 · 二月" and fb_done["bannerAnim"] == "stageCelebrate",
                   "完成庆祝：舞台边缘亮起并弹出中央横幅（stageCelebrate）", str({k: fb_done[k] for k in ("stageCls", "banner", "bannerAnim")}))
    reporter.check(fb_done["stats"] == ["7", "4", "1个月"] and fb_done["statAnim"] == "stagePop" and fb_done["bubble"] == 0,
                   "完成庆祝：三块统计弹跳、不残留引导气泡", str(fb_done))

    page.locator(".lesson-sound-toggle").click()
    page.wait_for_timeout(90)
    snd_off = page.evaluate("() => ({ pressed: document.querySelector('.lesson-sound-toggle').getAttribute('aria-pressed'), stored: localStorage.getItem('math-viz:lesson-sound'), label: document.querySelector('.lesson-sound-toggle').getAttribute('aria-label') })")
    reporter.check(snd_off["pressed"] == "true" and snd_off["stored"] == "off" and "打开" in snd_off["label"],
                   "静音开关：点击后 aria-pressed=true 并写入 localStorage", str(snd_off))
    page.locator(".lesson-sound-toggle").click()
    page.wait_for_timeout(90)
    snd_on = page.evaluate("() => ({ pressed: document.querySelector('.lesson-sound-toggle').getAttribute('aria-pressed'), stored: localStorage.getItem('math-viz:lesson-sound') })")
    reporter.check(snd_on["pressed"] == "false" and snd_on["stored"] == "on", "静音开关：再次点击恢复音效并写入 on", str(snd_on))

    page.locator("#resetLab").click()
    page.wait_for_timeout(260)
    fb_reset = page.evaluate("""() => { const el = document.getElementById('stageMessage'); const stage = document.querySelector('.lab-stage'); return { kind: el.dataset.feedbackKind, text: el.textContent.trim(), stageCls: stage ? stage.className : '', banner: document.querySelectorAll('.stage-celebrate').length, placed: document.querySelectorAll('.month-card.placed').length }; }""")
    reporter.check(fb_reset["kind"] == "info" and "is-complete" not in fb_reset["stageCls"] and fb_reset["banner"] == 0 and fb_reset["placed"] == 0,
                   "重新整理：舞台完成态、庆祝横幅与统计全部复位", str(fb_reset))

    page.goto(base + "sujiao/sj-date-calendar-2.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    sib = page.evaluate("() => ({ role: document.getElementById('stageMessage')?.getAttribute('role'), live: document.getElementById('stageMessage')?.getAttribute('aria-live'), toggle: !!document.querySelector('.lesson-sound-toggle'), kind: document.getElementById('stageMessage')?.dataset.feedbackKind })")
    page.locator('[data-month="1"]').click()
    page.wait_for_timeout(260)
    sib_bubble = page.locator(".stage-bubble.is-info.is-in").count()
    reporter.check(sib["role"] == "status" and sib["live"] == "polite" and sib["toggle"] and sib["kind"] == "info" and sib_bubble == 1,
                   "姊妹页《年、月、日的秘密》：同样的无障碍 / 音效开关 / 就近气泡生效", str(sib))

    page.goto(base + "sujiao/sj-gram-kg.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    _mouse_drag(page, '[data-add-weight="0"]', "#weightPan")
    reporter.check_equal(page.locator("#gramStat").inner_text().strip(), "1000 g", "拖1kg砝码进秤盘：右盘读数变为 1000 g")
    _mouse_drag(page, "#weightPan .weight-chip", "#weightRack")
    reporter.check_equal(page.locator("#gramStat").inner_text().strip(), "0 g", "从秤盘把砝码拖回砝码架：读数回到 0 g")
    page.locator('[data-add-weight="1"]').click()
    page.wait_for_timeout(200)
    reporter.check_equal(page.locator("#gramStat").inner_text().strip(), "500 g", "点击流程保留：点500g砝码同样上秤")
    reporter.check(page.locator(".drag-ghost, .drop-ready, .drop-hover").count() == 0, "砝码拖拽后拖影与高亮清理干净")

    page.goto(base + "sujiao/sj-data-collect.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    _mouse_drag(page, '[data-record="0"]', '[data-tally-bin="cat"]')
    reporter.check_equal(page.locator("#stageLabel").inner_text().strip(), "已记录 1 / 10", "拖拽调查卡进统计栏：已记录 1 / 10")
    page.locator('[data-record="1"]').click()
    page.wait_for_timeout(150)
    page.locator('[data-tally-bin="dog"]').click()
    page.wait_for_timeout(200)
    reporter.check_equal(page.locator("#stageLabel").inner_text().strip(), "已记录 2 / 10", "点击流程保留：点调查卡再点栏目同样记录")
    reporter.check(page.locator(".drag-ghost, .drop-ready, .drop-hover").count() == 0, "调查卡拖拽后拖影与高亮清理干净")

    page.goto(base + "sujiao/sj-data-collect-2.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    _mouse_drag(page, '[data-record="2"]', '[data-tally-bin="cat"]')
    reporter.check_equal(page.locator("#stageLabel").inner_text().strip(), "已记录 1 / 10", "《了解你的好朋友》同样支持拖拽调查卡记录")

    page.goto(base + "sujiao/sj-times-meaning-2.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    before_times = page.locator("#timesOut").inner_text().strip()
    _mouse_drag(page, "[data-add-segment]", None, dx=140)
    after_times = page.locator("#timesOut").inner_text().strip()
    reporter.check(before_times != after_times and page.locator("#compareTrack .unit-segment").count() > 4, "拖动虚线段向右：倍数条一次延伸多份并同步算式", f"{before_times} -> {after_times}")
    after_count = page.locator("#compareTrack .unit-segment").count()
    page.locator("#compareTrack .unit-segment").last.click()
    page.wait_for_timeout(250)
    reporter.check_equal(page.locator("#compareTrack .unit-segment").count(), after_count - 1, "点击橙色段减少一份的原有操作保留")
    reporter.check(page.locator(".drag-ghost, .is-dragging-steps").count() == 0, "倍数条拖动结束后状态清理干净")

    page.goto(base + "sujiao/sj-mixed-ops-2.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    _mouse_drag(page, '[data-order-choice="1"]', ".order-step.active")
    reporter.check("运算级别不对" in page.locator("#stageMessage").inner_text() and page.locator("#stepOut").inner_text().strip() == "未开始", "拖错运算符到步骤槽：给出运算级别提示且不推进")
    _mouse_drag(page, '[data-order-choice="3"]', ".order-step.active")
    reporter.check("4×3＝12" in page.locator("#actionText").inner_text() and page.locator("#stepOut").inner_text().strip() == "已完成1步", "把 × 拖到第1步槽：正确推进并显示部分积 4×3＝12")
    page.locator('[data-order-choice="1"]').click()
    page.wait_for_timeout(250)
    reporter.check_equal(page.locator("#stepOut").inner_text().strip(), "已完成2步", "点击运算符的原有操作保留并完成第2步")
    reporter.check(page.locator(".drag-ghost, .drop-ready, .drop-hover").count() == 0, "运算符拖拽后拖影与高亮清理干净")
    # ---------- 其他重点互动页显式接入：天平 / 混合运算 / 数据收集 / 观察 ----------
    page.goto(base + "sujiao/sj-gram-kg.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    page.locator('[data-add-weight="0"]').click()
    page.wait_for_timeout(260)
    gram_mid = page.evaluate("""() => { const el = document.getElementById('stageMessage'); const b = document.querySelector('.stage-bubble'); return { kind: el.dataset.feedbackKind, text: el.textContent.trim(), bubble: b ? b.textContent.trim() : null }; }""")
    reporter.check(gram_mid["kind"] == "info" and "右盘偏轻" in gram_mid["text"] and gram_mid["bubble"] == gram_mid["text"],
                   "天平：加 1kg 未配平弹出就近气泡提示偏轻", str(gram_mid))
    page.locator('[data-add-weight="0"]').click()
    page.wait_for_timeout(280)
    gram_done = page.evaluate("""() => { const el = document.getElementById('stageMessage'); const stage = document.querySelector('.lab-stage'); const banner = document.querySelector('.stage-celebrate'); return { kind: el.dataset.feedbackKind, cls: el.className, text: el.textContent.trim(), stageCls: stage ? stage.className : '', banner: banner ? banner.textContent.trim() : null }; }""")
    reporter.check(gram_done["kind"] == "ok" and "is-ok" in gram_done["cls"] and "横梁平了" in gram_done["text"] and "is-complete" in gram_done["stageCls"] and gram_done["banner"] == "横梁平了！2000克＝2千克",
                   "天平：配平后成功态 + 舞台庆祝横幅", str(gram_done))
    page.wait_for_timeout(2700)

    page.goto(base + "sujiao/sj-mixed-ops-2.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    page.locator('[data-order-choice="1"]').click()
    page.wait_for_timeout(160)
    mix_bad = page.evaluate("""() => { const el = document.getElementById('stageMessage'); const btn = document.querySelector('[data-order-choice="1"]'); const b = document.querySelector('.stage-bubble'); return { kind: el.dataset.feedbackKind, btnCls: btn ? btn.className : '', bubbleCls: b ? b.className : '', text: el.textContent.trim() }; }""")
    reporter.check(mix_bad["kind"] == "bad" and "stage-shake" in mix_bad["btnCls"] and "is-bad" in mix_bad["bubbleCls"] and "运算级别不对" in mix_bad["text"],
                   "混合运算：点错运算符错误态 + 按钮抖动 + 错误气泡", str(mix_bad))
    page.locator('[data-order-choice="3"]').click()
    page.wait_for_timeout(180)
    page.locator('[data-order-choice="1"]').click()
    page.wait_for_timeout(220)
    mix_done = page.evaluate("""() => { const el = document.getElementById('stageMessage'); return { kind: el.dataset.feedbackKind, cls: el.className, text: el.textContent.trim(), final: document.getElementById('finalResult').textContent.trim() }; }""")
    reporter.check(mix_done["kind"] == "ok" and "is-ok" in mix_done["cls"] and "8＋4×3＝20" in mix_done["text"] and mix_done["final"] == "20",
                   "混合运算：两步算对后成功态并显示结果 20", str(mix_done))

    page.goto(base + "sujiao/sj-data-collect.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    page.locator('[data-record="0"]').click()
    page.wait_for_timeout(240)
    col_sel = page.evaluate("""() => { const b = document.querySelector('.stage-bubble'); return b ? b.textContent.trim() : null; }""")
    page.locator('[data-tally-bin="dog"]').click()
    page.wait_for_timeout(160)
    col_bad = page.evaluate("""() => { const el = document.getElementById('stageMessage'); const bin = document.querySelector('[data-tally-bin="dog"]'); const b = document.querySelector('.stage-bubble'); return { kind: el.dataset.feedbackKind, binCls: bin ? bin.className : '', bubbleCls: b ? b.className : '', text: el.textContent.trim(), placed: document.querySelectorAll('.data-card.placed').length }; }""")
    reporter.check(col_sel == "点击与调查卡相同的动物栏目。", "数据收集：点选调查卡后弹出引导气泡", str(col_sel))
    reporter.check(col_bad["kind"] == "bad" and "stage-shake" in col_bad["binCls"] and "is-bad" in col_bad["bubbleCls"] and "栏目不匹配" in col_bad["text"] and col_bad["placed"] == 0,
                   "数据收集：点错栏目错误态 + 栏目抖动 + 错误气泡且不误记录", str(col_bad))
    page.locator('[data-tally-bin="cat"]').click()
    page.wait_for_timeout(200)
    col_ok = page.evaluate("""() => { const el = document.getElementById('stageMessage'); return { kind: el.dataset.feedbackKind, placed: document.querySelectorAll('.data-card.placed').length, label: document.getElementById('stageLabel').textContent.trim() }; }""")
    reporter.check(col_ok["placed"] == 1 and col_ok["label"] == "已记录 1 / 10" and col_ok["kind"] == "info",
                   "数据收集：点对栏目后记录 1 / 10 并回到引导态", str(col_ok))

    page.goto(base + "sujiao/sj-observe-2.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    for view in ("front", "top", "side"):
        page.locator('[data-view="%s"]' % view).click()
        page.wait_for_timeout(230)
    obs_done = page.evaluate("""() => { const el = document.getElementById('stageMessage'); const stage = document.querySelector('.lab-stage'); const banner = document.querySelector('.stage-celebrate'); return { kind: el.dataset.feedbackKind, cls: el.className, text: el.textContent.trim(), stageCls: stage ? stage.className : '', banner: banner ? banner.textContent.trim() : null }; }""")
    reporter.check(obs_done["kind"] == "ok" and "is-ok" in obs_done["cls"] and "全部观察完成" in obs_done["text"] and "is-complete" in obs_done["stageCls"] and obs_done["banner"] == "三个方向全部观察完成！",
                   "三视图观察：三个方向看完后成功态 + 舞台庆祝横幅", str(obs_done))
    page.wait_for_timeout(2700)

    # ---------- 互动反馈多端适配：平板 / 手机 / 横屏 / 电视 ----------
    reporter.section("互动反馈多端适配：平板 768×1024 / 1024×768、手机 390 / 320、横屏 844×390、电视 1920×1080")
    for label, vw, vh in (("平板 768×1024", 768, 1024), ("平板 1024×768", 1024, 768), ("手机 390×844", 390, 844), ("手机 320×568", 320, 568), ("手机横屏 844×390", 844, 390)):
        mctx = H.new_context(browser, vw, vh, mobile=True, touch=True)
        mpage = mctx.new_page()
        merr = H.attach_error_collectors(mpage)
        mpage.goto(base + "sujiao/sj-date-calendar.html", wait_until="networkidle")
        mpage.wait_for_timeout(420)
        mpage.locator('[data-month="1"]').click()
        mpage.wait_for_timeout(260)
        mpage.locator('[data-month-bin="feb"]').click()
        mpage.wait_for_timeout(170)
        mstate = mpage.evaluate("""() => {
          const b = document.querySelector('.stage-bubble');
          const t = document.querySelector('.lesson-sound-toggle');
          const r = b ? b.getBoundingClientRect() : null;
          const tr = t ? t.getBoundingClientRect() : null;
          return { bubble: r ? { w: Math.round(r.width), left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) } : null,
            toggle: tr ? { w: Math.round(tr.width), h: Math.round(tr.height) } : null,
            coarse: matchMedia('(pointer: coarse)').matches, overflow: document.documentElement.scrollWidth - innerWidth };
        }""")
        bub = mstate["bubble"]
        in_view = bool(bub) and bub["left"] >= 0 and bub["top"] >= 0 and bub["right"] <= vw + 1 and bub["bottom"] <= vh + 1 and bub["w"] <= vw - 24
        reporter.check(in_view and mstate["overflow"] <= 0 and mstate["coarse"] and mstate["toggle"] is not None and mstate["toggle"]["w"] >= 44 and mstate["toggle"]["h"] >= 44,
                       label + "：气泡不越界（宽 ≤ 视口 - 24）、无横向溢出、触摸热区 ≥44px", str(mstate))
        reporter.check(not H.errors_of(merr), label + "：无控制台错误", H.errors_of(merr))
        mctx.close()

    tvctx = H.new_context(browser, 1920, 1080)
    tvpage = tvctx.new_page()
    tverr = H.attach_error_collectors(tvpage)
    tvpage.goto(base + "sujiao/sj-date-calendar.html?tv=1", wait_until="networkidle")
    tvpage.wait_for_timeout(520)
    reporter.check(tvpage.evaluate("document.documentElement.dataset.tvMode") == "1", "电视 1920×1080 ?tv=1：进入 TV 模式")
    tvpage.locator('[data-month="1"]').focus()
    tvpage.wait_for_timeout(140)
    tv_focus_before = tvpage.evaluate("() => document.activeElement ? document.activeElement.getAttribute('data-month') : null")
    tvpage.keyboard.press("Enter")
    tvpage.wait_for_timeout(280)
    tv_state = tvpage.evaluate("""() => {
      const el = document.getElementById('stageMessage'); const b = document.querySelector('.stage-bubble'); const t = document.querySelector('.lesson-sound-toggle');
      const br = b ? b.getBoundingClientRect() : null; const tr = t ? t.getBoundingClientRect() : null;
      return { kind: el.dataset.feedbackKind, text: el.textContent.trim(),
        bubble: b ? { w: Math.round(br.width), left: Math.round(br.left), right: Math.round(br.right), top: Math.round(br.top), bottom: Math.round(br.bottom), font: parseFloat(getComputedStyle(b).fontSize) } : null,
        toggle: tr ? { w: Math.round(tr.width), h: Math.round(tr.height) } : null,
        active: document.activeElement ? document.activeElement.getAttribute('data-month') : null };
    }""")
    tvb = tv_state["bubble"]
    reporter.check(tv_state["kind"] == "info" and tv_state["text"] == "请选择1月对应的天数盒。" and tv_focus_before == "1"
                   and tvb is not None and tvb["left"] >= 0 and tvb["right"] <= 1920 and tvb["top"] >= 0 and tvb["bottom"] <= 1080 and tvb["font"] >= 18,
                   "电视：遥控器聚焦月份卡按 OK 选中，气泡放大（字号 ≥18px）且不越界", str(tv_state))
    reporter.check(tv_state["toggle"] is not None and tv_state["toggle"]["w"] >= 56 and tv_state["toggle"]["h"] >= 56,
                   "电视：静音开关放大到 ≥56px 热区", str(tv_state["toggle"]))
    tvpage.locator('[data-month-bin="feb"]').focus()
    tvpage.wait_for_timeout(120)
    tvpage.keyboard.press("Enter")
    tvpage.wait_for_timeout(240)
    tv_bad = tvpage.evaluate("""() => { const b = document.querySelector('.stage-bubble'); const bin = document.querySelector('[data-month-bin="feb"]'); const el = document.getElementById('stageMessage'); const r = b ? b.getBoundingClientRect() : null; return { kind: el.dataset.feedbackKind, w: r ? Math.round(r.width) : 0, right: r ? Math.round(r.right) : 0, font: b ? parseFloat(getComputedStyle(b).fontSize) : 0, binCls: bin ? bin.className : '' }; }""")
    reporter.check(tv_bad["kind"] == "bad" and "stage-shake" in tv_bad["binCls"] and 0 < tv_bad["w"] <= 460 and tv_bad["right"] <= 1920 and tv_bad["font"] >= 18,
                   "电视：按 OK 点错天数盒 → 错误态 + 盒子抖动 + 加宽气泡（≤460px）", str(tv_bad))
    tvpage.locator(".lesson-sound-toggle").focus()
    tvpage.wait_for_timeout(140)
    tv_focus = tvpage.evaluate("""() => { const cs = getComputedStyle(document.activeElement); return { cls: document.activeElement.className, w: parseFloat(cs.outlineWidth), color: cs.outlineColor, pressed: document.querySelector('.lesson-sound-toggle').getAttribute('aria-pressed') }; }""")
    tvpage.keyboard.press("Enter")
    tvpage.wait_for_timeout(200)
    tv_after = tvpage.evaluate("""() => ({ pressed: document.querySelector('.lesson-sound-toggle').getAttribute('aria-pressed'), stored: localStorage.getItem('math-viz:lesson-sound') })""")
    reporter.check("lesson-sound-toggle" in str(tv_focus["cls"]) and tv_focus["w"] >= 4 and tv_focus["pressed"] == "false" and tv_after["pressed"] == "true" and tv_after["stored"] == "off",
                   "电视：遥控器可聚焦静音开关（4px 焦点环）且按 OK 切换并写入 localStorage", str(tv_focus) + " " + str(tv_after))
    tvpage.keyboard.press("Enter")
    tvpage.wait_for_timeout(180)
    tvpage.locator("#resetLab").click()
    tvpage.wait_for_timeout(240)
    tvpage.locator('[data-month="1"]').click()
    tvpage.wait_for_timeout(60)
    tvpage.locator('[data-month-bin="big"]').click()
    tvpage.wait_for_timeout(80)
    for month, key in rest.items():
        tvpage.locator('[data-month="%d"]' % month).click()
        tvpage.wait_for_timeout(40)
        tvpage.locator('[data-month-bin="%s"]' % key).click()
        tvpage.wait_for_timeout(60)
    tvpage.wait_for_timeout(260)
    tv_done = tvpage.evaluate("""() => { const banner = document.querySelector('.stage-celebrate'); const stage = document.querySelector('.lab-stage'); const el = document.getElementById('stageMessage'); return { banner: banner ? banner.textContent.trim() : null, font: banner ? parseFloat(getComputedStyle(banner).fontSize) : 0, stageCls: stage ? stage.className : '', kind: el.dataset.feedbackKind }; }""")
    reporter.check(tv_done["banner"] == "全部归位！7 个大月 · 4 个小月 · 二月" and tv_done["font"] >= 24 and "is-complete" in tv_done["stageCls"] and tv_done["kind"] == "ok",
                   "电视：完成庆祝横幅放大（字号 ≥24px）且舞台发光", str(tv_done))
    tvpage.goto(base + "renjiao/date-calendar.html?tv=1", wait_until="networkidle")
    tvpage.wait_for_timeout(520)
    tvpage.locator('[data-month="1"]').focus()
    tvpage.wait_for_timeout(120)
    tvpage.keyboard.press("Enter")
    tvpage.wait_for_timeout(280)
    tv_legacy = tvpage.evaluate("""() => { const el = document.getElementById('stageMessage'); const b = document.querySelector('.stage-bubble'); return { kind: el.dataset.feedbackKind, bubble: b ? b.textContent.trim() : null }; }""")
    tvpage.locator('[data-month-bin="feb"]').focus()
    tvpage.wait_for_timeout(120)
    tvpage.keyboard.press("Enter")
    tvpage.wait_for_timeout(220)
    tv_legacy2 = tvpage.evaluate("""() => { const bin = document.querySelector('[data-month-bin="feb"]'); const b = document.querySelector('.stage-bubble'); const el = document.getElementById('stageMessage'); return { kind: el.dataset.feedbackKind, bubbleCls: b ? b.className : '', binCls: bin ? bin.className : '' }; }""")
    reporter.check(tv_legacy["kind"] == "info" and tv_legacy["bubble"] == "请选择1月对应的天数盒。", "电视：旧页面（未显式接入）遥控器按 OK 也能弹出就近气泡", str(tv_legacy))
    reporter.check(tv_legacy2["kind"] == "bad" and "is-bad" in tv_legacy2["bubbleCls"] and "stage-shake" in tv_legacy2["binCls"], "电视：旧页面点错天数盒自动错误态 + 气泡 + 抖动", str(tv_legacy2))
    reporter.check(not H.errors_of(tverr), "电视 1920×1080 反馈交互无控制台错误", H.errors_of(tverr))
    tvctx.close()
    reporter.check(not H.errors_of(errs_g3), "苏教版三年级上册交互增强无控制台错误", H.errors_of(errs_g3))
    ctx_g3.close()

    # ---------------- 苏教版三年级上册：富媒体交互（ICE3 3D / SVG 动画 / Canvas） ----------------
    reporter.section("苏教版三年级上册富媒体交互：ICE3 实体积木、SVG 运动导引、24 小时表盘、Canvas 条形统计图")

    ctx_media = H.new_context(browser, 1440, 900)
    page = ctx_media.new_page()
    errs_media = H.attach_error_collectors(page)

    # 1) 观察物体（二）：ICE3 WebGL2 三维积木观察器
    page.goto(base + "sujiao/sj-observe-2.html", wait_until="networkidle")
    page.wait_for_timeout(1100)
    cube_info = page.evaluate("""() => {
      const host = document.getElementById('cubeStack');
      const canvases = host ? Array.from(host.querySelectorAll('canvas')) : [];
      const r = host ? host.getBoundingClientRect() : { width: 0, height: 0 };
      return { tag: host ? host.tagName : '', cls: host ? host.className : '', canvases: canvases.length, w: Math.round(r.width), h: Math.round(r.height), renderW: canvases[0] ? canvases[0].width : 0, renderH: canvases[0] ? canvases[0].height : 0 };
    }""")
    reporter.check(cube_info["tag"] == "DIV" and "ice3-cube-host" in cube_info["cls"] and cube_info["canvases"] >= 1 and cube_info["renderW"] > 100 and cube_info["renderH"] > 100, "观察物体（二）改用 ICE3 WebGL2 渲染真实三维积木（双画布，尺寸正常）", str(cube_info))
    page.locator('[data-view="front"]').click()
    page.wait_for_timeout(700)
    reporter.check_equal(page.locator("#stageLabel").inner_text().strip(), "已观察 1 / 3", "ICE3 观察器：点『从前面看』记录 1 / 3")
    reporter.check_equal(page.locator("#projectionTitle").inner_text().strip(), "前面视图", "ICE3 观察器：前视图投影标题同步")
    page.locator('[data-view="top"]').click()
    page.wait_for_timeout(700)
    reporter.check_equal(page.locator("#stageLabel").inner_text().strip(), "已观察 2 / 3", "ICE3 观察器：点『从上面看』记录 2 / 3")
    page.locator('[data-view="side"]').click()
    page.wait_for_timeout(700)
    reporter.check(page.locator("#stageLabel").inner_text().strip() == "已观察 3 / 3" and page.locator("#viewResult").inner_text().strip() == "已收集", "ICE3 观察器：三个方向看完全部收集", page.locator("#stageLabel").inner_text())
    reporter.check(not H.errors_of(errs_media), "观察物体（二）ICE3 三维交互无控制台错误", H.errors_of(errs_media))

    # 2) 图形的运动：SVG 导引层（平移向量 / 对称对应点 / 旋转弧）
    page.goto(base + "sujiao/sj-motion-1.html", wait_until="networkidle")
    page.wait_for_timeout(650)
    motion_base = page.evaluate("""() => ({
      guide: !!document.querySelector('.motion-board .motion-guide'),
      pathDisplay: getComputedStyle(document.querySelector('.motion-path')).display
    })""")
    reporter.check(motion_base["guide"] and motion_base["pathDisplay"] == "none", "运动板挂载动态 SVG 导引层并隐藏静态箭头字", str(motion_base))
    page.locator('[data-mode="translate"]').click()
    page.wait_for_timeout(450)
    page.evaluate("() => { const el = document.getElementById('stepRange'); el.value = '3'; el.dispatchEvent(new Event('input', { bubbles: true })); }")
    page.wait_for_timeout(650)
    reporter.check_equal(page.locator(".motion-guide .motion-vector").count(), 1, "平移：SVG 动态画出带箭头的移动向量")
    page.locator('[data-mode="rotate"]').click()
    page.wait_for_timeout(450)
    page.evaluate("() => { const el = document.getElementById('stepRange'); el.value = '2'; el.dispatchEvent(new Event('input', { bubbles: true })); }")
    page.wait_for_timeout(650)
    reporter.check_equal(page.locator(".motion-guide .motion-arc").count(), 1, "旋转：SVG 动态画出旋转弧与箭头")
    page.locator('[data-mode="symmetry"]').click()
    page.wait_for_timeout(450)
    page.evaluate("() => { const el = document.getElementById('stepRange'); el.value = '3'; el.dispatchEvent(new Event('input', { bubbles: true })); }")
    page.wait_for_timeout(650)
    sym_info = page.evaluate("() => ({ polys: document.querySelectorAll('.motion-guide polygon').length, lines: document.querySelectorAll('.motion-guide line').length, dots: document.querySelectorAll('.motion-guide circle').length })")
    reporter.check(sym_info["polys"] == 2 and sym_info["lines"] >= 3 and sym_info["dots"] >= 6, "轴对称：SVG 画出原图/对折图形状与对应点连线", str(sym_info))
    reporter.check(not H.errors_of(errs_media), "图形的运动 SVG 导引交互无控制台错误", H.errors_of(errs_media))

    # 3) 一天的时间：24 小时 SVG 表盘联动
    page.goto(base + "sujiao/sj-date-calendar.html", wait_until="networkidle")
    page.wait_for_timeout(650)
    dial_info = page.evaluate("""() => {
      const svg = document.querySelector('.time-dial');
      const hand = document.querySelector('.time-dial-hand');
      return { exists: !!svg, transform: hand ? hand.style.transform : '', ticks: svg ? svg.querySelectorAll('.time-dial-tick').length : 0, day: !!svg?.querySelector('.time-dial-day'), night: !!svg?.querySelector('.time-dial-night') };
    }""")
    reporter.check(dial_info["exists"] and dial_info["transform"] == "rotate(225deg)" and dial_info["ticks"] == 24 and dial_info["day"] and dial_info["night"], "24 时计时法新增 SVG 表盘：初始 15 时指针 225°，含 24 刻度与昼夜弧", str(dial_info))
    page.locator('#timeActions [data-time-step="1"]').click()
    page.wait_for_timeout(550)
    reporter.check(page.evaluate("() => document.querySelector('.time-dial-hand').style.transform") == "rotate(240deg)" and page.locator("#militaryTime").inner_text().strip() == "16时", "SVG 表盘随『进1小时』同步旋转到 16 时（240°）")
    page.locator('#timeActions [data-time-step="reset"]').click()
    page.wait_for_timeout(550)
    reporter.check(page.evaluate("() => document.querySelector('.time-dial-hand').style.transform") == "rotate(225deg)", "SVG 表盘随『回到下午3时』复原到 225°")

    # 4) 数据的收集与整理：Canvas 动态条形统计图
    page.goto(base + "sujiao/sj-data-collect.html", wait_until="networkidle")
    page.wait_for_timeout(650)
    page.locator(".lab-stage").first.scroll_into_view_if_needed()
    page.wait_for_timeout(250)
    chart_info = page.evaluate("""() => {
      const c = document.getElementById('tallyChart');
      if (!c) return null;
      window.__tallyBefore = c.toDataURL();
      const r = c.getBoundingClientRect();
      return { tag: c.tagName, w: Math.round(r.width), h: Math.round(r.height), px: c.width };
    }""")
    reporter.check(bool(chart_info) and chart_info["tag"] == "CANVAS" and chart_info["w"] > 150 and chart_info["h"] >= 60 and chart_info["px"] > 150, "数据收集页新增 Canvas 条形统计图（尺寸正常）", str(chart_info))
    page.locator('[data-record="0"]').click()
    page.wait_for_timeout(120)
    page.locator('[data-tally-bin="cat"]').click()
    page.wait_for_timeout(750)
    reporter.check(page.evaluate("() => document.getElementById('tallyChart').toDataURL() !== window.__tallyBefore"), "记录第 1 张调查卡后 Canvas 条形图重绘（柱子长高）")
    after_first = page.evaluate("() => { const c = document.getElementById('tallyChart'); const v = c.toDataURL(); window.__tallyAfter1 = v; return v; }")
    page.locator('[data-record="2"]').click()
    page.wait_for_timeout(120)
    page.locator('[data-tally-bin="cat"]').click()
    page.wait_for_timeout(750)
    reporter.check(page.evaluate("() => document.getElementById('tallyChart').toDataURL() !== window.__tallyAfter1"), "再记录同一类调查卡后 Canvas 柱子继续长高")
    # 双击/重置后 Canvas 回到空统计图
    page.locator("#resetLab").click()
    page.wait_for_timeout(850)
    reporter.check(page.evaluate("() => document.getElementById('tallyChart').toDataURL() === window.__tallyBefore"), "『重新调查』后 Canvas 条形图回到初始空图")
    page.goto(base + "sujiao/sj-data-collect-2.html", wait_until="networkidle")
    page.wait_for_timeout(650)
    page.locator('[data-record="0"]').click()
    page.wait_for_timeout(120)
    page.locator('[data-tally-bin="cat"]').click()
    page.wait_for_timeout(700)
    reporter.check(page.evaluate("() => { const c = document.getElementById('tallyChart'); if (!c) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let colored = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0 && (d[i] !== d[i + 1] || d[i + 1] !== d[i + 2])) colored++; return colored > 400; }"), "《了解你的好朋友》同样显示 Canvas 条形统计图并画出彩色柱体")
    reporter.check(not H.errors_of(errs_media), "Canvas 条形统计图交互无控制台错误", H.errors_of(errs_media))
    ctx_media.close()

    # ---------------- 苏教版三年级上册：真实双盘天平（曹冲称象） ----------------
    reporter.section("苏教版三年级上册真实双盘天平：SVG 天平插画、秤盘随横梁倾斜、配平回正（点击/拖拽保留）")
    ctx_bal = H.new_context(browser, 1440, 900)
    page = ctx_bal.new_page()
    errs_bal = H.attach_error_collectors(page)
    page.goto(base + "sujiao/sj-gram-kg.html", wait_until="networkidle")
    page.wait_for_timeout(700)
    page.locator(".lab-stage").first.scroll_into_view_if_needed()
    page.wait_for_timeout(250)
    bal_art = page.evaluate("""() => {
      const bal = document.querySelector('.balance');
      return {
        real: !!bal && bal.classList.contains('real-balance'),
        svg: !!bal && !!bal.querySelector('.balance-svg .bal-beam'),
        bowls: bal ? bal.querySelectorAll('.balance-svg .bal-bowl').length : 0,
        needle: bal ? bal.querySelectorAll('.balance-svg .bal-needle').length : 0,
        scale: bal ? bal.querySelectorAll('.balance-svg .bal-scale').length : 0,
        oldBase: bal ? getComputedStyle(bal.querySelector('.balance-base')).display : '',
        beamTransform: bal ? getComputedStyle(bal.querySelector('#balanceBeam')).transform : '',
      };
    }""")
    reporter.check(bal_art["real"] and bal_art["svg"] and bal_art["bowls"] == 2 and bal_art["needle"] == 1 and bal_art["scale"] == 1, "双盘秤改用真实天平 SVG 插画（横梁/链绳/两只银秤盘/指针刻度盘/立柱底座）", str(bal_art))
    reporter.check(bal_art["oldBase"] == "none" and bal_art["beamTransform"] in ("none", "matrix(1, 0, 0, 1, 0, 0)"), "旧版 CSS 几何底座隐藏，交互层不再整体旋转", str(bal_art))
    pan_gap_initial = page.evaluate("""() => {
      const a = document.getElementById('objectPan').getBoundingClientRect();
      const b = document.getElementById('weightPan').getBoundingClientRect();
      return { leftTop: Math.round(a.top), rightTop: Math.round(b.top), gap: Math.round(a.top - b.top) };
    }""")
    reporter.check(pan_gap_initial["gap"] > 12, "空盘时物体一侧下沉：左秤盘低于右秤盘，天平随重量倾斜", str(pan_gap_initial))
    page.locator('[data-add-weight="0"]').click()
    page.wait_for_timeout(650)
    pan_gap_mid = page.evaluate("""() => { const a = document.getElementById('objectPan').getBoundingClientRect(); const b = document.getElementById('weightPan').getBoundingClientRect(); return Math.round(a.top - b.top); }""")
    page.locator('[data-add-weight="0"]').click()
    page.wait_for_timeout(750)
    balanced = page.evaluate("""() => {
      const a = document.getElementById('objectPan').getBoundingClientRect();
      const b = document.getElementById('weightPan').getBoundingClientRect();
      const beam = document.getElementById('balanceBeamGroup');
      return { gap: Math.abs(Math.round(a.top - b.top)), transform: beam ? beam.style.transform : '', stat: document.getElementById('kgStat').innerText.trim() };
    }""")
    reporter.check(abs(pan_gap_mid - pan_gap_initial["gap"]) < pan_gap_initial["gap"] and abs(pan_gap_mid) >= 0, "加 1 个 1kg 砝码后右盘下沉，左右秤盘高度差缩小", f"{pan_gap_initial['gap']} -> {pan_gap_mid}")
    reporter.check(balanced["gap"] <= 2 and balanced["stat"] == "2千克" and balanced["transform"] in ("rotate(0deg)", "rotate(0.0001deg)", ""), "再加 1 个 1kg 砝码后天平配平：两秤盘齐平、指针回正、换算 2千克", str(balanced))
    icon_info = page.evaluate("""() => {
      const list = [...document.querySelectorAll('#objectList button')];
      const pan = document.getElementById('objectPan');
      const mass = [...document.querySelectorAll('#massObjects button')];
      const rack = [...document.querySelectorAll('#weightRack .weight-chip')];
      const panWeights = [...document.querySelectorAll('#weightPan .weight-chip')];
      const txt = el => (el.textContent || '').replace(/\\s+/g, '');
      return {
        listIcons: list.map(b => b.querySelectorAll('svg.lesson-object-icon').length).reduce((a, b) => a + b, 0),
        listLabels: list.map(txt),
        panSvg: !!pan.querySelector('svg.lesson-object-icon'),
        panText: txt(pan),
        massIcons: mass.map(b => b.querySelectorAll('svg.lesson-object-icon').length).reduce((a, b) => a + b, 0),
        massLabels: mass.map(txt),
        rackLabels: rack.map(b => b.querySelector('.weight-label')?.textContent || ''),
        rackIcons: rack.map(b => !!b.querySelector('svg.weight-icon')),
        panIcons: panWeights.map(b => !!b.querySelector('svg.weight-icon')),
        badEmoji: document.body.innerHTML.includes('🍚') || document.body.innerHTML.includes('🥛'),
        chipBg: [...rack, ...panWeights].map(b => getComputedStyle(b).backgroundColor),
        labelStyles: [...rack, ...panWeights].map(b => {
          const l = b.querySelector('.weight-label');
          const cs = getComputedStyle(l);
          const r = l.getBoundingClientRect();
          const cr = b.getBoundingClientRect();
          return { text: l.textContent, fs: parseFloat(cs.fontSize), color: cs.color, bg: cs.backgroundColor, visible: r.width > 0 && r.height > 0, inside: r.left >= cr.left - 4 && r.right <= cr.right + 4 };
        }),
        balanceTop: Math.round(document.querySelector('.balance').getBoundingClientRect().top),
        panChipTops: panWeights.map(b => Math.round(b.getBoundingClientRect().top))
      };
    }""")
    reporter.check(
        icon_info["listIcons"] == 4 and icon_info["panSvg"] and "米" in icon_info["panText"] and "一袋米" in "".join(icon_info["listLabels"]) and "一瓶牛奶" in "".join(icon_info["listLabels"]) and not icon_info["badEmoji"],
        "图文相符：物品与插画一一对应——一袋米画成米袋、一瓶牛奶画成奶瓶、苹果/西瓜/硬币/小朋友各有插画，不再出现饭碗或杯子 emoji",
        str({k: icon_info[k] for k in ("listIcons", "panSvg", "panText", "listLabels", "badEmoji")}),
    )
    reporter.check(
        icon_info["rackLabels"] == ["1kg", "500g", "100g"] and all(icon_info["rackIcons"]) and icon_info["panIcons"] and all(icon_info["panIcons"]),
        "砝码画成带提钮的砝码造型（1kg/500g/100g 大小递减、均有标签），不再是圆圈色块",
        str({k: icon_info[k] for k in ("rackLabels", "rackIcons", "panIcons")}),
    )
    label_styles = icon_info["labelStyles"]
    label_contrasts = [_contrast_ratio(x["color"], x["bg"]) for x in label_styles]
    reporter.check(
        len(label_styles) >= 5 and all(x["fs"] >= 11 for x in label_styles) and all(c >= 7 for c in label_contrasts)
        and all(x["visible"] and x["inside"] for x in label_styles) and all(bg == "rgba(0, 0, 0, 0)" for bg in icon_info["chipBg"])
        and all(top >= icon_info["balanceTop"] for top in icon_info["panChipTops"]),
        "砝码标签清晰可读：深色主题仍为深墨字 + 奶油色标签牌（对比度 ≥7、字号 ≥11px），砝码无深色方底且盘内砝码不溢出天平",
        str({"styles": label_styles[:3], "contrasts": [round(c, 1) for c in label_contrasts], "chipBg": icon_info["chipBg"][:2], "balanceTop": icon_info["balanceTop"], "panChipTops": icon_info["panChipTops"]}),
    )
    ctx_mobile = H.new_context(browser, 390, 844)
    page_m = ctx_mobile.new_page()
    errs_m = H.attach_error_collectors(page_m)
    page_m.goto(base + "sujiao/sj-gram-kg.html", wait_until="networkidle")
    page_m.wait_for_timeout(600)
    page_m.locator(".lab-stage").first.scroll_into_view_if_needed()
    for sel in ("[data-add-weight='0']", "[data-add-weight='1']", "[data-add-weight='2']"):
        page_m.locator(sel).click()
        page_m.wait_for_timeout(260)
    page_m.wait_for_timeout(350)
    mobile_labels = page_m.evaluate("""() => {
      const bal = document.querySelector('.balance').getBoundingClientRect();
      const labels = [...document.querySelectorAll('#weightRack .weight-chip .weight-label, #weightPan .weight-chip .weight-label')].map(l => {
        const cs = getComputedStyle(l);
        const r = l.getBoundingClientRect();
        return { text: l.textContent, fs: parseFloat(cs.fontSize), color: cs.color, bg: cs.backgroundColor, w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) };
      });
      const chips = [...document.querySelectorAll('#weightPan .weight-chip')].map(c => ({ top: Math.round(c.getBoundingClientRect().top), bottom: Math.round(c.getBoundingClientRect().bottom) }));
      const panEl = document.getElementById('weightPan').getBoundingClientRect();
      return { labels, chips, balanceTop: Math.round(bal.top), panTop: Math.round(panEl.top), panBottom: Math.round(panEl.bottom), overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    }""")
    m_contrasts = [_contrast_ratio(x["color"], x["bg"]) for x in mobile_labels["labels"]]
    reporter.check(
        len(mobile_labels["labels"]) >= 6 and all(x["fs"] >= 9.5 for x in mobile_labels["labels"]) and all(c >= 7 for c in m_contrasts)
        and all(c["top"] >= mobile_labels["balanceTop"] for c in mobile_labels["chips"]) and mobile_labels["overflowX"] <= 0
        and not H.errors_of(errs_m),
        "手机端砝码标签仍清晰可读（字号 ≥9.5px、对比度 ≥7），盘内砝码堆叠不越出天平顶部、无横向溢出",
        str({"fs": [round(x["fs"], 1) for x in mobile_labels["labels"]], "contrasts": [round(c, 1) for c in m_contrasts], "chips": mobile_labels["chips"], "balanceTop": mobile_labels["balanceTop"], "overflowX": mobile_labels["overflowX"]}),
    )
    mobile_layout = page_m.evaluate("""() => {
      const pan = document.getElementById('weightPan').getBoundingClientRect();
      const chips = [...document.querySelectorAll('#weightPan .weight-chip')].map(c => { const r = c.getBoundingClientRect(); return { t: c.querySelector('.weight-label').textContent, x: r.x, top: r.top, bottom: r.bottom, left: r.left, right: r.right }; });
      const rows = [];
      [...chips].sort((a, b) => a.top - b.top).forEach(c => { const row = rows.find(r => Math.abs(r.top - c.top) <= 4); if (row) { row.top = Math.min(row.top, c.top); row.bottom = Math.max(row.bottom, c.bottom); } else rows.push({ top: c.top, bottom: c.bottom }); });
      rows.sort((a, b) => a.top - b.top);
      const rowOverlapOk = rows.every((r, i) => i === 0 || rows[i - 1].bottom >= r.top - 0.5);
      return { pan: { left: pan.left, right: pan.right, bottom: pan.bottom }, chips, rows, rowOverlapOk };
    }""")
    mobile_inside = all(c["left"] >= mobile_layout["pan"]["left"] - 1.5 and c["right"] <= mobile_layout["pan"]["right"] + 1.5 and c["bottom"] <= mobile_layout["pan"]["bottom"] + 2 for c in mobile_layout["chips"])
    reporter.check(
        len(mobile_layout["chips"]) == 3 and mobile_inside and mobile_layout["rowOverlapOk"] and len(mobile_layout["rows"]) <= 2,
        "手机端盘内砝码排布真实：3 枚砝码全部收在秤盘宽度内、底排落在盘底，第二排紧贴下排叠放（行间无悬空缝隙）",
        str(mobile_layout),
    )
    ctx_mobile.close()
    reporter.check(
        icon_info["massIcons"] == 4 and "米袋" in "".join(icon_info["massLabels"]) and "硬币" in "".join(icon_info["massLabels"]),
        "重量估计卡片同样换成对应插画（米袋不再是一碗米饭），并改为统一卡片样式",
        str({k: icon_info[k] for k in ("massIcons", "massLabels")}),
    )
    page.locator('[data-add-weight="1"]').click()
    page.wait_for_timeout(350)
    page.locator('[data-add-weight="2"]').click()
    page.wait_for_timeout(650)
    desktop_layout = page.evaluate("""() => {
      const pan = document.getElementById('weightPan').getBoundingClientRect();
      const chips = [...document.querySelectorAll('#weightPan .weight-chip')].map(c => { const r = c.getBoundingClientRect(); return { t: c.querySelector('.weight-label').textContent, left: r.left, right: r.right, top: r.top, bottom: r.bottom }; });
      return { pan: { left: pan.left, right: pan.right, top: pan.top, bottom: pan.bottom }, chips };
    }""")
    d_chips = desktop_layout["chips"]
    d_pan = desktop_layout["pan"]
    desktop_row_ok = len(d_chips) == 4 and all(
        c["left"] >= d_pan["left"] - 1.5 and c["right"] <= d_pan["right"] + 1.5
        and c["bottom"] <= d_pan["bottom"] + 2 and c["bottom"] >= d_pan["bottom"] - 2
        for c in d_chips
    ) and (max(c["top"] for c in d_chips) - min(c["top"] for c in d_chips) <= 4)
    reporter.check(
        desktop_row_ok,
        "桌面端盘内砝码排布真实：4 枚砝码（1kg+1kg+500g+100g）同排坐进加宽秤盘、全部落在盘底不悬空",
        str(desktop_layout),
    )
    page.goto(base + "renjiao/gram-kg.html", wait_until="networkidle")
    page.wait_for_timeout(650)
    ren_info = page.evaluate("""() => ({
      objects: document.querySelectorAll('#objectList .lesson-object-icon').length,
      mass: document.querySelectorAll('#massObjects .lesson-object-icon').length,
      weights: document.querySelectorAll('.weight-icon').length,
      real: document.querySelectorAll('.balance.real-balance .balance-svg').length,
      bad: document.body.innerHTML.includes('🍚') || document.body.innerHTML.includes('🥛')
    })""")
    reporter.check(ren_info["objects"] == 4 and ren_info["mass"] == 4 and ren_info["weights"] == 3 and ren_info["real"] == 1 and not ren_info["bad"], "人教版《克和千克》同步修复：物品/砝码插画与真实天平一致，无饭碗/杯子 emoji", str(ren_info))
    reporter.check(not H.errors_of(errs_bal), "真实双盘天平交互无控制台错误", H.errors_of(errs_bal))
    ctx_bal.close()

    # ---------------- 详情页图形标签可读性（深浅主题） ----------------
    reporter.section("详情页图形标签可读性：SVG 文字不再被深色主题反转成浅字（路径树/图形拼割/周期问题/正反比例/钟面/时秒；奶瓶/米袋插画无微缩文字）")
    import re as _re
    ctx_svg = H.new_context(browser, 1440, 900)
    page_svg = ctx_svg.new_page()
    errs_svg = H.attach_error_collectors(page_svg)

    def _min_contrast(fill: str, bgs: list[str]) -> float:
        return min(_contrast_ratio(fill, bg) for bg in bgs)

    def _rgb_tokens(text: str) -> list[str]:
        return _re.findall(r"rgb\([^)]*\)", text or "")

    def _with_theme(url_path: str, theme: str, js: str, action=None):
        page_svg.goto(base + url_path, wait_until="networkidle")
        if theme == "light":
            page_svg.evaluate("document.documentElement.setAttribute('data-theme','light')")
        page_svg.wait_for_timeout(450)
        if action:
            action()
            page_svg.wait_for_timeout(450)
        return page_svg.evaluate(js)

    # 1) 加法原理路径树：A/B/叶子节点文字与节点底色对比
    def _tree_action():
        page_svg.locator("button", has_text="路径树").first.click()
    tree_js = """() => {
      const svg = document.querySelector('.treebox svg');
      const texts = [...svg.querySelectorAll('text')];
      const pick = pred => { const t = texts.find(pred); const c = getComputedStyle(t); const node = t.previousElementSibling; return { fill: c.fill, node: getComputedStyle(node).fill, size: parseFloat(c.fontSize) }; };
      return { a: pick(t => t.textContent === 'A'), b: pick(t => t.textContent.startsWith('B')), leaf: pick(t => t.textContent.includes('·')) };
    }"""
    tree_results = {th: _with_theme("boost/addition-and-multiplication-principles.html", th, tree_js, _tree_action) for th in ("dark", "light")}
    tree_ok = all(
        _contrast_ratio(r[k]["fill"], r[k]["node"]) >= 4.5
        for r in tree_results.values() for k in ("a", "b", "leaf")
    ) and all(r["leaf"]["size"] >= 11 for r in tree_results.values())
    reporter.check(tree_ok, "加法原理·路径树：A/B/叶子节点文字深浅主题下对比度 ≥4.5，叶子序号字号 ≥11px", str(tree_results))

    # 2) 图形的组合与分割：说明文字走主题色
    shape_js = """() => {
      const t = document.querySelector('.cut-svg .cut-caption');
      const stage = t.closest('.stage');
      const c = getComputedStyle(t), s = getComputedStyle(stage);
      return { fill: c.fill, bg: s.backgroundImage + ' ' + s.backgroundColor };
    }"""
    shape_results = {th: _with_theme("boost/shape-composition-and-splitting.html", th, shape_js) for th in ("dark", "light")}
    shape_ok = all(_min_contrast(r["fill"], _rgb_tokens(r["bg"])) >= 4.5 for r in shape_results.values())
    reporter.check(shape_ok, "图形的组合与分割：SVG 说明文字在深/浅主题下与舞台底色对比度 ≥4.5", str(shape_results))

    # 3) 周期问题：阶段图序号/高亮序号/说明文字
    period_js = """() => {
      const stage = document.querySelector('.stage');
      const pick = sel => { const t = document.querySelector(sel); const c = getComputedStyle(t); return { fill: c.fill, size: parseFloat(c.fontSize) }; };
      const s = getComputedStyle(stage);
      return { bg: s.backgroundImage + ' ' + s.backgroundColor, label: pick('.pos-label:not(.now)'), now: pick('.pos-label.now'), note: pick('.pos-note') };
    }"""
    period_results = {th: _with_theme("boost/periodicity-problems.html", th, period_js) for th in ("dark", "light")}
    period_ok = all(_min_contrast(r[k]["fill"], _rgb_tokens(r["bg"])) >= 4.5 for r in period_results.values() for k in ("label", "now", "note"))
    reporter.check(period_ok, "周期问题阶段图：组内序号、高亮序号与说明文字深浅主题下对比度 ≥4.5", str(period_results))

    # 4) 正反比例问题：暗色图表卡坐标轴标签
    prop_js = """() => {
      const svg = [...document.querySelectorAll('svg')].find(s => s.parentElement && /plot/.test(s.parentElement.className));
      const labels = [...svg.querySelectorAll('text')].map(t => { const c = getComputedStyle(t); return { text: t.textContent, fill: c.fill, size: parseFloat(c.fontSize) }; });
      return { labels, bg: getComputedStyle(svg.closest('.stage')).backgroundColor };
    }"""
    prop_results = {th: _with_theme("boost/direct-inverse-proportion-problems.html", th, prop_js) for th in ("dark", "light")}
    prop_ok = all(
        len(r["labels"]) >= 3 and all(_contrast_ratio(x["fill"], r["bg"]) >= 4.5 for x in r["labels"])
        for r in prop_results.values()
    )
    reporter.check(prop_ok, "正反比例问题：暗色图表卡坐标轴 x/y/0 标签对比度 ≥4.5", str(prop_results))

    # 5) 钟面数字 / 模拟钟刻度（人教 + 苏教）
    clock_js = """() => { const t = document.querySelector('svg .clock-number'); const c = getComputedStyle(t); return { fill: c.fill, size: parseFloat(c.fontSize) }; }"""
    clock_results = {th: _with_theme("renjiao/clock.html", th, clock_js) for th in ("dark", "light")}
    analog_js = """() => {
      const n = document.querySelector('.analog-number'), m = document.querySelector('.analog-minute-number'), k = document.querySelector('.analog-tick');
      const cn = getComputedStyle(n), cm = getComputedStyle(m), ck = getComputedStyle(k);
      return { num: { fill: cn.fill, size: parseFloat(cn.fontSize) }, minute: { fill: cm.fill, size: parseFloat(cm.fontSize) }, tick: ck.stroke };
    }"""
    analog_results = {}
    for path in ("renjiao/time-second.html", "sujiao/sj-time-second.html"):
        for th in ("dark", "light"):
            analog_results[f"{path}:{th}"] = _with_theme(path, th, analog_js)
    clock_ok = all(_contrast_ratio(r["fill"], "rgb(255,250,240)") >= 4.5 for r in clock_results.values()) and all(
        _contrast_ratio(r["num"]["fill"], "rgb(255,246,229)") >= 4.5
        and _contrast_ratio(r["minute"]["fill"], "rgb(255,246,229)") >= 4.5
        and _contrast_ratio(r["tick"], "rgb(255,246,229)") >= 4.5
        and r["num"]["size"] >= 24 and r["minute"]["size"] >= 12
        for r in analog_results.values()
    )
    reporter.check(clock_ok, "钟面刻度：认识钟表与时分秒模拟钟（人教+苏教）深/浅主题下数字、分钟刻度与刻度线均为深色高对比（≥4.5）", str({"clock": clock_results, "analog": analog_results}))

    # 6) 物品插画内微缩文字：奶瓶去掉 9px「奶」字改为奶滴图形，米袋「米」字放大
    icon_js = """() => {
      const icons = [...document.querySelectorAll('#objectList .lesson-object-icon, #massObjects .lesson-object-icon')];
      const texts = icons.flatMap(s => [...s.querySelectorAll('text')].map(t => ({ text: t.textContent, size: parseFloat(t.getAttribute('font-size') || '0') })));
      const milk = icons.find(s => s.innerHTML.includes('M18 10h12v6'));
      return { texts, milkHasText: !!milk && !!milk.querySelector('text'), milkHasDrop: !!milk && milk.innerHTML.includes('#3f78b5') };
    }"""
    icon_results = {}
    for path in ("sujiao/sj-gram-kg.html", "renjiao/gram-kg.html"):
        icon_results[path] = _with_theme(path, "dark", icon_js)
    icons_ok = all(
        not r["milkHasText"] and r["milkHasDrop"] and all(t["text"] != "奶" and t["size"] >= 14 for t in r["texts"])
        for r in icon_results.values()
    )
    reporter.check(icons_ok, "克和千克插画：奶瓶用奶滴图形取代 4.5px 微缩「奶」字，米袋「米」字放大到 ≥14（不再出现看不清的微缩文字）", str(icon_results))
    reporter.check(not H.errors_of(errs_svg), "图形标签可读性检查过程无控制台错误", H.errors_of(errs_svg))
    ctx_svg.close()

    # ---------------- 单元综合练习（每页 6 屏 × 6 题，位于数学小史之后） ----------------
    reporter.section("单元综合练习：222 页每页 6 屏 × 6 题（基础 3 / 变式 2 / 综合 1）、排在数学小史之后、作答判定/计分/重做与手机端无横向溢出")
    ctx_practice = H.new_context(browser, 1440, 900)
    page_p = ctx_practice.new_page()
    errs_p = H.attach_error_collectors(page_p)
    page_p.goto(base + "sujiao/sj-gram-kg.html", wait_until="networkidle")
    page_p.wait_for_timeout(700)
    p_info = page_p.evaluate("""() => {
      const main = document.querySelector('main');
      const secs = [...main.querySelectorAll(':scope > .lesson-section, :scope > section')];
      const histIdx = secs.findIndex(s => s.classList.contains('history-section'));
      const firstPrac = secs.findIndex(s => s.classList.contains('practice-section'));
      const pracs = [...document.querySelectorAll('.practice-section')];
      return {
        screens: pracs.length,
        cards: pracs.map(s => s.querySelectorAll('.practice-card').length),
        labels: pracs.map(s => s.getAttribute('aria-label')),
        practiceAfterHistory: histIdx >= 0 && firstPrac > histIdx && secs.slice(firstPrac).every(s => s.classList.contains('practice-section')),
        title: pracs[0] ? (pracs[0].querySelector('.practice-title')?.innerText || '').trim() : '',
        kicker: pracs[0] ? (pracs[0].querySelector('.practice-kicker')?.innerText || '').trim() : '',
        part: pracs[0] ? (pracs[0].querySelector('.practice-part')?.innerText || '').trim() : '',
        kinds: [...document.querySelectorAll('.practice-section:first-of-type .practice-card')].map(c => c.getAttribute('data-kind')),
        allKinds: [...document.querySelectorAll('.practice-card')].map(c => c.getAttribute('data-kind')),
      };
    }""")
    reporter.check(
        p_info["screens"] == 6 and p_info["cards"] == [6, 6, 6, 6, 6, 6] and p_info["practiceAfterHistory"]
        and "综合练习" in p_info["kicker"] and "第 1 / 6 屏" in p_info["part"]
        and any(k == "fill" for k in p_info["allKinds"]) and any(k == "choice" for k in p_info["allKinds"]),
        "综合练习位于数学小史之后：6 屏、每屏 6 题、第 1/6 屏标签与标题齐全，含填空与选择两种题型",
        str(p_info),
    )
    # 填空：先答错 → 再想想；再答对 → 答对并计分
    fill_card = page_p.locator('.practice-section').first.locator('.practice-card[data-kind="fill"]').first
    fill_card.scroll_into_view_if_needed()
    page_p.wait_for_timeout(200)
    correct_fill = (fill_card.get_attribute("data-answer") or "").split("|")[0]
    fill_card.locator(".practice-input").fill("999999")
    fill_card.locator(".practice-check").click()
    page_p.wait_for_timeout(150)
    wrong_state = fill_card.get_attribute("data-state")
    wrong_feedback = fill_card.locator(".practice-feedback").inner_text().strip()
    fill_card.locator(".practice-input").fill(correct_fill)
    fill_card.locator(".practice-check").click()
    page_p.wait_for_timeout(150)
    reporter.check(
        wrong_state == "wrong" and "再想想" in wrong_feedback and fill_card.get_attribute("data-state") == "correct"
        and "答对了" in fill_card.locator(".practice-feedback").inner_text()
        and page_p.locator(".practice-section").first.locator(".practice-scorebar").get_attribute("data-correct-count") == "1",
        "填空题：答错显示“再想想”并允许重试，答对显示“答对了”及解析，本屏计分 1/6",
        f"wrong={wrong_state} feedback={wrong_feedback[:20]}",
    )
    # 选择：点错 → 再点对
    choice_card = page_p.locator('.practice-section').first.locator('.practice-card[data-kind="choice"]').first
    if choice_card.count() == 0:
        choice_card = page_p.locator('.practice-card[data-kind="choice"]').first
    choice_card.scroll_into_view_if_needed()
    page_p.wait_for_timeout(150)
    choice_answer = choice_card.get_attribute("data-answer") or ""
    option_texts = choice_card.locator(".practice-choice").all_inner_texts()
    wrong_idx = next((i for i, txt in enumerate(option_texts) if choice_answer not in txt), None)
    right_idx = next((i for i, txt in enumerate(option_texts) if choice_answer in txt), None)
    if wrong_idx is not None:
        choice_card.locator(".practice-choice").nth(wrong_idx).click()
        page_p.wait_for_timeout(120)
    wrong_choice_state = choice_card.get_attribute("data-state")
    if right_idx is not None:
        choice_card.locator(".practice-choice").nth(right_idx).click()
        page_p.wait_for_timeout(120)
    reporter.check(
        wrong_choice_state == "wrong" and choice_card.get_attribute("data-state") == "correct"
        and "答对了" in choice_card.locator(".practice-feedback").inner_text(),
        "选择题：先点错选项显示再想想，再点正确选项变为答对",
        f"options={option_texts} wrongState={wrong_choice_state}",
    )
    # 重做本屏：分数与作答清空
    page_p.locator(".practice-section").first.locator(".practice-reset").click()
    page_p.wait_for_timeout(200)
    reset_info = page_p.locator(".practice-section").first.evaluate("""(sec) => ({
      score: sec.querySelector('.practice-scorebar')?.getAttribute('data-correct-count'),
      states: [...sec.querySelectorAll('.practice-card')].map(c => c.getAttribute('data-state')),
      inputs: [...sec.querySelectorAll('.practice-input')].map(i => i.value),
    })""")
    reporter.check(
        reset_info["score"] == "0" and all(s == "idle" for s in reset_info["states"]) and all(v == "" for v in reset_info["inputs"]),
        "『重做本屏』清空本屏作答与得分，恢复待答状态",
        str(reset_info),
    )
    # 无数学小史的页面：练习仍排在页尾（最后一个 section 为综合练习）
    page_p.goto(base + "renjiao/addsub-100.html", wait_until="networkidle")
    page_p.wait_for_timeout(650)
    tail_info = page_p.evaluate("""() => {
      const main = document.querySelector('main');
      const secs = [...main.querySelectorAll(':scope > .lesson-section, :scope > section')];
      const last = secs[secs.length - 1];
      return {
        screens: document.querySelectorAll('.practice-section').length,
        cards: [...document.querySelectorAll('.practice-section')].map(s => s.querySelectorAll('.practice-card').length),
        lastPractice: !!last && last.classList.contains('practice-section'),
        history: document.querySelectorAll('.history-section').length,
      };
    }""")
    reporter.check(
        tail_info["screens"] == 6 and tail_info["cards"] == [6, 6, 6, 6, 6, 6] and tail_info["lastPractice"],
        "手写页（人教版 100 以内加减法一）同样在页尾追加 6 屏 × 6 题综合练习",
        str(tail_info),
    )
    ctx_practice.close()
    ctx_practice_m = H.new_context(browser, 390, 844)
    page_pm = ctx_practice_m.new_page()
    errs_pm = H.attach_error_collectors(page_pm)
    page_pm.goto(base + "sujiao/sj-gram-kg.html", wait_until="networkidle")
    page_pm.wait_for_timeout(650)
    pm_info = page_pm.evaluate("""() => {
      const secs = [...document.querySelectorAll('.practice-section')];
      const first = secs[0];
      return {
        screens: secs.length,
        cards: secs.map(s => s.querySelectorAll('.practice-card').length),
        ox: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        promptFs: first ? parseFloat(getComputedStyle(first.querySelector('.practice-prompt')).fontSize) : 0,
        inputFs: first ? parseFloat(getComputedStyle(first.querySelector('.practice-input')).fontSize) : 0,
        gridCols: first ? getComputedStyle(first.querySelector('.practice-grid')).gridTemplateColumns.split(' ').length : 0,
        scaled: secs.filter(s => s.classList.contains('snap-screen-scaled')).length,
      };
    }""")
    reporter.check(
        pm_info["screens"] == 6 and pm_info["cards"] == [6, 6, 6, 6, 6, 6] and pm_info["ox"] <= 0
        and pm_info["promptFs"] >= 14 and pm_info["inputFs"] >= 15 and pm_info["gridCols"] == 1 and not H.errors_of(errs_pm),
        "手机 390：综合练习 6 屏结构完整、单列排布、题干与输入框字号清晰、无横向溢出",
        str(pm_info),
    )
    ctx_practice_m.close()
    reporter.check(not H.errors_of(errs_p), "综合练习交互过程无控制台错误", H.errors_of(errs_p))

    # ---------------- 三关 / 试点 / 手写页反馈统一 + 404 页 ----------------
    reporter.section("三关 / 试点 / 手写页反馈统一（徽标 / aria-live / 抖动 / 通关庆祝 / 静音开关）+ 自定义 404 页")
    ctx_fb = H.new_context(browser, 1440, 900)
    fb_page = ctx_fb.new_page()
    fb_errs = H.attach_error_collectors(fb_page)

    # 内容树三关
    fb_page.goto(base + "renjiao/percent-2.html", wait_until="networkidle")
    H.wait_page_ready(fb_page)
    fb_page.wait_for_timeout(500)
    q_init = fb_page.evaluate("""() => {
      const fb = document.querySelector('.answer-feedback');
      const t = document.querySelector('.lesson-sound-toggle');
      return { role: fb ? fb.getAttribute('role') : null, live: fb ? fb.getAttribute('aria-live') : null,
        toggle: t ? { w: Math.round(t.getBoundingClientRect().width), pressed: t.getAttribute('aria-pressed') } : null };
    }""")
    reporter.check(q_init["role"] == "status" and q_init["live"] == "polite",
                   "内容树三关：判题反馈带 role=status / aria-live=polite", str(q_init))
    reporter.check(q_init["toggle"] is not None and q_init["toggle"]["w"] >= 42 and q_init["toggle"]["pressed"] == "false",
                   "内容树三关：挂载三关的页面出现互动音效开关", str(q_init))
    q_answers = fb_page.evaluate("() => [...document.querySelectorAll('.challenge-card')].map(c => c.dataset.answer || '')")
    q0 = fb_page.locator(".challenge-card").first
    q0.locator("input").fill("999")
    q0.locator(".check-answer").click()
    fb_page.wait_for_timeout(160)
    q_bad = fb_page.evaluate("""() => {
      const c = document.querySelector('.challenge-card');
      const fb = c.querySelector('.answer-feedback');
      const input = c.querySelector('input');
      return { fbCls: fb.className, icon: getComputedStyle(fb, '::before').content,
        inputCls: input.className, inputAnim: getComputedStyle(input).animationName };
    }""")
    reporter.check("bad" in q_bad["fbCls"] and "is-flash" in q_bad["fbCls"] and "✕" in q_bad["icon"],
                   "内容树三关：答错时反馈显示 ✕ 徽标并播放入场动效", str(q_bad))
    reporter.check("stage-shake" in q_bad["inputCls"] and q_bad["inputAnim"] == "stageShake",
                   "内容树三关：答错时输入框抖动提示", str(q_bad))
    for i, raw in enumerate(q_answers):
        card = fb_page.locator(".challenge-card").nth(i)
        card.locator("input").fill(raw.split("|")[0])
        card.locator(".check-answer").click()
        fb_page.wait_for_timeout(150)
    fb_page.wait_for_timeout(260)
    q_done = fb_page.evaluate("""() => {
      const banner = document.querySelector('.stage-celebrate.is-fixed');
      const fb = document.querySelector('.challenge-card .answer-feedback');
      return { banner: banner ? banner.textContent.trim() : null, pos: banner ? getComputedStyle(banner).position : null,
        score: document.querySelector('.score-bar strong b') ? document.querySelector('.score-bar strong b').textContent : null,
        icon: fb ? getComputedStyle(fb, '::before').content : null };
    }""")
    reporter.check(q_done["banner"] == "三关通过，已经会用了！" and q_done["pos"] == "fixed" and q_done["score"] == "3" and "✓" in (q_done["icon"] or ""),
                   "内容树三关：三题全对弹出通关庆祝横幅并显示 ✓ 徽标", str(q_done))
    fb_page.wait_for_timeout(2700)

    # 手写页 QuizDeck（整屏拆分会把 .quiz-deck 子卡片移入 .quiz-screen，仍需正常反馈）
    fb_page.goto(base + "renjiao/addsub-100.html", wait_until="networkidle")
    H.wait_page_ready(fb_page)
    fb_page.wait_for_timeout(500)
    h_answers = fb_page.evaluate("() => [...document.querySelectorAll('.challenge-card')].map(c => c.dataset.answer || '')")
    h0 = fb_page.locator(".challenge-card").first
    h0.locator("input").fill("999")
    h0.locator(".check-answer").click()
    fb_page.wait_for_timeout(160)
    h_bad = fb_page.evaluate("""() => {
      const fb = document.querySelector('.challenge-card .answer-feedback');
      return { cls: fb.className, icon: getComputedStyle(fb, '::before').content, live: fb.getAttribute('aria-live'),
        toggle: !!document.querySelector('.lesson-sound-toggle') };
    }""")
    reporter.check("bad" in h_bad["cls"] and "✕" in (h_bad["icon"] or "") and h_bad["live"] == "polite" and h_bad["toggle"],
                   "手写页三关（QuizDeck）：答错显示 ✕ 徽标、aria-live 与音效开关", str(h_bad))
    for i, raw in enumerate(h_answers):
        card = fb_page.locator(".challenge-card").nth(i)
        card.locator("input").fill(raw.split("|")[0])
        card.locator(".check-answer").click()
        fb_page.wait_for_timeout(150)
    fb_page.wait_for_timeout(260)
    h_done = fb_page.evaluate("""() => {
      const b = document.querySelector('.lesson-celebrate');
      return { banner: b ? b.textContent.trim() : null, score: document.querySelector('.score-bar strong b') ? document.querySelector('.score-bar strong b').textContent : null };
    }""")
    reporter.check(h_done["banner"] == "三关通过，已经会用了！" and h_done["score"] == "3",
                   "手写页三关（QuizDeck）：三题全对弹出通关庆祝横幅", str(h_done))
    fb_page.wait_for_timeout(2700)

    # 试点页
    fb_page.goto(base + "beijing/bj-prep-count.html", wait_until="networkidle")
    H.wait_page_ready(fb_page)
    fb_page.wait_for_timeout(600)
    p_cards = fb_page.evaluate("() => [...document.querySelectorAll('.pilot-challenge')].map(c => ({ kind: c.dataset.kind, answer: c.dataset.answer || '' }))")
    reporter.check(len(p_cards) == 3 and fb_page.locator(".lesson-sound-toggle").count() == 1,
                   "试点课程页：三关卡片与互动音效开关就绪", str(p_cards))
    for i, c in enumerate(p_cards):
        card = fb_page.locator(".pilot-challenge").nth(i)
        if c["kind"] == "choice":
            card.locator(".pilot-btn-option", has_text=c["answer"]).first.click()
        else:
            card.locator(".pilot-input").fill(c["answer"].split("|")[0])
        card.locator(".pilot-btn-primary").click()
        fb_page.wait_for_timeout(220)
    fb_page.wait_for_timeout(260)
    p_done = fb_page.evaluate("""() => {
      const b = document.querySelector('.lesson-celebrate');
      const fb = document.querySelector('.pilot-feedback.good');
      return { states: [...document.querySelectorAll('.pilot-challenge')].map(c => c.dataset.state),
        icon: fb ? getComputedStyle(fb, '::before').content : null,
        banner: b ? b.textContent.trim() : null };
    }""")
    reporter.check(p_done["states"] == ["correct", "correct", "correct"] and "✓" in (p_done["icon"] or "") and p_done["banner"] == "三关通过，已经会用了！",
                   "试点课程页：三关全对显示 ✓ 徽标并弹出通关庆祝横幅", str(p_done))
    reporter.check(not H.errors_of(fb_errs), "三关 / 试点 / 手写页反馈增强无控制台错误", H.errors_of(fb_errs))
    ctx_fb.close()

    # 404 页
    ctx_404 = H.new_context(browser, 1440, 900)
    page_404 = ctx_404.new_page()
    errs_404 = H.attach_error_collectors(page_404)
    resp = page_404.goto(base + "404.html", wait_until="networkidle")
    page_404.wait_for_timeout(300)
    nf = page_404.evaluate("""() => ({
      title: document.title, h1: document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : '',
      robots: document.querySelector('meta[name=robots]') ? document.querySelector('meta[name=robots]').getAttribute('content') : '',
      home: [...document.querySelectorAll('a')].some(a => a.getAttribute('href') === 'https://damoqiongqiu.github.io/math-viz/'),
      catalogs: new Set([...document.querySelectorAll('a[href*="/catalog.html"]')].map(a => a.getAttribute('href'))).size,
      theme: document.documentElement.dataset.theme,
      overflow: document.documentElement.scrollWidth - innerWidth,
    })""")
    reporter.check(resp is not None and resp.status == 200 and "404" in nf["title"] and "走丢" in nf["h1"] and "noindex" in nf["robots"],
                   "404 页：可访问、含 404 标题与 noindex 元信息", str(nf))
    reporter.check(nf["home"] and nf["catalogs"] >= 9 and nf["theme"] == "dark" and nf["overflow"] <= 0,
                   "404 页：首页与九版教材目录入口齐全、默认深色、无横向溢出", str(nf))
    reporter.check(not H.errors_of(errs_404), "404 页无控制台错误", H.errors_of(errs_404))
    ctx_404.close()
    ctx_404m = H.new_context(browser, 390, 844, mobile=True, touch=True, init_script="window.localStorage.setItem('math-viz:theme','light');")
    page_404m = ctx_404m.new_page()
    page_404m.goto(base + "404.html", wait_until="networkidle")
    page_404m.wait_for_timeout(300)
    nf_m = page_404m.evaluate("""() => ({ theme: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, overflow: document.documentElement.scrollWidth - innerWidth })""")
    reporter.check(nf_m["theme"] == "light" and nf_m["bg"] == "rgb(246, 242, 233)" and nf_m["overflow"] <= 0,
                   "404 页：浅色主题跟随与手机 390 布局正常", str(nf_m))
    ctx_404m.close()
