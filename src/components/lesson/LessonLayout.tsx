/**
 * 人教版课程骨架组件：RenjiaoLessonLayout（本课外壳）与 CourseLessonLayout（课程侧栏 + 本课外壳）。
 * 课头与章节标题基础组件由 LessonPrimitives.tsx 提供，苏教版使用独立的 SujiaoLessonLayout.tsx。
 */
import { useEffect } from "react";
import type { ReactNode } from "react";
import { BulbOutlined } from "@ant-design/icons";
import { getCatalog } from "../../data/catalog";
import { lessonFromCatalogItem, rememberLesson } from "../../data/learning-progress";
import "../../static/site/assets/renjiao-lesson.css";
import "./LessonLayout.css";
import { CourseSidebar } from "./CourseSidebar";
import { LessonHero, LessonSection } from "./LessonPrimitives";
import type { LessonGrade, LessonHeroProps } from "./LessonPrimitives";

export { LessonHero, LessonSection };
export type { LessonGrade, LessonHeroProps, LessonSectionProps } from "./LessonPrimitives";

export interface RenjiaoLessonLayoutProps extends LessonHeroProps {
  readonly grade: LessonGrade;
  readonly children: ReactNode;
  readonly footerMemory: ReactNode;
  readonly footerMeta: ReactNode;
  readonly backHref?: string;
}

export function RenjiaoLessonLayout({
  grade,
  kicker,
  title,
  lead,
  stamp,
  children,
  footerMemory,
  footerMeta,
  backHref = "../index.html"
}: RenjiaoLessonLayoutProps) {
  return (
    <div className={`lesson-shell renjiao-lesson-grade-${grade}`} data-grade={grade}>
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

export interface CourseLessonLayoutProps extends RenjiaoLessonLayoutProps {
  /** 人教版课程目录中当前页面的 id，用于侧栏定位、上一课/下一课与学习进度记录。 */
  readonly currentId: string;
}

/** 人教版整页骨架：课程侧栏 + 本课外壳。 */
export function CourseLessonLayout({ currentId, ...lesson }: CourseLessonLayoutProps) {
  useEffect(() => {
    const item = getCatalog("renjiao").find(entry => entry.id === currentId);
    if (item) rememberLesson(lessonFromCatalogItem(item));
  }, [currentId]);

  return (
    <div className="course-layout">
      <CourseSidebar currentId={currentId} edition="renjiao" />
      <div className="course-layout-main">
        <RenjiaoLessonLayout {...lesson} />
      </div>
    </div>
  );
}
