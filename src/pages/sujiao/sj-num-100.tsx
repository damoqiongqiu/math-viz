/**
 * 苏教版 · 认识20~99
 * 学习内容：几十几的组成（几个十和几个一），以及百数表中左右相邻相差 1、上下相邻相差 10 的规律。
 * 组件职责：渲染苏教版“十捆与散棒”和“百数表”两种可切换画面，并挂载苏教版三关练习组件 QuizDeck。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { SticksAndHundredLab } from "../../features/sujiao/place-value/SticksAndHundredLab";
import { HUNDRED_LAB_QUIZ } from "../../features/sujiao/place-value/number-to-100-model";

export default function SujiaoNumbersTwentyToNinetyNineLesson() {
  return (
    <SujiaoCourseLessonLayout
      currentId="sj-num-100"
      grade="g1"
      kicker="一年级下册 · 认识20~99"
      title={
        <>
          先数几个十，<em>再数几个一</em>
        </>
      }
      lead={"几十几可以拆成成捆的小棒和零散的小棒。\n放进百数表后，\n向右走一格加 1，向下走一格加 10。"}
      stamp={
        <>
          十位看捆
          <br />
          个位看根
        </>
      }
      footerMemory="几十几是几个十和几个一；百数表向下加 10。"
      footerMeta="一年级下册 · 认识20~99"
    >
      <LessonSection
        number="01"
        headingId="lab-title"
        title="同一个数，用两种画面看"
        intro="先用小棒看组成，再到百数表里看它和前后、上下数字的关系。"
      >
        <SticksAndHundredLab />
      </LessonSection>

      <LessonSection
        number="02"
        headingId="quiz-title"
        title="三关，从组成走进百数表"
        intro="先看数位，再倒着写数，最后沿百数表向下走。"
      >
        <QuizDeck questions={HUNDRED_LAB_QUIZ} />
      </LessonSection>
    </SujiaoCourseLessonLayout>
  );
}
