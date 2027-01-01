/**
 * 各地区期中 / 期末真题库独立中间页（papers/regional.html）：
 * 汇总九版 2024 新教材 100 套地区卷，按版本、学年、地市、年级、期中期末筛选，
 * 点击卡片进入对应版本同册范围的 32 题仿真训练卷，是首页/目录页/试卷页进入各地真题库的统一落地页。
 */
import { useMemo } from "react";
import { ArrowLeftOutlined, FileTextOutlined } from "@ant-design/icons";
import { REGIONAL_PAPERS } from "../../data/practice/regional-papers";
import { RegionalPaperBank } from "./RegionalPaperBank";
import "./ExamPaperPage.css";

const BEST_STORAGE_KEY = "math-viz:exam-best";

type BestScores = Record<string, { readonly score: number }>;

function readBestScores(): BestScores {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, { score: number }> = {};
    for (const [key, value] of Object.entries(parsed ?? {})) {
      const record = value as { score?: unknown } | null;
      if (record && typeof record.score === "number" && Number.isFinite(record.score)) {
        out[key] = { score: Math.max(0, Math.min(100, Math.round(record.score))) };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function RegionalPaperPage() {
  const best = useMemo(readBestScores, []);
  const stats = useMemo(() => {
    const editions = new Set(REGIONAL_PAPERS.map(item => item.edition));
    const cities = new Set(REGIONAL_PAPERS.map(item => `${item.province}-${item.city}`));
    const years = new Set(REGIONAL_PAPERS.map(item => item.year));
    return {
      total: REGIONAL_PAPERS.length,
      editions: editions.size,
      cities: cities.size,
      years: years.size
    };
  }, []);

  return (
    <div className="exam-page regional-page" data-regional-page="1">
      <header className="exam-topbar">
        <a className="exam-home" href="../index.html">
          <ArrowLeftOutlined aria-hidden="true" />
          返回首页
        </a>
        <nav className="exam-topnav" aria-label="真题库导航">
          <a className="exam-toplink" href="../catalog.html">
            <FileTextOutlined aria-hidden="true" />
            课程目录
          </a>
        </nav>
      </header>

      <main className="exam-main">
        <div className="exam-picker exam-regional-page">
          <header className="exam-picker-head">
            <p className="exam-kicker">各地真题库 · 九版 2024 新教材 · 在线仿真练</p>
            <h1 id="regional-page-title">各地区期中 · 期末真题库</h1>
            <p className="exam-lead">
              汇总 {stats.total} 套 2025—2026、2026—2027 学年各地区期中 / 期末真题，覆盖九套教材、{stats.cities} 个地市（区县）。
              保留原卷标题、地区、版本与来源平台，可按版本、学年、地市、年级与期中期末筛选；点击任意一张卡片，即按对应版本同册教材范围进入 32 题在线仿真训练卷，交卷自动阅卷并给出逐题解析。
            </p>
            <ul className="exam-stats" aria-label="地区真题库概况">
              <li>
                <b>{stats.total}</b>
                <span>套地区真题</span>
              </li>
              <li>
                <b>{stats.editions}</b>
                <span>个教材版本</span>
              </li>
              <li>
                <b>{stats.cities}</b>
                <span>个地市（区县）</span>
              </li>
              <li>
                <b>{stats.years}</b>
                <span>个学年</span>
              </li>
              <li>
                <b>32</b>
                <span>题 / 仿真训练卷</span>
              </li>
            </ul>
          </header>

          <RegionalPaperBank best={best} hideHeader hrefFor={item => `../${item.edition}/exam.html?paper=${item.id}`} />
        </div>
      </main>

      <footer className="exam-footer">
        <span>看得见的数学 · 各地区期中期末真题库</span>
        <span>
          <a href="../catalog.html">返回课程目录</a>
          <a href="../index.html">返回首页</a>
        </span>
      </footer>
    </div>
  );
}
