/**
 * 单元综合练习整屏：每个课程详情页在数学小史之后追加 6 屏练习（每屏 6 题，共 36 题）。
 * 题目由 src/data/practice 按页面 key 生成，支持填空与选择两种作答，逐题即时反馈、按屏计分与重做。
 */
import { useId, useMemo, useState } from "react";
import { getUnitPractice } from "../../data/practice";
import { practiceAnswerMatches } from "../../data/practice/answer";
import type { PracticeQuestion, PracticeScreen } from "../../data/practice/types";
import "./UnitPracticeSection.css";

type Outcome = "correct" | "wrong" | undefined;

const CHOICE_LETTERS = ["A", "B", "C", "D", "E"] as const;

function questionStateLabel(outcome: Outcome): string {
  if (outcome === "correct") return "已答对";
  if (outcome === "wrong") return "再想想";
  return "";
}

function PracticeCard({
  question,
  index,
  value,
  outcome,
  selectedChoice,
  onValue,
  onJudge,
  onChoose
}: {
  readonly question: PracticeQuestion;
  readonly index: number;
  readonly value: string;
  readonly outcome: Outcome;
  readonly selectedChoice: string;
  readonly onValue: (value: string) => void;
  readonly onJudge: () => void;
  readonly onChoose: (choice: string) => void;
}) {
  const inputId = useId();
  const locked = outcome === "correct";
  const feedback =
    outcome === "correct"
      ? `答对了！${question.explain}`
      : outcome === "wrong"
        ? `再想想：${question.hint ?? "读一遍题目，回忆本单元的方法再试一次。"}`
        : "独立作答，完成后点“核对”。";

  return (
    <article
      className="practice-card"
      data-state={outcome ?? "idle"}
      data-kind={question.kind}
      data-answer={question.kind === "choice" ? question.answer ?? "" : (question.answers ?? []).join("|")}
    >
      <div className="practice-card-head">
        <span className="practice-no">第 {index + 1} 题</span>
        <span className={`practice-state practice-state-${outcome ?? "idle"}`} aria-live="off">
          {questionStateLabel(outcome)}
        </span>
      </div>
      <p className="practice-prompt">{question.prompt}</p>
      {question.visual ? (
        <p className="practice-visual" aria-hidden="true">
          {question.visual}
        </p>
      ) : null}
      {question.kind === "choice" && question.choices ? (
        <div className="practice-choices" role="group" aria-label={`第 ${index + 1} 题选项`}>
          {question.choices.map((choice, ci) => {
            const picked = selectedChoice === choice;
            const correct = qIsCorrect(question, choice);
            const cls = [
              "practice-choice",
              outcome === "correct" && correct ? "is-correct" : "",
              picked && outcome === "wrong" ? "is-wrong" : ""
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                key={choice}
                type="button"
                className={cls}
                disabled={locked}
                aria-pressed={picked}
                aria-label={`${CHOICE_LETTERS[ci] ?? ci + 1} ${choice}`}
                onClick={() => onChoose(choice)}
              >
                <span className="practice-choice-letter">{CHOICE_LETTERS[ci] ?? String(ci + 1)}</span>
                <span>{choice}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="practice-answer">
          <label className="sr-only" htmlFor={inputId}>
            {question.prompt}
          </label>
          <input
            id={inputId}
            className="practice-input"
            value={value}
            inputMode={question.inputMode === "decimal" ? "decimal" : question.inputMode === "text" ? "text" : "numeric"}
            autoComplete="off"
            placeholder="填答案"
            disabled={locked}
            onChange={event => onValue(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Enter") {
                event.preventDefault();
                onJudge();
              }
            }}
          />
          <button type="button" className="practice-check" disabled={locked} onClick={onJudge}>
            {locked ? "已答对" : "核对"}
          </button>
        </div>
      )}
      <p className={`practice-feedback ${outcome === "correct" ? "good" : outcome === "wrong" ? "bad" : ""}`}>
        {feedback}
      </p>
    </article>
  );
}

function qIsCorrect(question: PracticeQuestion, choice: string): boolean {
  return question.kind === "choice" && question.answer === choice;
}

function PracticeScreenView({
  screen,
  index,
  total
}: {
  readonly screen: PracticeScreen;
  readonly index: number;
  readonly total: number;
}) {
  const [values, setValues] = useState<Record<number, string>>({});
  const [outcomes, setOutcomes] = useState<Record<number, Outcome>>({});
  const [selected, setSelected] = useState<Record<number, string>>({});
  const correctCount = useMemo(
    () => screen.questions.filter((_, i) => outcomes[i] === "correct").length,
    [outcomes, screen.questions]
  );

  const judge = (question: PracticeQuestion, i: number) => {
    if (outcomes[i] === "correct") return;
    const ok = practiceAnswerMatches(question, values[i] ?? "");
    setOutcomes(current => ({ ...current, [i]: ok ? "correct" : "wrong" }));
  };

  const choose = (question: PracticeQuestion, i: number, choice: string) => {
    if (outcomes[i] === "correct") return;
    setSelected(current => ({ ...current, [i]: choice }));
    setOutcomes(current => ({ ...current, [i]: question.answer === choice ? "correct" : "wrong" }));
  };

  const reset = () => {
    setValues({});
    setOutcomes({});
    setSelected({});
  };

  return (
    <section
      className="lesson-section practice-section reveal"
      aria-label={total > 1 ? `综合练习（第 ${index + 1} 屏，共 ${total} 屏）` : "综合练习"}
      data-practice-part={index + 1}
      data-practice-total={total}
    >
      <div className="practice-head">
        <div className="practice-heading">
          <div className="practice-kicker-row">
            <p className="practice-kicker">综合练习</p>
            {total > 1 ? (
              <span className="practice-part" aria-hidden="true">
                第 {index + 1} / {total} 屏
              </span>
            ) : null}
          </div>
          <h2 className="practice-title">{screen.title}</h2>
          <p className="practice-intro">{screen.intro}</p>
        </div>
        <div className="practice-summary" aria-label={`本屏共 ${screen.questions.length} 题`}>
          <b>{screen.questions.length}</b>
          <span>题</span>
        </div>
      </div>
      <div className="practice-grid">
        {screen.questions.map((question, i) => (
          <PracticeCard
            key={`${index}-${i}`}
            question={question}
            index={i}
            value={values[i] ?? ""}
            outcome={outcomes[i]}
            selectedChoice={selected[i] ?? ""}
            onValue={value => {
              setValues(current => ({ ...current, [i]: value }));
              if (outcomes[i] === "wrong") setOutcomes(current => ({ ...current, [i]: undefined }));
            }}
            onJudge={() => judge(question, i)}
            onChoose={choice => choose(question, i, choice)}
          />
        ))}
      </div>
      <div className="practice-scorebar" data-correct-count={correctCount}>
        <span>
          本屏已答对 <b>{correctCount}</b> / {screen.questions.length} 题
        </span>
        <button type="button" className="practice-reset" onClick={reset}>
          重做本屏
        </button>
      </div>
    </section>
  );
}

export function UnitPracticeSection({ pageId }: { readonly pageId: string }) {
  const practice = getUnitPractice(pageId);
  if (!practice || practice.screens.length === 0) return null;
  const total = practice.screens.length;
  return (
    <>
      {practice.screens.map((screen, index) => (
        <PracticeScreenView key={`${pageId}-${index}`} screen={screen} index={index} total={total} />
      ))}
    </>
  );
}
