/**
 * 三关答题组件：课程页与拔高区共用的题目卡、答案判定、提示展开、得分与重置逻辑，并负责渲染题目模型小图。
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { StarFilled, StarOutlined } from "@ant-design/icons";
import { QuizVisualView } from "./QuizVisual";
import type { QuizVisual } from "./QuizVisual";
import { celebrateLessonBanner, enableLessonSoundToggle, observeLessonFeedback, playLessonSound } from "./lesson-feedback";

export type QuizOutcome = "correct" | "wrong";

export interface QuizQuestion {
  readonly id: string;
  readonly tag: string;
  readonly question: string;
  readonly support?: string;
  /** 题目配套的模型小图（竖式、数位表、小棒、十格阵等）。 */
  readonly visual?: QuizVisual;
  readonly answers: readonly string[];
  readonly placeholder: string;
  readonly inputMode?: "text" | "numeric" | "decimal";
  readonly hint: string;
  readonly explanation: string;
  readonly tolerance?: number;
  readonly answerText?: string;
}

export interface QuizDeckProps {
  readonly questions: readonly QuizQuestion[];
  readonly variant?: "renjiao" | "boost";
  readonly scoreLabel?: string;
  readonly scoreHint?: string | ((score: number, total: number) => string);
  readonly resetLabel?: string;
  readonly checkLabel?: string;
  readonly showHints?: boolean;
}

function normalizeAnswer(value: string): string {
  return value.trim().replace(/\s+/g, "").replace(/／/g, "/").toLocaleLowerCase("zh-CN");
}

export function isQuizAnswerAccepted(question: QuizQuestion, rawValue: string): boolean {
  const given = normalizeAnswer(rawValue);
  if (!given) return false;

  if (question.tolerance !== undefined) {
    const numericGiven = Number.parseFloat(given);
    if (!Number.isFinite(numericGiven)) return false;
    return question.answers.some(answer => {
      const numericAnswer = Number.parseFloat(answer);
      return Number.isFinite(numericAnswer) && Math.abs(numericGiven - numericAnswer) <= question.tolerance!;
    });
  }

  return question.answers.some(answer => normalizeAnswer(answer) === given);
}

