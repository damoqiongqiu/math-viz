"""用例集 7：期中 / 期末在线试卷（首页与目录页入口、24 套试卷选择、在线作答与自动阅卷、重做与最好成绩、主题与手机端）。"""
from __future__ import annotations

import json
from typing import Any

import harness as H

BEST_KEY = "math-viz:exam-best"


def _card_ids(page) -> list[str]:
    return page.evaluate("() => [...document.querySelectorAll('.exam-paper-card:not(.exam-unit-card)')].map(a => a.getAttribute('data-paper-id'))")


def _best_map(page) -> dict[str, Any]:
    raw = page.evaluate(f"() => localStorage.getItem('{BEST_KEY}')")
    try:
        return json.loads(raw) if raw else {}
    except Exception:  # noqa: BLE001
        return {}


def _answer_all(page, wrong_ids: set[str] | None = None, blank_ids: set[str] | None = None) -> None:
    """按 data-answer 作答：默认全部答对；wrong_ids 故意答错，blank_ids 留空。"""
    wrong_ids = wrong_ids or set()
    blank_ids = blank_ids or set()
    questions = page.locator(".exam-q")
    total = questions.count()
    for i in range(total):
        q = questions.nth(i)
        qid = f"{q.get_attribute('data-section')}-{q.get_attribute('data-number')}"
        if qid in blank_ids:
            continue
        kind = q.get_attribute("data-kind")
        answer = q.get_attribute("data-answer") or ""
        if kind == "choice":
            buttons = q.locator("button")
            values = []
            for j in range(buttons.count()):
                b = buttons.nth(j)
                label = b.get_attribute("aria-label")
                text = b.inner_text().strip()
                value = label.split(" ", 1)[1] if label and " " in label else text
                values.append((b, value, text))
            if qid in wrong_ids:
                for b, value, _ in values:
                    if value != answer:
                        b.click()
                        break
            else:
                for b, value, _ in values:
                    if value == answer:
                        b.click()
                        break
                else:
                    raise AssertionError(f"{qid} 找不到正确选项 {answer!r}：{values}")
        else:
            value = answer.split("|")[0]
            if qid in wrong_ids:
                value = "999999"
            q.locator("input").fill(value)
    page.wait_for_timeout(120)


def _open_paper_card(page, paper_id: str) -> None:
    page.locator(f'.exam-paper-card[data-paper-id="{paper_id}"]').click()
    page.wait_for_timeout(450)
    page.wait_for_selector(f".exam-paper, .exam-result", timeout=5000)


