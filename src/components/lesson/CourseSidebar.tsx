/**
 * 课程侧栏组件：固定展示全部课件目录，支持年级折叠、关键词搜索、当前课定位以及上一课/下一课跳转。
 */
import { useEffect, useMemo, useState } from "react";
import { CloseOutlined, MenuOutlined } from "@ant-design/icons";
import { GRADES, getCatalog } from "../../data/catalog";
import type { CatalogItem, Edition, Grade } from "../../data/catalog";
import "./CourseSidebar.css";

export interface CourseSidebarProps {
  readonly currentId: string;
  /** 教材版本：renjiao=人教版，sujiao=苏教版。 */
  readonly edition?: Edition;
}

function localHref(item: CatalogItem): string {
  // 目录里的 href 形如 renjiao/<slug>.html 或 sujiao/<slug>.html，同目录页面直接写 <slug>.html。
  return encodeURI(item.href.slice(item.href.indexOf("/") + 1));
}

function matchesQuery(item: CatalogItem, query: string): boolean {
  if (!query) return true;
  return `${item.title} ${item.grade} ${item.volume} ${item.unit} ${item.action} ${item.desc}`
    .toLocaleLowerCase("zh-CN")
    .includes(query);
}

export function CourseSidebar({ currentId, edition = "renjiao" }: CourseSidebarProps) {
  const itemsCatalog = getCatalog(edition);
  const isSujiao = edition === "sujiao";
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentIndex = itemsCatalog.findIndex(item => item.id === currentId);
  const current = currentIndex >= 0 ? itemsCatalog[currentIndex] : undefined;
  const [openGrades, setOpenGrades] = useState<ReadonlySet<Grade>>(
    () => new Set(current ? [current.grade] : ["一年级" as Grade])
  );

  const normalizedQuery = query.trim().toLocaleLowerCase("zh-CN");
  const visibleItems = useMemo(
    () => itemsCatalog.filter(item => matchesQuery(item, normalizedQuery)),
    [itemsCatalog, normalizedQuery]
  );
  const visibleIds = useMemo(() => new Set(visibleItems.map(item => item.id)), [visibleItems]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    if (!normalizedQuery) return;
    setOpenGrades(new Set(GRADES.filter(grade => visibleItems.some(item => item.grade === grade))));
  }, [normalizedQuery, visibleItems]);

  const toggleGrade = (grade: Grade) => {
    setOpenGrades(currentGrades => {
      const next = new Set(currentGrades);
      if (next.has(grade)) next.delete(grade);
      else next.add(grade);
      return next;
    });
  };

  const previous = currentIndex > 0 ? itemsCatalog[currentIndex - 1] : undefined;
  const next = currentIndex >= 0 ? itemsCatalog[currentIndex + 1] : undefined;

  return (
    <>
      <button
        className="math-side-toggle"
        type="button"
        aria-label={mobileOpen ? "关闭课件目录" : "打开课件目录"}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(open => !open)}
      >
        {mobileOpen ? <CloseOutlined aria-hidden="true" /> : <MenuOutlined aria-hidden="true" />}
      </button>
      {mobileOpen ? (
        <button
          className="math-side-backdrop"
          type="button"
          aria-label="关闭课件目录"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}
      <aside
        className={`math-side${mobileOpen ? " is-open" : ""}`}
        aria-label={isSujiao ? "苏教版课件目录" : "人教版课件目录"}
      >
        <div className="math-side-head">
          <div className="math-side-top">
            <a className="math-side-home" href={isSujiao ? "../index.html#/sujiao" : "../index.html"}>
              {isSujiao ? "苏教版目录" : "人教版目录"}
            </a>
            <span className="math-side-count">{itemsCatalog.length}</span>
          </div>
          <input
            className="math-side-search"
            type="search"
            value={query}
            placeholder="搜索知识点"
            aria-label="搜索知识点"
            onChange={event => setQuery(event.target.value)}
          />
          <div className="math-side-current">
            {current
              ? `${current.grade}${current.volume}${current.unit === current.title ? "" : ` · ${current.unit}`}`
              : "当前课件"}
            <b>{current?.title ?? "未识别"}</b>
          </div>
        </div>

        <nav className="math-side-list" aria-label="按年级浏览课程">
          {GRADES.map(grade => {
            const items = itemsCatalog.filter(item => item.grade === grade && visibleIds.has(item.id));
            if (!items.length) return null;
            const open = openGrades.has(grade);
            const panelId = `course-grade-${grade}`;
            return (
              <section className="math-side-grade" key={grade}>
                <button
                  className="math-side-grade-toggle"
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => toggleGrade(grade)}
                >
                  <span>{grade}</span>
                  <span>{items.length}</span>
                </button>
                <div className="math-side-items" id={panelId} hidden={!open}>
                  {items.map(item => (
                    <a
                      className={`math-side-link${item.id === currentId ? " is-active" : ""}`}
                      href={localHref(item)}
                      key={item.id}
                      aria-current={item.id === currentId ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                    >
                      <span className="math-side-dot" aria-hidden="true" />
                      <span>{item.title}</span>
                      <small>
                        {item.unit === item.title ? item.volume : `${item.volume} · ${item.unit}`}
                      </small>
                    </a>
                  ))}
                </div>
              </section>
            );
          })}
          {!visibleItems.length ? <p className="math-side-empty">没有找到对应课件</p> : null}
        </nav>

        <div className="math-side-foot">
          {previous ? (
            <a className="math-side-step" href={localHref(previous)}>
              上一课
            </a>
          ) : (
            <span className="math-side-step is-disabled" aria-disabled="true">
              上一课
            </span>
          )}
          {next ? (
            <a className="math-side-step" href={localHref(next)}>
              下一课
            </a>
          ) : (
            <span className="math-side-step is-disabled" aria-disabled="true">
              下一课
            </span>
          )}
        </div>
      </aside>
    </>
  );
}
