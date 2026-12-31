/**
 * 苏教版 · 简单的数量关系（一）
 * 学习内容：求和就是把两部分合起来，求剩余就是从总数里拿走一部分，比多少就是先把同样多的部分对齐再比多出的部分。
 * 组件职责：渲染苏教版数位积木实验台（按数位逐个合入、拿走），在积木变化里看求和、求剩余与比多少，并挂载苏教版三关练习组件 QuizDeck。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { PlaceValueBlocksLab } from "../../features/sujiao/place-value/PlaceValueBlocksLab";
import { PLACE_VALUE_BLOCKS_QUIZ } from "../../features/sujiao/place-value/place-value-blocks-model";

export default function SujiaoSimpleQuantityRelationLesson() {
  return (
    <SujiaoCourseLessonLayout
      currentId="sj-addsub-100-2"
      grade="g1"
      kicker="一年级下册 · 简单的数量关系（一）"
      title="简单的数量关系：求和、求剩余、比多少"
      lead={"求和就是把两部分合起来；\n求剩余就是从总数里拿走一部分；\n比多少就是先把同样多的部分对齐，\n再比多出的部分。"}
      stamp={
        <>
          求和合起
          <br />
          求余拿走
        </>
      }
      footerMemory="求和用加法，求剩余用减法，比多少先对齐同样多。"
      footerMeta="一年级下册 · 简单的数量关系（一）"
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
