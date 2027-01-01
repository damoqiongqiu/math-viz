"""用例集 1：全部页面（含北京版 1–6 年级 / 沪教版 1–5 年级）全量冒烟 + 站内链接/资源引用检查（并行）。"""
from __future__ import annotations

import json
import os
import urllib.parse
from typing import Any

from playwright.sync_api import sync_playwright

import harness as H

SMOKE_JS = r"""() => {
  const root = document.getElementById('root');
  const html = document.documentElement;
  const badge = document.querySelector('.brand-version');
  return {
    rendered: !!root && (root.innerText || '').trim().length > 20,
    rootChildren: root ? root.children.length : 0,
    bootRemoved: !document.getElementById('page-boot'),
    criticalStyle: !!document.getElementById('page-critical-style'),
    theme: html.dataset.theme || null,
    pageId: html.dataset.pageId || null,
    snap: html.dataset.pageSnap || null,
    title: document.title,
    h1: document.querySelectorAll('h1').length,
    ox: Math.round(html.scrollWidth - window.innerWidth),
    cards: document.querySelectorAll('.challenge-card').length,
    lessonShell: document.querySelectorAll('.lesson-shell').length,
    topics: document.querySelectorAll('.topic').length,
    gameCards: document.querySelectorAll('.game-card').length,
    pageRoot: document.querySelectorAll('.page-root').length,
    pilotLabs: document.querySelectorAll('.pilot-lab').length,
    pilotChallenges: document.querySelectorAll('.challenge-card.pilot-challenge').length,
    mindmapRoot: document.querySelectorAll('.mindmap-page').length,
    regionalPage: document.querySelectorAll('[data-regional-page]').length,
    regionalCards: document.querySelectorAll('.exam-regional-card').length,
    mindmapUnits: document.querySelectorAll('.mm-unit').length,
    mindmapLeaves: document.querySelectorAll('.mm-leaf').length,
    mindmapOutlineUnits: document.querySelectorAll('.mm-outline-unit').length,
    hubLevels: document.querySelectorAll('main#levels').length,
    backHub: [...document.querySelectorAll('a[href]')].some(a => /(^|\/)hub\.html$/.test(a.getAttribute('href') || '')),
    backCatalog: [...document.querySelectorAll('a[href]')].some(a => a.getAttribute('href') === 'catalog.html'),
    pager: document.querySelectorAll('.lesson-pager').length,
    leadLines: (() => { const el = document.querySelector('.lesson-lead'); return el ? el.innerText.split('\n').map(s => s.trim()).filter(Boolean).length : 0; })(),
    leadWhiteSpace: (() => { const el = document.querySelector('.lesson-lead'); return el ? getComputedStyle(el).whiteSpace : null; })(),
    quizNumbers: [...document.querySelectorAll('.quiz-screen .section-number')].map(el => el.textContent.trim()),
    quizCardW: Math.round(document.querySelector('.quiz-screen .challenge-card')?.getBoundingClientRect().width || 0),
    quizLabW: Math.round(document.querySelector('.lab-grid')?.getBoundingClientRect().width || 0),
    boxViolations: (() => {
      const bad = [];
      const spread = (sel, axis) => {
        const els = [...document.querySelectorAll(sel)].filter(el => {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden') return false;
          const r = el.getBoundingClientRect();
          return r.width > 1 && r.height > 1;
        });
        if (els.length < 2) return;
        const vals = els.map(el => {
          const r = el.getBoundingClientRect();
          if (axis === 'w') return r.width;
          if (axis === 'h') return r.height;
          return parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
        });
        if (Math.max(...vals) - Math.min(...vals) > 1.5) bad.push(`${sel}:${axis}:${vals.map(v => Math.round(v)).join('/')}`);
      };
      spread('.parentheses-workbench button', 'h');
      spread('.parentheses-workbench button', 'w');
      spread('.order-track .expression-token', 'h');
      spread('.order-track .expression-token', 'radius');
      spread('.hundred-chart button', 'w');
      spread('.mini-times-table > *', 'w');
      spread('.digit-controls button', 'w');
      spread('.stat-strip > div', 'w');
      spread('.sj-compose-tools button', 'h');
      spread('.vertical-grid .digit.result', 'h');
      return bad;
    })(),
    historyViolations: (() => {
      const bad = [];
      document.querySelectorAll('.history-section').forEach((sec, i) => {
        const paras = [...sec.querySelectorAll('.history-text')].map(p => p.innerText.trim());
        if (paras.length < 4 || paras.length > 5) bad.push(`screen${i + 1}:paras=${paras.length}`);
        paras.forEach(p => { if (p.length > 50) bad.push(`screen${i + 1}:long=${p.length}`); });
        if (!(sec.querySelector('.history-title')?.innerText || '').trim()) bad.push(`screen${i + 1}:title`);
        if (!sec.querySelector('img.history-photo')) bad.push(`screen${i + 1}:img`);
        if (!(sec.querySelector('.history-credit')?.innerText || '').trim()) bad.push(`screen${i + 1}:credit`);
        if (!(sec.querySelector('.history-source')?.innerText || '').includes('维基百科')) bad.push(`screen${i + 1}:source`);
        const parts = sec.closest('main')?.querySelectorAll('.history-section').length || 0;
        if (parts > 1 && !sec.querySelector('.history-part')) bad.push(`screen${i + 1}:part`);
      });
      return bad;
    })(),
    historyKeys: [...document.querySelectorAll('.history-section .history-title')].map(el => (el.textContent || '').trim()).filter(Boolean),
    practiceScreens: document.querySelectorAll('.practice-section').length,
    practiceCards: [...document.querySelectorAll('.practice-section')].map(sec => sec.querySelectorAll('.practice-card').length),
    practiceViolations: (() => {
      const bad = [];
      const secs = [...document.querySelectorAll('.practice-section')];
      secs.forEach((sec, index) => {
        const n = sec.querySelectorAll('.practice-card').length;
        if (n !== 6) bad.push(`screen${index + 1}:cards=${n}`);
        if (!(sec.querySelector('.practice-title')?.innerText || '').trim()) bad.push(`screen${index + 1}:title`);
        if (!(sec.querySelector('.practice-intro')?.innerText || '').trim()) bad.push(`screen${index + 1}:intro`);
        if (!(sec.querySelector('.practice-kicker')?.innerText || '').includes('综合练习')) bad.push(`screen${index + 1}:kicker`);
        if (sec.querySelectorAll('.practice-prompt').length !== 6) bad.push(`screen${index + 1}:prompt`);
        if (sec.querySelectorAll('.practice-scorebar').length !== 1) bad.push(`screen${index + 1}:scorebar`);
      });
      const main = document.querySelector('main');
      if (main) {
        const ordered = [...main.querySelectorAll(':scope > .lesson-section, :scope > section')];
        let seenPractice = false;
        for (const sec of ordered) {
          if (sec.classList.contains('practice-section')) seenPractice = true;
          else if (sec.classList.contains('history-section') && seenPractice) bad.push('history-after-practice');
        }
      }
      return bad;
    })(),
    version: badge ? badge.textContent.trim() : null,
  };
}"""

