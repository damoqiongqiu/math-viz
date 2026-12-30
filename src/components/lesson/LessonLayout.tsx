/**
 * 普通区课程骨架组件：LessonHero（课头）、LessonSection（章节标题）、OrdinaryLessonLayout（本课外壳）与 CourseLessonLayout（课程侧栏 + 本课外壳）。
 */
import { useEffect } from "react";
import type { ReactNode } from "react";
import { BulbOutlined } from "@ant-design/icons";
import { catalog } from "../../data/catalog";
import { lessonFromCatalogItem, rememberLesson } from "../../data/learning-progress";
import "../../static/site/assets/ordinary-lesson.css";
import "./LessonLayout.css";
import { CourseSidebar } from "./CourseSidebar";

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

export interface OrdinaryLessonLayoutProps extends LessonHeroProps {
  readonly grade: LessonGrade;
  readonly children: ReactNode;
  readonly footerMemory: ReactNode;
  readonly footerMeta: ReactNode;
  readonly backHref?: string;
}

export function OrdinaryLessonLayout({
  grade,
  kicker,
  title,
  lead,
  stamp,
  children,
  footerMemory,
  footerMeta,
  backHref = "../catalog.html"
}: OrdinaryLessonLayoutProps) {
  return (
    <div
      className={`lesson-shell ordinary-lesson-grade-${grade}`}
      data-grade={grade}
    >
      <a className="back-link" href={backHref}>
        ← 返回目录
      </a>
      <LessonHero kicker={kicker} title={title} lead={lead} stamp={stamp} />
      <main>{children}</main>
      <footer className="lesson-footer">
        <span className="lesson-footer-memory">
          <BulbOutlined aria-hidden="true" />
          <b>一句话记住：</b>
          {footerMemory}
        </span>
        <span>{footerMeta}</span>
      </footer>
    </div>
  );
}

export interface CourseLessonLayoutProps extends OrdinaryLessonLayoutProps {
  /** 课程目录中当前页面的 id，用于侧栏定位与上一课/下一课。 */
  readonly currentId: string;
}

/** 普通区整页骨架：课程侧栏 + 本课外壳。 */
export function CourseLessonLayout({ currentId, ...lesson }: CourseLessonLayoutProps) {
  useEffect(() => {
    const item = catalog.find(entry => entry.id === currentId);
    if (item) rememberLesson(lessonFromCatalogItem(item));
  }, [currentId]);

  return (
    <div className="course-layout">
      <CourseSidebar currentId={currentId} />
      <div className="course-layout-main">
        <OrdinaryLessonLayout {...lesson} />
      </div>
    </div>
  );
}
