/**
 * 苏教版 · 两位数加、减两位数
 * 学习内容：100以内进位加法与退位减法的竖式，数位对齐、从个位算起，满十进一、不够减就退一。
 * 组件职责：渲染苏教版竖式工作台（对齐、个位、十位三步推进，直接点“算个位 / 算十位”），并挂载苏教版三关练习组件 QuizDeck。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { VerticalColumnsLab } from "../../features/sujiao/place-value/VerticalColumnsLab";
import { VERTICAL_COLUMNS_QUIZ } from "../../features/sujiao/place-value/vertical-columns-model";

export default function SujiaoAddSubTwoDigitLesson() {
  return (
    <SujiaoCourseLessonLayout
      currentId="sj-addsub-100b"
      grade="g2"
      kicker="二年级上册 · 两位数加、减两位数"
      title={
        <>
          个位满十就进，<em>不够减就退</em>
        </>
      }
      lead={"竖式先对齐数位，从个位算起。\n加法个位满十，向十位进 1；\n减法个位不够，从十位退 1，\n换成 10 个一。"}
      stamp={
        <>
          个位先算
          <br />
          进一退一
        </>
      }
      footerMemory="竖式数位对齐，从个位算；满十进一，不够减就退一。"
      footerMeta="二年级上册 · 两位数加、减两位数"
    >
      <LessonSection
        number="01"
        headingId="lab-title"
        title="竖式里看见进位与退位"
        intro="切换两类题，再按三步观察数位对齐、个位变化和最后结果。"
      >
        <VerticalColumnsLab />
      </LessonSection>

      <LessonSection
        number="02"
        headingId="quiz-title"
        title="三关：进位和退位交替练"
        intro="先判断个位会发生什么，再写最后得数。"
      >
        <QuizDeck questions={VERTICAL_COLUMNS_QUIZ} />
      </LessonSection>
    </SujiaoCourseLessonLayout>
  );
}
