/**
 * 各地区期中 / 期末真题库（试卷页底部）：按年份、地市、年级、期中/期末筛选真实地区试卷，
 * 展示原卷标题、地区与来源平台；点击卡片进入按本册教材范围生成的仿真训练卷。
 */
import { useMemo, useState } from "react";
import type { Edition } from "../../data/catalog";
import { getEditionMeta } from "../../data/catalog";
import { listRegionalPapers, regionalAreaLabel } from "../../data/practice/regional-papers";
import type { RegionalTerm } from "../../data/practice/regional-papers";

export interface RegionalPaperBankProps {
  readonly edition: Edition;
  readonly best: Readonly<Record<string, { readonly score: number } | undefined>>;
  readonly onOpen: (paperId: string) => void;
}

const TERM_TEXT: Record<RegionalTerm, string> = { mid: "期中", final: "期末" };
const GRADE_ORDER = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级"];

export function RegionalPaperBank({ edition, best, onOpen }: RegionalPaperBankProps) {
  const meta = getEditionMeta(edition);
  const all = useMemo(() => listRegionalPapers(edition), [edition]);
  const [year, setYear] = useState("全部");
  const [city, setCity] = useState("全部");
  const [grade, setGrade] = useState("全部");
  const [term, setTerm] = useState("全部");

  const years = useMemo(() => Array.from(new Set(all.map(item => item.year))).sort(), [all]);
  const cities = useMemo(() => Array.from(new Set(all.map(item => item.city))).sort((a, b) => a.localeCompare(b, "zh-CN")), [all]);
  const grades = useMemo(
    () => GRADE_ORDER.filter(item => all.some(entry => entry.grade === item)),
    [all]
  );
  const cityTotal = useMemo(() => new Set(all.map(item => `${item.province}-${item.city}`)).size, [all]);

  const filtered = useMemo(
    () => all.filter(item => (year === "全部" || item.year === year)
      && (city === "全部" || item.city === city)
      && (grade === "全部" || item.grade === grade)
      && (term === "全部" || item.term === term)),
    [all, year, city, grade, term]
  );
  if (all.length === 0) return null;

  return (
    <section className="exam-regional" aria-labelledby="exam-regional-title">
      <header className="exam-regional-head">
        <p className="exam-regional-kicker">各地真题库 · {meta.label}</p>
        <h2 id="exam-regional-title">各地期中 / 期末真题（2024 新教材）</h2>
        <p className="exam-regional-lead">
          精选 {all.length} 套 2024—2025、2025—2026、2026—2027 学年各地期中 / 期末真题，覆盖 {cityTotal} 个地市（区县），
          已按 2024 新教材版本筛选；卡片保留原卷标题、地区与来源平台，点击即可按本册教材范围进入仿真训练卷。
        </p>
      </header>
      <div className="exam-regional-filters" role="group" aria-label="筛选地区真题">
        <label>
          <span>年份</span>
          <select aria-label="按学年筛选地区真题" value={year} onChange={event => setYear(event.target.value)}>
            <option value="全部">全部学年</option>
            {years.map(item => (
              <option key={item} value={item}>{item} 学年</option>
            ))}
          </select>
        </label>
        <label>
          <span>地市</span>
          <select aria-label="按地市筛选地区真题" value={city} onChange={event => setCity(event.target.value)}>
            <option value="全部">全部地市</option>
            {cities.map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          <span>年级</span>
          <select aria-label="按年级筛选地区真题" value={grade} onChange={event => setGrade(event.target.value)}>
            <option value="全部">全部年级</option>
            {grades.map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          <span>类型</span>
          <select aria-label="按期中期末筛选地区真题" value={term} onChange={event => setTerm(event.target.value)}>
            <option value="全部">期中与期末</option>
            <option value="mid">期中</option>
            <option value="final">期末</option>
          </select>
        </label>
        <span className="exam-regional-count" aria-live="polite">
          当前 <b>{filtered.length}</b> / {all.length} 套
        </span>
      </div>
      <div className="exam-regional-list">
        {filtered.map(item => {
          const score = best[item.id]?.score;
          return (
            <a
              key={item.id}
              className="exam-regional-card"
              data-regional-id={item.id}
              data-region={item.city}
              data-year={item.year}
              data-term={item.term}
              data-grade={item.grade}
              href={`exam.html?paper=${item.id}`}
              onClick={event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                onOpen(item.id);
              }}
            >
              <span className="exam-regional-tags">
                <span className={`exam-term-tag exam-term-${item.term}`}>{TERM_TEXT[item.term]}</span>
                <span className="exam-regional-tag-year">{item.year} 学年</span>
                <span>{item.grade}{item.volume}</span>
              </span>
              <strong>{regionalAreaLabel(item)}</strong>
              <span className="exam-regional-title">{item.title}</span>
              <span className="exam-regional-source">
                来源：{item.source}{item.sourcePath ? " · 可查原文" : ""}
              </span>
              <span className="exam-regional-action">
                {score !== undefined ? `仿真训练最好成绩 ${score} 分` : "按本卷范围在线仿真练 →"}
              </span>
            </a>
          );
        })}
        {filtered.length === 0 ? (
          <p className="exam-regional-empty">当前筛选条件下暂无试卷，换一个年份、地市或年级试试。</p>
        ) : null}
      </div>
    </section>
  );
}
