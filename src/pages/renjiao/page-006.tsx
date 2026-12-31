/**
 * 人教版 · 6～10的认识和加减法
 * 学习内容：用十格阵认识 6～10，看见“5 和几”以及“还差几到 10”，并进行 10 以内加减。
 * 主要功能：渲染十格阵点格放入/拿走圆片的实验台与三关练习。
 */
import { CourseLessonLayout, LessonSection } from "../../components/lesson/LessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { TenFrameLab } from "../../features/counting/TenFrameLab";
import { TEN_FRAME_QUIZ } from "../../features/counting/ten-frame-model";

export default function NumbersSixToTenLesson() {
  return (
    <CourseLessonLayout
      currentId="num-6to10"
      grade="g1"
      kicker="一年级上册 · 6～10的认识和加减法"
      title={
        <>
          先看满五格，<em>再看多几个</em>
        </>
      }
      lead={"十格阵把 6～10 摆得整整齐齐：\n第一排先放 5 个，第二排多几个，\n就能一眼看出“5 和几”\n以及“还差几到 10”。"}
      stamp={
        <>
          满五再数
          <br />
          空格补十
        </>
      }
      footerMemory="先看 5 和几，再看还差几到 10。"
      footerMeta="一年级上册 · 6～10"
    >
      <LessonSection
        number="01"
        headingId="lab-title"
        title="拨一个数，十格阵马上变化"
        intro="蓝色先填满 5 格，橙色表示比 5 多出的部分，空格表示还差多少到 10。"
      >
        <TenFrameLab />
      </LessonSection>

      <LessonSection
        number="02"
        headingId="quiz-title"
        title="三关：看五、合起、拿走"
        intro="十格阵不只认数，也能直接看见 10 以内的加减。"
      >
        <QuizDeck questions={TEN_FRAME_QUIZ} />
      </LessonSection>
    </CourseLessonLayout>
  );
}
