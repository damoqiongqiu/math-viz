/**
 * 苏教版 · 两位数加、减整十数和一位数
 * 学习内容：没有进位和退位时，十位积木只和十位积木算，个位圆点只和个位圆点算，最后把两部分合起来。
 * 组件职责：渲染苏教版数位积木实验台（不进位加法 / 不退位减法按数位逐个合入、拿走），并挂载苏教版三关练习组件 QuizDeck。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { PlaceValueBlocksLab } from "../../features/sujiao/place-value/PlaceValueBlocksLab";
import { PLACE_VALUE_BLOCKS_QUIZ } from "../../features/sujiao/place-value/place-value-blocks-model";

export default function SujiaoAddSubTensAndOnesLesson() {
  return (
    <SujiaoCourseLessonLayout
      currentId="sj-addsub-100"
      grade="g1"
      kicker="一年级下册 · 两位数加、减整十数和一位数"
      title={
        <>
          个位找个位，<em>十位找十位</em>
        </>
      }
      lead={"没有进位和退位时：\n十位积木只和十位积木计算，\n个位圆点只和个位圆点计算，\n最后把两部分合起来。"}
      stamp={
        <>
          相同数位
          <br />
          分别计算
        </>
      }
      footerMemory="个位和个位算，十位和十位算。"
      footerMeta="一年级下册 · 两位数加、减整十数和一位数"
    >
      <LessonSection
        number="01"
        headingId="lab-title"
        title="把两个数拆进十位箱和个位箱"
        intro="切换加法或减法，再换一组不需要进位、退位的数字。"
      >
        <PlaceValueBlocksLab />
      </LessonSection>

      <LessonSection
        number="02"
        headingId="quiz-title"
        title="三关：先对齐，再分别算"
        intro="这些题都不需要进位或退位。"
      >
        <QuizDeck questions={PLACE_VALUE_BLOCKS_QUIZ} />
      </LessonSection>
    </SujiaoCourseLessonLayout>
  );
}
