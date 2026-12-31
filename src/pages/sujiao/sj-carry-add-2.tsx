/**
 * 苏教版 · 进位加法（9加几、7/8加几）
 * 学习内容：9 加几、7 加几、8 加几：看大数差几到 10，就从小数里分出几，先凑成 10 再加剩下的数。
 * 组件职责：渲染苏教版凑十工作台（左右两个十格框，点橙色圆片移进左框凑满十、可退回、可切换三步）与三关练习。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { MakeTenLab } from "../../features/sujiao/ten-strategy/MakeTenLab";
import { MAKE_TEN_QUIZ } from "../../features/sujiao/ten-strategy/make-ten-model";

export default function SujiaoCarryAdditionLesson() {
  return (
    <SujiaoCourseLessonLayout
      currentId="sj-carry-add-2"
      grade="g1"
      kicker="一年级下册 · 进位加法和退位减法"
      title="进位加法：把 9 凑成 10 再加"
      lead={"9 加几、8 加几、7 加几：\n看大数差几到 10，就从小数里分出几，\n先凑成 10，再加剩下的数。"}
      stamp={
        <>
          看大数
          <br />
          拆小数
        </>
      }
      footerMemory="看大数差几到十，就从小数里分出几。"
      footerMeta="一年级下册 · 进位加法和退位减法"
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