ASSET_JS = r"""() => {
  const out = [];
  const push = (raw, tag) => { if (raw) out.push({ raw, tag }); };
  document.querySelectorAll('a[href]').forEach(a => push(a.getAttribute('href'), 'a'));
  document.querySelectorAll('link[href]').forEach(l => push(l.getAttribute('href'), 'link'));
  document.querySelectorAll('script[src]').forEach(s => push(s.getAttribute('src'), 'script'));
  document.querySelectorAll('img[src]').forEach(i => push(i.getAttribute('src'), 'img'));
  return out;
}"""


def _check_refs(port: int, page_url: str, refs: list[dict[str, str]]) -> list[str]:
    broken: list[str] = []
    for ref in refs:
        raw = (ref.get("raw") or "").strip()
        if not raw or raw.startswith(("http://", "https://", "mailto:", "javascript:", "tel:", "data:")):
            continue
        absolute = urllib.parse.urljoin(page_url, raw)
        parsed = urllib.parse.urlparse(absolute)
        if parsed.netloc != f"127.0.0.1:{port}":
            continue
        rel = urllib.parse.unquote(parsed.path).lstrip("/")
        if rel == "":
            rel = "index.html"
        target = os.path.join(H.DIST, rel)
        if not os.path.isfile(target):
            broken.append(f"{ref.get('tag')}:{raw}")
    return broken


