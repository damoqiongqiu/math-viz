/**
 * 各地区期中 / 期末真题库：支持按版本（九版）或单版本筛选学年、地市、年级与期中期末，
 * 展示原卷标题、地区、版本与来源平台；点击卡片进入对应版本同册范围的仿真训练卷。
 * 既用于试卷页底部，也用于独立中间页 papers/regional.html。
 */
import { useMemo, useState } from "react";
import type { Edition } from "../../data/catalog";
import { EDITIONS, getEditionMeta } from "../../data/catalog";
import { listRegionalPapers, regionalAreaLabel } from "../../data/practice/regional-papers";
import type { RegionalPaper, RegionalTerm } from "../../data/practice/regional-papers";

export interface RegionalPaperBankProps {
  /** 传入则只展示该版本；不传则展示九版全部（可在筛选器中按版本收窄）。 */
  readonly edition?: Edition;
  readonly best: Readonly<Record<string, { readonly score: number } | undefined>>;
  readonly onOpen?: (paperId: string) => void;
  readonly hrefFor?: (item: RegionalPaper) => string;
  readonly showEditionFilter?: boolean;
  /** 独立页已有自己的标题区时隐藏重复的板块标题。 */
  readonly hideHeader?: boolean;
}

const TERM_TEXT: Record<RegionalTerm, string> = { mid: "期中", final: "期末" };
const GRADE_ORDER = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级"];
const ALL = "全部";

export function RegionalPaperBank({
  edition,
  best,
  onOpen,
  hrefFor,
  showEditionFilter = !edition,
  hideHeader = false
}: RegionalPaperBankProps) {
  const all = useMemo(() => listRegionalPapers(edition), [edition]);
  const [editionFilter, setEditionFilter] = useState<"全部" | Edition>(ALL);
  const [year, setYear] = useState(ALL);
  const [city, setCity] = useState(ALL);
  const [grade, setGrade] = useState(ALL);
  const [term, setTerm] = useState(ALL);

  const editionScoped = useMemo(
    () => (edition || editionFilter === ALL ? all : all.filter(item => item.edition === editionFilter)),
    [all, edition, editionFilter]
  );
  const years = useMemo(() => Array.from(new Set(editionScoped.map(item => item.year))).sort(), [editionScoped]);
  const cities = useMemo(
    () => Array.from(new Set(editionScoped.map(item => item.city))).sort((a, b) => a.localeCompare(b, "zh-CN")),
    [editionScoped]
  );
  const grades = useMemo(
    () => GRADE_ORDER.filter(item => editionScoped.some(entry => entry.grade === item)),
    [editionScoped]
  );
  const cityTotal = useMemo(() => new Set(editionScoped.map(item => `${item.province}-${item.city}`)).size, [editionScoped]);
  const editionTotal = useMemo(() => new Set(editionScoped.map(item => item.edition)).size, [editionScoped]);
  const editionCounts = useMemo(() => {
    const counts = new Map<Edition, number>();
    for (const item of all) counts.set(item.edition, (counts.get(item.edition) ?? 0) + 1);
    return counts;
  }, [all]);

  const filtered = useMemo(
    () => editionScoped.filter(item =>
      (year === ALL || item.year === year)
      && (city === ALL || item.city === city)
      && (grade === ALL || item.grade === grade)
      && (term === ALL || item.term === term)
    ),
    [editionScoped, year, city, grade, term]
  );
  if (all.length === 0) return null;

  const scopeLabel = edition ? getEditionMeta(edition).label : editionFilter === ALL ? "九版教材" : getEditionMeta(editionFilter).label;

  return (
    <section
      className="exam-regional"
      aria-labelledby={hideHeader ? undefined : "exam-regional-title"}
      aria-label={hideHeader ? "地区真题筛选与列表" : undefined}
    >
      {hideHeader ? null : (
        <header className="exam-regional-head">
          <p className="exam-regional-kicker">各地真题库 · {scopeLabel}</p>
          <h2 id="exam-regional-title">各地期中 / 期末真题（2024 新教材）</h2>
          <p className="exam-regional-lead">
            精选 {editionScoped.length} 套 2025—2026、2026—2027 学年各地期中 / 期末真题，覆盖 {cityTotal} 个地市（区县）
            {edition ? "" : `、${editionTotal} 个教材版本`}，已按 2024 新教材版本筛选；卡片保留原卷标题、地区与来源平台，点击即可按对应版本同册范围进入仿真训练卷。
          </p>
        </header>
      )}
      <div className="exam-regional-filters" role="group" aria-label="筛选地区真题">
        {showEditionFilter ? (
          <label>
            <span>版本</span>
            <select
              aria-label="按教材版本筛选地区真题"
              value={editionFilter}
              onChange={event => {
                setEditionFilter(event.target.value as "全部" | Edition);
                setYear(ALL);
                setCity(ALL);
                setGrade(ALL);
                setTerm(ALL);
              }}
            >
              <option value={ALL}>全部版本（{all.length} 套）</option>
              {EDITIONS.map(item => {
                const count = editionCounts.get(item.id) ?? 0;
                if (count === 0) return null;
                return (
                  <option key={item.id} value={item.id}>
                    {item.label}（{count} 套）
                  </option>
                );
              })}
            </select>
          </label>
        ) : null}
        <label>
          <span>年份</span>
          <select aria-label="按学年筛选地区真题" value={year} onChange={event => setYear(event.target.value)}>
            <option value={ALL}>全部学年</option>
            {years.map(item => (
              <option key={item} value={item}>{item} 学年</option>
            ))}
          </select>
        </label>
        <label>
          <span>地市</span>
          <select aria-label="按地市筛选地区真题" value={city} onChange={event => setCity(event.target.value)}>
            <option value={ALL}>全部地市</option>
            {cities.map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          <span>年级</span>
          <select aria-label="按年级筛选地区真题" value={grade} onChange={event => setGrade(event.target.value)}>
            <option value={ALL}>全部年级</option>
            {grades.map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          <span>类型</span>
          <select aria-label="按期中期末筛选地区真题" value={term} onChange={event => setTerm(event.target.value)}>
            <option value={ALL}>期中与期末</option>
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
              data-edition={item.edition}
              href={hrefFor ? hrefFor(item) : `exam.html?paper=${item.id}`}
              onClick={event => {
                if (!onOpen) return;
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                onOpen(item.id);
              }}
            >
              <span className="exam-regional-tags">
                {!edition ? <span className="exam-regional-edition-tag">{getEditionMeta(item.edition).label}</span> : null}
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
