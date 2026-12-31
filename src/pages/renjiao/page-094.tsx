/**
 * 人教版 · 百分数（一）
 * 学习内容：百分数表示“一个数是另一个数的百分之几”，分母固定为 100；百分数、小数、分数可以互相改写，求百分率就是“比较量 ÷ 标准量”。
 * 组件职责：渲染百格百分数实验台（滑杆或点格设定百分数，实时显示百分数 / 小数 / 最简分数三种写法）与三关练习 QuizDeck。
 */
import { useMemo, useState } from "react";
import { CourseLessonLayout, LessonSection } from "../../components/lesson/LessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import type { QuizQuestion } from "../../components/lesson/QuizDeck";

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

export function percentFractionText(percent: number): string {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  if (p === 0) return "0";
  if (p === 100) return "1";
  const divisor = gcd(p, 100);
  const numerator = p / divisor;
  const denominator = 100 / divisor;
  return denominator === 1 ? String(numerator) : `${numerator}/${denominator}`;
}

export function percentDecimalText(percent: number): string {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  const value = p / 100;
  return value.toFixed(2).replace(/0$/, "").replace(/\.$/, "");
}

const questions: readonly QuizQuestion[] = [
  {
    id: "percent-1-1",
    tag: "LEVEL 1",
    question: "把 0.45 写成百分数是（ ）%。",
    support: "小数点向右移动两位，再添上百分号。",
    answers: ["45"],
    placeholder: "填写百分数前面的数",
    inputMode: "decimal",
    hint: "0.45 是 45 个 0.01，也就是 45%。",
    explanation: "0.45 = 45%。把小数化成百分数，只要把小数点向右移动两位，再添上百分号。"
  },
  {
    id: "percent-1-2",
    tag: "LEVEL 2",
    question: "把 3/4 化成百分数是（ ）%。",
    support: "先化成分母是 100 的分数。",
    answers: ["75"],
    placeholder: "填写百分数前面的数",
    inputMode: "decimal",
    hint: "3/4 = 75/100。",
    explanation: "3/4 = 75/100 = 75%。"
  },
  {
    id: "percent-1-3",
    tag: "LEVEL 3",
    question: "六年级（1）班有 50 人，其中 12 人戴眼镜。戴眼镜的人数占全班的（ ）%。",
    support: "求一个数是另一个数的百分之几，用除法。",
    answers: ["24"],
    placeholder: "填写百分数前面的数",
    inputMode: "decimal",
    hint: "12 ÷ 50 = 0.24。",
    explanation: "12 ÷ 50 = 0.24 = 24%，所以戴眼镜的人数占全班的 24%。"
  }
];

const LAB_CSS = `
.pct1-lab{display:grid;gap:14px}
.pct1-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:3px;width:min(360px,100%);margin:0 auto;padding:8px;border:2px solid var(--line);border-radius:var(--r-sm);background:var(--paper-light)}
.pct1-cell{aspect-ratio:1;border:1px solid var(--line);border-radius:4px;background:color-mix(in srgb,var(--paper) 55%,transparent);padding:0;cursor:pointer;transition:background .12s ease}
.pct1-cell.filled{background:var(--blue);border-color:var(--blue)}
.pct1-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.pct1-row input[type=range]{flex:1 1 160px;min-height:40px;accent-color:var(--grade)}
.pct1-presets{display:flex;flex-wrap:wrap;gap:6px}
.pct1-presets button{border:2px solid var(--line);border-radius:var(--r-pill);background:var(--paper-light);color:var(--ink);font-weight:800;padding:6px 11px;cursor:pointer}
.pct1-presets button.active{background:var(--grade);border-color:var(--grade);color:var(--grade-on)}
.pct1-readout{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:4px}
.pct1-card{padding:12px 10px;border:2px solid var(--line);border-radius:var(--r-sm);background:var(--paper-light);text-align:center}
.pct1-card span{display:block;font-size:0.875rem;font-weight:800;color:var(--ink-soft);letter-spacing:.06em}
.pct1-card b{display:block;margin-top:4px;font-size:clamp(1.25rem, 3vw, 1.75rem);color:var(--grade-text)}
.pct1-eq{margin:2px 0 0;text-align:center;font-weight:800;color:var(--ink-soft)}
.pct1-eq b{color:var(--ink)}
@media (max-width:560px){.pct1-readout{grid-template-columns:1fr}.pct1-grid{gap:2px;padding:6px}}
`;

