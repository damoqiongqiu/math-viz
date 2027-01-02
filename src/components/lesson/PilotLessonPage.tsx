/**
 * 北京版 / 沪教版一年级试点互动课程页：课头 + 互动实验舞台 + 三关挑战 + 单元综合练习，
 * 数据来自 src/data/pilot-lessons.ts，学习进度复用 localStorage 的 math-viz:last-lesson。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { BulbOutlined } from "@ant-design/icons";
import { getCatalog } from "../../data/catalog";
import { lessonFromCatalogItem, rememberLesson } from "../../data/learning-progress";
import { getPilotLesson } from "../../data/pilot-lessons";
import type { PilotLesson } from "../../data/pilot-lessons";
import { PRACTICE_SPECS } from "../../data/practice/specs";
import { GENERATORS } from "../../data/practice/generators";
import { createRng } from "../../data/practice/rng";
import { practiceAnswerMatches } from "../../data/practice/answer";
import type { PracticeQuestion } from "../../data/practice/types";
import { CoursePager } from "./CoursePager";
import { PilotLabView } from "./PilotLabs";
import { UnitPracticeSection } from "./UnitPracticeSection";
import { enableLessonSoundToggle, observeLessonCompletion, observeLessonFeedback } from "./lesson-feedback";
import "./PilotLessonPage.css";

const LEVEL_LABELS = ["第一关 · 基础", "第二关 · 变式", "第三关 · 应用"] as const;
const LEVEL_INDEX = ["①", "②", "③"] as const;
const CHOICE_LETTERS = ["A", "B", "C", "D"] as const;

function cleanChallenge(question: PracticeQuestion): boolean {
  if (!question?.prompt?.trim() || !question?.explain?.trim()) return false;
  const text = [question.prompt, question.visual ?? "", ...(question.choices ?? []), ...(question.answers ?? []), question.answer ?? "", question.explain, question.hint ?? ""].join(" ");
  if (/undefined|NaN|\[object|"略"/.test(text)) return false;
  if (question.kind === "choice") return Array.isArray(question.choices) && question.choices.length >= 2 && !!question.answer && question.choices.includes(question.answer);
  return Array.isArray(question.answers) && question.answers.length > 0;
}

/** 用单元练习的同一套生成器确定性地取 3 道题作为三关挑战（与综合练习使用不同随机种子）。 */
function buildChallenges(lesson: PilotLesson): PracticeQuestion[] {
  const generator = GENERATORS[lesson.challenge.g];
  const out: PracticeQuestion[] = [];
  const seen = new Set<string>();
  if (generator) {
    const rng = createRng(`pilot-challenge:${lesson.key}`);
    const levels = [lesson.challenge.level ?? 0, 0, 1, 2];
    for (const level of levels) {
      const batch = generator(rng, lesson.challenge.p ?? {}, 10, level);
      for (const q of batch) {
        if (out.length >= 3) break;
        if (!cleanChallenge(q)) continue;
        const key = `${q.kind}|${q.prompt}|${q.visual ?? ""}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(q);
      }
      if (out.length >= 3) break;
    }
  }
  return out.slice(0, 3);
}

function ChallengeCard({ question, index }: { readonly question: PracticeQuestion; readonly index: number }) {
  const [value, setValue] = useState("");
  const [choice, setChoice] = useState("");
  const [outcome, setOutcome] = useState<"correct" | "wrong" | undefined>(undefined);
  const locked = outcome === "correct";
  const check = () => {
    if (locked) return;
    const ok = question.kind === "choice" ? choice === question.answer : practiceAnswerMatches(question, value);
    setOutcome(ok ? "correct" : "wrong");
  };
  const feedback =
    outcome === "correct"
      ? `答对了！${question.explain}`
      : outcome === "wrong"
        ? `再想想：${question.hint ?? "读一遍题目，回忆这一课的方法再试一次。"}`
        : "独立完成这一关，再点“核对”。";
  return (
    <article
      className="challenge-card pilot-challenge"
      data-state={outcome ?? "idle"}
      data-kind={question.kind}
      data-answer={question.kind === "choice" ? question.answer ?? "" : (question.answers ?? []).join("|")}
    >
      <span className={`pilot-challenge-level pilot-level-${index + 1}`}>
        {LEVEL_INDEX[index]} {LEVEL_LABELS[index]}
      </span>
      <p className="pilot-challenge-prompt">{question.prompt}</p>
      {question.visual ? (
        <p className="pilot-challenge-visual" aria-hidden="true">
          {question.visual}
        </p>
      ) : null}
      {question.kind === "choice" && question.choices ? (
        <div className="pilot-choice-row" role="group" aria-label={`第 ${index + 1} 关选项`}>
          {question.choices.map((option, ci) => {
            const picked = choice === option;
            const cls = [
              "pilot-btn",
              "pilot-btn-option",
              picked ? "is-active" : "",
              outcome === "correct" && option === question.answer ? "is-correct" : "",
              picked && outcome === "wrong" ? "is-wrong" : ""
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                key={option}
                type="button"
                className={cls}
                disabled={locked}
                aria-pressed={picked}
                aria-label={`${CHOICE_LETTERS[ci] ?? ci + 1} ${option}`}
                onClick={() => {
                  setChoice(option);
                  setOutcome(undefined);
                }}
              >
                <b>{CHOICE_LETTERS[ci] ?? ci + 1}</b> {option}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="pilot-answer-row">
          <input
            className="pilot-input"
            aria-label={`第 ${index + 1} 关答案`}
            value={value}
            inputMode={question.inputMode === "decimal" ? "decimal" : question.inputMode === "text" ? "text" : "numeric"}
            placeholder="填答案"
            disabled={locked}
            onChange={event => {
              setValue(event.target.value);
              if (outcome === "wrong") setOutcome(undefined);
            }}
            onKeyDown={event => {
              if (event.key === "Enter") {
                event.preventDefault();
                check();
              }
            }}
          />
          <button type="button" className="pilot-btn pilot-btn-primary" disabled={locked} onClick={check}>
            {locked ? "已答对" : "核对"}
          </button>
        </div>
      )}
      {question.kind === "choice" && question.choices ? (
        <div className="pilot-actions">
          <button type="button" className="pilot-btn pilot-btn-primary" disabled={locked} onClick={check}>
            {locked ? "已答对" : "核对"}
          </button>
        </div>
      ) : null}
      <p className={`pilot-feedback ${outcome === "correct" ? "good" : outcome === "wrong" ? "bad" : ""}`} aria-live="polite">
        {feedback}
      </p>
    </article>
  );
}

export function PilotLessonPage({ lesson }: { readonly lesson: PilotLesson }) {
  const challenges = useMemo(() => buildChallenges(lesson), [lesson]);
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const item = getCatalog(lesson.edition).find(entry => entry.id === lesson.id);
    if (item) rememberLesson(lessonFromCatalogItem(item));
  }, [lesson]);
  useEffect(() => {
    enableLessonSoundToggle();
    const root = pageRef.current;
    if (!root) return;
    const stopFeedback = observeLessonFeedback(root);
    const stopCompletion = observeLessonCompletion(root, ".pilot-challenge");
    return () => {
      stopFeedback();
      stopCompletion();
    };
  }, []);

  return (
    <div className={`pilot-page lesson-shell pilot-${lesson.edition}`} data-pilot-edition={lesson.edition} data-pilot-lesson={lesson.id} ref={pageRef}>
      <a className="pilot-back" href="catalog.html">
        ← 返回目录
      </a>
      <header className="pilot-hero">
        <div className="pilot-hero-copy">
          <p className="pilot-kicker">{lesson.kicker}</p>
          <h1>{lesson.title}</h1>
          <p className="pilot-lead">{lesson.lead}</p>
        </div>
        <div className="pilot-stamp" aria-hidden="true">
          {lesson.stamp}
        </div>
      </header>
      <main>
        {lesson.sections.map((section, index) => (
          <section className="pilot-section" key={section.title} aria-labelledby={`pilot-section-${index}`}>
            <div className="pilot-section-head">
              <span className="pilot-section-no" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 id={`pilot-section-${index}`}>{section.title}</h2>
                <p>{section.body}</p>
              </div>
            </div>
            <PilotLabView lab={section.lab} />
          </section>
        ))}
        <section className="pilot-section pilot-quiz-section" aria-labelledby="pilot-quiz-title">
          <div className="pilot-section-head">
            <span className="pilot-section-no" aria-hidden="true">
              {String(lesson.sections.length + 1).padStart(2, "0")}
            </span>
            <div>
              <h2 id="pilot-quiz-title">三关闯关</h2>
              <p>看懂实验后，独立完成三道递进小题：先巩固基础，再换一种问法，最后用到新情境。</p>
            </div>
          </div>
          <div className="challenge-grid pilot-challenge-grid">
            {challenges.map((question, index) => (
              <ChallengeCard key={`${index}-${question.prompt}`} question={question} index={index} />
            ))}
          </div>
        </section>
        <UnitPracticeSection pageId={lesson.key} />
        <footer className="pilot-footer">
          <span className="pilot-memory">
            <BulbOutlined aria-hidden="true" />
            <b>一句话记住：</b>
            {lesson.memory}
          </span>
          <span>{lesson.footerMeta}</span>
        </footer>
        <CoursePager edition={lesson.edition} currentId={lesson.id} />
      </main>
    </div>
  );
}

export function createPilotLessonPage(key: string) {
  return function PilotLessonRoute() {
    const lesson = getPilotLesson(key);
    if (!lesson) {
      return (
        <div className="pilot-page pilot-missing" role="alert">
          <p>没有找到这一课：{key}</p>
          <a href="catalog.html">返回课程目录</a>
        </div>
      );
    }
    return <PilotLessonPage lesson={lesson} />;
  };
}

/** 供测试核对每一课的练习配方与三关题源都存在。 */
export function pilotLessonDataAvailable(key: string): boolean {
  return Boolean(getPilotLesson(key)) && Boolean(PRACTICE_SPECS[key]?.length);
}
