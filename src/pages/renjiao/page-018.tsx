/**
 * 人教版 · 凑十法（20以内进位加法）
 * 学习内容：看大数差几到十，就从小数里分出几，先凑成 10 再加剩下的数。
 * 主要功能：渲染凑十工作台（左右两个十格框，点右框橙色圆片移进左框凑满十、可退回、可切换三步）与三关练习。
 */
import { CourseLessonLayout, LessonSection } from "../../components/lesson/LessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { MakeTenLab } from "../../features/ten-strategy/MakeTenLab";
import { MAKE_TEN_QUIZ } from "../../features/ten-strategy/make-ten-model";

export default function MakeTenLesson() {
  return (
    <CourseLessonLayout
      currentId="carry-add"
      grade="g1"
      kicker="一年级上册 · 20以内进位加法"
      title={
        <>
          先把一边，<em>凑满十</em>
        </>
      }
      lead={"大数还差几到 10，\n就从小数里分出几。\n先得到一个完整的十，再加剩下的，\n进位加法就变简单了。"}
      stamp={
        <>
          看大数
          <br />
          拆小数
        </>
      }
      footerMemory="看大数差几到十，就从小数里分出几。"
      footerMeta="一年级上册 · 凑十法"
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
    </CourseLessonLayout>
  );
}
