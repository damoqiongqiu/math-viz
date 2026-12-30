/**
 * 苏教版课程骨架组件：SujiaoLessonLayout（苏教版本课外壳）与 SujiaoCourseLessonLayout（苏教版侧栏 + 本课外壳）。
 * 与 LessonLayout.tsx 完全独立：样式、返回目录、目录数据与学习进度都只面向苏教版。
 */
import { useEffect } from "react";
import type { ReactNode } from "react";
import { BulbOutlined } from "@ant-design/icons";
import { getCatalog } from "../../data/catalog";
import { lessonFromCatalogItem, rememberLesson } from "../../data/learning-progress";
import "../../static/site/assets/sujiao-lesson.css";
import "./SujiaoLessonLayout.css";
import { CourseSidebar } from "./CourseSidebar";
import { LessonHero, LessonSection } from "./LessonPrimitives";
import type { LessonGrade, LessonHeroProps } from "./LessonPrimitives";

export { LessonHero, LessonSection };
export type { LessonGrade, LessonHeroProps, LessonSectionProps } from "./LessonPrimitives";

export interface SujiaoLessonLayoutProps extends LessonHeroProps {
  readonly grade: LessonGrade;
  readonly children: ReactNode;
  readonly footerMemory: ReactNode;
  readonly footerMeta: ReactNode;
  readonly backHref?: string;
}

export function SujiaoLessonLayout({
  grade,
  kicker,
  title,
  lead,
  stamp,
  children,
  footerMemory,
  footerMeta,
  backHref = "../index.html#/sujiao"
}: SujiaoLessonLayoutProps) {
  return (
    <div className={`lesson-shell sujiao-lesson-grade-${grade}`} data-grade={grade}>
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

export interface SujiaoCourseLessonLayoutProps extends SujiaoLessonLayoutProps {
  /** 苏教版课程目录中当前页面的 id，用于侧栏定位、上一课/下一课与学习进度记录。 */
  readonly currentId: string;
}

/** 苏教版整页骨架：苏教版课程侧栏 + 本课外壳。 */
export function SujiaoCourseLessonLayout({ currentId, ...lesson }: SujiaoCourseLessonLayoutProps) {
  useEffect(() => {
    const item = getCatalog("sujiao").find(entry => entry.id === currentId);
    if (item) rememberLesson(lessonFromCatalogItem(item));
  }, [currentId]);

  return (
    <div className="course-layout">
      <CourseSidebar currentId={currentId} edition="sujiao" />
      <div className="course-layout-main">
        <SujiaoLessonLayout {...lesson} />
      </div>
    </div>
  );
}
