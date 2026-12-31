/**
 * 苏教版 · 0~5的认识和加减法
 * 学习内容：数字表示数量，一个也没有就用 0 表示；加法是把两部分合起来，减法是从总数里拿走一部分。
 * 组件职责：渲染苏教版五格阵摆数与圆点合起/拿走实验台，并挂载苏教版三关练习组件 QuizDeck。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { FiveFrameLab } from "../../features/sujiao/counting/FiveFrameLab";
import { FIVE_FRAME_QUIZ } from "../../features/sujiao/counting/five-frame-model";

export default function SujiaoNumbersZeroToFiveLesson() {
  return (
    <SujiaoCourseLessonLayout
      currentId="sj-num-1to5"
      grade="g1"
      kicker="一年级上册 · 0~5的认识和加减法"
      title={
        <>
          几个东西，<em>就写几</em>
        </>
      }
      lead={"数字表示数量，\n一个也没有就写 0。\n加法把两部分合起来，\n减法从总数里拿走一部分，剩下的就是答案。"}
      stamp={
        <>
          加是合起
          <br />
          减是拿走
        </>
      }
      footerMemory="数字表示数量；加是合起来，减是拿走。"
      footerMeta="一年级上册 · 0~5的认识和加减法"
    >
      <LessonSection
        number="01"
        headingId="lab-title"
        title="先对应数量，再合起或拿走"
        intro="在数量卡和加减操作之间切换，每一步都不超过 5。"
      >
        <FiveFrameLab />
      </LessonSection>

      <LessonSection
        number="02"
        headingId="quiz-title"
        title="三关：认数、合起、拿走"
        intro="把三种意思分清楚，就掌握了 0～5 的地基。"
      >
        <QuizDeck questions={FIVE_FRAME_QUIZ} />
      </LessonSection>
    </SujiaoCourseLessonLayout>
  );
}
