/**
 * 课程页基础组件：LessonHero（课头）与 LessonSection（章节标题），
 * 由人教版（LessonLayout.tsx）与苏教版（SujiaoLessonLayout.tsx）两套课程骨架各自引用。
 */
import type { ReactNode } from "react";

export type LessonGrade = "g1" | "g2" | "g3" | "g4" | "g5" | "g6";

export interface LessonHeroProps {
  readonly kicker: string;
  readonly title: ReactNode;
  readonly lead: string;
  readonly stamp?: ReactNode;
}

export function LessonHero({ kicker, title, lead, stamp }: LessonHeroProps) {
  return (
    <header className="lesson-hero reveal">
      <div>
        <p className="lesson-kicker">{kicker}</p>
        <h1>{title}</h1>
        <p className="lesson-lead">{lead}</p>
      </div>
      {stamp ? <div className="lesson-stamp">{stamp}</div> : null}
    </header>
  );
}

export interface LessonSectionProps {
  readonly number: string;
  readonly title: string;
  readonly intro?: string;
  readonly headingId?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

export function LessonSection({
  number,
  title,
  intro,
  headingId,
  className = "",
  children
}: LessonSectionProps) {
  return (
    <section className={`lesson-section reveal ${className}`.trim()} aria-labelledby={headingId}>
      <div className="section-heading">
        <div className="section-number">{number}</div>
        <div>
          <h2 id={headingId}>{title}</h2>
          {intro ? <p>{intro}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}
