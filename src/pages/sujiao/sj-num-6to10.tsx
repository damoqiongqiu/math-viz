/**
 * 苏教版 · 6~9的认识和加减法
 * 学习内容：用十格阵认识 6～9，看见“5 和几”以及“还差几到 10”，并进行 10 以内加减。
 * 组件职责：渲染苏教版十格阵点格放入/拿走圆片的实验台，并挂载苏教版三关练习组件 QuizDeck。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { TenFrameLab } from "../../features/sujiao/counting/TenFrameLab";
import { TEN_FRAME_QUIZ } from "../../features/sujiao/counting/ten-frame-model";

export default function SujiaoNumbersSixToNineLesson() {
  return (
    <SujiaoCourseLessonLayout
      currentId="sj-num-6to10"
      grade="g1"
      kicker="一年级上册 · 6~9的认识和加减法"
      title={
        <>
          先看满五格，<em>再看多几个</em>
        </>
      }
      lead={"十格阵把 6～9 摆得整整齐齐：\n第一排先放 5 个，第二排多几个，\n就能一眼看出“5 和几”\n以及“还差几到 10”。"}
      stamp={
        <>
          满五再数
          <br />
          空格补十
        </>
      }
      footerMemory="先看 5 和几，再看还差几到 10。"
      footerMeta="一年级上册 · 6~9的认识和加减法"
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
    </SujiaoCourseLessonLayout>
  );
}