def run(ctx: Any) -> None:
    reporter: H.Reporter = ctx.reporter
    browser = ctx.browser
    base = ctx.base

    # ---------------- 入口：首页与目录页 ----------------
    reporter.section("期中期末入口：首页学习入口卡片 + 人教/苏教目录页 24 套试卷入口")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "index.html", wait_until="networkidle")
    page.wait_for_timeout(400)
    home_exam = page.locator(".desk-exam-link")
    reporter.check_equal(home_exam.count(), 1, "首页学习入口新增『期中期末试卷』卡片")
    reporter.check_equal(home_exam.get_attribute("href"), "renjiao/exam.html", "首页（人教版）试卷入口指向 renjiao/exam.html")
    home_text = home_exam.inner_text()
    reporter.check("期中期末试卷" in home_text and "118" in home_text, "首页入口文案含『期中期末试卷』与 118 套（24 期中期末 + 94 单元卷）", home_text.replace("\n", " / ")[:60])
    page.goto(base + "index.html#/sujiao", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator(".desk-exam-link").get_attribute("href"), "sujiao/exam.html", "首页（苏教版）试卷入口指向 sujiao/exam.html")

    for edition, label, count in (("renjiao", "人教版", 94), ("sujiao", "苏教版", 128)):
        page.goto(base + f"{edition}/catalog.html", wait_until="networkidle")
        page.wait_for_timeout(450)
        reporter.check_equal(page.locator(".cd-volume-head .cd-exam-vol").count(), 12, f"{label}目录页每册标题行内嵌本册试卷入口")
        links = page.locator(".cd-exam-link")
        reporter.check_equal(links.count(), 24, f"{label}目录页列出 24 套检测卷（12 册 × 期中/期末）")
        reporter.check_equal(page.locator(".cd-exam-vol").count(), 12, f"{label}目录页按 12 册分组")
        hrefs = page.evaluate("() => [...document.querySelectorAll('.cd-exam-link')].map(a => a.getAttribute('href'))")
        reporter.check(all(h.startswith("exam.html?select=") and h.split("=")[1].startswith(edition + "-") for h in hrefs), f"{label}目录页试卷链接均带本版试卷范围 id（先进入选试卷页）", str(hrefs[:3]))
        reporter.check(hrefs[0] == f"exam.html?select={edition}-g1-shang-mid" and hrefs[1] == f"exam.html?select={edition}-g1-shang-final", f"{label}目录页首册依次为期中、期末选试卷入口", str(hrefs[:4]))
        reporter.check(any(h == f"exam.html?select={edition}-g6-xia-final" for h in hrefs), f"{label}目录页包含六年级下册期末选试卷入口")
        order_ok = page.evaluate("""() => [...document.querySelectorAll('.cd-volume-head')].every(head => {
            const map = head.querySelector(':scope > .cd-volume-tools > .cd-volume-map');
            const exams = head.querySelector(':scope > .cd-volume-tools > .cd-exam-vol');
            return !!map && !!exams && !!(map.compareDocumentPosition(exams) & Node.DOCUMENT_POSITION_FOLLOWING);
        })""")
        reporter.check(order_ok, f"{label}目录页每册试卷入口位于「本册思维导图」之后")
        reporter.check_equal(page.locator(".cd-exam-shortcut").get_attribute("href"), "exam.html", f"{label}目录页首屏快捷入口指向 exam.html")
        reporter.check(any(a == "exam.html" for a in page.evaluate("() => [...document.querySelectorAll('.cd-footer a')].map(a => a.getAttribute('href'))")), f"{label}目录页页脚含试卷入口")
        reporter.check_equal(page.locator(".cd-card").count(), count, f"{label}目录页知识点卡片数量不受试卷区影响")
        target = f"{edition}-g3-shang-mid"
        page.locator(f'.cd-exam-link[href="exam.html?select={target}"]').click()
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(500)
        reporter.check(f"{edition}/exam.html?select={target}" in page.url, f"{label}目录页点击期中检测卷进入该册选试卷页", page.url)
        reporter.check("三年级上册 · 期中检测卷" in page.locator("h1").inner_text(), f"{label}选试卷页标题标明册次与期中检测卷", page.locator("h1").inner_text())
        reporter.check_equal(page.locator(".exam-select-standard").count(), 1, f"{label}选试卷页提供 1 套标准检测卷")
        reporter.check_equal(page.locator(".exam-select-standard").get_attribute("data-paper-id"), target, f"{label}标准检测卷对应本册期中试卷 id")
        expected_regional = 1 if edition == "renjiao" else 9
        reporter.check_equal(page.locator(".exam-select-regional-card").count(), expected_regional, f"{label}选试卷页列出同册同阶段 {expected_regional} 套地区真题卷")
        page.locator(".exam-select-standard").click()
        page.wait_for_timeout(500)
        reporter.check(f"{edition}/exam.html?paper={target}" in page.url, f"{label}点击标准检测卷后开始作答", page.url)
        reporter.check_equal(page.locator(".exam-q").count(), 32, f"{label}标准检测卷共 32 题")
    reporter.check(not H.errors_of(errors), "首页与目录页试卷入口交互无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 选试卷页（按册次与期中/期末） ----------------
    reporter.section("选试卷页：期中检测卷按钮进入册次选卷页（标准卷 + 同册同阶段地区真题卷）再作答")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "sujiao/catalog.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    page.locator('.cd-exam-link[href="exam.html?select=sujiao-g1-shang-mid"]').click()
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(500)
    reporter.check(page.url.endswith("/sujiao/exam.html?select=sujiao-g1-shang-mid"), "点击一年级上册期中检测卷进入选试卷页", page.url)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "一年级上册 · 期中检测卷", "选试卷页标题")
    reporter.check_equal(page.locator(".exam-select-standard").count(), 1, "标准检测卷卡 1 套")
    reporter.check_equal(page.locator(".exam-select-regional-card").count(), 10, "同册同阶段地区真题卷 10 套（苏教一年级上册期中）")
    reporter.check_equal(page.locator('.exam-select-regional-card[data-term="mid"]').count(), 10, "选试卷页地区卷均为期中卷")
    reporter.check_equal(page.locator('.exam-select-regional-card[data-grade="一年级"]').count(), 10, "选试卷页地区卷均为一年级卷")
    reporter.check("11" in page.locator(".exam-stats").inner_text() and "10" in page.locator(".exam-stats").inner_text(), "概况显示 11 套可选与 10 套地区真题", page.locator(".exam-stats").inner_text().replace("\n", " "))
    first_regional = page.locator(".exam-select-regional-card").first
    first_reg_id = first_regional.get_attribute("data-regional-id")
    reporter.check(bool(first_reg_id and first_reg_id.startswith("reg-sujiao-20252026-g1-shang-mid-")), "选试卷页地区卷带正确 id", str(first_reg_id))
    first_regional.click()
    page.wait_for_timeout(550)
    reporter.check(page.url.endswith(f"/sujiao/exam.html?paper={first_reg_id}"), "点击地区真题卷进入仿真训练卷", page.url)
    reporter.check("仿真训练卷" in page.locator("h1").inner_text() and page.locator(".exam-q").count() == 32, "地区真题卷为 32 题仿真训练卷")
    page.locator(".exam-toolbar .exam-btn", has_text="返回试卷列表").click()
    page.wait_for_timeout(500)
    reporter.check(page.url.endswith("/sujiao/exam.html?select=sujiao-g1-shang-mid"), "从地区卷返回试卷列表回到该册选试卷页", page.url)
    reporter.check_equal(page.locator(".exam-select-standard").count(), 1, "返回后选试卷页仍提供标准检测卷")
    reporter.check_equal(page.locator(".exam-select-regional-card").count(), 10, "返回后选试卷页仍列出 10 套地区真题")
    page.locator(".exam-select-standard").click()
    page.wait_for_timeout(500)
    reporter.check(page.url.endswith("/sujiao/exam.html?paper=sujiao-g1-shang-mid"), "点击标准检测卷进入在线作答", page.url)
    reporter.check("苏教版 一年级上册 数学期中检测卷" in page.locator("h1").inner_text() and page.locator(".exam-q").count() == 32, "标准检测卷标题与 32 题正确", page.locator("h1").inner_text())
    page.locator(".exam-toolbar .exam-btn", has_text="返回试卷列表").click()
    page.wait_for_timeout(450)
    reporter.check(page.url.endswith("/sujiao/exam.html?select=sujiao-g1-shang-mid"), "标准卷返回列表仍回到该册选试卷页", page.url)
    page.locator(".exam-select-back").click()
    page.wait_for_timeout(450)
    reporter.check(page.url.endswith("/sujiao/exam.html"), "选试卷页【返回全部试卷】回到全部试卷选择页", page.url)
    reporter.check_equal(page.locator(".exam-paper-card:not(.exam-unit-card)").count(), 24, "返回全部试卷后列出 24 套标准卷")
    # 无地区卷的册次仍展示标准卷与空状态提示
    page.goto(base + "renjiao/exam.html?select=renjiao-g3-shang-final", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator(".exam-select-standard").count(), 1, "无地区卷的册次仍提供标准检测卷")
    reporter.check_equal(page.locator(".exam-select-regional-card").count(), 0, "无地区卷的册次不渲染地区卷卡片")
    reporter.check(page.locator(".exam-select-empty").count() == 1 and "暂未收录" in page.locator(".exam-select-empty").inner_text(), "无地区卷册次展示空状态说明")
    # 非法/跨版本 select 参数回退到全部试卷页
    page.goto(base + "renjiao/exam.html?select=bad", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator(".exam-paper-card:not(.exam-unit-card)").count(), 24, "非法 select 参数回退到人教版全部试卷页")
    page.goto(base + "renjiao/exam.html?select=sujiao-g1-shang-mid", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator(".exam-paper-card:not(.exam-unit-card)").count(), 24, "跨版本 select 参数回退到本版本全部试卷页")
    reporter.check(not H.errors_of(errors), "选试卷页流程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 试卷选择页 ----------------
    reporter.section("试卷选择页：24 套按年级册次排列、版本切换、直链打开与非法参数兜底")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/exam.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "人教版单元测试 · 期中期末检测卷", "试卷选择页主标题（九版均含单元测试卷）")
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "dark", "试卷页默认深色主题")
    reporter.check_equal(page.locator(".exam-paper-card:not(.exam-unit-card)").count(), 24, "人教版试卷选择页共 24 张试卷卡")
    reporter.check_equal(page.locator(".exam-grade").count(), 6, "按 6 个年级分组")
    reporter.check_equal(page.locator(".exam-volume").count(), 12, "按 12 册分组")
    ids = _card_ids(page)
    reporter.check(len(set(ids)) == 24 and all(i.startswith("renjiao-") for i in ids), "24 张卡片 id 唯一且全部属于人教版", str(ids[:4]))
    reporter.check(ids.count("renjiao-g6-xia-final") == 1, "包含六年级下册期末卷")
    reporter.check_equal(page.locator('.exam-paper-card[data-term="mid"]').count(), 12, "期中卷 12 套")
    reporter.check_equal(page.locator('.exam-paper-card[data-term="final"]').count(), 12, "期末卷 12 套")
    first_card = page.locator(".exam-paper-card:not(.exam-unit-card)").first
    reporter.check("尚未作答" in first_card.inner_text(), "未作答试卷卡显示『尚未作答』提示")
    reporter.check("32 题" in first_card.inner_text() and "100 分" in first_card.inner_text(), "试卷卡标注 32 题 / 100 分", first_card.inner_text().replace("\n", " / "))
    snap = page.evaluate("document.documentElement.getAttribute('data-page-snap')")
    reporter.check(snap in (None, ""), "试卷页不启用整屏吸附", str(snap))

    # 版本切换（下拉选择）
    reporter.check_equal(page.locator(".exam-edition-button .exam-edition-current").inner_text().strip(), "人教版", "试卷页版本下拉按钮显示当前人教版")
    reporter.check_equal(page.locator(".exam-edition-menu").count(), 0, "试卷页版本下拉默认收起")
    page.locator(".exam-edition-button").click()
    page.wait_for_timeout(250)
    reporter.check_equal(page.locator(".exam-edition-menu a").count(), 9, "试卷页版本下拉提供 9 个版本")
    reporter.check_equal(page.locator(".exam-edition-menu a.is-current .exam-edition-name").inner_text().strip(), "人教版", "试卷页版本下拉高亮当前人教版")
    reporter.check_equal(page.locator('.exam-edition-menu a[href="../sujiao/exam.html"]').count(), 1, "人教版试卷页顶部提供苏教版切换")
    page.locator('.exam-edition-menu a[href="../sujiao/exam.html"]').click()
    page.wait_for_timeout(600)
    reporter.check(page.url.endswith("/sujiao/exam.html"), "点击版本切换进入苏教版试卷页", page.url)
    reporter.check("苏教版" in page.locator("h1").inner_text(), "苏教版试卷页标题含『苏教版』", page.locator("h1").inner_text())
    sj_ids = _card_ids(page)
    reporter.check(len(sj_ids) == 24 and all(i.startswith("sujiao-") for i in sj_ids), "苏教版试卷页 24 张卡片均属于苏教版", str(sj_ids[:3]))

    # 直链打开
    page.goto(base + "sujiao/exam.html?paper=sujiao-g4-xia-final", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "苏教版 四年级下册 数学期末检测卷", "直链打开指定试卷标题正确")
    reporter.check("苏教版 四年级下册 数学期末检测卷" in page.title(), "打开试卷后浏览器标题同步为试卷标题", page.title())
    reporter.check_equal(page.locator(".exam-section").count(), 6, "试卷含六大题")
    reporter.check_equal(page.locator(".exam-q").count(), 32, "试卷含 32 道小题")
    section_titles = page.evaluate("() => [...document.querySelectorAll('.exam-section-head h2')].map(h => h.textContent.trim())")
    reporter.check(section_titles == ["一、填空题", "二、判断题", "三、选择题", "四、计算题", "五、操作与探究", "六、解决问题"], "六大题标题齐全且顺序正确", str(section_titles))
    scope_text = page.locator(".exam-scope").inner_text()
    reporter.check("第 1–9 单元" in scope_text and "平均数" in scope_text and "盒子的展开与折叠" in scope_text, "考试范围列出本册 9 个单元", scope_text[:80])
    meta_text = page.locator(".exam-paper-meta").inner_text()
    reporter.check("80" in meta_text and "100" in meta_text and "32" in meta_text, "试卷头标注 80 分钟 / 100 分 / 32 小题", meta_text.replace("\n", " "))

    # 非本版本 / 非法参数：回退到试卷选择页
    page.goto(base + "renjiao/exam.html?paper=sujiao-g3-shang-mid", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator(".exam-paper-card:not(.exam-unit-card)").count(), 24, "跨版本 paper 参数回退到人教版试卷选择页")
    page.goto(base + "renjiao/exam.html?paper=bad", wait_until="networkidle")
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator(".exam-paper-card:not(.exam-unit-card)").count(), 24, "非法 paper 参数回退到试卷选择页")

    # 各地区真题库（人教版：53 套，2024-2025 / 2025-2026 / 2026-2027 学年）
    page.goto(base + "renjiao/exam.html", wait_until="networkidle")
    page.wait_for_timeout(500)
    regional = page.locator(".exam-regional-card")
    reporter.check_equal(regional.count(), 53, "人教版试卷页底部地区真题库列出 53 套地区真题")
    reporter.check("套地区真题" in page.locator(".exam-stats").inner_text(), "试卷概况展示地区真题套数")
    reporter.check("各地期中 / 期末真题" in page.locator(".exam-regional h2").inner_text(), "地区真题库标题完整")
    reporter.check_equal(page.locator(".exam-regional-filters select").count(), 4, "地区真题库提供年份/地市/年级/类型四个筛选")
    page.locator('.exam-regional-filters select[aria-label="按年级筛选地区真题"]').select_option("四年级")
    page.wait_for_timeout(200)
    reporter.check_equal(page.locator(".exam-regional-card").count(), 5, "按四年级筛选地区真题剩余 5 套")
    page.locator('.exam-regional-filters select[aria-label="按年级筛选地区真题"]').select_option("全部")
    page.wait_for_timeout(200)
    page.locator('.exam-regional-filters select[aria-label="按学年筛选地区真题"]').select_option("2026-2027")
    page.wait_for_timeout(200)
    page.locator('.exam-regional-filters select[aria-label="按年级筛选地区真题"]').select_option("三年级")
    page.wait_for_timeout(200)
    page.locator('.exam-regional-filters select[aria-label="按期中期末筛选地区真题"]').select_option("final")
    page.wait_for_timeout(200)
    reporter.check_equal(page.locator(".exam-regional-card").count(), 0, "人教版 2026-2027 学年三年级上册期末暂无地区真题")
    reporter.check(page.locator(".exam-regional-empty").count() == 1, "地区真题库筛选为空时展示空状态提示")
    page.locator('.exam-regional-filters select[aria-label="按学年筛选地区真题"]').select_option("全部")
    page.wait_for_timeout(200)
    page.locator('.exam-regional-filters select[aria-label="按年级筛选地区真题"]').select_option("全部")
    page.wait_for_timeout(200)
    page.locator('.exam-regional-filters select[aria-label="按期中期末筛选地区真题"]').select_option("全部")
    page.wait_for_timeout(200)
    first_regional = page.locator(".exam-regional-card").first
    regional_id = first_regional.get_attribute("data-regional-id")
    reporter.check(bool(regional_id and regional_id.startswith("reg-renjiao-")), "地区真题卡片带地区卷 id", str(regional_id))
    first_regional.click()
    page.wait_for_timeout(600)
    reporter.check(page.url.endswith(f"/renjiao/exam.html?paper={regional_id}"), "点击地区真题卡片打开同范围仿真训练卷", page.url)
    reporter.check("仿真训练卷" in page.locator("h1").inner_text() and "2024新教材" in page.locator(".exam-subtitle").inner_text(), "地区仿真卷标题与副标题标注仿真与 2024 新教材", page.locator("h1").inner_text())
    reporter.check_equal(page.locator(".exam-q").count(), 32, "地区仿真训练卷同样 32 小题")
    origin_text = page.locator(".exam-origin").inner_text()
    reporter.check("真题出处" in origin_text and "来源" not in origin_text or "查看原卷出处" in origin_text, "地区仿真卷展示原卷出处与原文链接", origin_text[:80])
    page.locator(".exam-toolbar .exam-btn", has_text="返回试卷列表").click()
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator(".exam-regional-card").count(), 53, "从地区仿真卷返回试卷列表后地区真题库仍在")

    # 苏教版地区卷直链与跨版本地区卷兜底（回退到人教列表，地区库 53 套）
    page.goto(base + "sujiao/exam.html?paper=reg-sujiao-20252026-g1-shang-mid-01", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check("一年级上册" in page.locator("h1").inner_text() and "仿真训练卷" in page.locator("h1").inner_text(), "苏教版地区卷直链打开仿真训练卷", page.locator("h1").inner_text())
    reporter.check_equal(page.locator(".exam-q").count(), 32, "苏教版地区仿真卷 32 小题")
    page.goto(base + "renjiao/exam.html?paper=reg-sujiao-20252026-g1-shang-mid-01", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator(".exam-regional-card").count(), 53, "跨版本地区卷 paper 参数回退到本版本试卷列表")
    reporter.check(not H.errors_of(errors), "试卷选择页交互无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 在线作答与自动阅卷 ----------------
    reporter.section("在线作答与自动阅卷：填空/判断/选择、计时、交卷得分、逐题解析、重做与最好成绩")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/exam.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    paper_id = "renjiao-g3-shang-mid"
    _open_paper_card(page, paper_id)
    reporter.check(f"renjiao/exam.html?paper={paper_id}" in page.url, "点击试卷卡在页内打开试卷并写入 ?paper= 地址", page.url)
    reporter.check_equal(page.locator("h1").inner_text().strip(), "人教版 三年级上册 数学期中检测卷", "打开三年级上册期中检测卷")
    reporter.check_equal(page.locator(".exam-q").count(), 32, "试卷渲染 32 道小题")
    fill_inputs = page.locator('.exam-q[data-kind="fill"] .exam-input').count()
    judge_qs = page.locator('.exam-q[data-section="judge"]').count()
    choice_qs = page.locator('.exam-q[data-section="choice"]').count()
    reporter.check_equal(fill_inputs, 21, "填空类输入框 21 个（填空 8 + 计算 6 + 操作 2 + 解决问题 5）")
    reporter.check_equal(judge_qs, 5, "判断题 5 道")
    reporter.check(judge_qs == 5 and page.locator('.exam-q[data-section="judge"] .exam-judge-btn').count() == 10, "每道判断题提供『对 / 错』两个按钮")
    reporter.check_equal(choice_qs, 6, "选择题 6 道")
    choice_options = page.locator('.exam-q[data-section="choice"] .exam-choice').count()
    reporter.check(18 <= choice_options <= 24 and choice_options % 6 == 0, "每道选择题提供 3–4 个选项", str(choice_options))
    reporter.check(page.locator('.exam-q[data-section="choice"] .exam-choice.is-answer, .exam-q[data-section="choice"] .exam-choice').count() >= 18, "选择题选项完整渲染")
    reporter.check_equal(page.locator(".exam-progress").inner_text().replace(" ", ""), "已作答0/32题", "初始作答进度 0 / 32")
    reporter.check_equal(page.locator(".exam-result").count(), 0, "交卷前不显示阅卷结果")
    reporter.check_equal(page.locator(".exam-q-feedback").count(), 0, "交卷前不显示逐题解析")
    reporter.check_equal(page.evaluate("getComputedStyle(document.querySelector('.exam-toolbar')).position"), "sticky", "答题工具条吸附在顶部")

    # 单选 / 填空即时状态：只作答 1 题进度 +1
    first_fill = page.locator('.exam-q[data-kind="fill"]').first
    first_fill.locator("input").fill("12345")
    page.wait_for_timeout(150)
    reporter.check_equal(page.evaluate("document.querySelector('.exam-progress').dataset.answered"), "1", "填写 1 题后已作答进度变为 1")
    first_fill.locator("input").fill("")
    page.wait_for_timeout(120)
    reporter.check_equal(page.evaluate("document.querySelector('.exam-progress').dataset.answered"), "0", "清空输入后已作答进度回到 0")

    # 全部答对
    _answer_all(page)
    reporter.check_equal(page.evaluate("document.querySelector('.exam-progress').dataset.answered"), "32", "全部作答后进度 32 / 32")
    page.wait_for_timeout(1100)
    elapsed = int(page.locator(".exam-timer").get_attribute("data-elapsed") or "0")
    reporter.check(elapsed >= 1, "计时器随时间递增", str(elapsed))
    page.locator(".exam-toolbar .exam-btn-primary").click()
    page.wait_for_timeout(500)
    result = page.locator(".exam-result")
    reporter.check(result.is_visible(), "交卷后显示阅卷结果面板")
    reporter.check_equal(result.get_attribute("data-total"), "100", "全部答对得 100 分")
    reporter.check("100" in page.locator(".exam-score-inline").inner_text(), "工具条显示得分 100 / 100", page.locator(".exam-score-inline").inner_text())
    reporter.check_equal(page.locator('.exam-q[data-state="correct"]').count(), 32, "32 道题全部标记为回答正确")
    reporter.check_equal(page.locator('.exam-q[data-state="wrong"]').count(), 0, "无错题")
    reporter.check_equal(page.locator(".exam-q-feedback").count(), 32, "每道题都展示反馈与解析")
    first_feedback = page.locator(".exam-q-feedback").first.inner_text()
    reporter.check("回答正确" in first_feedback and "解析" in first_feedback, "正确题反馈含『回答正确』与解析", first_feedback[:50])
    section_scores = page.evaluate("() => [...document.querySelectorAll('.exam-result-sections li')].map(li => li.innerText.replace(/\\s+/g, ' '))")
    reporter.check(len(section_scores) == 6 and "16 / 16 分" in section_scores[0] and "30 / 30 分" in section_scores[5], "阅卷结果按六大题列出得分", str(section_scores))
    reporter.check("最好成绩" in result.inner_text() and "100" in result.inner_text(), "结果面板显示最好成绩", result.inner_text().replace("\n", " ")[:90])
    stored = _best_map(page)
    reporter.check(stored.get(paper_id, {}).get("score") == 100, "最好成绩写入 localStorage", str(stored))
    reporter.check_equal(page.locator('.exam-input').first.is_disabled(), True, "交卷后输入框锁定")
    reporter.check_equal(page.locator('.exam-toolbar .exam-btn-primary').inner_text().strip(), "再做一遍", "交卷后主按钮变为『再做一遍』")

    # 工具条滚动到页面底部仍吸附
    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
    page.wait_for_timeout(250)
    sticky = page.evaluate("() => { const r = document.querySelector('.exam-toolbar').getBoundingClientRect(); const t = document.querySelector('.exam-topbar').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, topbarBottom: t.bottom }; }")
    reporter.check(sticky["top"] >= sticky["topbarBottom"] - 2 and sticky["top"] < 140, "滚到页面底部答题工具条仍吸附在顶栏下方", str(sticky))
    page.evaluate("window.scrollTo(0, 0)")

    # 重做
    page.locator(".exam-toolbar .exam-btn-primary").click()
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator(".exam-result").count(), 0, "点击『再做一遍』后隐藏阅卷结果")
    reporter.check_equal(page.locator(".exam-q-feedback").count(), 0, "『再做一遍』后清空逐题解析")
    reporter.check_equal(page.locator('.exam-q[data-state="correct"], .exam-q[data-state="wrong"]').count(), 0, "『再做一遍』后清空对错标记")
    reporter.check_equal(page.locator('.exam-input').first.input_value(), "", "『再做一遍』后清空填空答案")
    reporter.check_equal(page.locator('.exam-toolbar .exam-btn-primary').inner_text().strip(), "交卷阅卷", "『再做一遍』后主按钮恢复为『交卷阅卷』")
    reporter.check_equal(page.evaluate("document.querySelector('.exam-progress').dataset.answered"), "0", "『再做一遍』后进度归零")

    # 故意答错 1 道计算题 + 1 道选择题留空，其余答对
    page.wait_for_timeout(150)
    _answer_all(page, wrong_ids={"calc-20"}, blank_ids={"choice-14"})
    page.locator(".exam-toolbar .exam-btn-primary").click()
    page.wait_for_timeout(450)
    reporter.check_equal(page.locator(".exam-result").get_attribute("data-total"), "94", "计算题答错（4 分）与选择题未答（2 分）共扣 6 分得 94 分")
    reporter.check_equal(page.locator('.exam-q[data-state="wrong"]').count(), 2, "答错与未答的 2 道题标记为错误")
    wrong_card = page.locator('.exam-q[data-number="20"]')
    wrong_text = wrong_card.inner_text()
    reporter.check("回答错误" in wrong_text and "正确答案" in wrong_text and "解析" in wrong_text, "错题反馈显示正确答案与解析", wrong_text.replace("\n", " ")[:80])
    blank_card = page.locator('.exam-q[data-number="14"]')
    reporter.check("未作答" in blank_card.inner_text() and "正确答案" in blank_card.inner_text(), "未作答题目标注『未作答』并给出正确答案", blank_card.inner_text().replace("\n", " ")[:80])
    reporter.check_equal(page.locator('.exam-q[data-number="20"]').get_attribute("data-state"), "wrong", "答错的计算题标记 wrong")
    reporter.check("94" in page.locator(".exam-result").inner_text() and "20 / 24 分" in page.locator('.exam-result-sections li[data-section="calc"]').inner_text(), "结果面板显示 94 分与计算题 20 / 24 分", page.locator('.exam-result-sections li[data-section="calc"]').inner_text().replace("\n", " "))
    rating_text = page.locator(".exam-result-rating").inner_text()
    reporter.check(any(key in rating_text for key in ("太棒了", "很不错", "基本过关", "别灰心")), "结果面板给出评级建议", rating_text)
    stored_after = _best_map(page)
    reporter.check(stored_after.get(paper_id, {}).get("score") == 100, "低分不覆盖原有 100 分最好成绩", str(stored_after))
    reporter.check("最好成绩 100 分" in page.locator(".exam-result").inner_text(), "结果面板仍显示最好成绩 100 分")

    # 返回列表显示最好成绩
    page.locator(".exam-toolbar .exam-btn", has_text="返回试卷列表").click()
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator(".exam-paper-card:not(.exam-unit-card)").count(), 24, "返回试卷列表后重新显示 24 套试卷")
    reporter.check("/renjiao/exam.html" in page.url and "paper=" not in page.url, "返回列表清除 ?paper= 参数", page.url)
    reporter.check("最好成绩 100 分" in page.locator(f'.exam-paper-card[data-paper-id="{paper_id}"]').inner_text(), "试卷列表卡片显示该卷最好成绩")

    # 浏览器后退 / 前进（popstate 同步视图）
    _open_paper_card(page, "renjiao-g4-shang-final")
    reporter.check_equal(page.locator("h1").inner_text().strip(), "人教版 四年级上册 数学期末检测卷", "切换到另一套试卷（四年级上册期末）")
    page.go_back()
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator(".exam-paper-card:not(.exam-unit-card)").count(), 24, "浏览器后退回到试卷选择页")
    page.go_forward()
    page.wait_for_timeout(550)
    reporter.check_equal(page.locator(".exam-q").count(), 32, "浏览器前进重新打开四年级上册期末卷")
    reporter.check("四年级上册" in page.locator("h1").inner_text(), "前进后的试卷标题正确", page.locator("h1").inner_text())
    reporter.check(not H.errors_of(errors), "在线作答与阅卷流程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 换一套试卷 ----------------
    reporter.section("换一套试卷：从试卷页返回列表并定位到试卷区")
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "sujiao/exam.html?paper=sujiao-g5-shang-mid", wait_until="networkidle")
    page.wait_for_timeout(500)
    reporter.check_equal(page.locator(".exam-q").count(), 32, "苏教版五年级上册期中卷 32 题")
    _answer_all(page, blank_ids={"judge-10"})
    page.locator(".exam-toolbar .exam-btn-primary").click()
    page.wait_for_timeout(400)
    reporter.check_equal(page.locator(".exam-result").get_attribute("data-total"), "98", "判断题未答扣 2 分得 98 分")
    page.locator(".exam-toolbar .exam-btn", has_text="换一套试卷").click()
    page.wait_for_timeout(600)
    reporter.check_equal(page.locator(".exam-paper-card:not(.exam-unit-card)").count(), 24, "『换一套试卷』返回试卷选择页")
    reporter.check("paper=" not in page.url and page.url.endswith("/sujiao/exam.html"), "『换一套试卷』清除 ?paper= 参数", page.url)
    scroll_y = page.evaluate("window.scrollY")
    groups_top = page.evaluate("document.querySelector('.exam-picker-groups').getBoundingClientRect().top")
    reporter.check(scroll_y > 100 and groups_top < 260, "『换一套试卷』滚动定位到试卷列表区", f"scrollY={scroll_y} groupsTop={groups_top}")
    reporter.check("最好成绩 98 分" in page.locator('.exam-paper-card[data-paper-id="sujiao-g5-shang-mid"]').inner_text(), "返回列表后卡片显示新记录 98 分")
    reporter.check(not H.errors_of(errors), "『换一套试卷』流程无控制台错误", H.errors_of(errors))
    context.close()

    # ---------------- 主题与响应式 ----------------
    reporter.section("试卷页主题与响应式：深浅主题跟随、iPad 820、手机 390 单列无溢出与触屏作答")
    # 深色底色记录
    context = H.new_context(browser, 1440, 900)
    page = context.new_page()
    page.goto(base + "renjiao/exam.html?paper=renjiao-g2-shang-final", wait_until="networkidle")
    page.wait_for_timeout(450)
    dark_bg = page.evaluate("getComputedStyle(document.querySelector('.exam-page')).backgroundColor")
    dark_card_ink = page.evaluate("getComputedStyle(document.querySelector('.exam-q-prompt')).color")
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "dark", "试卷页深色主题渲染")
    context.close()

    context = H.new_context(browser, 1440, 900, init_script="window.localStorage.setItem('math-viz:theme','light');")
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/exam.html?paper=renjiao-g2-shang-final", wait_until="networkidle")
    page.wait_for_timeout(450)
    light_bg = page.evaluate("getComputedStyle(document.querySelector('.exam-page')).backgroundColor")
    light_card_ink = page.evaluate("getComputedStyle(document.querySelector('.exam-q-prompt')).color")
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "light", "试卷页跟随首页开关切到浅色主题")
    reporter.check(light_bg != dark_bg, "浅色主题下试卷页背景色变化", f"{dark_bg} → {light_bg}")
    reporter.check(light_card_ink != dark_card_ink, "浅色主题下题干文字颜色变化", f"{dark_card_ink} → {light_card_ink}")
    page.goto(base + "sujiao/exam.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check_equal(page.evaluate("document.documentElement.dataset.theme"), "light", "试卷选择页同样跟随浅色主题")
    context.close()

    # iPad 820
    context = H.new_context(browser, 820, 1180, touch=True)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "renjiao/exam.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    overflow = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    reporter.check(overflow <= 1, "820 宽试卷选择页无横向溢出", f"{overflow}px")
    cols = page.evaluate("getComputedStyle(document.querySelector('.exam-volume-cards')).gridTemplateColumns.split(' ').filter(Boolean).length")
    reporter.check_equal(cols, 2, "820 宽每册两张试卷卡并排")
    page.locator('.exam-paper-card[data-paper-id="renjiao-g3-shang-mid"]').tap()
    page.wait_for_timeout(500)
    overflow_paper = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    reporter.check(overflow_paper <= 1, "820 宽试卷作答页无横向溢出", f"{overflow_paper}px")
    reporter.check(not H.errors_of(errors), "820 宽试卷页无控制台错误", H.errors_of(errors))
    context.close()

    # 手机 390 触屏
    context = H.new_context(browser, 390, 844, mobile=True, touch=True)
    page = context.new_page()
    errors = H.attach_error_collectors(page)
    page.goto(base + "sujiao/exam.html", wait_until="networkidle")
    page.wait_for_timeout(450)
    reporter.check(page.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 1, "手机 390 试卷选择页无横向溢出")
    mobile_cols = page.evaluate("getComputedStyle(document.querySelector('.exam-volume-cards')).gridTemplateColumns.split(' ').filter(Boolean).length")
    reporter.check_equal(mobile_cols, 1, "手机 390 每册试卷卡单列排列")
    reporter.check(page.locator(".exam-paper-card:not(.exam-unit-card)").first.bounding_box()["width"] > 300, "手机端试卷卡占满可用宽度")
    page.locator('.exam-paper-card[data-paper-id="sujiao-g1-shang-mid"]').tap()
    page.wait_for_timeout(550)
    reporter.check_equal(page.locator(".exam-q").count(), 32, "手机端可点按打开试卷")
    reporter.check(page.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 1, "手机 390 试卷作答页无横向溢出")
    input_font = page.evaluate("getComputedStyle(document.querySelector('.exam-input')).fontSize")
    reporter.check(float(input_font.replace("px", "")) >= 16, "手机端输入框字号 ≥16px 防止缩放", input_font)
    # 触屏作答：点选判断题“对”、填写第一空、交卷
    page.locator('.exam-q[data-section="judge"] .exam-judge-btn', has_text="对").first.tap()
    page.locator('.exam-q[data-kind="fill"] .exam-input').first.fill("1")
    page.wait_for_timeout(150)
    reporter.check_equal(page.evaluate("document.querySelector('.exam-progress').dataset.answered"), "2", "手机端点选判断与填写填空后进度为 2")
    page.locator(".exam-toolbar .exam-btn-primary").tap()
    page.wait_for_timeout(450)
    reporter.check(page.locator(".exam-result").is_visible(), "手机端交卷后可看到阅卷结果")
    reporter.check_equal(page.locator(".exam-result-sections li").count(), 6, "手机端阅卷结果列出六大题得分")
    reporter.check(page.evaluate("document.documentElement.scrollWidth - window.innerWidth") <= 1, "手机端交卷后无横向溢出")
    topbar_bottom = page.evaluate("document.querySelector('.exam-topbar').getBoundingClientRect().bottom")
    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
    page.wait_for_timeout(250)
    sticky_mobile = page.evaluate("() => { const r = document.querySelector('.exam-toolbar').getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }")
    reporter.check(sticky_mobile["top"] >= topbar_bottom - 2 and sticky_mobile["top"] < 100, "手机端滚到底部答题工具条仍吸附在顶栏下方", str({"toolbar": sticky_mobile, "topbarBottom": topbar_bottom}))
    reporter.check(not H.errors_of(errors), "手机端试卷流程无控制台错误", H.errors_of(errors))
    context.close()
