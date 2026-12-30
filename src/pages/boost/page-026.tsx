/**
 * 拔高区 · 和差问题
 * 学习内容：已知两数之和与差，用条形图补差成两大数或去差成两小数，推导大数=(和+差)÷2、小数=(和-差)÷2，并处理和差变式。
 * 主要功能：渲染条形对齐台（补差求大数 / 去差求小数 / 和差变式三种模式，滑杆调节和与差）与三关练习。
 */
import { useEffect } from "react";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import type { QuizQuestion } from "../../components/lesson/QuizDeck";
import { SumDifferenceLab } from "../../features/algebra/SumDifferenceLab";
import {
  SUM_DIFFERENCE_QUIZ,
  formatMathNumber
} from "../../features/algebra/sum-difference-model";
import { useSumDifferenceLab } from "../../features/algebra/useSumDifferenceLab";
import { rememberLesson } from "../../data/learning-progress";
import "../../features/algebra/SumDifferenceLesson.css";

const questions: readonly QuizQuestion[] = SUM_DIFFERENCE_QUIZ.map(question => ({
  id: question.id,
  tag: question.tag,
  question: question.title,
  support: question.prompt,
  answers: [String(question.answer)],
  answerText: formatMathNumber(question.answer),
  placeholder: question.placeholder,
  inputMode: "decimal",
  hint: question.hint,
  explanation: question.hint,
  tolerance: question.tolerance
}));

export default function SumDifferenceLesson() {
  const lab = useSumDifferenceLab();

  useEffect(() => {
    rememberLesson({
      id: "boost/sum-difference-problems",
      kind: "boost",
      title: "和差问题",
      href: "boost/sum-difference-problems.html",
      subtitle: "拔高专题"
    });
  }, []);

  return (
    <>
      <header className="top">
        <div className="topin">
          <a className="back" href="hub.html">
            ← 返回拔高区
          </a>
          <div className="count">
            第 <b>63</b> / 76 页
          </div>
        </div>
      </header>

      <main>
        <div className="wrap">
          <section className="hero">
            <div>
              <div className="eyebrow">SUM &amp; DIFFERENCE · 和差问题</div>
              <h1>
                条形对齐台<span>补齐再平分</span>
              </h1>
              <p className="lead">
                和差问题告诉你两个数的和、还有它们相差多少。画成两条并排的条形：把短的那条补上「差」，两条就一样长、都变成大数，加起来是「和＋差」，除以
                2 就是大数；反过来去掉差再平分，就是小数。
              </p>
              <div className="badge">
                大数 ＝ <em>(和＋差)÷2</em>　·　小数 ＝ (和−差)÷2
              </div>
            </div>

            <div className="model" aria-label="和20、差4的静态条形模型">
              <div className="modelhead">
                <span>BAR MODEL · 补差成两大数</span>
                <b>和 20 · 差 4</b>
              </div>
              <div className="barrow">
                <span>大数</span>
                <div className="bar">
                  <div className="seg base" style={{ width: "60%" }}>
                    12
                  </div>
                </div>
              </div>
              <div className="barrow">
                <span>小数</span>
                <div className="bar">
                  <div className="seg small" style={{ width: "40%" }}>
                    8
                  </div>
                  <div className="seg dif" style={{ width: "20%" }}>
                    补差4
                  </div>
                </div>
              </div>
              <div className="modelfoot">
                (20＋4)÷2 ＝ <span>大数 12</span>
              </div>
            </div>
          </section>
        </div>

        <section className="section">
          <div className="wrap">
            <div className="head">
              <div className="num">01</div>
              <h2>把两条补成一样长</h2>
            </div>
            <div className="rules">
              <article className="rule">
                <b>补差求大数</b>
                <p>
                  给小数补上一个「差」，两条一样长，总量变成 <code>和＋差</code>，平分就是大数：
                  <code>大数＝(和＋差)÷2</code>。
                </p>
              </article>
              <article className="rule">
                <b>去差求小数</b>
                <p>
                  把大数去掉一个「差」，两条一样短，总量变成 <code>和−差</code>，平分就是小数：
                  <code>小数＝(和−差)÷2</code>。
                </p>
              </article>
              <article className="rule">
                <b>另一个数怎么求</b>
                <p>
                  先求出一个，另一个用 <code>和−已知</code> 或 <code>大数−差</code>
                  ，两条路都能验算。
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="section dark">
          <div className="wrap">
            <div className="head">
              <div className="num">02</div>
              <h2>拨动滑块，补齐条形</h2>
            </div>
            <SumDifferenceLab
              mode={lab.mode}
              view={lab.view}
              onModeChange={lab.setMode}
              onSumChange={lab.setSum}
              onDifferenceChange={lab.setDifference}
              onRandomize={lab.randomize}
            />
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="head">
              <div className="num">03</div>
              <h2>三道和差题，逐级加难</h2>
            </div>
            <QuizDeck
              questions={questions}
              variant="boost"
              scoreLabel="得分 "
              scoreHint="加差求大、减差求小，别弄反。"
              resetLabel="重新作答"
              showHints={false}
            />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          <span>拔高区 · 和差问题</span>
          <a href="sum-multiple-problems.html">下一页：和倍问题 →</a>
        </div>
      </footer>
    </>
  );
}
