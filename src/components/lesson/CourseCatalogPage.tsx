/**
 * 独立课程目录页：人教版 / 苏教版各一个（renjiao/catalog.html、sujiao/catalog.html）。
 * 承担原课程侧栏的完整选课能力：按年级、册次、单元浏览全部知识点，支持关键词检索、继续上次学习与版本切换；
 * 年级标题栏提供「X年级思维导图 →」，每册标题行依次提供「本册思维导图」与本册试卷入口（期中/期末/单元测试）；
 * 课程详情页不再挂载侧栏，顶部【返回目录】与底部导航均跳转到本页。
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftOutlined, CheckOutlined, DownOutlined, SearchOutlined } from "@ant-design/icons";
import { EDITIONS, GRADES, editionHomeHref, getCatalog, getEditionMeta } from "../../data/catalog";
import type { CatalogItem, Edition, Grade } from "../../data/catalog";
import { displayLessonTitle, readLastLesson } from "../../data/learning-progress";
import { UNIT_TEST_EDITIONS } from "../../data/practice/exam-scopes";
import { mindMapBookKey } from "../../data/mindmap";
import { countUnitExamPapers, getExamPaperId, getUnitExamPaperId, listExamVolumes } from "../../data/practice/exams";
import type { ExamTerm } from "../../data/practice/exams";
import "./CourseCatalogPage.css";

export interface CourseCatalogPageProps {
  readonly edition: Edition;
}

const VOLUMES = ["上册", "下册"] as const;
const SCROLL_STORAGE_PREFIX = "math-viz:catalog-scroll:";

/** 读取该教材版本目录页上次离开时的滚动位置（按标签页会话保存，隐私模式/存储不可用时返回 0）。 */
function readSavedScroll(edition: Edition): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.sessionStorage.getItem(`${SCROLL_STORAGE_PREFIX}${edition}`);
    const value = raw === null ? Number.NaN : Number(raw);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

/** 记录目录页当前滚动位置；滚动时节流写入，离开页面时兜底补写一次。 */
function writeSavedScroll(edition: Edition, y: number): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(`${SCROLL_STORAGE_PREFIX}${edition}`, String(Math.max(0, Math.round(y))));
  } catch {
    /* sessionStorage 不可用时不影响页面使用 */
  }
}

/** 首页搜索框回车 / 【开始学习】会带 `?q=` 跳到目录页：读取关键词作为搜索框初始值。 */
function initialQuery(): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get("q")?.trim() ?? "";
}

function matchesQuery(item: CatalogItem, query: string): boolean {
  if (!query) return true;
  return `${item.title} ${item.grade} ${item.volume} ${item.unit} ${item.action} ${item.desc}`
    .toLocaleLowerCase("zh-CN")
    .includes(query);
}

