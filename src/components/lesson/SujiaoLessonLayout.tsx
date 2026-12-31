/**
 * 苏教版课程骨架组件：SujiaoLessonLayout（苏教版本课外壳）与 SujiaoCourseLessonLayout（记录学习进度并挂载底部上一课/下一课）。
 * 与 LessonLayout.tsx 完全独立：样式、返回目录、目录数据与学习进度都只面向苏教版。
 */
import { useEffect } from "react";
import type { ReactNode } from "react";
import { BulbOutlined } from "@ant-design/icons";
import { getCatalog } from "../../data/catalog";
import { lessonFromCatalogItem, rememberLesson } from "../../data/learning-progress";
import "../../static/site/assets/sujiao-lesson.css";
import "./SujiaoLessonLayout.css";
import { CoursePager } from "./CoursePager";
import { LessonHero, LessonSection } from "./LessonPrimitives";
import { MathHistorySection } from "./MathHistorySection";
import { UnitPracticeSection } from "./UnitPracticeSection";
import type { LessonGrade, LessonHeroProps } from "./LessonPrimitives";

export { LessonHero, LessonSection };
export type { LessonGrade, LessonHeroProps, LessonSectionProps } from "./LessonPrimitives";

export interface SujiaoLessonLayoutProps extends LessonHeroProps {
  readonly grade: LessonGrade;
  readonly children: ReactNode;
  readonly footerMemory: ReactNode;
  readonly footerMeta: ReactNode;
  readonly backHref?: string;
  /** 底部上一课/下一课导航（由 SujiaoCourseLessonLayout 注入）。 */
  readonly pager?: ReactNode;
  /** 当前页面 slug：有数学小史条目时在课程章节末尾渲染一屏历史背景。 */
  readonly pageId?: string;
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
  backHref = "catalog.html",
  pager,
  pageId
}: SujiaoLessonLayoutProps) {
  return (
    <div className={`lesson-shell sujiao-lesson-grade-${grade}`} data-grade={grade}>
      <a className="back-link" href={backHref}>
        ← 返回目录
      </a>
      <LessonHero kicker={kicker} title={title} lead={lead} stamp={stamp} />
      <main>
        {children}
        <MathHistorySection pageId={pageId ?? ""} />
        <UnitPracticeSection pageId={`sujiao/${pageId ?? ""}`} />
      </main>
      <footer className="lesson-footer">
        <span className="lesson-footer-memory">
          <BulbOutlined aria-hidden="true" />
          <b>一句话记住：</b>
          {footerMemory}
        </span>
        <span>{footerMeta}</span>
      </footer>
      {pager}
    </div>
  );
}

export interface SujiaoCourseLessonLayoutProps extends SujiaoLessonLayoutProps {
  /** 苏教版课程目录中当前页面的 id，用于记录学习进度与底部上一课/下一课导航。 */
  readonly currentId: string;
}

/** 苏教版整页骨架：记录学习进度，渲染本课外壳与底部上一课/下一课。 */
export function SujiaoCourseLessonLayout({ currentId, ...lesson }: SujiaoCourseLessonLayoutProps) {
  useEffect(() => {
    const item = getCatalog("sujiao").find(entry => entry.id === currentId);
    if (item) rememberLesson(lessonFromCatalogItem(item));
  }, [currentId]);

  return (
    <SujiaoLessonLayout
      {...lesson}
      pageId={currentId}
      pager={<CoursePager edition="sujiao" currentId={currentId} />}
    />
  );
}
