/**
 * 首页课程目录组件：按年级、册次与单元展示当前教材版本（人教版或苏教版）的小学数学知识点，
 * 支持关键词检索、年级主题配色、版本化「继续上次学习」与课程入口跳转。
 */
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Button, Collapse, Empty, Input, Tag } from "antd";
import type { CollapseProps } from "antd";
import {
  ArrowRightOutlined,
  BulbOutlined,
  CompassOutlined,
  ExperimentOutlined,
  ReadOutlined,
  RocketOutlined,
  SearchOutlined,
  SmileOutlined,
  TrophyOutlined
} from "@ant-design/icons";
import {
  GRADES,
  GRADE_THEMES,
  getCatalog,
  getEditionMeta,
  groupByGrade,
  groupByUnit
} from "../data/catalog";
import type { CatalogItem, Edition, Grade, GradeTheme } from "../data/catalog";
import {
  lessonFromCatalogItem,
  readLastLesson,
  readLegacyLessonId,
  rememberLesson
} from "../data/learning-progress";
import type { LastLesson } from "../data/learning-progress";
import { useTheme } from "./ThemeProvider";

type GradeFilter = Grade | "全部";

/** 六个年级的入口图标统一取自 npm 依赖 @ant-design/icons（不再使用 emoji 当图标）。 */
const GRADE_ICONS: Record<Grade, typeof SmileOutlined> = {
  一年级: SmileOutlined,
  二年级: RocketOutlined,
  三年级: BulbOutlined,
  四年级: CompassOutlined,
  五年级: ExperimentOutlined,
  六年级: TrophyOutlined
};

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

function matchingGrades(items: readonly CatalogItem[], query: string, gradeFilter: GradeFilter): string[] {
  const keyword = query.trim().toLocaleLowerCase("zh-CN");
  const grades = new Set<Grade>();

  for (const item of items) {
    if (gradeFilter !== "全部" && item.grade !== gradeFilter) continue;
    const haystack = `${item.title} ${item.grade} ${item.volume} ${item.unit} ${item.action} ${item.desc}`.toLocaleLowerCase(
      "zh-CN"
    );
    if (!keyword || haystack.includes(keyword)) grades.add(item.grade);
  }

  return GRADES.filter(grade => grades.has(grade));
}

/** 当前主题下某个年级的主题色变量：浅色用 color/soft，深色用同色相浅色文字 + 深色底。 */
function gradeThemeVars(theme: GradeTheme, dark: boolean): CSSProperties {
  return {
    "--grade-color": theme.color,
    "--grade-soft": dark ? theme.darkSoft : theme.soft,
    "--grade-ink": dark ? theme.darkInk : theme.color
  } as CSSProperties;
}