export default function PercentOneLesson() {
  const [percent, setPercent] = useState(25);
  const fraction = useMemo(() => percentFractionText(percent), [percent]);
  const decimal = useMemo(() => percentDecimalText(percent), [percent]);

  return (
    <CourseLessonLayout
      currentId="percent-1"
      grade="g6"
      kicker="六年级上册 · 百分数（一）"
      title={
        <>
          百分数，就是<em>每一百份里取几份</em>
        </>
      }
      lead={"百分数表示一个数是另一个数的百分之几，\n也可以看成分母是 100 的分数。\n它和分数、小数可以互相改写；\n求百分率时，用比较量除以标准量。"}
      stamp={
        <>
          分母固定
          <br />
          一百份
        </>
      }
      footerMemory="百分数表示一个数是另一个数的百分之几，分母固定为 100；小数化百分数小数点右移两位，分数化百分数先看能不能变成 /100。"
      footerMeta="六年级上册 · 百分数（一）"
    >
      <style>{LAB_CSS}</style>
      <LessonSection
        number="01"
        headingId="percent-lab-title"
        title="百格百分数实验台"
        intro="拖动滑杆或直接点格子，看看百分数、小数和分数怎么写的是同一件事。"
      >
        <div className="lab-grid">
          <aside className="lab-controls">
            <h3>百分数改写器</h3>
            <p>每一格表示 1%，涂几格就是百分之几。</p>
            <div className="pct1-row">
              <input
                id="pct1Range"
                type="range"
                min={0}
                max={100}
                step={1}
                value={percent}
                aria-label="百分数大小"
                onChange={event => setPercent(Number(event.target.value))}
              />
              <output id="pct1Out" className="control-label" htmlFor="pct1Range">
                {percent}%
              </output>
            </div>
            <div className="pct1-presets" role="group" aria-label="常用百分数">
              {[10, 25, 50, 75, 100].map(value => (
                <button
                  key={value}
                  type="button"
                  className={percent === value ? "active" : ""}
                  aria-pressed={percent === value}
                  onClick={() => setPercent(value)}
                >
                  {value}%
                </button>
              ))}
            </div>
            <p className="control-note">百分数是“每一百份里取几份”，所以分母固定是 100。</p>
          </aside>
          <div className="lab-stage">
            <div className="pct1-lab">
              <div className="pct1-grid" role="group" aria-label="百格图，每格 1%">
                {Array.from({ length: 100 }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`pct1-cell${index < percent ? " filled" : ""}`}
                    aria-label={`第 ${index + 1} 格，点击设为 ${index + 1}%`}
                    onClick={() => setPercent(percent === index + 1 ? index : index + 1)}
                  />
                ))}
              </div>
              <div className="pct1-readout" aria-live="polite">
                <div className="pct1-card">
                  <span>百分数</span>
                  <b id="pct1Percent">{percent}%</b>
                </div>
                <div className="pct1-card">
                  <span>小数</span>
                  <b id="pct1Decimal">{decimal}</b>
                </div>
                <div className="pct1-card">
                  <span>最简分数</span>
                  <b id="pct1Fraction">{fraction}</b>
                </div>
              </div>
              <p className="pct1-eq">
                {percent}% = <b>{percent}/100</b> = <b>{fraction}</b> = <b>{decimal}</b>
              </p>
              <p className="pct1-eq" id="pct1Note">
                百分数化小数：小数点向左移动两位；小数化百分数：小数点向右移动两位，再添上 %。
              </p>
            </div>
          </div>
        </div>
      </LessonSection>

      <LessonSection
        number="02"
        headingId="percent-quiz-title"
        title="三关：在百分数、小数和分数之间改写"
        intro="先判断谁是比较量、谁是标准量，再动笔算一算。"
        className="renjiao-quiz-section"
      >
        <QuizDeck questions={questions} />
      </LessonSection>
    </CourseLessonLayout>
  );
}
