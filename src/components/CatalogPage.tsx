/**
 * 首页落地页组件：只保留品牌主视觉、知识点搜索与【开始学习】入口（以及右侧学习入口卡片）。
 * 选课（年级筛选、册次/单元浏览、全覆盖目录）统一在独立目录页 catalog.html 完成；
 * 搜索框输入关键词后，【开始学习】与回车都会把关键词带到目录页继续筛选。
 */
import { useEffect, useMemo, useState } from "react";
import { Input } from "antd";
import { ApartmentOutlined, ArrowRightOutlined, BulbOutlined, FileTextOutlined, ReadOutlined, RocketOutlined, SearchOutlined } from "@ant-design/icons";
import { getCatalog, getEditionMeta } from "../data/catalog";
import type { CatalogItem, Edition } from "../data/catalog";
import {
  lessonFromCatalogItem,
  readLastLesson,
  readLegacyLessonId,
  rememberLesson
} from "../data/learning-progress";
import type { LastLesson } from "../data/learning-progress";
import { countUnitExamPapersByEdition, listExamVolumesByEdition, UNIT_TEST_EDITIONS } from "../data/practice/exam-scopes";
import type { SearchResult } from "../data/search-engine";
import {
  addSearchQuery,
  clearSearchHistory,
  getSearchIndexInfo,
  listRecentActivity,
  listSearchHistory,
  primeGlobalSearch,
  searchGlobal
} from "../storage/client-store";
import type { LessonActivity, SearchIndexInfo } from "../storage/client-store";
import "./GlobalSearch.css";

export interface CatalogPageProps {
  readonly edition: Edition;
}

/** 读取上次学习记录：优先新键，其次兼容旧版只存 id 的键并映射回当前版本目录条目。 */
function initialLastLesson(items: readonly CatalogItem[]): LastLesson | null {
  const stored = readLastLesson();
  if (stored) return stored;
  const legacyId = readLegacyLessonId();
  const item = legacyId ? items.find(entry => entry.id === legacyId) : undefined;
  return item ? { ...lessonFromCatalogItem(item), visitedAt: 0 } : null;
}

/** 当前教材版本的独立目录页；带关键词时拼成 `?q=`，由目录页读取并预填搜索框。 */
function catalogHrefFor(edition: Edition, query: string): string {
  const base = `${edition}/catalog.html`;
  const keyword = query.trim();
  return keyword ? `${base}?q=${encodeURIComponent(keyword)}` : base;
}

