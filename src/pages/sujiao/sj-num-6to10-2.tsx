/**
 * 苏教版 · 10的认识和加减法
 * 学习内容：认识 10：数一数、分一分、算一算——两个 5 合起来是 10，10 可以分成几和几。
 * 组件职责：渲染苏教版十格阵变化实验台，把 10 的分与合、加与减摆在格子里，并挂载苏教版三关练习组件 QuizDeck。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { TenFrameLab } from "../../features/sujiao/counting/TenFrameLab";
import { TEN_FRAME_QUIZ } from "../../features/sujiao/counting/ten-frame-model";

export default function SujiaoNumberTenLesson() {
  return (
    <SujiaoCourseLessonLayout
      currentId="sj-num-6to10-2"
      grade="g1"
      kicker="一年级上册 · 10的认识和加减法"
      title="认识 10：数一数、分一分、算一算"
      lead={"10 个圆片排成两排：\n一排 5 个，两排 10 个。\n数一数、分一分、算一算，\n10 的分与合一眼就能看清。"}
      stamp={
        <>
          两个五
          <br />
          合起来是十
        </>
      }
      footerMemory="5 和 5 合起来是 10；10 可以分成几和几。"
      footerMeta="一年级上册 · 10的认识和加减法"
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
        title="三关：数一数、分一分、算一算"
        intro="十格阵不只认数，也能直接看见 10 的分与合、加与减。"
      >
        <QuizDeck questions={TEN_FRAME_QUIZ} />
      </LessonSection>
    </SujiaoCourseLessonLayout>
  );
}
