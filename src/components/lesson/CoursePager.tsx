/**
 * 课程详情页底部导航：上一课 / 下一课 / 返回完整课程目录。
 * 人教与苏教课程页共用，链接根据目录顺序生成；详情页不再挂载左侧边栏。
 */
import { getCatalog } from "../../data/catalog";
import type { Edition } from "../../data/catalog";
import "./CoursePager.css";

export interface CoursePagerProps {
  readonly edition: Edition;
  readonly currentId: string;
}

function lessonHref(id: string): string {
  return `${encodeURI(id)}.html`;
}

export function CoursePager({ edition, currentId }: CoursePagerProps) {
  const items = getCatalog(edition);
  const index = items.findIndex(item => item.id === currentId);
  const previous = index > 0 ? items[index - 1] : undefined;
  const next = index >= 0 ? items[index + 1] : undefined;

  return (
    <nav className="lesson-pager" aria-label="上一课与下一课">
      {previous ? (
        <a className="lesson-pager-link prev" href={lessonHref(previous.id)} rel="prev">
          <span>← 上一课</span>
          <strong>{previous.title}</strong>
        </a>
      ) : (
        <span className="lesson-pager-empty" aria-hidden="true" />
      )}
      <a className="lesson-pager-home" href="catalog.html">
        查看完整目录
      </a>
      {next ? (
        <a className="lesson-pager-link next" href={lessonHref(next.id)} rel="next">
          <span>下一课 →</span>
          <strong>{next.title}</strong>
        </a>
      ) : (
        <span className="lesson-pager-empty" aria-hidden="true" />
      )}
    </nav>
  );
}
