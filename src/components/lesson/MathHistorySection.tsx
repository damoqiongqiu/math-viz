/**
 * 数学小史整屏：挂在部分课程页末尾，用短故事 + 维基共享资源历史图片介绍知识点的历史背景。
 * 每个主题 1–2 屏（按历史阶段拆屏），每屏渲染为一个独立整屏 section 并参与整屏吸附；
 * 由课程页按页面 slug 从 src/data/math-history.ts 取内容；没有条目的页面不渲染。
 */
import { Fragment } from "react";
import { getMathHistory } from "../../data/math-history";
import "./MathHistorySection.css";

export function MathHistorySection({ pageId }: { readonly pageId: string }) {
  const entry = getMathHistory(pageId);
  if (!entry) return null;
  const total = entry.screens.length;
  return (
    <>
      {entry.screens.map((screen, index) => (
        <section
          key={index}
          className="lesson-section history-section reveal"
          aria-label={total > 1 ? `数学小史（第 ${index + 1} 屏，共 ${total} 屏）` : "数学小史"}
          data-history-part={index + 1}
        >
          <div className="history-grid">
            <div className="history-copy">
              <div className="history-kicker-row">
                <p className="history-kicker">数学小史</p>
                {total > 1 ? (
                  <span className="history-part" aria-hidden="true">
                    第 {index + 1} / {total} 屏
                  </span>
                ) : null}
              </div>
              <h2 className="history-title">{screen.title}</h2>
              {screen.paragraphs.map((text, pIndex) => (
                <p className="history-text" key={pIndex}>
                  {text}
                </p>
              ))}
              <p className="history-source">{screen.source}</p>
            </div>
            <figure className="history-figure">
              <img className="history-photo" src={screen.image.src} alt={screen.image.alt} />
              <figcaption>{screen.caption}</figcaption>
              <p className="history-credit">{screen.image.credit}</p>
            </figure>
          </div>
        </section>
      ))}
    </>
  );
}