def _smoke_worker(task: tuple[int, list[dict[str, Any]], str]) -> dict[str, Any]:
    port, items, expected_version = task
    failures: list[str] = []
    passed = 0
    loaded = 0
    link_problems: list[str] = []
    stats = {"lesson": 0, "boost": 0, "game": 0, "catalog": 0, "exam": 0, "pilot": 0, "mindmap": 0, "regional": 0}
    box_problems: list[str] = []
    history_problems: list[str] = []
    history_entries: list[tuple[str, str]] = []

    def check(cond: bool, uid: str, message: str) -> None:
        nonlocal passed
        if cond:
            passed += 1
        else:
            failures.append(f"{uid}: {message}")

    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=H.chrome_executable())
        ctx = H.new_context(browser, 1440, 900)
        page = ctx.new_page()
        errors = H.attach_error_collectors(page)
        for item in items:
            uid = item["id"]
            path = item["path"]
            url = H.page_url(port, path)
            H.clear_errors(errors)
            try:
                resp = page.goto(url, wait_until="load", timeout=30000)
                page.wait_for_timeout(320)
                status = resp.status if resp else 0
            except Exception as exc:  # noqa: BLE001
                failures.append(f"{uid}: 打开失败 {str(exc)[:120]}")
                continue
            loaded += 1
            check(status == 200, uid, f"HTTP {status}")
            check(not H.errors_of(errors), uid, f"控制台/资源错误 {H.errors_of(errors)}")
            try:
                info = page.evaluate(SMOKE_JS)
            except Exception as exc:  # noqa: BLE001
                failures.append(f"{uid}: 页面脚本异常 {str(exc)[:120]}")
                continue
            check(info["rendered"], uid, "#root 未渲染内容")
            check(info["theme"] == "dark", uid, f"默认主题应为 dark，实际 {info['theme']}")
            check(info["ox"] <= 0, uid, f"1440 宽出现横向溢出 {info['ox']}px")
            check(info["h1"] >= 1, uid, "缺少 h1 标题")
            if not uid.startswith(("home", "lab")):
                check(info["criticalStyle"], uid, "缺少内联首屏关键样式（page-critical-style）")
                check(info["bootRemoved"], uid, "首屏骨架屏未在页面挂载后移除")
            kind = item["kind"]
            if kind in ("renjiao", "sujiao"):
                stats["lesson"] += 1
                check(info["pageId"] == item["id"], uid, f"data-page-id={info['pageId']}")
                check(info["title"] == item["title"], uid, f"标题不一致：{info['title']}")
                check(info["lessonShell"] == 1, uid, f".lesson-shell 数量 {info['lessonShell']}")
                check(info["cards"] == 3, uid, f"三关卡片数量应为 3，实际 {info['cards']}")
                check(info["snap"] == "lesson", uid, f"data-page-snap={info['snap']}")
                check(info["backCatalog"], uid, "详情页缺少 href=catalog.html 的【返回目录】链接")
                check(info["pager"] == 1, uid, f"底部上一课/下一课导航数量应为 1，实际 {info['pager']}")
                check(info["leadLines"] >= 2, uid, f"第一屏描述应分多行，实际 {info['leadLines']} 行")
                check(info["leadWhiteSpace"] == "pre-line", uid, f"第一屏描述 white-space 应为 pre-line，实际 {info['leadWhiteSpace']}")
                qn = info["quizNumbers"]
                segments = [n.split("-") for n in qn]
                nums_ok = (
                    len(qn) == 3
                    and all(len(seg) == 2 and seg[0].isdigit() and seg[0] != "0" for seg in segments)
                    and len({seg[0] for seg in segments if len(seg) == 2}) == 1
                    and [seg[1] for seg in segments] == ["1", "2", "3"]
                )
                check(nums_ok, uid, f"三关三屏编号应为 n-1/n-2/n-3，实际 {qn}")
                check(
                    info["quizLabW"] == 0 or abs(info["quizCardW"] - info["quizLabW"]) <= 2,
                    uid,
                    f"三关题卡宽度应与实验台一致：card={info['quizCardW']} lab={info['quizLabW']}",
                )
                check(info["practiceScreens"] == 6, uid, f"综合练习应为 6 屏，实际 {info['practiceScreens']} 屏")
                check(not info["practiceViolations"], uid, f"综合练习结构异常：{info['practiceViolations'][:4]}")
            elif kind == "boost":
                stats["boost"] += 1
                check(info["pageId"] == item["id"], uid, f"data-page-id={info['pageId']}")
                check(info["title"] == item["title"], uid, f"标题不一致：{info['title']}")
                if item["path"] == "boost/hub.html":
                    check(info["snap"] == "boost-hub", uid, f"大厅 data-page-snap={info['snap']}")
                    check(info["topics"] >= 100, uid, f"大厅卡片数量 {info['topics']}")
                    check(info["hubLevels"] == 1, uid, "缺少 main#levels")
                else:
                    check(info["snap"] == "boost", uid, f"data-page-snap={info['snap']}")
                    check(info["backHub"], uid, "缺少返回拔高区链接")
            elif kind == "catalog":
                stats["catalog"] += 1
                check(info["pageId"] == item["id"], uid, f"data-page-id={info['pageId']}")
                check(info["title"] == item["title"], uid, f"标题不一致：{info['title']}")
                check(info["snap"] in (None, ""), uid, f"目录页不应启用整屏吸附，实际 {info['snap']}")
                check(info["pager"] == 0, uid, "目录页不应带详情页底部导航")
            elif kind == "exam":
                stats["exam"] += 1
                check(info["pageId"] == item["id"], uid, f"data-page-id={info['pageId']}")
                check(info["title"] == item["title"], uid, f"标题不一致：{info['title']}")
                check(info["snap"] in (None, ""), uid, f"试卷页不应启用整屏吸附，实际 {info['snap']}")
                check(info["pager"] == 0, uid, "试卷页不应带详情页底部导航")
            elif kind in ("beijing", "shanghai", "beishida", "qingdao", "qingdao54", "xinan", "jijiao"):
                stats["pilot"] += 1
                check(info["pageId"] == item["id"], uid, f"data-page-id={info['pageId']}")
                check(info["title"] == item["title"], uid, f"标题不一致：{info['title']}")
                check(info["lessonShell"] == 1, uid, f"试点课程页 .lesson-shell 数量 {info['lessonShell']}")
                check(info["backCatalog"], uid, "试点课程页缺少返回 catalog.html 链接")
                check(info["pager"] == 1, uid, f"试点课程页底部导航数量应为 1，实际 {info['pager']}")
                check(info["pilotLabs"] >= 1, uid, f"试点课程页互动实验数量 {info['pilotLabs']}")
                check(info["pilotChallenges"] == 3, uid, f"三关挑战卡片应为 3，实际 {info['pilotChallenges']}")
                check(info["practiceScreens"] == 6, uid, f"综合练习应为 6 屏，实际 {info['practiceScreens']} 屏")
                check(not info["practiceViolations"], uid, f"综合练习结构异常：{info['practiceViolations'][:4]}")
            elif kind == "mindmap":
                stats["mindmap"] += 1
                check(info["pageId"] == item["id"], uid, f"data-page-id={info['pageId']}")
                check(info["title"] == item["title"], uid, f"标题不一致：{info['title']}")
                check(info["snap"] in (None, ""), uid, f"思维导图页不应启用整屏吸附，实际 {info['snap']}")
                check(info["pager"] == 0, uid, "思维导图页不应带详情页底部导航")
                check(info["mindmapRoot"] == 1, uid, f"思维导图页根容器数量 {info['mindmapRoot']}")
                check(info["mindmapUnits"] >= 1 and info["mindmapLeaves"] >= 1, uid, f"思维导图默认应渲染单元与知识点：units={info['mindmapUnits']} leaves={info['mindmapLeaves']}")
            elif kind == "regional":
                stats["regional"] += 1
                check(info["pageId"] == item["id"], uid, f"data-page-id={info['pageId']}")
                check(info["title"] == item["title"], uid, f"标题不一致：{info['title']}")
                check(info["snap"] in (None, ""), uid, f"各地区真题库页不应启用整屏吸附，实际 {info['snap']}")
                check(info["pager"] == 0, uid, "各地区真题库页不应带详情页底部导航")
                check(info["regionalPage"] == 1, uid, f"各地区真题库页根容器数量 {info['regionalPage']}")
                check(info["regionalCards"] == 100, uid, f"各地区真题库页默认列出 100 张卡片，实际 {info['regionalCards']}")
            elif kind == "games":
                stats["game"] += 1
                check(info["pageId"] == item["id"], uid, f"data-page-id={info['pageId']}")
                check(info["title"] == item["title"], uid, f"标题不一致：{info['title']}")
                if item["path"] == "games/hub.html":
                    check(info["snap"] == "games-hub", uid, f"大厅 data-page-snap={info['snap']}")
                    check(info["gameCards"] == 10, uid, f"游戏卡片数量 {info['gameCards']}")
                else:
                    check(info["snap"] == "game", uid, f"data-page-snap={info['snap']}")
                    check(info["backHub"], uid, "缺少返回游戏大厅链接")
            else:
                # 首页 / 首页苏教路由 / 实验台
                check(info["snap"] in ("home", "lab"), uid, f"data-page-snap={info['snap']}")
                if path == "index.html":
                    check(info["version"] == f"v{expected_version}", uid, f"版本徽标 {info['version']}")
            for violation in info.get("boxViolations", []):
                box_problems.append(f"{uid}: {violation}")
            for violation in info.get("historyViolations", []):
                history_problems.append(f"{uid}: {violation}")
            for title in info.get("historyKeys", []):
                history_entries.append((uid, title))
            refs = page.evaluate(ASSET_JS)
            broken = _check_refs(port, page.url, refs)
            if broken:
                link_problems.append(f"{uid}: {broken[:4]}")
        ctx.close()
        browser.close()
    return {"failures": failures, "passed": passed, "loaded": loaded, "links": link_problems, "boxes": box_problems, "history": history_problems, "historyEntries": history_entries, "stats": stats}


