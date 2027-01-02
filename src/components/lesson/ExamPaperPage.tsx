/**
 * 在线试卷页（renjiao/sujiao/beijing/shanghai 的 exam.html）：
 * 人教/苏教按 12 册列出期中、期末卷（每套 32 题 / 100 分）；北京版、沪教版另按教材单元提供单元测试卷（每单元 1 套、20 题 / 100 分）；
 * 支持在线作答（填空、判断、选择）、计时、交卷自动阅卷、逐题解析与各题型得分、重做本卷和本机最好成绩记录。
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowLeftOutlined, ClockCircleOutlined, FileTextOutlined } from "@ant-design/icons";
import { EditionDropdown } from "./EditionDropdown";
import { editionHomeHref, getEditionMeta } from "../../data/catalog";
import type { Edition } from "../../data/catalog";
import { EXAM_ID_PATTERN, EXAM_VOLUMES, UNIT_TEST_EDITIONS } from "../../data/practice/exam-scopes";
import type { ExamVolume } from "../../data/practice/exam-scopes";
import { countUnitExamPapers, examDuration, getExamPaperById, getExamPaperId, getRegionalExamPaper, getUnitExamPaperId } from "../../data/practice/exams";
import type { ExamPaper, ExamQuestion, ExamTerm } from "../../data/practice/exams";
import { gradeExam } from "../../data/practice/exam-grade";
import { getRegionalPaper, listRegionalPapers, regionalAreaLabel } from "../../data/practice/regional-papers";
import { RegionalPaperBank } from "./RegionalPaperBank";
import type { ExamGrade } from "../../data/practice/exam-grade";
import "./ExamPaperPage.css";

const BEST_STORAGE_KEY = "math-viz:exam-best";
const CHOICE_LETTERS = ["A", "B", "C", "D", "E"] as const;
const TERM_ORDER: readonly ExamTerm[] = ["mid", "final"];

interface BestRecord {
  readonly score: number;
  readonly at: number;
}

type BestMap = Record<string, BestRecord>;

function readBestMap(): BestMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const out: BestMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      const record = value as Partial<BestRecord> | null;
      if (record && typeof record.score === "number" && Number.isFinite(record.score)) {
        out[key] = { score: Math.max(0, Math.min(100, Math.round(record.score))), at: Number(record.at) || 0 };
      }
    }
    return out;
  } catch {
    return {};
  }
}

function writeBestMap(map: BestMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BEST_STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* 隐私模式 / 存储不可用时忽略 */
  }
}

function initialPaperId(): string | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("paper");
  return raw && (EXAM_ID_PATTERN.test(raw) || /^reg-[a-z0-9-]+$/.test(raw)) ? raw : null;
}

interface SelectScope {
  readonly volume: ExamVolume;
  readonly term: "mid" | "final";
}

/** 读取 `?select=<edition>-g<1-6>-<shang|xia>-<mid|final>`：先进入该册该阶段的选试卷页。 */
function initialSelectId(edition: Edition): string | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  if (params.get("paper")) return null;
  const raw = params.get("select");
  if (!raw || !raw.startsWith(`${edition}-`)) return null;
  return raw;
}

