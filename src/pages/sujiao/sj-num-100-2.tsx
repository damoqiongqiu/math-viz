/**
 * 苏教版 · 50有多大
 * 学习内容：50 有多大：抓一把、估一估、数一数、比一比——50 是 5 个十，在百数表里站在第 5 行的末尾。
 * 组件职责：渲染苏教版“十捆与散棒”和“百数表”两种画面，在小棒与百数表里比较 50 和其他数，并挂载苏教版三关练习组件 QuizDeck。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { SticksAndHundredLab } from "../../features/sujiao/place-value/SticksAndHundredLab";
import { HUNDRED_LAB_QUIZ } from "../../features/sujiao/place-value/number-to-100-model";

export default function SujiaoHowBigIsFiftyLesson() {
  return (
    <SujiaoCourseLessonLayout
      currentId="sj-num-100-2"
      grade="g1"
      kicker="一年级下册 · ☆ 50有多大"
      title="50 有多大：抓一把，数一数，比一比"
      lead={"抓一把小棒先估一估，\n再十根一捆数清楚。\n50 就是 5 个十，\n在百数表里它站在第 5 行的末尾。"}
      stamp={
        <>
          先估一估
          <br />
          再数一数
        </>
      }
      footerMemory="5 个十是 50；几十几是几个十和几个一。"
      footerMeta="一年级下册 · ☆ 50有多大"
    >
      <LessonSection
        number="01"
        headingId="lab-title"
        title="抓一把，估一估，再数一数"
        intro="先用小棒数出几十几，再到百数表里看它和前后、上下数字的关系。"
      >
        <SticksAndHundredLab />
      </LessonSection>

      <LessonSection
        number="02"
        headingId="quiz-title"
        title="三关：数一数、比一比"
        intro="先看数位，再倒着写数，最后沿百数表向下走。"
      >
        <QuizDeck questions={HUNDRED_LAB_QUIZ} />
      </LessonSection>
    </SujiaoCourseLessonLayout>
  );
}
