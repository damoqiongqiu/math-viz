/**
 * 知识点思维导图页（人教 / 苏教 / 北京 / 沪教各一页，文件位于 <edition>/mindmap.html）：
 * 按年级与册次展示「册 → 单元 → 知识点」双向思维导图，支持单元折叠/展开、导图与目录大纲视图切换、打印，
 * 以及点击知识点直达对应互动课程页。
 */
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowLeftOutlined, PrinterOutlined } from "@ant-design/icons";
import { EDITIONS, editionHomeHref, getCatalog, getEditionMeta } from "../../data/catalog";
import type { Edition } from "../../data/catalog";
import {
  MINDMAP_EDITIONS,
  MINDMAP_GRADES,
  layoutMindMap,
  listMindMapBooks,
  parseMindMapBookKey
} from "../../data/mindmap";
import "./MindMapPage.css";

function requestedBookKey(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("book");
}

function initialView(): "map" | "outline" {
  if (typeof window === "undefined") return "map";
  return window.matchMedia("(max-width: 1023px)").matches ? "outline" : "map";
}

export function MindMapPage({ edition }: { readonly edition: Edition }) {
  const meta = getEditionMeta(edition);
  const items = getCatalog(edition);
  const books = useMemo(() => listMindMapBooks(items, edition, meta.label), [items, edition, meta.label]);
  const activeBook = useMemo(() => {
    const requested = parseMindMapBookKey(requestedBookKey());
    const matched = requested
      ? books.find(book => book.gradeIndex === requested.gradeIndex && book.volume === requested.volume)
      : undefined;
    return matched ?? books[0]!;
  }, [books]);
  const [view, setView] = useState<"map" | "outline">(initialView);
  const [collapsed, setCollapsed] = useState<Set<number>>(() => new Set());

  const layout = useMemo(() => layoutMindMap(activeBook, { collapsed }), [activeBook, collapsed]);
  const allCollapsed = activeBook.unitCount > 0 && collapsed.size >= activeBook.unitCount;
  const gradeLimit = MINDMAP_EDITIONS.find(entry => entry.id === edition)?.grades ?? 6;
  const gradeGroups = MINDMAP_GRADES.slice(0, gradeLimit)
    .map((grade, gradeIndex) => ({
      grade,
      gradeIndex,
      list: books.filter(book => book.gradeIndex === gradeIndex)
    }))
    .filter(group => group.list.length > 0);
  const totalUnits = books.reduce((sum, book) => sum + book.unitCount, 0);
  const totalLeaves = books.reduce((sum, book) => sum + book.leafCount, 0);

  const toggleUnit = (index: number) => {
    setCollapsed(previous => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const toggleAll = () => {
    setCollapsed(allCollapsed ? new Set<number>() : new Set(activeBook.units.map(unit => unit.index)));
  };

  return (
    <div className="mindmap-page">
      <header className="mm-topbar">
        <div className="mm-topbar-inner">
          <div className="mm-topbar-left">
            <a className="mm-home" href="catalog.html">
              <ArrowLeftOutlined aria-hidden="true" /> 返回课程目录
            </a>
            <a className="mm-toplink" href={editionHomeHref(edition)}>
              返回首页
            </a>
          </div>
          <nav className="mm-edition-switch" aria-label="切换教材版本">
            {EDITIONS.map(item => (
              <a
                key={item.id}
                href={`../${item.id}/mindmap.html`}
                className={item.id === edition ? "is-current" : undefined}
                aria-current={item.id === edition ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mm-main">
        <section className="mm-hero" aria-labelledby="mm-page-title">
          <p className="mm-kicker">{meta.label} · {meta.stageLabel}</p>
          <h1 id="mm-page-title">{meta.label}知识点思维导图</h1>
          <p className="mm-lead">
            每册一张知识地图：按教材单元梳理全部知识点。复习前先看导图，再点进课里动手试一试，把零散的知识连成一张网。
          </p>
          <ul className="mm-stats" aria-label="思维导图概况">
            <li>
              <b>{books.length}</b>
              <span>册思维导图</span>
            </li>
            <li>
              <b>{gradeGroups.length}</b>
              <span>个年级</span>
            </li>
            <li>
              <b>{totalUnits}</b>
              <span>个单元</span>
            </li>
            <li>
              <b>{totalLeaves}</b>
              <span>个知识点</span>
            </li>
          </ul>
        </section>

        <nav className="mm-books" aria-label="选择年级与册次">
          {gradeGroups.map(group => (
            <div className="mm-book-row" key={group.grade}>
              <span className="mm-book-grade">{group.grade}</span>
              <div className="mm-book-links">
                {group.list.map(book => (
                  <a
                    key={book.key}
                    className={`mm-book-link${book.key === activeBook.key ? " is-current" : ""}`}
                    href={`mindmap.html?book=${book.key}`}
                    aria-current={book.key === activeBook.key ? "page" : undefined}
                  >
                    <strong>{book.volume}</strong>
                    <small>
                      {book.unitCount} 单元 · {book.leafCount} 个知识点
                    </small>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <section className="mm-stage" aria-label={`${activeBook.book} 知识点思维导图`}>
          <header className="mm-stage-head">
            <div className="mm-stage-title">
              <p className="mm-stage-kicker">
                {activeBook.book} · {activeBook.unitCount} 个单元 · {activeBook.leafCount} 个知识点
              </p>
              <h2>{meta.label}{activeBook.book} 知识点思维导图</h2>
            </div>
            <div className="mm-controls" role="group" aria-label="思维导图操作">
              <div className="mm-view-toggle" role="group" aria-label="切换视图">
                <button
                  type="button"
                  className={view === "map" ? "is-active" : undefined}
                  aria-pressed={view === "map"}
                  onClick={() => setView("map")}
                >
                  导图视图
                </button>
                <button
                  type="button"
                  className={view === "outline" ? "is-active" : undefined}
                  aria-pressed={view === "outline"}
                  onClick={() => setView("outline")}
                >
                  目录大纲
                </button>
              </div>
              <button type="button" className="mm-control-btn" onClick={toggleAll}>
                {allCollapsed ? "展开全部" : "折叠全部"}
              </button>
              <button type="button" className="mm-control-btn" onClick={() => window.print()}>
                <PrinterOutlined aria-hidden="true" /> 打印
              </button>
            </div>
          </header>
          <p className="mm-hint">
            {view === "map"
              ? "点单元节点可以折叠或展开它的知识点，点知识点直接进入互动课堂；也可以切到“目录大纲”，像翻目录一样逐条看。"
              : "大纲视图按单元列出每个知识点和内容说明；点标题直接进入互动课堂，点单元标题可收起或展开该单元。"}
          </p>

          {view === "map" ? (
            <div className="mm-canvas-scroll">
              <div className="mm-canvas-inner">
                <svg
                  className="mm-svg"
                  viewBox={`0 0 ${layout.width} ${layout.height}`}
                  width="100%"
                  role="group"
                  aria-label={`${meta.label}${activeBook.book}知识点思维导图：${activeBook.unitCount} 个单元，${activeBook.leafCount} 个知识点`}
                >
                  <g className="mm-links" aria-hidden="true">
                    {layout.links.map(link => (
                      <path
                        key={link.id}
                        className={`mm-link mm-link-${link.kind}`}
                        d={link.d}
                        style={{
                          stroke: `var(--mm-c${link.colorIndex})`,
                          strokeWidth: link.kind === "root" ? 2.6 : 1.6
                        }}
                      />
                    ))}
                  </g>

                  <g className="mm-root">
                    <rect
                      className="mm-root-box"
                      x={layout.root.x}
                      y={layout.root.y}
                      width={layout.root.width}
                      height={layout.root.height}
                      rx="22"
                    />
                    <rect
                      className="mm-root-accent"
                      x={layout.root.x + 18}
                      y={layout.root.y + 15}
                      width="30"
                      height="4"
                      rx="2"
                    />
                    <text className="mm-root-kicker" x={layout.root.x + 18} y={layout.root.y + 39}>
                      {meta.label} · 知识地图
                    </text>
                    <text className="mm-root-title" x={layout.root.x + 18} y={layout.root.y + 63}>
                      {activeBook.book}
                    </text>
                    <text className="mm-root-sub" x={layout.root.x + 18} y={layout.root.y + 81}>
                      {activeBook.unitCount} 个单元 · {activeBook.leafCount} 个知识点
                    </text>
                  </g>

                  {layout.units.map(unit => {
                    const style = { "--mm-unit": `var(--mm-c${unit.colorIndex})` } as CSSProperties;
                    const isRight = unit.side === "right";
                    const labelStartY = unit.y + (unit.height - (unit.lines.length - 1) * 17) / 2 + 4.5;
                    return (
                      <g
                        key={unit.index}
                        className={`mm-unit${unit.collapsed ? " is-collapsed" : ""}`}
                        style={style}
                        role="button"
                        tabIndex={0}
                        aria-expanded={!unit.collapsed}
                        aria-label={`第 ${unit.index} 单元 ${unit.name}，${unit.collapsed ? `已折叠 ${unit.hiddenLeaves} 个知识点` : "已展开"}，点击${unit.collapsed ? "展开" : "折叠"}`}
                        data-unit={unit.index}
                        data-collapsed={unit.collapsed ? "true" : "false"}
                        onClick={() => toggleUnit(unit.index)}
                        onKeyDown={event => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            toggleUnit(unit.index);
                          }
                        }}
                      >
                        <rect
                          className="mm-unit-box"
                          x={unit.x}
                          y={unit.y}
                          width={unit.width}
                          height={unit.height}
                          rx="13"
                        />
                        <circle
                          className="mm-unit-index"
                          cx={unit.x + 19}
                          cy={unit.y + unit.height / 2}
                          r="10"
                        />
                        <text
                          className="mm-unit-index-text"
                          x={unit.x + 19}
                          y={unit.y + unit.height / 2 + 4}
                          textAnchor="middle"
                        >
                          {unit.index}
                        </text>
                        <text className="mm-unit-label">
                          {unit.lines.map((line, index) => (
                            <tspan key={index} x={unit.x + 35} y={labelStartY + index * 17}>
                              {line}
                            </tspan>
                          ))}
                        </text>
                        {unit.collapsed ? (
                          <g className="mm-collapsed-badge">
                            <rect
                              x={isRight ? unit.x + unit.width - 40 : unit.x + 7}
                              y={unit.y + unit.height / 2 - 9}
                              width="33"
                              height="18"
                              rx="9"
                            />
                            <text
                              x={isRight ? unit.x + unit.width - 23.5 : unit.x + 23.5}
                              y={unit.y + unit.height / 2 + 4}
                              textAnchor="middle"
                            >
                              +{unit.hiddenLeaves}
                            </text>
                          </g>
                        ) : null}
                      </g>
                    );
                  })}

                  {layout.units.flatMap(unit => {
                    const style = { "--mm-unit": `var(--mm-c${unit.colorIndex})` } as CSSProperties;
                    return unit.leaves.map(leaf => {
                      const labelStartY = leaf.y + (leaf.height - (leaf.lines.length - 1) * 17) / 2 + 4.5;
                      return (
                        <a
                          key={leaf.id}
                          className="mm-leaf"
                          href={`../${leaf.href}`}
                          style={style}
                          data-leaf={leaf.id}
                          aria-label={`${leaf.title}（${unit.name}），进入互动课堂`}
                        >
                          <title>{`${leaf.title}：${leaf.desc}`}</title>
                          <rect
                            className="mm-leaf-box"
                            x={leaf.x}
                            y={leaf.y}
                            width={leaf.width}
                            height={leaf.height}
                            rx="10"
                          />
                          <circle className="mm-leaf-dot" cx={leaf.x + 14} cy={leaf.y + leaf.height / 2} r="3.5" />
                          <text className="mm-leaf-label">
                            {leaf.lines.map((line, index) => (
                              <tspan key={index} x={leaf.x + 24} y={labelStartY + index * 17}>
                                {line}
                              </tspan>
                            ))}
                          </text>
                        </a>
                      );
                    });
                  })}
                </svg>
              </div>
            </div>
          ) : (
            <div className="mm-outline">
              {activeBook.units.map(unit => {
                const isCollapsed = collapsed.has(unit.index);
                const style = { "--mm-unit": `var(--mm-c${((unit.index - 1) % 12) + 1})` } as CSSProperties;
                return (
                  <section className={`mm-outline-unit${isCollapsed ? " is-collapsed" : ""}`} key={unit.index} style={style}>
                    <button
                      type="button"
                      className="mm-outline-head"
                      aria-expanded={!isCollapsed}
                      onClick={() => toggleUnit(unit.index)}
                    >
                      <span className="mm-outline-no">{unit.index}</span>
                      <span className="mm-outline-name">
                        <strong>{unit.name}</strong>
                        <small>{unit.leaves.length} 个知识点</small>
                      </span>
                      <span className="mm-outline-toggle" aria-hidden="true">
                        {isCollapsed ? "展开" : "收起"}
                      </span>
                    </button>
                    {!isCollapsed ? (
                      <ul className="mm-outline-leaves">
                        {unit.leaves.map(leaf => (
                          <li key={leaf.id}>
                            <a className="mm-outline-leaf" href={`../${leaf.href}`}>
                              <span className="mm-outline-leaf-head">
                                <strong>{leaf.title}</strong>
                                <em>{leaf.action}</em>
                              </span>
                              <span className="mm-outline-leaf-desc">{leaf.desc}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </section>
                );
              })}
            </div>
          )}
        </section>

        <section className="mm-tips" aria-labelledby="mm-tips-title">
          <h2 id="mm-tips-title">怎样用思维导图复习</h2>
          <ol>
            <li>
              <strong>先看单元，说一说</strong>
              <span>合上书，只看单元名称，说一说这一单元学了哪些知识；想不起来的地方，就是值得重点复习的地方。</span>
            </li>
            <li>
              <strong>遮住分支，再讲一遍</strong>
              <span>用手遮住知识点，顺着单元往下讲；每讲出一条，再展开对照看看说得对不对。</span>
            </li>
            <li>
              <strong>点进课堂，做一做</strong>
              <span>点开任何一个知识点，进去摆一摆、算一算，再回到导图把方法讲给家人听。</span>
            </li>
          </ol>
        </section>
      </main>

      <footer className="mm-footer">
        <span>看得见的数学 · {meta.label}知识点思维导图</span>
        <span>
          <a href="catalog.html">返回课程目录</a>
          <a href={editionHomeHref(edition)}>返回首页</a>
        </span>
      </footer>
    </div>
  );
}