export function QuizDeck({
  questions,
  variant = "renjiao",
  scoreLabel = "本页得分：",
  scoreHint,
  resetLabel = "重新作答",
  checkLabel = "判断",
  showHints = variant === "renjiao"
}: QuizDeckProps) {
  const id = useId().replace(/:/g, "");
  const [values, setValues] = useState<Record<string, string>>({});
  const [outcomes, setOutcomes] = useState<Record<string, QuizOutcome | undefined>>({});
  const [openHints, setOpenHints] = useState<ReadonlySet<string>>(new Set());

  const score = useMemo(
    () => questions.filter(question => outcomes[question.id] === "correct").length,
    [outcomes, questions]
  );
  const deckRef = useRef<HTMLDivElement>(null);
  const celebratedRef = useRef(false);

  useEffect(() => {
    enableLessonSoundToggle();
    const root = deckRef.current;
    if (!root) return;
    return observeLessonFeedback(root);
  }, []);

  useEffect(() => {
    if (!questions.length) return;
    if (score === questions.length && !celebratedRef.current) {
      celebratedRef.current = true;
      celebrateLessonBanner("三关通过，已经会用了！");
      playLessonSound("win");
    } else if (score < questions.length) {
      celebratedRef.current = false;
    }
  }, [score, questions]);

  const judge = (question: QuizQuestion) => {
    setOutcomes(current => ({
      ...current,
      [question.id]: isQuizAnswerAccepted(question, values[question.id] ?? "") ? "correct" : "wrong"
    }));
  };

  const reset = () => {
    setValues({});
    setOutcomes({});
    setOpenHints(new Set());
  };

  const toggleHint = (questionId: string) => {
    setOpenHints(current => {
      const next = new Set(current);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  };

  const resolvedHint =
    typeof scoreHint === "function" ? scoreHint(score, questions.length) : scoreHint;
  const cardClassName = variant === "renjiao" ? "challenge-card" : "question";
  const gridClassName = variant === "renjiao" ? "challenge-grid" : "practice";
  const scoreClassName = variant === "renjiao" ? "score-bar" : "score";
  const answerClassName = variant === "renjiao" ? "answer-row" : "answer";
  const feedbackClassName = variant === "renjiao" ? "answer-feedback" : "feedback";

  return (
    <div className={`quiz-deck quiz-deck-${variant}`} ref={deckRef}>
      <div className={gridClassName}>
        {questions.map(question => {
          const outcome = outcomes[question.id];
          const value = values[question.id] ?? "";
          const hintOpen = openHints.has(question.id);
          const inputId = `${id}-${question.id}`;
          const hintId = `${inputId}-hint`;
          const feedback =
            outcome === "correct"
              ? variant === "renjiao"
                ? `答对了。${question.explanation}`
                : `答对了！${question.question} → ${question.answerText ?? question.answers[0]}`
              : outcome === "wrong"
                ? variant === "renjiao"
                  ? "再看一眼画面。可以打开提示，只看下一步。"
                  : `再想想：${question.hint}`
                : variant === "boost"
                  ? question.hint
                  : "";

          return (
            <article
              className={[
                cardClassName,
                outcome ?? "",
                outcome === "correct" && variant === "renjiao" ? "just-solved" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              data-answer={question.answers.join("|")}
              data-solved={outcome === "correct" ? "true" : undefined}
              key={question.id}
            >
              <span className={variant === "renjiao" ? "challenge-level" : "qtag"}>
                {question.tag}
              </span>
              <h3>{question.question}</h3>
              {question.support ? <p>{question.support}</p> : null}
              {question.visual ? <QuizVisualView visual={question.visual} /> : null}
              <div className={answerClassName}>
                <input
                  id={inputId}
                  value={value}
                  inputMode={question.inputMode}
                  placeholder={question.placeholder}
                  aria-label={`作答：${question.question}`}
                  aria-describedby={showHints && hintOpen ? hintId : undefined}
                  autoComplete="off"
                  onChange={event =>
                    setValues(current => ({ ...current, [question.id]: event.target.value }))
                  }
                  onKeyDown={event => {
                    if (event.key === "Enter") judge(question);
                  }}
                />
                <button
                  className={variant === "renjiao" ? "check-answer" : undefined}
                  type="button"
                  onClick={() => judge(question)}
                >
                  {checkLabel}
                </button>
              </div>
              <div
                className={[
                  feedbackClassName,
                  variant === "renjiao" && outcome ? (outcome === "correct" ? "good" : "bad") : "",
                  variant === "boost" && outcome ? (outcome === "correct" ? "ok" : "bad") : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
                role="status"
                aria-live="polite"
              >
                {feedback}
              </div>
              {showHints ? (
                <>
                  <button
                    className="hint-toggle"
                    type="button"
                    aria-expanded={hintOpen}
                    aria-controls={hintId}
                    onClick={() => toggleHint(question.id)}
                  >
                    {hintOpen ? "收起提示" : "给一点提示"}
                  </button>
                  <div
                    className={`challenge-hint${hintOpen ? " open" : ""}`}
                    id={hintId}
                    hidden={!hintOpen}
                  >
                    {question.hint}
                  </div>
                </>
              ) : null}
              {outcome === "correct" && variant === "renjiao" ? (
                <span className="solve-stars" aria-hidden="true">
                  <i><StarFilled /></i>
                  <i><StarFilled /></i>
                  <i><StarFilled /></i>
                </span>
              ) : null}
            </article>
          );
        })}
      </div>

      <div className={scoreClassName}>
        <strong>
          {scoreLabel}
          <b>{score}</b> / {questions.length}
        </strong>
        {variant === "renjiao" ? (
          <span className="stars" aria-hidden="true">
            {questions.map((question, index) =>
              index < score ? <StarFilled key={question.id} /> : <StarOutlined key={question.id} />
            )}
          </span>
        ) : null}
        <span className={variant === "renjiao" ? undefined : "hint"}>
          {resolvedHint ??
            (score === questions.length
              ? "三关通过，已经会用了。"
              : score > 0
                ? "继续，把方法用到下一关。"
                : "先观察，再动手作答。")}
        </span>
        <button className={variant === "renjiao" ? "reset-quiz" : undefined} type="button" onClick={reset}>
          {resetLabel}
        </button>
      </div>
    </div>
  );
}