def _items(manifest: dict[str, Any]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = [
        {"id": "home", "path": "index.html", "kind": "home", "title": "看得见的数学"},
        {"id": "home-sujiao", "path": "index.html#/sujiao", "kind": "home", "title": "看得见的数学"},
        {"id": "lab", "path": "index.html#/lab", "kind": "lab", "title": "看得见的数学"},
    ]
    for page in manifest["pages"]:
        items.append(
            {
                "id": page["id"],
                "path": page["outputPath"],
                "kind": page["kind"],
                "title": page["title"],
            }
        )
    return items


def run(ctx: Any) -> None:
    reporter: H.Reporter = ctx.reporter
    items = _items(ctx.manifest)
    reporter.section(f"页面全量冒烟（{len(items)} URL × 渲染/主题/标题/资源/链接）")
    shards = [items[i::4] for i in range(4)]
    results = H.run_pool(_smoke_worker, [(ctx.port, shard, ctx.version) for shard in shards], max_workers=4)
    total_loaded = sum(r["loaded"] for r in results)
    reporter.check(total_loaded == len(items), f"{len(items)} 个 URL 全部完成加载", f"实际加载 {total_loaded}")
    box_problems: list[str] = []
    history_problems: list[str] = []
    history_entries: list[tuple[str, str]] = []
    for result in results:
        reporter.merge(result["failures"], result["passed"])
        for link_problem in result["links"]:
            reporter.check(False, "站内链接/资源引用有效", link_problem)
        box_problems.extend(result.get("boxes", []))
        history_problems.extend(result.get("history", []))
        history_entries.extend(result.get("historyEntries", []))
    hist_titles = [title for _, title in history_entries]
    hist_pages = {uid for uid, _ in history_entries}
    reporter.check(
        len(history_entries) == 48 and len(set(hist_titles)) == 48 and len(hist_pages) == 32,
        "数学小史全站去重：32 页 / 48 屏，每屏标题唯一、同一内容不重复出现",
        f"entries={len(history_entries)} titles={len(set(hist_titles))} pages={len(hist_pages)}",
    )
    reporter.check(
        not history_problems,
        "数学小史各屏结构合规（4–5 段短段落、每段 ≤50 字、标题/图片/署名/维基百科来源，多屏带进度标签）",
        "; ".join(history_problems[:8]),
    )
    reporter.check(
        not box_problems,
        "同排/等宽控件尺寸一致（运算符按钮、百数表、乘法表、数位按钮、统计条、图形工具栏、竖式按钮）",
        "; ".join(box_problems[:8]),
    )
    stats = {"lesson": 0, "boost": 0, "game": 0, "catalog": 0, "exam": 0, "pilot": 0, "mindmap": 0, "regional": 0}
    for result in results:
        for key, value in result["stats"].items():
            stats[key] += value
    reporter.check(stats["lesson"] == 222, "人教+苏教课程页 222 个全部覆盖", str(stats))
    reporter.check(stats["boost"] == 77, "拔高页 77 个全部覆盖", str(stats))
    reporter.check(stats["game"] == 11, "游戏页 11 个全部覆盖", str(stats))
    reporter.check(stats["catalog"] == 9, "独立课程目录页 9 个全部覆盖", str(stats))
    reporter.check(stats["exam"] == 9, "期中期末试卷页 9 个全部覆盖", str(stats))
    reporter.check(stats["pilot"] == 669, "冀教版 / 西南大学版 / 青岛版 / 青岛版五四制 / 北师大版 / 北京版 / 沪教版试点课程页 669 个全部覆盖（冀教版 82 + 西南大学版 90 + 青岛版 111 + 青岛版五四制 94 + 北师大版 110 + 北京版 110 + 沪教版 72）", str(stats))
    reporter.check(stats["mindmap"] == 9, "版本知识点思维导图页 9 个全部覆盖", str(stats))
    reporter.check(stats["regional"] == 1, "各地区真题库独立中间页 1 个覆盖", str(stats))
    reporter.check(
        sum(len(r["links"]) for r in results) == 0,
        "全部站内链接与静态资源引用均可解析（无死链）",
        f"{sum(len(r['links']) for r in results)} 个问题",
    )