export function CatalogPage({ edition }: CatalogPageProps) {
  const { mode } = useTheme();
  const dark = mode === "dark";
  const items = getCatalog(edition);
  const editionMeta = getEditionMeta(edition);
  const fractionLesson = items.find(item => item.id === editionMeta.featuredId) ?? items[0]!;
  const [lastLesson, setLastLesson] = useState<LastLesson | null>(() => initialLastLesson(items));
  const [query, setQuery] = useState("");
  const [selectedGrade, setSelectedGrade] = useState<GradeFilter>(lastLesson?.grade ?? "一年级");
  const [activeKeys, setActiveKeys] = useState<string[]>([lastLesson?.grade ?? "一年级"]);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase("zh-CN");
    return items.filter(item => {
      if (selectedGrade !== "全部" && item.grade !== selectedGrade) return false;
      if (!keyword) return true;
      return `${item.title} ${item.grade} ${item.volume} ${item.unit} ${item.action} ${item.desc}`
        .toLocaleLowerCase("zh-CN")
        .includes(keyword);
    });
  }, [items, query, selectedGrade]);

  const grouped = useMemo(() => groupByGrade(filtered), [filtered]);

  const filteredCounts = useMemo(() => {
    const counts = new Map<Grade, number>();
    for (const item of filtered) counts.set(item.grade, (counts.get(item.grade) ?? 0) + 1);
    return counts;
  }, [filtered]);

  const selectGrade = (grade: GradeFilter) => {
    setSelectedGrade(grade);
    if (grade === "全部") {
      const opened = matchingGrades(items, query, "全部");
      setActiveKeys(opened.length ? opened : [lastLesson?.grade ?? "一年级"]);
    } else {
      setActiveKeys([grade]);
    }
  };

  const updateQuery = (value: string) => {
    setQuery(value);
    if (value.trim()) {
      setSelectedGrade("全部");
      setActiveKeys(matchingGrades(items, value, "全部"));
    } else {
      setActiveKeys([selectedGrade === "全部" ? (lastLesson?.grade ?? "一年级") : selectedGrade]);
    }
  };

  const clearFilters = () => {
    setQuery("");
    selectGrade("一年级");
  };

  const openLesson = (item: CatalogItem) => {
    setLastLesson(rememberLesson(lessonFromCatalogItem(item)));
  };

  const collapseItems: CollapseProps["items"] = GRADES.filter(grade => grouped.has(grade)).map(grade => {
    const theme = GRADE_THEMES[grade];
    const items = grouped.get(grade) ?? [];
    const units = groupByUnit(items);
    const style = gradeThemeVars(theme, dark);
    const GradeIcon = GRADE_ICONS[grade];

    return {
      key: grade,
      label: (
        <div className="grade-panel-label">
          <span className="grade-number">{theme.number}</span>
          <span className="grade-name">
            <b>{grade}</b>
            <small><GradeIcon aria-hidden="true" /> 找到 {items.length} 个知识点</small>
          </span>
          <span className="grade-total">{items.length} 课</span>
        </div>
      ),
      style,
      children: (
        <div className="unit-list">
          {units.map(unit => (
            <section className="unit-section" key={unit.key}>
              <div className="unit-heading">
                <span>{unit.volume}</span>
                <h3>{unit.unit}</h3>
              </div>
              <div className="topic-grid">
                {unit.items.map(item => (
                  <a
                    className="topic-link"
                    href={item.href}
                    key={item.id}
                    onClick={() => openLesson(item)}
                    style={style}
                  >
                    <Tag variant="filled">{item.action}</Tag>
                    <span className="topic-copy">
                      <strong>{item.title}</strong>
                      <span>{item.desc}</span>
                    </span>
                    <span className="topic-go" aria-hidden="true">
                      <ArrowRightOutlined />
                    </span>
                  </a>
                ))}
              </div>
            </section>
          ))}
        </div>
      )
    };
  });

  return (
    <div className="catalog-page">
      <section className="catalog-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="hero-kicker">
            <span aria-hidden="true">
              <ReadOutlined />
            </span>
            小学数学 · 1–6 年级 · {editionMeta.label}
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
              onChange={event => updateQuery(event.target.value)}
            />
            <span className="search-caption">
              {query.trim() ? `找到 ${filtered.length} 个相关知识点` : `${items.length} 个课内知识点已就绪`}
            </span>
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
              <span>
                <strong>拔高专题</strong>
                <small>按思维能力逐级挑战</small>
              </span>
              <b>76</b>
            </a>
            <a href="games/hub.html">
              <span>
                <strong>思维训练营</strong>
                <small>逻辑、空间、数感、规律、策略</small>
              </span>
              <b>10</b>
            </a>
          </div>
        </aside>
      </section>

      <section className="catalog-workspace" aria-labelledby="catalog-title">
        <aside className="grade-rail" aria-label="按年级筛选">
          <div className="rail-heading">
            <span>课程导航</span>
            <h2 id="catalog-title">按年级找课</h2>
          </div>
          <button
            type="button"
            className={`grade-filter grade-filter-all ${selectedGrade === "全部" ? "active" : ""}`}
            aria-pressed={selectedGrade === "全部"}
            onClick={() => selectGrade("全部")}
          >
            <span>ALL</span>
            <strong>全部年级</strong>
            <small>{items.length}</small>
          </button>
          {GRADES.map(grade => {
            const theme = GRADE_THEMES[grade];
            const GradeIcon = GRADE_ICONS[grade];
            const count = query.trim() ? (filteredCounts.get(grade) ?? 0) : items.filter(item => item.grade === grade).length;
            const style = gradeThemeVars(theme, dark);
            return (
              <button
                type="button"
                className={`grade-filter ${selectedGrade === grade ? "active" : ""}`}
                key={grade}
                style={style}
                aria-pressed={selectedGrade === grade}
                onClick={() => selectGrade(grade)}
              >
                <span>
                  <GradeIcon aria-hidden="true" />
                </span>
                <strong>{grade}</strong>
                <small>{count}</small>
              </button>
            );
          })}
        </aside>

        <div className="catalog-content">
          <div className="catalog-heading">
            <div>
              <span className="catalog-count">{filtered.length} / {items.length}</span>
              <h2>
                {query.trim()
                  ? `“${query.trim()}”的学习结果`
                  : selectedGrade === "全部"
                    ? `全部${editionMeta.label}知识点`
                    : `${editionMeta.label} · ${selectedGrade}课程`}
              </h2>
            </div>
            <div className="catalog-heading-actions">
              <a className="catalog-all-link" href={edition === "sujiao" ? "sujiao/catalog.html" : "renjiao/catalog.html"}>
                查看完整目录 →
              </a>
              {(query || selectedGrade !== "一年级") && (
                <Button type="text" onClick={clearFilters}>
                  回到一年级
                </Button>
              )}
            </div>
          </div>

          {collapseItems?.length ? (
            <Collapse
              className="grade-collapse"
              ghost
              activeKey={activeKeys}
              items={collapseItems}
              expandIconPlacement="end"
              onChange={keys => setActiveKeys(Array.isArray(keys) ? keys.map(String) : [String(keys)])}
            />
          ) : (
            <Empty
              className="catalog-empty"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={`暂时没有找到“${query.trim()}”，换个更短的关键词试试。`}
            >
              <Button type="primary" onClick={clearFilters}>
                查看全部课程
              </Button>
            </Empty>
          )}
        </div>
      </section>
    </div>
  );
}
