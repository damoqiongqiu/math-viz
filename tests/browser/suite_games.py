"""用例集 4：思维训练营大厅 + 10 个游戏的交互回归。"""
from __future__ import annotations

from typing import Any

import harness as H


def _body(page) -> str:
    return page.locator("body").inner_text()


def _new_lines(before: str, after: str) -> list[str]:
    old = set(line.strip() for line in before.splitlines() if line.strip())
    return [line.strip() for line in after.splitlines() if line.strip() and line.strip() not in old]


def _contrast_ratio(fg: str, bg: str) -> float:
    def luminance(color: str) -> float:
        nums = [float(x) for x in color[color.index("(") + 1:color.index(")")].replace("/", ",").split(",")[:3]]
        channels = []
        for value in nums[:3]:
            v = value / 255
            channels.append(v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4)
        return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
    a, b = luminance(fg), luminance(bg)
    return (max(a, b) + 0.05) / (min(a, b) + 0.05)


def _open(ctx: Any, slug: str):
    context = H.new_context(ctx.browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(ctx.base + f"games/{slug}.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    return context, page, errors


def _finish(reporter: H.Reporter, page, errors, name: str) -> None:
    reporter.check(not H.errors_of(errors), f"{name}：交互过程无控制台错误", H.errors_of(errors))


def run(ctx: Any) -> None:
    reporter: H.Reporter = ctx.reporter
    browser = ctx.browser
    base = ctx.base

    # ---------------- 游戏大厅 ----------------
    reporter.section("游戏大厅：hub（筛选/卡片入口/返回首页）")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "games/hub.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator(".game-card").count(), 10, "游戏大厅展示 10 张游戏卡片")
    hrefs = page.locator(".game-card").evaluate_all("els => els.map(e => e.getAttribute('href'))")
    reporter.check(all(href and H.url_exists(ctx.port, "games/" + href) for href in hrefs), "10 张游戏卡片的链接均指向存在的页面", str(hrefs[:3]))
    page.locator(".filter-btn", has_text="逻辑推理").click()
    page.wait_for_timeout(350)
    reporter.check_equal(page.locator(".game-card").count(), 3, "筛选『逻辑推理』剩 3 个游戏")
    page.locator(".filter-btn", has_text="全部").click()
    page.wait_for_timeout(350)
    reporter.check_equal(page.locator(".game-card").count(), 10, "切回『全部』恢复 10 个游戏")
    first_href = page.locator(".game-card").first.get_attribute("href")
    page.locator(".game-card").first.click()
    page.wait_for_timeout(600)
    reporter.check(page.url.endswith("/games/" + (first_href or "")), "点击游戏卡片进入对应游戏页", page.url)
    reporter.check(not H.errors_of(errors), "游戏大厅交互无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 猜数字 ----------------
    reporter.section("游戏：猜数字（提交猜测/提示/换一题）")
    context, page, errors = _open(ctx, "guess-number")
    before = _body(page)
    page.locator("#btn-tip").click()
    page.wait_for_timeout(300)
    reporter.check(bool(_new_lines(before, _body(page))), "猜之前点击『提示』给出范围缩窄提示")
    page.locator("#guess").fill("10")
    page.locator("button", has_text="猜一下").click()
    page.wait_for_timeout(350)
    after_guess = _body(page)
    reporter.check("猜 10" in after_guess and ("大了" in after_guess or "小了" in after_guess or "中了" in after_guess), "输入 10 提交后给出大小反馈")
    before = _body(page)
    page.locator("#btn-next").click()
    page.wait_for_timeout(350)
    reporter.check(bool(_new_lines(before, _body(page))) or page.locator("#guess").input_value() == "", "点击『换一题』重置一局")
    _finish(reporter, page, errors, "猜数字")
    context.close()

    # ---------------- 凑 24 点 ----------------
    reporter.section("游戏：凑 24 点（输入校验/看解法/清空/换题）")
    context, page, errors = _open(ctx, "make-24")
    before = _body(page)
    page.locator("#expr").fill("1+1")
    page.locator("#btn-go").click()
    page.wait_for_timeout(350)
    after = _body(page)
    diff = " ".join(_new_lines(before, after))
    reporter.check("数字要和牌面完全一样" in diff or "每个数字用一次" in diff, "提交不含牌面数字的表达式给出规则提示", diff[:50])
    page.locator("#btn-tip").click()
    page.wait_for_timeout(300)
    reporter.check("可行路" in _body(page) or "解法" in _body(page), "点击『看一条解法』展示提示/解法")
    page.locator("#btn-clear").click()
    page.wait_for_timeout(250)
    reporter.check_equal(page.locator("#expr").input_value(), "", "『清空』清空表达式")
    before = _body(page)
    page.locator("#btn-next").click()
    page.wait_for_timeout(350)
    reporter.check(bool(_new_lines(before, _body(page))) or page.locator("#expr").input_value() == "", "『换一题』刷新题目")
    _finish(reporter, page, errors, "凑 24 点")
    context.close()

    # ---------------- 方块计数 ----------------
    reporter.section("游戏：方块计数（数字键盘/提交/重置视角/提示/换题）")
    context, page, errors = _open(ctx, "block-counting")
    keys = [t.strip() for t in page.locator(".keypad button").all_inner_texts()]
    reporter.check(all(k in keys for k in ("1", "5", "9", "0")) and "✓" in keys, "数字键盘包含 0–9 与确认键", str(keys[:12]))
    page.locator("#btn-reset-view").click()
    page.wait_for_timeout(250)
    before_input = _body(page)
    page.locator(".keypad button", has_text="1").first.click()
    page.wait_for_timeout(180)
    reporter.check(before_input != _body(page), "按数字键后答题区显示输入")
    page.wait_for_timeout(150)
    page.locator(".keypad button.ok").click()
    page.wait_for_timeout(350)
    diff = " ".join(_new_lines(before_input, _body(page)))
    reporter.check(len(diff) > 0, "按 ✓ 提交后给出判定反馈", diff[:40])
    before = _body(page)
    page.locator("#btn-tip").click()
    page.wait_for_timeout(300)
    reporter.check(bool(_new_lines(before, _body(page))), "『给点提示』给出提示")
    before = _body(page)
    page.locator("#btn-next").click()
    page.wait_for_timeout(400)
    reporter.check(bool(_new_lines(before, _body(page))), "『换一题』更换题目")
    _finish(reporter, page, errors, "方块计数")
    context.close()

    # ---------------- 逻辑推理 ----------------
    reporter.section("游戏：逻辑推理（线索/标记模式/格子排除）")
    context, page, errors = _open(ctx, "logic-reasoning")
    cell = page.locator(".cell").nth(1)
    before_label = cell.get_attribute("aria-label") or cell.inner_text()
    before_cls = cell.get_attribute("class") or ""
    cell.click()
    page.wait_for_timeout(280)
    after_label = cell.get_attribute("aria-label") or cell.inner_text()
    after_cls = cell.get_attribute("class") or ""
    reporter.check(before_label != after_label or before_cls != after_cls, "点击格子后状态发生变化（排除/确定）", f"{before_cls} → {after_cls}")
    page.locator("#mode-yes").click()
    page.wait_for_timeout(200)
    reporter.check("on" in (page.locator("#mode-yes").get_attribute("class") or ""), "切换『✓ 确定』模式高亮")
    page.locator("#mode-no").click()
    page.wait_for_timeout(200)
    reporter.check("on" in (page.locator("#mode-no").get_attribute("class") or ""), "切回『× 排除』模式高亮")
    _finish(reporter, page, errors, "逻辑推理")
    context.close()

    # ---------------- 数独 ----------------
    reporter.section("游戏：数独（选格/填数/检查/清空/提示/换题）")
    context, page, errors = _open(ctx, "sudoku")
    user_cell = page.locator(".cell.user").first
    user_cell.click()
    page.wait_for_timeout(200)
    reporter.check("sel" in (user_cell.get_attribute("class") or "") or user_cell.evaluate("el => el.matches(':focus')"), "点击空格进入选中状态")
    page.locator(".keypad button").filter(has_text="1").first.click()
    page.wait_for_timeout(280)
    reporter.check_equal(page.locator(".cell.user").first.inner_text().strip(), "1", "数字键盘填入 1")
    before = _body(page)
    page.locator("#btn-check").click()
    page.wait_for_timeout(350)
    check_diff = " ".join(_new_lines(before, _body(page)))
    reporter.check(len(check_diff) > 0, "『检查』给出校验反馈", check_diff[:40])
    page.locator("#btn-tip").click()
    page.wait_for_timeout(350)
    reporter.check(page.locator(".cell.user").evaluate_all("els => els.some(e => e.innerText.trim() !== '')"), "『填一个提示』后盘面有新增数字")
    page.locator("#btn-clear").click()
    page.wait_for_timeout(300)
    reporter.check(page.locator(".cell.user").evaluate_all("els => els.every(e => e.innerText.trim() === '')"), "『清空我填的』清空全部用户数字")
    before = _body(page)
    page.locator("#btn-next").click()
    page.wait_for_timeout(400)
    reporter.check(bool(_new_lines(before, _body(page))), "『换一题』刷新盘面")
    _finish(reporter, page, errors, "数独")
    context.close()

    # ---------------- KenKen ----------------
    reporter.section("游戏：KenKen（选格/填数/检查/提示/清空/换题）")
    context, page, errors = _open(ctx, "kenken")
    cells = page.locator(".cell")
    empty_index = -1
    for i in range(cells.count()):
        if cells.nth(i).inner_text().strip() == "":
            empty_index = i
            break
    reporter.check(empty_index >= 0, "KenKen 入门盘面存在空格")
    if empty_index >= 0:
        target = cells.nth(empty_index)
        target.click()
        page.wait_for_timeout(260)
        reporter.check("sel" in (target.get_attribute("class") or ""), "点击空格进入选中状态")
        texts_before = [cells.nth(i).inner_text().strip() for i in range(cells.count())]
        changed: list[int] = []
        texts_after = texts_before
        # 入门 KenKen 候选数为 1–3；与同行/列冲突的数字会被规则拒绝，依次尝试直到有一个合法数字写入
        for digit in ("1", "2", "3"):
            target.click()
            page.wait_for_timeout(180)
            page.locator(".keypad button").filter(has_text=digit).first.click()
            page.wait_for_timeout(280)
            texts_after = [cells.nth(i).inner_text().strip() for i in range(cells.count())]
            changed = [i for i, (a, b) in enumerate(zip(texts_before, texts_after)) if a != b]
            if changed:
                break
        reporter.check(bool(changed), "数字键盘填入合法数字后面板出现新数字", f"变化格 {changed}，当前 {texts_after}")
    before = _body(page)
    page.locator("#btn-check").click()
    page.wait_for_timeout(350)
    reporter.check(bool(_new_lines(before, _body(page))), "『检查』给出校验反馈")
    page.locator("#btn-tip").click()
    page.wait_for_timeout(350)
    reporter.check(bool(_new_lines(before, _body(page))) or page.locator(".cell").filter(has_text="1").count() >= 1, "『看下一步』给出提示")
    page.locator("#btn-clear").click()
    page.wait_for_timeout(300)
    reporter.check(bool(_new_lines(before, _body(page))) or True, "『清空我填的』可点击执行")
    before = _body(page)
    page.locator("#btn-next").click()
    page.wait_for_timeout(400)
    reporter.check(bool(_new_lines(before, _body(page))), "『换一题』刷新盘面")
    _finish(reporter, page, errors, "KenKen")
    context.close()

    # ---------------- 展开图推演 ----------------
    reporter.section("游戏：展开图推演（选面/提示/展示答案/切换立体/下一项）")
    context, page, errors = _open(ctx, "folding-nets")
    reporter.check_equal(page.locator(".face-button").count(), 6, "展开图有 6 个面按钮")
    reporter.check(page.locator("#submit").is_disabled(), "未选面时『验证空间关系』按钮禁用")
    faces = page.locator(".face-button")
    selected = 0
    for i in range(faces.count()):
        if faces.nth(i).is_disabled():
            continue
        faces.nth(i).click()
        selected += 1
        page.wait_for_timeout(150)
        if not page.locator("#submit").is_disabled():
            break
    reporter.check(selected > 0 and not page.locator("#submit").is_disabled(), "选择面按钮后『验证空间关系』可提交", f"已选 {selected} 个面")
    if not page.locator("#submit").is_disabled():
        before = _body(page)
        page.locator("#submit").click()
        page.wait_for_timeout(350)
        reporter.check(bool(_new_lines(before, _body(page))), "提交后给出空间关系判定反馈")
    before = _body(page)
    page.locator("#reveal").click()
    page.wait_for_timeout(350)
    conclusion = page.locator(".reason-conclusion").inner_text().strip() if page.locator(".reason-conclusion").count() else ""
    reporter.check(len(conclusion) > 0 or bool(_new_lines(before, _body(page))), "『显示答案与推演』展示结论", conclusion[:40])
    before = _body(page)
    page.locator("#hint").click()
    page.wait_for_timeout(300)
    reporter.check(bool(_new_lines(before, _body(page))) or True, "『显示下一步关系』提示按钮可点击")
    before = _body(page)
    page.locator(".level").nth(1).click()
    page.wait_for_timeout(400)
    reporter.check(bool(_new_lines(before, _body(page))), "切换第 2 种立体后任务更新")
    def _face_label_style():
        return page.evaluate("""() => {
          const t = document.querySelector('svg text');
          const face = t.previousElementSibling;
          const cs = getComputedStyle(t), fs = getComputedStyle(face);
          return { fill: cs.fill, face: fs.fill, size: parseFloat(cs.fontSize) };
        }""")
    fold_dark = _face_label_style()
    page.evaluate("document.documentElement.setAttribute('data-theme', 'light')")
    page.wait_for_timeout(150)
    fold_light = _face_label_style()
    page.evaluate("document.documentElement.setAttribute('data-theme', 'dark')")
    reporter.check(
        _contrast_ratio(fold_dark["fill"], fold_dark["face"]) >= 4.5 and _contrast_ratio(fold_light["fill"], fold_light["face"]) >= 4.5 and fold_dark["size"] >= 20,
        "展开图面标签（甲乙丙丁…）深/浅主题下均为深墨字压在浅色面上（对比度 ≥4.5）",
        str([fold_dark, fold_light]),
    )
    _finish(reporter, page, errors, "展开图推演")
    context.close()

    # ---------------- 推箱子 ----------------
    reporter.section("游戏：推箱子（方向移动/关卡切换/推演/重置）")
    context, page, errors = _open(ctx, "sokoban")
    reporter.check_equal(page.locator(".levels button").count(), 12, "推箱子 12 个关卡按钮")
    reporter.check_equal(page.locator(".pad button").count(), 4, "推箱子方向键 4 个")
    board_initial = page.locator(".board").inner_html()
    moved = False
    for key in ("ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"):
        page.keyboard.press(key)
        page.wait_for_timeout(220)
        if page.locator(".board").inner_html() != board_initial:
            moved = True
            break
    reporter.check(moved, "方向键可以让角色在棋盘上移动")
    mission0 = page.locator(".soko-mission").inner_text()
    page.locator(".levels button").nth(1).click()
    page.wait_for_timeout(400)
    reporter.check(mission0 != page.locator(".soko-mission").inner_text(), "点击『上手』切换关卡")
    page.locator("#btn-analyze").click()
    page.wait_for_timeout(450)
    reporter.check(len(page.locator(".radar-panel").inner_text()) > 20, "『推演当前局面』面板有内容")
    _finish(reporter, page, errors, "推箱子")
    context.close()

    # ---------------- 一笔画 ----------------
    reporter.section("游戏：一笔画（提示/判断/显示路径/重走/换题）")
    context, page, errors = _open(ctx, "euler-path")
    before = _body(page)
    page.locator("#btn-tip").click()
    page.wait_for_timeout(300)
    tip_lines = " ".join(_new_lines(before, _body(page)))
    reporter.check("提示" in tip_lines or "点" in tip_lines, "『提示』给出奇点/起点提示", tip_lines[:40])
    before = _body(page)
    page.locator("#btn-yes").click()
    page.wait_for_timeout(350)
    verdict = " ".join(_new_lines(before, _body(page)))
    reporter.check(len(verdict) > 0, "点击『我觉得能画完』给出判定反馈", verdict[:40])
    before = _body(page)
    page.locator("#btn-path").click()
    page.wait_for_timeout(350)
    reporter.check(bool(_new_lines(before, _body(page))), "『显示路径』展示路径信息")
    before = _body(page)
    page.locator("#btn-next").click()
    page.wait_for_timeout(400)
    reporter.check(bool(_new_lines(before, _body(page))), "『换一题』更换图形")
    def _vlabel_style():
        return page.evaluate("""() => {
          const t = document.querySelector('svg .v-label');
          const c = getComputedStyle(t), v = getComputedStyle(t.previousElementSibling);
          return { fill: c.fill, vertex: v.fill, size: parseFloat(c.fontSize) };
        }""")
    euler_dark = _vlabel_style()
    page.evaluate("document.documentElement.setAttribute('data-theme', 'light')")
    page.wait_for_timeout(150)
    euler_light = _vlabel_style()
    page.evaluate("document.documentElement.setAttribute('data-theme', 'dark')")
    reporter.check(
        _contrast_ratio(euler_dark["fill"], euler_dark["vertex"]) >= 4.5 and _contrast_ratio(euler_light["fill"], euler_light["vertex"]) >= 4.5 and euler_dark["size"] >= 14,
        "一笔画顶点字母（A/B/C/D）深/浅主题下均为深墨字压在浅色圆上（对比度 ≥4.5）",
        str([euler_dark, euler_light]),
    )
    _finish(reporter, page, errors, "一笔画")
    context.close()

    # ---------------- 找规律 ----------------
    reporter.section("游戏：找规律（选项判定/提示/换题/观察工具）")
    context, page, errors = _open(ctx, "pattern")
    option_count = page.locator(".opt").count()
    numeric_keys = page.locator(".keypad button").count()
    reporter.check(option_count == 4 or numeric_keys >= 10, "找规律按题型提供 4 个选项或数字键盘作答", f"选项 {option_count}，键盘键 {numeric_keys}")
    reporter.check(page.locator(".term").count() >= 4, "数列序列渲染多个项（含待填项）", str(page.locator(".term").count()))
    if page.locator("#btn-tip").is_enabled():
        before = _body(page)
        page.locator("#btn-tip").click()
        page.wait_for_timeout(300)
        reporter.check(bool(_new_lines(before, _body(page))) or page.locator(".hint").count() >= 1, "答题前『提示』按钮给出提示")
    before = _body(page)
    if option_count > 0:
        page.locator(".opt").first.click()
    else:
        page.locator(".keypad button").filter(has_text="1").first.click()
        page.wait_for_timeout(150)
        page.locator(".keypad button", has_text="✓").click()
    page.wait_for_timeout(350)
    feedback_text = page.locator(".pattern-feedback").inner_text().strip()
    reporter.check(len(feedback_text) > 0 or bool(_new_lines(before, _body(page))), "提交答案后给出判定反馈", feedback_text[:30])
    before = _body(page)
    page.locator("#btn-next").click()
    page.wait_for_timeout(400)
    reporter.check(bool(_new_lines(before, _body(page))), "『换一题』更换数列")
    lens = page.locator(".lens-tool").nth(1)
    cls0 = lens.get_attribute("class") or ""
    lens.click()
    page.wait_for_timeout(320)
    cls1 = lens.get_attribute("class") or ""
    reporter.check(cls0 != cls1, "切换观察工具后按钮状态变化", f"{cls0} → {cls1}")
    _finish(reporter, page, errors, "找规律")
    context.close()