export function CourseCatalogPage({ edition }: CourseCatalogPageProps) {
  const meta = getEditionMeta(edition);
  const items = getCatalog(edition);
  const homeHref = editionHomeHref(edition);
  const [query, setQuery] = useState(initialQuery);
  const [selectedGrade, setSelectedGrade] = useState<"全部" | Grade>("全部");
  const [lastLesson] = useState(() => readLastLesson());
  const [editionMenuOpen, setEditionMenuOpen] = useState(false);
  const editionSwitchRef = useRef<HTMLDivElement>(null);
  const editionMenuRef = useRef<HTMLDivElement>(null);

  // 版本下拉：点击外部或按 Esc 收起；展开后聚焦当前项，方便键盘直接切换
  useEffect(() => {
    if (!editionMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!editionSwitchRef.current?.contains(event.target as Node)) setEditionMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEditionMenuOpen(false);
        editionSwitchRef.current?.querySelector<HTMLButtonElement>(".cd-edition-button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    editionMenuRef.current?.querySelector<HTMLAnchorElement>(".is-current")?.focus();
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [editionMenuOpen]);

  // 从课程页【返回目录】回到本页时，恢复到上次离开时的滚动位置；带 ?q= 从首页搜索进入时不恢复，直接从顶部看结果。
  useLayoutEffect(() => {
    if (initialQuery() !== "") return;
    const y = readSavedScroll(edition);
    if (y <= 0) return;
    window.scrollTo(0, y);
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      window.scrollTo(0, y);
      raf2 = requestAnimationFrame(() => {
        if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [edition]);

  useEffect(() => {
    let raf = 0;
    const save = () => {
      raf = 0;
      writeSavedScroll(edition, window.scrollY);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(save);
    };
    const flush = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      save();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [edition]);

  const normalizedQuery = query.trim().toLocaleLowerCase("zh-CN");
  const searched = useMemo(
    () => items.filter(item => matchesQuery(item, normalizedQuery)),
    [items, normalizedQuery]
  );
  const visibleItems = useMemo(
    () => (selectedGrade === "全部" ? searched : searched.filter(item => item.grade === selectedGrade)),
    [searched, selectedGrade]
  );
  const countByGrade = useMemo(() => {
    const counts = new Map<Grade, number>();
    for (const item of searched) counts.set(item.grade, (counts.get(item.grade) ?? 0) + 1);
    return counts;
  }, [searched]);
  const gradeOptions = useMemo(() => GRADES.filter(grade => items.some(item => item.grade === grade)), [items]);
  const bookCount = useMemo(() => new Set(items.map(item => `${item.grade}${item.volume}`)).size, [items]);
  const visibleGrades = selectedGrade === "全部" ? gradeOptions : [selectedGrade];
  const lastMine = lastLesson && lastLesson.kind === edition ? lastLesson : null;
  const otherEdition = EDITIONS.find(item => item.id !== edition);
  const examVolumes = useMemo(() => listExamVolumes(edition), [edition]);
  const examPaperCount = examVolumes.length * 2;
  const hasUnitPapers = UNIT_TEST_EDITIONS.includes(edition);
  const unitPaperCount = countUnitExamPapers(edition);
  const leadText =
    edition === "sujiao"
      ? "按 2024 年审定教材整理：从年级、册次到单元，选一课就可以直接进入互动课堂。"
      : edition === "beijing"
        ? "按北京版 2024 新教材整理（1–6 年级 12 册）：从年级、册次到单元，选一课直接进入互动课堂。"
        : edition === "shanghai"
          ? "按沪教版（五四制）2024 新教材整理（一至五年级 10 册）：从年级、册次到单元，选一课直接进入互动课堂。"
          : edition === "beishida"
            ? "按北师大版 2024 新教材整理（1–6 年级 12 册）：从年级、册次到单元，选一课直接进入互动课堂。"
            : edition === "qingdao"
              ? "按青岛版（六三制）2024 新教材整理（1–6 年级 12 册）：从年级、册次到单元，选一课直接进入互动课堂。"
              : edition === "qingdao54"
                ? "按青岛版（五四学制）2024 新教材整理（1–5 年级 10 册）：从年级、册次到单元，选一课直接进入互动课堂。"
                : edition === "xinan"
                  ? "按西南大学版 2024 新教材整理（1–6 年级 12 册）：从年级、册次到单元，选一课直接进入互动课堂。"
                  : edition === "jijiao"
                    ? "按冀教版 2024 新教材整理（1–6 年级 12 册）：从年级、册次到单元，选一课直接进入互动课堂。"
                    : "按教材册次与单元整理：从年级、册次到单元，选一课就可以直接进入互动课堂。";

  const clearFilters = () => {
    setQuery("");
    setSelectedGrade("全部");
  };

  return (
    <div className="catalog-detail-page">
      <header className="cd-topbar">
        <a className="cd-home" href={homeHref}>
          <ArrowLeftOutlined aria-hidden="true" />
          返回首页
        </a>
        <div className="cd-edition-switch" ref={editionSwitchRef}>
          <button
            type="button"
            className={`cd-edition-button${editionMenuOpen ? " is-open" : ""}`}
            aria-haspopup="true"
            aria-expanded={editionMenuOpen}
            aria-controls="cd-edition-menu"
            onClick={() => setEditionMenuOpen(open => !open)}
            onKeyDown={event => {
              if (event.key === "ArrowDown" && !editionMenuOpen) {
                event.preventDefault();
                setEditionMenuOpen(true);
              }
            }}
          >
            <span className="cd-edition-label">教材版本</span>
            <strong className="cd-edition-current">{meta.label}</strong>
            <DownOutlined className="cd-edition-caret" aria-hidden="true" />
          </button>
          {editionMenuOpen ? (
            <div className="cd-edition-menu" id="cd-edition-menu" role="menu" aria-label="选择教材版本" ref={editionMenuRef}>
              {EDITIONS.map(item => (
                <a
                  key={item.id}
                  role="menuitem"
                  href={`../${item.id}/catalog.html`}
                  className={item.id === edition ? "is-current" : ""}
                  aria-current={item.id === edition ? "page" : undefined}
                >
                  <span className="cd-edition-check" aria-hidden="true">
                    {item.id === edition ? <CheckOutlined /> : null}
                  </span>
                  <span className="cd-edition-name">{item.label}</span>
                  {item.id === edition ? <em>当前</em> : null}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </header>

      <main className="cd-main">
        <section className="cd-hero" aria-labelledby="catalog-detail-title">
          <div className="cd-hero-copy">
            <p className="cd-kicker">小学数学 · {meta.stageLabel} · {meta.label}</p>
            <h1 id="catalog-detail-title">{meta.label}课程目录</h1>
            <p className="cd-lead">{leadText}</p>
            <ul className="cd-stats" aria-label="目录概况">
              <li>
                <b>{bookCount}</b>
                <span>册教材</span>
              </li>
              <li>
                <b>{gradeOptions.length}</b>
                <span>个年级</span>
              </li>
              <li>
                <b>{items.length}</b>
                <span>个知识点</span>
              </li>
            </ul>
          </div>
          <div className="cd-hero-actions">
            {lastMine ? (
              <a className="cd-resume" href={`../${lastMine.href}`}>
                <small>继续上次学习</small>
                <strong>{displayLessonTitle(lastMine.title)}</strong>
                <span>{lastMine.subtitle}</span>
              </a>
            ) : (
              <a className="cd-resume cd-resume-empty" href={`../${items[0]?.href ?? ""}`}>
                <small>不知道学什么？从这里试试</small>
                <strong>{items[0]?.title ?? ""}</strong>
                <span>{items[0]?.desc ?? ""}</span>
              </a>
            )}
            <a className="cd-other cd-exam-shortcut" href="exam.html">
              {hasUnitPapers ? `单元测试 ${unitPaperCount} 套 · 期中期末 ${examPaperCount} 套 →` : `期中 / 期末检测卷（${examPaperCount} 套）→`}
            </a>
            {otherEdition ? (
              <a className="cd-other" href={`../${otherEdition.id}/catalog.html`}>
                查看{otherEdition.label}目录 →
              </a>
            ) : null}
          </div>
        </section>

        <section className="cd-toolbar" aria-label="搜索与筛选">
          <label className="cd-search">
            <SearchOutlined aria-hidden="true" />
            <input
              type="search"
              value={query}
              placeholder="搜索年级、册次、单元或知识点，如“百分数”“观察物体”"
              aria-label="搜索知识点"
              onChange={event => setQuery(event.target.value)}
            />
          </label>
          <div className="cd-grade-chips" role="group" aria-label="按年级筛选">
            <button
              type="button"
              className={selectedGrade === "全部" ? "active" : ""}
              aria-pressed={selectedGrade === "全部"}
              onClick={() => setSelectedGrade("全部")}
            >
              全部 <small>{searched.length}</small>
            </button>
            {gradeOptions.map(grade => (
              <button
                key={grade}
                type="button"
                className={selectedGrade === grade ? "active" : ""}
                aria-pressed={selectedGrade === grade}
                onClick={() => setSelectedGrade(grade)}
              >
                {grade} <small>{countByGrade.get(grade) ?? 0}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="cd-directory" aria-label="课程列表">
          {visibleItems.length === 0 ? (
            <div className="cd-empty">
              <p>暂时没有找到“{query.trim()}”，换个更短的关键词试试。</p>
              <button type="button" onClick={clearFilters}>
                查看全部课程
              </button>
            </div>
          ) : (
            visibleGrades.map(grade => {
              const gradeItems = visibleItems.filter(item => item.grade === grade);
              if (!gradeItems.length) return null;
              const themeIndex = GRADES.indexOf(grade) + 1;
              return (
                <section className="cd-grade" key={grade} id={`grade-${themeIndex}`}>
                  <header className="cd-grade-head">
                    <span className="cd-grade-no">{String(themeIndex).padStart(2, "0")}</span>
                    <h2>{grade}</h2>
                    <div className="cd-grade-tools">
                      <a
                        className="cd-grade-map"
                        href={`mindmap.html?book=${mindMapBookKey(themeIndex - 1, "上册")}`}
                        aria-label={`查看${grade}知识点思维导图`}
                      >
                        {grade}思维导图 →
                      </a>
                      <span className="cd-grade-count">{gradeItems.length} 个知识点</span>
                    </div>
                  </header>
                  {VOLUMES.map(volume => {
                    const volumeItems = gradeItems.filter(item => item.volume === volume);
                    if (!volumeItems.length) return null;
                    const volumeExam = examVolumes.find(entry => entry.grade === grade && entry.volume === volume);
                    return (
                      <div className="cd-volume" key={volume}>
                        <header className="cd-volume-head">
                          <h3>
                            {grade}
                            {volume}
                            <small>{volumeItems.length} 课</small>
                          </h3>
                          <div className="cd-volume-tools">
                            <a
                              className="cd-volume-map"
                              href={`mindmap.html?book=${mindMapBookKey(GRADES.indexOf(grade), volume)}`}
                              aria-label={`查看${grade}${volume}知识点思维导图`}
                            >
                              本册思维导图
                            </a>
                            {volumeExam ? (
                              <div className="cd-exam-vol">
                                <div className="cd-exam-links">
                                  {(["mid", "final"] as const).map((term: ExamTerm) => {
                                    const paperId = getExamPaperId(edition, volumeExam.book, term);
                                    if (!paperId) return null;
                                    const unitCount = term === "mid" ? volumeExam.midUnits : volumeExam.units.length;
                                    const rangeLabel = term === "mid" ? `第 1–${unitCount} 单元` : `全册 ${unitCount} 单元`;
                                    const termLabel = term === "mid" ? "期中检测卷" : "期末检测卷";
                                    return (
                                      <a
                                        key={term}
                                        className={`cd-exam-link cd-exam-${term}`}
                                        href={`exam.html?paper=${paperId}`}
                                        title={`${volumeExam.book}${termLabel} · ${rangeLabel}`}
                                      >
                                        <span>{termLabel}</span>
                                      </a>
                                    );
                                  })}
                                </div>
                                {hasUnitPapers ? (
                                  <div className="cd-unit-links">
                                    <span className="cd-unit-label">单元测试</span>
                                    <div className="cd-unit-chips">
                                      {volumeExam.units.map((unitItem, unitIndex) => {
                                        const unitPaperId = getUnitExamPaperId(edition, volumeExam.book, unitIndex + 1);
                                        if (!unitPaperId) return null;
                                        return (
                                          <a
                                            key={unitPaperId}
                                            className="cd-unit-link"
                                            href={`exam.html?paper=${unitPaperId}`}
                                            title={`第 ${unitIndex + 1} 单元 ${unitItem.name}`}
                                            data-unit={unitIndex + 1}
                                          >
                                            第{unitIndex + 1}单元
                                          </a>
                                        );
                                      })}
                                    </div>
                                  </div>
                                ) : null}
                              </div>
                            ) : null}
                          </div>
                        </header>
                        <div className="cd-cards">
                          {volumeItems.map(item => {
                            const isLast = lastMine?.href === item.href;
                            return (
                              <a
                                key={item.id}
                                href={`../${item.href}`}
                                className={`cd-card${isLast ? " is-resume" : ""}`}
                              >
                                <span className="cd-card-unit">{item.unit}</span>
                                <strong>{item.title}</strong>
                                <p>{item.desc}</p>
                                <span className="cd-card-foot">
                                  {item.action}
                                  {isLast ? <em>上次学到</em> : null}
                                </span>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </section>
              );
            })
          )}
        </section>
      </main>

      <footer className="cd-footer">
        <span>看得见的数学 · {meta.label}课程目录</span>
        <span>
          <a href="mindmap.html">知识点思维导图</a>
          <a href="exam.html">期中期末试卷</a>
          <a href={homeHref}>返回首页</a>
          {otherEdition ? <a href={`../${otherEdition.id}/catalog.html`}>切换到{otherEdition.label}</a> : null}
        </span>
      </footer>
    </div>
  );
}
