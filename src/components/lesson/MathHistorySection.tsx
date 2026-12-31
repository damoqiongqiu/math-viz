/**
 * 数学小史整屏：挂在部分课程页末尾，用 1–2 段短故事 + 维基共享资源历史图片介绍知识点的历史背景。
 * 由课程页按页面 slug 从 src/data/math-history.ts 取内容；没有条目的页面不渲染。
 */
import { getMathHistory } from "../../data/math-history";
import "./MathHistorySection.css";

export function MathHistorySection({ pageId }: { readonly pageId: string }) {
  const entry = getMathHistory(pageId);
  if (!entry) return null;
  return (
    <section className="lesson-section history-section reveal" aria-label="数学小史">
      <div className="history-grid">
        <div className="history-copy">
          <p className="history-kicker">数学小史</p>
          <h2 className="history-title">{entry.title}</h2>
          {entry.paragraphs.map((text, index) => (
            <p className="history-text" key={index}>
              {text}
            </p>
          ))}
          <p className="history-source">{entry.source}</p>
        </div>
        <figure className="history-figure">
          <img className="history-photo" src={entry.image.src} alt={entry.image.alt} />
          <figcaption>{entry.caption}</figcaption>
          <p className="history-credit">{entry.image.credit}</p>
        </figure>
      </div>
    </section>
  );
}