export function CatalogPage({ edition }: CatalogPageProps) {
  const items = getCatalog(edition);
  const editionMeta = getEditionMeta(edition);
  const hasUnitPapers = UNIT_TEST_EDITIONS.includes(edition);
  const examPaperTotal = listExamVolumesByEdition(edition).length * 2 + countUnitExamPapersByEdition(edition);
  const bookTotal = new Set(items.map(item => `${item.grade}${item.volume}`)).size;
  const fractionLesson = items.find(item => item.id === editionMeta.featuredId) ?? items[0]!;
  const [lastLesson, setLastLesson] = useState<LastLesson | null>(() => initialLastLesson(items));
  const [query, setQuery] = useState("");
  const [globalResult, setGlobalResult] = useState<(SearchResult & { mode: "idb" | "memory" | "none" }) | null>(null);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [searchInfo, setSearchInfo] = useState<SearchIndexInfo | null>(null);
  const [recentQueries, setRecentQueries] = useState<string[]>([]);
  const [recentActivity, setRecentActivity] = useState<LessonActivity[]>([]);
  const [historyTick, setHistoryTick] = useState(0);

  useEffect(() => {
    let alive = true;
    void Promise.all([listSearchHistory(4), listRecentActivity(4)]).then(([queries, activity]) => {
      if (!alive) return;
      setRecentQueries(queries);
      setRecentActivity(activity);
    });
    return () => {
      alive = false;
    };
  }, [historyTick]);

  useEffect(() => {
    const keyword = query.trim();
    if (!keyword) {
      setGlobalResult(null);
      setGlobalLoading(false);
      return;
    }
    let cancelled = false;
    setGlobalLoading(true);
    const timer = window.setTimeout(() => {
      void searchGlobal(keyword, 8).then(result => {
        if (cancelled) return;
        setGlobalResult(result);
        setGlobalLoading(false);
        void getSearchIndexInfo().then(info => {
          if (!cancelled) setSearchInfo(info);
        });
      }).catch(() => {
        if (cancelled) return;
        setGlobalResult(null);
        setGlobalLoading(false);
      });
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const rememberQuery = () => {
    const keyword = query.trim();
    if (!keyword) return;
    void addSearchQuery(keyword);
    setHistoryTick(tick => tick + 1);
  };

  const matchedCount = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase("zh-CN");
    if (!keyword) return items.length;
    return items.filter(item =>
      `${item.title} ${item.grade} ${item.volume} ${item.unit} ${item.action} ${item.desc}`
        .toLocaleLowerCase("zh-CN")
        .includes(keyword)
    ).length;
  }, [items, query]);

  const startHref = catalogHrefFor(edition, query);

  const openLesson = (item: CatalogItem) => {
    setLastLesson(rememberLesson(lessonFromCatalogItem(item)));
  };

  const goCatalog = () => {
    rememberQuery();
    window.location.assign(startHref);
  };

  return (
    <div className="catalog-page">
      <section className="catalog-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="hero-kicker">
            <span aria-hidden="true">
              <ReadOutlined />
            </span>
            小学数学 · {editionMeta.stageLabel} · {editionMeta.label}
          </p>
          <h1 id="home-title">
            看得见的<span>数学</span>
          </h1>
          <p className="hero-lead">不只记住答案。切分数、摆小棒、转立体图形，让每个概念都能亲手验证。</p>
          <div className="hero-search">
            <Input
              size="large"
              value={query}
              allowClear
              prefix={<SearchOutlined aria-hidden="true" />}
              placeholder="搜一个知识点，比如“分数”“观察物体”“百分数”"
              aria-label="搜索知识点"
              onChange={event => setQuery(event.target.value)}
              onPressEnter={goCatalog}
              onFocus={() => {
                void primeGlobalSearch();
                void getSearchIndexInfo().then(setSearchInfo);
              }}
            />
            <div className="hero-start-row">
              <a className="hero-start" href={startHref} onClick={rememberQuery}>
                开始学习
                <ArrowRightOutlined aria-hidden="true" />
              </a>
              <span className="search-caption">
                {query.trim()
                  ? `按回车或点【开始学习】，到目录页查看 ${matchedCount} 个相关知识点`
                  : `${items.length} 个课内知识点已就绪`}
              </span>
              <a className="hero-bank-link" href="papers/regional.html">
                <FileTextOutlined aria-hidden="true" />
                各地真题库
                <b>100 套</b>
              </a>
            </div>
            {query.trim() ? (
              <div className="hero-global" aria-live="polite" data-search-mode={globalResult?.mode ?? ""}>
                <div className="hero-global-head">
                  <strong>全站搜索</strong>
                  <span className="hero-global-count">
                    {globalLoading
                      ? "正在检索九版教材、拔高专题与思维训练营…"
                      : globalResult
                        ? globalResult.mode === "none"
                          ? "本地搜索索引不可用"
                          : `找到 ${globalResult.total} 条 · 显示前 ${globalResult.items.length} 条`
                        : ""}
                  </span>
                  {searchInfo ? (
                    <em className="hero-index-note">
                      本地索引 {searchInfo.entries} 条 · {globalResult?.mode === "idb" ? "IndexedDB 已缓存" : "内存检索"}
                    </em>
                  ) : null}
                </div>
                {globalResult && globalResult.items.length > 0 ? (
                  <ul className="hero-global-list">
                    {globalResult.items.map(item => (
                      <li key={item.id}>
                        <a
                          className="hero-search-result"
                          href={item.href}
                          data-kind={item.kind}
                          data-edition={item.edition}
                          onClick={rememberQuery}
                        >
                          <span className="hero-result-badge">{item.editionLabel}</span>
                          <span className="hero-result-main">
                            <strong>{item.title}</strong>
                            <small>{item.subtitle}</small>
                          </span>
                          <ArrowRightOutlined aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {!globalLoading && globalResult && globalResult.items.length === 0 && globalResult.mode !== "none" ? (
                  <p className="hero-global-empty">全站没有找到相关知识点，换个关键词试试。</p>
                ) : null}
              </div>
            ) : (recentQueries.length > 0 || recentActivity.length > 0) ? (
              <div className="hero-recent" aria-label="本地学习记录">
                {recentQueries.length > 0 ? (
                  <div className="hero-recent-row">
                    <span>最近搜索</span>
                    {recentQueries.map(item => (
                      <button key={item} type="button" className="hero-recent-chip" onClick={() => setQuery(item)}>
                        {item}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="hero-recent-clear"
                      onClick={() => {
                        void clearSearchHistory().then(() => {
                          setRecentQueries([]);
                          setHistoryTick(tick => tick + 1);
                        });
                      }}
                    >
                      清除
                    </button>
                  </div>
                ) : null}
                {recentActivity.length > 0 ? (
                  <div className="hero-recent-row">
                    <span>最近看过</span>
                    {recentActivity.map(item => (
                      <a key={item.id} className="hero-recent-chip" href={item.href}>
                        {item.title}
                      </a>
                    ))}
                  </div>
                ) : null}
                {searchInfo ? <p className="hero-index-note">全站搜索索引 {searchInfo.entries} 条已缓存到本机（{globalResult?.mode === "idb" ? "IndexedDB" : "本地存储"}）</p> : null}
              </div>
            ) : null}
          </div>
        </div>

        <aside className="study-desk" aria-label="学习入口">
          <div className="desk-heading">
            <span>今天从哪里开始？</span>
            <b>学习入口</b>
          </div>
          {lastLesson ? (
            <a className="desk-feature" href={lastLesson.href}>
              <small>继续上次学习</small>
              <strong>{lastLesson.title}</strong>
              <span>{lastLesson.subtitle}</span>
            </a>
          ) : (
            <a className="desk-feature" href={fractionLesson.href} onClick={() => openLesson(fractionLesson)}>
              <small>不知道学什么？从这里试试</small>
              <strong>{fractionLesson.title}</strong>
              <span>{fractionLesson.desc}</span>
            </a>
          )}
          <div className="desk-options">
            <a href="boost/hub.html">
              <span className="desk-option-main">
                <i className="desk-option-icon" aria-hidden="true"><RocketOutlined /></i>
                <span className="desk-option-text">
                  <strong>拔高专题</strong>
                  <small>按思维能力逐级挑战</small>
                </span>
              </span>
              <b>76</b>
            </a>
            <a href="games/hub.html">
              <span className="desk-option-main">
                <i className="desk-option-icon" aria-hidden="true"><BulbOutlined /></i>
                <span className="desk-option-text">
                  <strong>思维训练营</strong>
                  <small>逻辑、空间、数感、规律、策略</small>
                </span>
              </span>
              <b>10</b>
            </a>
            <a href={`${edition}/mindmap.html`} className="desk-map-link">
              <span className="desk-option-main">
                <i className="desk-option-icon" aria-hidden="true"><ApartmentOutlined /></i>
                <span className="desk-option-text">
                  <strong>知识点思维导图</strong>
                  <small>每册一张知识地图，按单元串起知识点</small>
                </span>
              </span>
              <b>{bookTotal}</b>
            </a>
            <a href={`${edition}/exam.html`} className="desk-exam-link">
              <span className="desk-option-main">
                <i className="desk-option-icon" aria-hidden="true"><FileTextOutlined /></i>
                <span className="desk-option-text">
                  <strong>{hasUnitPapers ? "单元测试 · 期中期末试卷" : "期中期末试卷"}</strong>
                  <small>{hasUnitPapers ? "按单元和册次检测，自动阅卷解析" : "按册在线检测，自动阅卷解析"}</small>
                </span>
              </span>
              <b>{examPaperTotal}</b>
            </a>
          </div>
        </aside>
      </section>
    </div>
  );
}
