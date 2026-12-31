/**
 * 苏教版 · 退位减法（十几减9、十几减7/8）
 * 学习内容：十几拆成 10 和几，先用完整的 10 去减，再把原来零散的几个加回来。
 * 组件职责：渲染苏教版破十工作台（左框完整的 10 逐枚拿走、点灰圆片放回，右框显示原来的个位）与三关练习。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { BreakTenLab } from "../../features/sujiao/ten-strategy/BreakTenLab";
import { BREAK_TEN_QUIZ } from "../../features/sujiao/ten-strategy/break-ten-model";

export default function SujiaoBorrowSubtractionLesson() {
  return (
    <SujiaoCourseLessonLayout
      currentId="sj-sub-borrow"
      grade="g1"
      kicker="一年级下册 · 进位加法和退位减法"
      title="退位减法：先从 10 里减，再合并剩下"
      lead={"十几减 9、十几减 8、十几减 7：\n个位不够减，就把十几拆成 10 和几。\n先用 10 减，再把零散的几加回来。"}
      stamp={
        <>
          先算十减
          <br />
          再加个位
        </>
      }
      footerMemory="十几拆成 10 和几，十先减，再加回个位。"
      footerMeta="一年级下册 · 进位加法和退位减法"
    >
      <LessonSection
        number="01"
        headingId="lab-title"
        title="从完整的十里拿走，再合并剩下的"
        intro="按三步看：拆成 10 和几、从 10 里减、加回零散部分。"
      >
        <BreakTenLab />
      </LessonSection>

      <LessonSection
        number="02"
        headingId="quiz-title"
        title="三关：十先减，再加回"
        intro="每题都可以写成“10－减数＋个位”。"
      >
        <QuizDeck questions={BREAK_TEN_QUIZ} />
      </LessonSection>
    </SujiaoCourseLessonLayout>
  );
}
