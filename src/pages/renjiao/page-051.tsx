/**
 * 人教版 · 破十法（20以内退位减法）
 * 学习内容：十几拆成 10 和几，先用完整的 10 去减，再把原来零散的几个加回来。
 * 主要功能：渲染破十工作台（左框完整的 10 逐枚拿走、点灰圆片放回，右框显示原来的个位）与三关练习。
 */
import { CourseLessonLayout, LessonSection } from "../../components/lesson/LessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { BreakTenLab } from "../../features/ten-strategy/BreakTenLab";
import { BREAK_TEN_QUIZ } from "../../features/ten-strategy/break-ten-model";

export default function BreakTenLesson() {
  return (
    <CourseLessonLayout
      currentId="sub-borrow"
      grade="g1"
      kicker="一年级下册 · 20以内退位减法"
      title={
        <>
          个位不够减，<em>拆开那个十</em>
        </>
      }
      lead={"十几可以看成“10 和几”。\n先用完整的 10 去减，\n再把原来零散的几个加回来。"}
      stamp={
        <>
          先算十减
          <br />
          再加个位
        </>
      }
      footerMemory="十几拆成 10 和几，十先减，再加回个位。"
      footerMeta="一年级下册 · 破十法"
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
    </CourseLessonLayout>
  );
}
