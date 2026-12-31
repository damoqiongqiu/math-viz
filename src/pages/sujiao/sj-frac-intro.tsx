/**
 * 苏教版 · 分数的初步认识
 * 学习内容：分母表示整体平均分成几份，分子表示取了其中几份，只有每份同样大才能用分数准确描述。
 * 组件职责：渲染苏教版分数条实验台（滑杆切分份数、直接点格涂色），并挂载苏教版转换后的三关练习组件 QuizDeck。
 */
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import type { QuizQuestion } from "../../components/lesson/QuizDeck";
import { FractionStripLab } from "../../features/sujiao/fractions/FractionStripLab";
import { FRACTION_QUIZ } from "../../features/sujiao/fractions/fraction-strip-model";
import { useFractionStrip } from "../../features/sujiao/fractions/useFractionStrip";

const questions: readonly QuizQuestion[] = FRACTION_QUIZ.map(question => ({
  id: question.id,
  tag: question.level,
  question: question.prompt,
  support: question.helper,
  answers: question.answers,
  placeholder: question.placeholder,
  inputMode: question.inputMode,
  hint: question.hint,
  explanation: question.explanation
}));

export default function SujiaoFractionIntroductionLesson() {
  const fraction = useFractionStrip();

  return (
    <SujiaoCourseLessonLayout
      currentId="sj-frac-intro"
      grade="g3"
      kicker="三年级下册 · 分数的初步认识"
      title={
        <>
          分数，是把一个整体<em>平均分后取几份</em>
        </>
      }
      lead={"分母表示整体平均分成几份，\n分子表示取了其中几份。\n只有每一份同样大，才能用分数描述。"}
      stamp={
        <>
          分母看总份数
          <br />
          分子看取几份
        </>
      }
      footerMemory="分母表示平均分成几份，分子表示取了几份。"
      footerMeta="三年级下册 · 分数的初步认识"
    >
      <LessonSection
        number="01"
        headingId="lab-title"
        title="切一条可以改变份数的分数条"
        intro="先决定平均分成几份，再直接点击右侧小格涂色或取消。"
      >
        <FractionStripLab
          snapshot={fraction.snapshot}
          onDenominatorChange={fraction.setDenominator}
          onNumeratorChange={fraction.setNumerator}
          onToggleCell={fraction.toggleCell}
          onRandomize={fraction.randomize}
        />
      </LessonSection>

      <LessonSection
        number="02"
        headingId="quiz-title"
        title="三关：分清分子和分母"
        intro="先确认整体和平均分，再数涂色份数。"
        className="sujiao-quiz-section"
      >
        <QuizDeck questions={questions} />
      </LessonSection>
    </SujiaoCourseLessonLayout>
  );
}