function resolveSelectScope(edition: Edition, selectId: string | null): SelectScope | null {
  if (!selectId) return null;
  const match = selectId.match(EXAM_ID_PATTERN);
  if (!match || match[1] !== edition) return null;
  const term = match[4];
  if (term !== "mid" && term !== "final") return null;
  const volume = EXAM_VOLUMES.find(item => item.edition === edition && getExamPaperId(edition, item.book, term) === selectId);
  return volume ? { volume, term } : null;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function ratingFor(score: number): string {
  if (score >= 90) return "太棒了！这一册的重点掌握得很扎实。";
  if (score >= 80) return "很不错！把错题弄懂，下次就能冲上 90 分。";
  if (score >= 60) return "基本过关，先把错题和解析逐一复习一遍。";
  return "别灰心，跟着解析把错题弄懂，再做一遍就会进步。";
}

function answerTextOf(question: ExamQuestion): string {
  if (question.kind === "choice") return question.answer ?? "";
  return (question.answers ?? [])[0] ?? "";
}

function isJudge(question: ExamQuestion): boolean {
  return question.kind === "choice" && (question.choices?.length ?? 0) === 2 && (question.choices ?? []).every(c => c === "对" || c === "错");
}

function gradeGroup(volumes: readonly ExamVolume[]): Array<{ grade: string; volumes: ExamVolume[] }> {
  const groups: Array<{ grade: string; volumes: ExamVolume[] }> = [];
  for (const volume of volumes) {
    const last = groups[groups.length - 1];
    if (last && last.grade === volume.grade) last.volumes.push(volume);
    else groups.push({ grade: volume.grade, volumes: [volume] });
  }
  return groups;
}

function ExamQuestionCard({
  question,
  sectionId,
  value,
  correct,
  submitted,
  onChange
}: {
  readonly question: ExamQuestion;
  readonly sectionId: string;
  readonly value: string;
  readonly correct: boolean;
  readonly submitted: boolean;
  readonly onChange: (value: string) => void;
}) {
  const inputId = useId();
  const state = submitted ? (correct ? "correct" : "wrong") : "idle";
  const answered = value.trim() !== "";
  return (
    <article
      className="exam-q"
      data-section={sectionId}
      data-number={question.number}
      data-kind={question.kind}
      data-answer={question.kind === "choice" ? question.answer ?? "" : (question.answers ?? []).join("|")}
      data-state={state}
    >
      <div className="exam-q-head">
        <span className="exam-q-no">{question.number}.</span>
        <span className="exam-q-points">{question.points} 分</span>
        {submitted ? (
          <span className={`exam-q-badge exam-q-badge-${state}`}>{correct ? "回答正确" : answered ? "回答错误" : "未作答"}</span>
        ) : null}
      </div>
      <p className="exam-q-prompt">{question.prompt}</p>
      {question.visual ? (
        <p className="exam-q-visual" aria-hidden="true">
          {question.visual}
        </p>
      ) : null}
      {question.kind === "choice" && question.choices ? (
        isJudge(question) ? (
          <div className="exam-judge" role="group" aria-label={`第 ${question.number} 题判断`}>
            {question.choices.map(choice => {
              const picked = value === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  className={[
                    "exam-judge-btn",
                    picked ? "is-picked" : "",
                    submitted && picked ? (correct ? "is-correct" : "is-wrong") : "",
                    submitted && choice === question.answer ? "is-answer" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  disabled={submitted}
                  aria-pressed={picked}
                  onClick={() => onChange(choice)}
                >
                  {choice}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="exam-choices" role="group" aria-label={`第 ${question.number} 题选项`}>
            {question.choices.map((choice, ci) => {
              const picked = value === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  className={[
                    "exam-choice",
                    picked ? "is-picked" : "",
                    submitted && picked ? (correct ? "is-correct" : "is-wrong") : "",
                    submitted && choice === question.answer ? "is-answer" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  disabled={submitted}
                  aria-pressed={picked}
                  aria-label={`${CHOICE_LETTERS[ci] ?? ci + 1} ${choice}`}
                  onClick={() => onChange(choice)}
                >
                  <span className="exam-choice-letter">{CHOICE_LETTERS[ci] ?? String(ci + 1)}</span>
                  <span>{choice}</span>
                </button>
              );
            })}
          </div>
        )
      ) : (
        <div className="exam-answer">
          <label className="sr-only" htmlFor={inputId}>
            第 {question.number} 题答案
          </label>
          <input
            id={inputId}
            className="exam-input"
            value={value}
            inputMode={question.inputMode === "decimal" ? "decimal" : question.inputMode === "text" ? "text" : "numeric"}
            autoComplete="off"
            placeholder="在这里填写答案"
            disabled={submitted}
            onChange={event => onChange(event.target.value)}
          />
        </div>
      )}
      {submitted ? (
        <div className={`exam-q-feedback exam-q-feedback-${state}`}>
          {correct ? (
            <p className="exam-q-verdict">
              <b>回答正确</b>，得 {question.points} 分。
            </p>
          ) : (
            <p className="exam-q-verdict">
              <b>{answered ? "回答错误" : "未作答"}</b>，正确答案：<strong className="exam-correct-answer">{answerTextOf(question)}</strong>
            </p>
          )}
          <p className="exam-q-explain">解析：{question.explain}</p>
        </div>
      ) : null}
    </article>
  );
}

function PickerView({
  edition,
  best,
  onOpen
}: {
  readonly edition: Edition;
  readonly best: BestMap;
  readonly onOpen: (paperId: string) => void;
}) {
  const meta = getEditionMeta(edition);
  const volumes = useMemo(() => EXAM_VOLUMES.filter(item => item.edition === edition), [edition]);
  const groups = useMemo(() => gradeGroup(volumes), [volumes]);
  const hasUnits = UNIT_TEST_EDITIONS.includes(edition);
  const unitPaperCount = countUnitExamPapers(edition);
  const regionalCount = listRegionalPapers(edition).length;
  return (
    <div className="exam-picker">
      <header className="exam-picker-head">
        <p className="exam-kicker">在线检测 · {meta.label} · {meta.stageLabel}</p>
        <h1 id="exam-page-title">{hasUnits ? `${meta.label}单元测试 · 期中期末检测卷` : `${meta.label}期中 · 期末检测卷`}</h1>
        <p className="exam-lead">
          {hasUnits
            ? "按教材单元和册次出题：每个单元 1 套单元测试卷（填空、判断、选择、解答与探究四大题，共 20 小题，每题 5 分，满分 100 分），每册另有期中（前半册）与期末（全册）检测卷（六大题 32 小题，满分 100 分）。在线作答后交卷自动阅卷，逐题给出正确答案与解析，帮助你了解自己的掌握情况。"
            : "按本册教材单元范围出题，每套 100 分：填空、判断、选择、计算、操作与探究、解决问题六大题，共 32 小题。在线作答后交卷自动阅卷，逐题给出正确答案与解析，帮助你了解自己的掌握情况。"}
          {" "}页面底部另设各地真题库，收录 2024—2025、2025—2026、2026—2027 学年地区期中 / 期末真题，可一键按本册范围进入仿真训练。
        </p>
        <ul className="exam-stats" aria-label="试卷概况">
          <li>
            <b>{volumes.length}</b>
            <span>册教材</span>
          </li>
          {hasUnits ? (
            <>
              <li>
                <b>{unitPaperCount}</b>
                <span>套单元卷</span>
              </li>
              <li>
                <b>{volumes.length * 2}</b>
                <span>套期中期末</span>
              </li>
            </>
          ) : (
            <>
              <li>
                <b>{volumes.length * 2}</b>
                <span>套试卷</span>
              </li>
              <li>
                <b>32</b>
                <span>题 / 套</span>
              </li>
            </>
          )}
          {regionalCount > 0 ? (
            <li>
              <b>{regionalCount}</b>
              <span>套地区真题</span>
            </li>
          ) : null}
          <li>
            <b>100</b>
            <span>满分</span>
          </li>
        </ul>
      </header>
      <div className="exam-picker-groups">
        {groups.map((group, groupIndex) => (
          <section className="exam-grade" key={group.grade} aria-labelledby={`exam-grade-${groupIndex}`}>
            <header className="exam-grade-head">
              <span className="exam-grade-no">{String(groupIndex + 1).padStart(2, "0")}</span>
              <h2 id={`exam-grade-${groupIndex}`}>{group.grade}</h2>
            </header>
            {group.volumes.map(volume => (
              <div className="exam-volume" key={volume.book}>
                <h3>
                  {volume.book}
                  <small>
                    {hasUnits
                      ? `单元测试 ${volume.units.length} 套 · 期中前 ${volume.midUnits} 单元 · 期末全册 ${volume.units.length} 单元`
                      : `期中前 ${volume.midUnits} 个单元 · 期末全册 ${volume.units.length} 个单元`}
                  </small>
                </h3>
                <div className="exam-volume-cards">
                  {TERM_ORDER.map(term => {
                    const paperId = getExamPaperId(edition, volume.book, term);
                    if (!paperId) return null;
                    const unitCount = term === "mid" ? volume.midUnits : volume.units.length;
                    const bestScore = best[paperId]?.score;
                    return (
                      <a
                        key={term}
                        className="exam-paper-card"
                        data-paper-id={paperId}
                        data-term={term}
                        href={`exam.html?paper=${paperId}`}
                        onClick={event => {
                          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                          event.preventDefault();
                          onOpen(paperId);
                        }}
                      >
                        <span className={`exam-term-tag exam-term-${term}`}>{term === "mid" ? "期中" : "期末"}</span>
                        <strong>{term === "mid" ? "期中检测卷" : "期末检测卷"}</strong>
                        <span className="exam-paper-scope">
                          考查第 1–{unitCount} 单元 · 共 {unitCount} 个单元
                        </span>
                        <span className="exam-paper-meta">
                          32 题 · 100 分 · {examDuration(term, volume.grade)} 分钟
                        </span>
                        <span className="exam-paper-best">{bestScore !== undefined ? `最好成绩 ${bestScore} 分` : "尚未作答 · 点击开始检测 →"}</span>
                      </a>
                    );
                  })}
                </div>
                {hasUnits ? (
                  <div className="exam-unit-block">
                    <p className="exam-unit-title">
                      单元测试卷
                      <small>每个单元 1 套 · 四大题 20 小题 · 每题 5 分 · 满分 100 分</small>
                    </p>
                    <div className="exam-unit-cards">
                      {volume.units.map((unitItem, unitIndex) => {
                        const paperId = getUnitExamPaperId(edition, volume.book, unitIndex + 1);
                        if (!paperId) return null;
                        const bestScore = best[paperId]?.score;
                        return (
                          <a
                            key={paperId}
                            className="exam-paper-card exam-unit-card"
                            data-paper-id={paperId}
                            data-term="unit"
                            data-unit={unitIndex + 1}
                            href={`exam.html?paper=${paperId}`}
                            onClick={event => {
                              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                              event.preventDefault();
                              onOpen(paperId);
                            }}
                          >
                            <span className="exam-term-tag exam-term-unit">第 {unitIndex + 1} 单元</span>
                            <strong>{unitItem.name}</strong>
                            <span className="exam-paper-scope">
                              本单元 {unitItem.keys.length} 个知识点 · {unitItem.keys.length} 页
                            </span>
                            <span className="exam-paper-meta">
                              20 题 · 100 分 · {examDuration("unit", volume.grade)} 分钟
                            </span>
                            <span className="exam-paper-best">{bestScore !== undefined ? `最好成绩 ${bestScore} 分` : "尚未作答 · 点击开始测试 →"}</span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </section>
        ))}
      </div>
      <RegionalPaperBank edition={edition} best={best} onOpen={onOpen} />
    </div>
  );
}

function ScopeView({
  edition,
  scope,
  best,
  onOpen,
  onBack
}: {
  readonly edition: Edition;
  readonly scope: SelectScope;
  readonly best: BestMap;
  readonly onOpen: (paperId: string) => void;
  readonly onBack: () => void;
}) {
  const meta = getEditionMeta(edition);
  const { volume, term } = scope;
  const termLabel = term === "mid" ? "期中检测卷" : "期末检测卷";
  const baseId = getExamPaperId(edition, volume.book, term);
  const baseScore = baseId ? best[baseId]?.score : undefined;
  const unitCount = term === "mid" ? volume.midUnits : volume.units.length;
  const regional = useMemo(
    () => listRegionalPapers(edition).filter(item => item.grade === volume.grade && item.volume === volume.volume && item.term === term),
    [edition, volume.grade, volume.volume, term]
  );
  const total = (baseId ? 1 : 0) + regional.length;

  return (
    <div className="exam-select">
      <header className="exam-picker-head">
        <p className="exam-kicker">
          {meta.label} · {volume.book} · {termLabel}
        </p>
        <h1 id="exam-page-title">
          {volume.book} · {termLabel}
        </h1>
        <p className="exam-lead">
          先选一套具体试卷，再开始在线作答：标准检测卷按本册{term === "mid" ? `前 ${unitCount} 个单元` : `全册 ${unitCount} 个单元`}范围自动生成；
          {regional.length > 0
            ? `另收录 ${regional.length} 套同册同阶段的各地真题仿真训练卷，可按地区与学年挑选。`
            : "本册本阶段暂未收录各地区真题，可直接使用标准检测卷。"}
          每套均为 32 题、满分 100 分，交卷自动阅卷并给出逐题解析。
        </p>
        <ul className="exam-stats" aria-label="可选试卷概况">
          <li>
            <b>{total}</b>
            <span>套可选试卷</span>
          </li>
          <li>
            <b>{regional.length}</b>
            <span>套地区真题</span>
          </li>
          <li>
            <b>32</b>
            <span>题 / 套</span>
          </li>
          <li>
            <b>100</b>
            <span>满分</span>
          </li>
        </ul>
        <p className="exam-select-actions">
          <button type="button" className="exam-btn exam-select-back" onClick={onBack}>
            ← 返回全部试卷
          </button>
        </p>
      </header>

      <div className="exam-select-groups">
        <section className="exam-select-group" aria-labelledby="exam-select-standard">
          <header className="exam-select-head">
            <h2 id="exam-select-standard">标准检测卷</h2>
            <small>按本册教材范围生成 · 1 套</small>
          </header>
          <div className="exam-volume-cards">
            {baseId ? (
              <a
                className="exam-paper-card exam-select-standard"
                data-paper-id={baseId}
                data-term={term}
                href={`exam.html?paper=${baseId}`}
                onClick={event => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                  event.preventDefault();
                  onOpen(baseId);
                }}
              >
                <span className={`exam-term-tag exam-term-${term}`}>{term === "mid" ? "期中" : "期末"}</span>
                <strong>{termLabel}</strong>
                <span className="exam-paper-scope">
                  考查第 1–{unitCount} 单元 · 共 {unitCount} 个单元
                </span>
                <span className="exam-paper-meta">
                  32 题 · 100 分 · {examDuration(term, volume.grade)} 分钟
                </span>
                <span className="exam-paper-best">
                  {baseScore !== undefined ? `最好成绩 ${baseScore} 分` : "尚未作答 · 点击开始作答 →"}
                </span>
              </a>
            ) : null}
          </div>
        </section>

        <section className="exam-select-group" aria-labelledby="exam-select-regional">
          <header className="exam-select-head">
            <h2 id="exam-select-regional">各地区真题卷</h2>
            <small>
              {regional.length > 0
                ? `${regional.length} 套同册同阶段地区真题 · 点击选择具体试卷`
                : "本册本阶段暂无收录"}
            </small>
          </header>
          {regional.length > 0 ? (
            <div className="exam-regional-list exam-select-regional-list">
              {regional.map(item => {
                const score = best[item.id]?.score;
                return (
                  <a
                    key={item.id}
                    className="exam-regional-card exam-select-regional-card"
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
                      <span className={`exam-term-tag exam-term-${item.term}`}>{item.term === "mid" ? "期中" : "期末"}</span>
                      <span className="exam-regional-tag-year">{item.year} 学年</span>
                      <span>
                        {item.grade}
                        {item.volume}
                      </span>
                    </span>
                    <strong>{regionalAreaLabel(item)}</strong>
                    <span className="exam-regional-title">{item.title}</span>
                    <span className="exam-regional-source">
                      来源：{item.source}
                      {item.sourcePath ? " · 可查原文" : ""}
                    </span>
                    <span className="exam-regional-action">
                      {score !== undefined ? `仿真训练最好成绩 ${score} 分` : "选择本卷在线仿真练 →"}
                    </span>
                  </a>
                );
              })}
            </div>
          ) : (
            <p className="exam-select-empty">本册本阶段暂未收录地区真题，可先选择上方标准检测卷开始作答；其他册次或阶段可返回全部试卷查看。</p>
          )}
        </section>
      </div>
    </div>
  );
}

function PaperView({
  paper,
  onBackToList,
  onEditAgain,
  best
}: {
  readonly paper: ExamPaper;
  readonly onBackToList: () => void;
  readonly onEditAgain: () => void;
  readonly best: BestMap;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ExamGrade | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const submittedAtRef = useRef(0);
  const bestRef = useRef(best);
  bestRef.current = best;
  const [bestScore, setBestScore] = useState<number | undefined>(() => best[paper.id]?.score);

  const questions = useMemo(() => paper.sections.flatMap(section => section.questions), [paper]);
  const answeredCount = useMemo(() => questions.filter(q => (answers[q.id] ?? "").trim() !== "").length, [answers, questions]);

  useEffect(() => {
    setAnswers({});
    setResult(null);
    setElapsed(0);
    setBestScore(bestRef.current[paper.id]?.score);
  }, [paper.id]);

  useEffect(() => {
    if (result) return undefined;
    const timer = window.setInterval(() => setElapsed(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [paper.id, result]);

  const setAnswer = useCallback((questionId: string, value: string) => {
    setAnswers(current => ({ ...current, [questionId]: value }));
  }, []);

  const submit = () => {
    if (result) return;
    const graded = gradeExam(paper, answers);
    submittedAtRef.current = elapsed;
    setResult(graded);
    const map = readBestMap();
    const previous = map[paper.id]?.score ?? -1;
    if (graded.total > previous) {
      map[paper.id] = { score: graded.total, at: Date.now() };
      writeBestMap(map);
      setBestScore(graded.total);
    } else {
      setBestScore(previous);
    }
    window.scrollTo({ top: 0 });
  };

  const retry = () => {
    setAnswers({});
    setResult(null);
    setElapsed(0);
    window.scrollTo({ top: 0 });
  };

  const usedSeconds = result ? submittedAtRef.current : elapsed;

  return (
    <div className="exam-paper">
      <header className="exam-paper-head">
        <div>
          <p className="exam-kicker">
            {paper.editionLabel} · {paper.yearLabel}
          </p>
          <h1 id="exam-page-title">{paper.title}</h1>
          <p className="exam-subtitle">{paper.subtitle}</p>
        </div>
        <ul className="exam-paper-meta" aria-label="试卷信息">
          <li>
            <b>{paper.duration}</b>
            <span>分钟</span>
          </li>
          <li>
            <b>{paper.totalPoints}</b>
            <span>满分</span>
          </li>
          <li>
            <b>{questions.length}</b>
            <span>小题</span>
          </li>
        </ul>
      </header>
      <p className="exam-scope">
        <b>考试范围</b>
        {paper.scopeSummary}
      </p>
      {paper.origin ? (
        <p className="exam-origin">
          <b>真题出处</b>
          <span>
            {paper.origin.region} · {paper.origin.year}学年 · {paper.origin.title}（{paper.origin.source}）
          </span>
          {paper.origin.sourcePath ? (
            <a href={`https:${"//"}${paper.origin.sourcePath}`} target="_blank" rel="noopener noreferrer">查看原卷出处 ↗</a>
          ) : null}
        </p>
      ) : null}

      <div className="exam-toolbar" role="region" aria-label="答题工具条">
        <div className="exam-toolbar-status">
          <span className="exam-timer" data-elapsed={usedSeconds}>
            <ClockCircleOutlined aria-hidden="true" /> 用时 <b>{formatClock(usedSeconds)}</b>
          </span>
          <span className="exam-progress" data-answered={answeredCount} data-total={questions.length}>
            已作答 <b>{answeredCount}</b> / {questions.length} 题
          </span>
          {result ? (
            <span className="exam-score-inline" data-score={result.total}>
              得分 <b>{result.total}</b> / {result.fullScore}
            </span>
          ) : null}
        </div>
        <div className="exam-toolbar-actions">
          {result ? (
            <button type="button" className="exam-btn exam-btn-primary" onClick={retry}>
              再做一遍
            </button>
          ) : (
            <button type="button" className="exam-btn exam-btn-primary" onClick={submit}>
              交卷阅卷
            </button>
          )}
          <button type="button" className="exam-btn" onClick={onBackToList}>
            返回试卷列表
          </button>
          <button type="button" className="exam-btn" onClick={onEditAgain}>
            换一套试卷
          </button>
        </div>
        <div
          className="exam-progress-meter"
          role="progressbar"
          aria-label="答题进度"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={answeredCount}
        >
          <i
            style={{
              transform: `scaleX(${questions.length ? answeredCount / questions.length : 0})`
            }}
          />
        </div>
      </div>

      {result ? (
        <section className="exam-result" aria-label="阅卷结果" data-total={result.total}>
          <div className="exam-result-main">
            <div className="exam-result-score">
              <b>{result.total}</b>
              <span>分</span>
            </div>
            <div className="exam-result-copy">
              <p className="exam-result-rating">{ratingFor(result.total)}</p>
              <p className="exam-result-stats">
                答对 <b>{result.correctCount}</b> / {result.totalCount} 题 · 用时 <b>{formatClock(usedSeconds)}</b>
                {bestScore !== undefined ? (
                  <>
                    {" "}
                    · 最好成绩 <b>{bestScore}</b> 分
                  </>
                ) : null}
              </p>
            </div>
          </div>
          <ul className="exam-result-sections">
            {result.sections.map(section => (
              <li key={section.id} data-section={section.id}>
                <span>{section.title.replace(/^[一二三四五六]、/, "")}</span>
                <b>
                  {section.score} / {section.points} 分
                </b>
                <small>
                  答对 {section.correct} / {section.total} 题
                </small>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="exam-sections">
        {paper.sections.map(section => (
          <section className="exam-section" key={section.id} data-section={section.id} aria-labelledby={`exam-section-${section.id}`}>
            <header className="exam-section-head">
              <h2 id={`exam-section-${section.id}`}>{section.title}</h2>
              <p>{section.instruction}</p>
            </header>
            <div className="exam-q-list">
              {section.questions.map(question => (
                <ExamQuestionCard
                  key={question.id}
                  question={question}
                  sectionId={section.id}
                  value={answers[question.id] ?? ""}
                  correct={Boolean(result?.results[question.id])}
                  submitted={Boolean(result)}
                  onChange={value => setAnswer(question.id, value)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="exam-bottom-actions">
        {result ? (
          <>
            <button type="button" className="exam-btn exam-btn-primary" onClick={retry}>
              再做一遍
            </button>
            <button type="button" className="exam-btn" onClick={onEditAgain}>
              换一套试卷
            </button>
          </>
        ) : (
          <button type="button" className="exam-btn exam-btn-primary" onClick={submit}>
            交卷阅卷
          </button>
        )}
        <button type="button" className="exam-btn" onClick={onBackToList}>
          返回试卷列表
        </button>
      </div>
    </div>
  );
}

export function ExamPaperPage({ edition }: { readonly edition: Edition }) {
  const meta = getEditionMeta(edition);
  const homeHref = editionHomeHref(edition);
  const catalogHref = "catalog.html";
  const [paperId, setPaperId] = useState<string | null>(initialPaperId);
  const [selectId, setSelectId] = useState<string | null>(() => initialSelectId(edition));
  const [best, setBest] = useState<BestMap>(() => readBestMap());
  const baseTitleRef = useRef<string>(typeof document !== "undefined" ? document.title : "");

  const scope = useMemo(() => resolveSelectScope(edition, selectId), [edition, selectId]);
  const activeSelect = scope ? selectId : null;

  const paper = useMemo(() => {
    if (!paperId) return null;
    if (paperId.startsWith("reg-")) {
      const entry = getRegionalPaper(paperId);
      if (!entry || entry.edition !== edition) return null;
      return getRegionalExamPaper(paperId);
    }
    if (!paperId.startsWith(`${edition}-`)) return null;
    return getExamPaperById(paperId);
  }, [paperId, edition]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const baseTitle = baseTitleRef.current;
    document.title = paper ? `${paper.title}｜看得见的数学` : baseTitle;
    return () => {
      document.title = baseTitle;
    };
  }, [paper]);

  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const nextPaper = initialPaperId();
      const stateSelect = (event.state as { select?: unknown } | null)?.select;
      const nextSelect = nextPaper
        ? typeof stateSelect === "string"
          ? stateSelect
          : null
        : initialSelectId(edition);
      setPaperId(nextPaper);
      setSelectId(nextSelect);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [edition]);

  const openPaper = useCallback(
    (id: string) => {
      const allowed = id.startsWith("reg-") ? getRegionalPaper(id)?.edition === edition : id.startsWith(`${edition}-`);
      const target = allowed ? id : null;
      const nextUrl = target
        ? `exam.html?paper=${target}`
        : activeSelect
          ? `exam.html?select=${activeSelect}`
          : "exam.html";
      window.history.pushState({ paper: target, select: activeSelect }, "", nextUrl);
      setPaperId(target);
      setBest(readBestMap());
      window.scrollTo({ top: 0 });
    },
    [edition, activeSelect]
  );

  const backToList = useCallback(() => {
    if (activeSelect) {
      window.history.pushState({ paper: null, select: activeSelect }, "", `exam.html?select=${activeSelect}`);
      setPaperId(null);
      setBest(readBestMap());
      window.scrollTo({ top: 0 });
      return;
    }
    window.history.pushState({ paper: null, select: null }, "", "exam.html");
    setPaperId(null);
    setBest(readBestMap());
    window.scrollTo({ top: 0 });
  }, [activeSelect]);

  const showAllPapers = useCallback(() => {
    window.history.pushState({ paper: null, select: null }, "", "exam.html");
    setPaperId(null);
    setSelectId(null);
    setBest(readBestMap());
    window.scrollTo({ top: 0 });
  }, []);

  const editAgain = useCallback(() => {
    window.history.pushState({ paper: null, select: null }, "", "exam.html");
    setPaperId(null);
    setSelectId(null);
    setBest(readBestMap());
    window.scrollTo({ top: 0 });
    window.setTimeout(() => {
      document.querySelector<HTMLElement>(".exam-picker-groups")?.scrollIntoView({ block: "start" });
    }, 0);
  }, []);

  return (
    <div className="exam-page" data-exam-edition={edition}>
      <header className="exam-topbar">
        <a className="exam-home" href={homeHref}>
          <ArrowLeftOutlined aria-hidden="true" />
          返回首页
        </a>
        <nav className="exam-topnav" aria-label="试卷导航">
          <a className="exam-toplink" href={catalogHref}>
            <FileTextOutlined aria-hidden="true" />
            课程目录
          </a>
          <EditionDropdown edition={edition} prefix="exam-edition" hrefFor={id => `../${id}/exam.html`} ariaLabel="选择教材版本" />
        </nav>
      </header>

      <main className="exam-main">
        {paper ? (
          <PaperView key={paper.id} paper={paper} best={best} onBackToList={backToList} onEditAgain={editAgain} />
        ) : scope ? (
          <ScopeView edition={edition} scope={scope} best={best} onOpen={openPaper} onBack={showAllPapers} />
        ) : (
          <PickerView edition={edition} best={best} onOpen={openPaper} />
        )}
      </main>

      <footer className="exam-footer">
        <span>看得见的数学 · {meta.label}期中期末在线检测</span>
        <span>
          <a href={catalogHref}>返回课程目录</a>
          <a href={homeHref}>返回首页</a>
        </span>
      </footer>
    </div>
  );
}
