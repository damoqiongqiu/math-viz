/**
 * 苏教版 · 好玩的“抢10”
 * 学习内容：在“抢10”游戏里练习凑十，发现先手必胜的小秘密：每次把 10 留给对方就赢了。
 * 组件职责：渲染苏教版凑十工作台（左右两个十格框，点橙色圆片移进左框凑满十、可退回、可切换三步）与三关练习。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { MakeTenLab } from "../../features/sujiao/ten-strategy/MakeTenLab";
import { MAKE_TEN_QUIZ } from "../../features/sujiao/ten-strategy/make-ten-model";

export default function SujiaoMakeTenGameLesson() {
  return (
    <SujiaoCourseLessonLayout
      currentId="sj-carry-add"
      grade="g1"
      kicker="一年级上册 · ☆ 好玩的“抢10”"
      title="玩“抢10”：怎样凑出 10"
      lead={"在“抢 10”游戏里练习凑十：\n大数还差几到 10，就从小数里分出几，\n先凑满一个十，再加剩下的数。"}
      stamp={
        <>
          看大数
          <br />
          拆小数
        </>
      }
      footerMemory="看大数差几到十，就从小数里分出几。"
      footerMeta="一年级上册 · ☆ 好玩的“抢10”"
    >
      <LessonSection
        number="01"
        headingId="lab-title"
        title="把橙色圆片借过去，凑满第一框"
        intro="按三步看：原题、分出几、十加剩下。"
      >
        <MakeTenLab />
      </LessonSection>

      <LessonSection
        number="02"
        headingId="quiz-title"
        title="三关，每次都先凑十"
        intro="先写得数，提示只帮你找到“还差几”。"
      >
        <QuizDeck questions={MAKE_TEN_QUIZ} />
      </LessonSection>
    </SujiaoCourseLessonLayout>
  );
}
