/**
 * 人教版 · 1～5的认识和加减法
 * 学习内容：数字表示数量，加法是把两部分合起来，减法是从总数里拿走一部分。
 * 主要功能：渲染五格阵摆数与圆点合起/拿走实验台，并配三关练习。
 */
import { CourseLessonLayout, LessonSection } from "../../components/lesson/LessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { FiveFrameLab } from "../../features/counting/FiveFrameLab";
import { FIVE_FRAME_QUIZ } from "../../features/counting/five-frame-model";

export default function NumbersOneToFiveLesson() {
  return (
    <CourseLessonLayout
      currentId="num-1to5"
      grade="g1"
      kicker="一年级上册 · 1～5的认识和加减法"
      title={
        <>
          几个东西，<em>就写几</em>
        </>
      }
      lead={"数字表示数量。\n加法把两部分合起来；\n减法从总数里拿走一部分，\n剩下的就是答案。"}
      stamp={
        <>
          加是合起
          <br />
          减是拿走
        </>
      }
      footerMemory="数字表示数量；加是合起来，减是拿走。"
      footerMeta="一年级上册 · 1～5"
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
        intro="把三种意思分清楚，就掌握了 1～5 的地基。"
      >
        <QuizDeck questions={FIVE_FRAME_QUIZ} />
      </LessonSection>
    </CourseLessonLayout>
  );
}
