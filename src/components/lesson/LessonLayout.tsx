/**
 * 人教版课程骨架组件：RenjiaoLessonLayout（本课外壳）与 CourseLessonLayout（记录学习进度并挂载底部上一课/下一课）。
 * 课头与章节标题基础组件由 LessonPrimitives.tsx 提供，苏教版使用独立的 SujiaoLessonLayout.tsx。
 */
import { useEffect } from "react";
import type { ReactNode } from "react";
import { BulbOutlined } from "@ant-design/icons";
import { getCatalog } from "../../data/catalog";
import { lessonFromCatalogItem, rememberLesson } from "../../data/learning-progress";
import "../../static/site/assets/renjiao-lesson.css";
import "./LessonLayout.css";
import { CoursePager } from "./CoursePager";
import { LessonHero, LessonSection } from "./LessonPrimitives";
import { MathHistorySection } from "./MathHistorySection";
import { UnitPracticeSection } from "./UnitPracticeSection";
import type { LessonGrade, LessonHeroProps } from "./LessonPrimitives";

export { LessonHero, LessonSection };
export type { LessonGrade, LessonHeroProps, LessonSectionProps } from "./LessonPrimitives";

export interface RenjiaoLessonLayoutProps extends LessonHeroProps {
  readonly grade: LessonGrade;
  readonly children: ReactNode;
  readonly footerMemory: ReactNode;
  readonly footerMeta: ReactNode;
  readonly backHref?: string;
  /** 底部上一课/下一课导航（由 CourseLessonLayout 注入）。 */
  readonly pager?: ReactNode;
  /** 当前页面 slug：有数学小史条目时在课程章节末尾渲染一屏历史背景。 */
  readonly pageId?: string;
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
  backHref = "catalog.html",
  pager,
  pageId
}: RenjiaoLessonLayoutProps) {
  return (
    <div className={`lesson-shell renjiao-lesson-grade-${grade}`} data-grade={grade}>
      <a className="back-link" href={backHref}>
        ← 返回目录
      </a>
      <LessonHero kicker={kicker} title={title} lead={lead} stamp={stamp} />
      <main>
        {children}
        <MathHistorySection pageId={pageId ?? ""} />
        <UnitPracticeSection pageId={`renjiao/${pageId ?? ""}`} />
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

export interface CourseLessonLayoutProps extends RenjiaoLessonLayoutProps {
  /** 人教版课程目录中当前页面的 id，用于记录学习进度与底部上一课/下一课导航。 */
  readonly currentId: string;
}

/** 人教版整页骨架：记录学习进度，渲染本课外壳与底部上一课/下一课。 */
export function CourseLessonLayout({ currentId, ...lesson }: CourseLessonLayoutProps) {
  useEffect(() => {
    const item = getCatalog("renjiao").find(entry => entry.id === currentId);
    if (item) rememberLesson(lessonFromCatalogItem(item));
  }, [currentId]);

  return (
    <RenjiaoLessonLayout
      {...lesson}
      pageId={currentId}
      pager={<CoursePager edition="renjiao" currentId={currentId} />}
    />
  );
}
