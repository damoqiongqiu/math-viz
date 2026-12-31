/**
 * 人教版 · 11～20各数的认识
 * 学习内容：满十根小棒捆成一捆，十几 = 1 个十和几个一，认识 11～20 各数的组成与读法。
 * 主要功能：渲染捆十实验台（滑杆、加减、点散棒/虚线位改变总数，20 可拆捆）与三关练习。
 */
import { CourseLessonLayout, LessonSection } from "../../components/lesson/LessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import { LooseSticksLab } from "../../features/place-value/LooseSticksLab";
import { LOOSE_STICKS_QUIZ } from "../../features/place-value/loose-sticks-model";

export default function NumbersElevenToTwentyLesson() {
  return (
    <CourseLessonLayout
      currentId="num-11to20"
      grade="g1"
      kicker="一年级上册 · 11～20各数的认识"
      title={
        <>
          满十根，<em>捆一捆</em>
        </>
      }
      lead={"十根散小棒捆成一捆，\n就是“一个十”。\n十几不是一个十的长串零散数，\n而是一个十和几个一。"}
      stamp={
        <>
          十位在左
          <br />
          个位在右
        </>
      }
      footerMemory="十几就是 1 个十和几个一。"
      footerMeta="一年级上册 · 11～20各数"
    >
      <LessonSection
        number="01"
        headingId="lab-title"
        title="改变小棒数，看十位和个位"
        intro="从 11 拨到 20。每凑满十根，散棒就捆成一捆，数位卡也跟着变化。"
      >
        <LooseSticksLab />
      </LessonSection>

      <LessonSection
        number="02"
        headingId="quiz-title"
        title="三关，把“十”和“一”对上"
        intro="看小棒、听组成、再处理最容易出错的 20。"
      >
        <QuizDeck questions={LOOSE_STICKS_QUIZ} />
      </LessonSection>
    </CourseLessonLayout>
  );
}
