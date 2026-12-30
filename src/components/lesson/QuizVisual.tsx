/**
 * 题目模型小图组件：把竖式、数位表、百数表、小棒、五格阵、十格阵、凑十圆点等纯数据描述渲染为可访问的小图。
 */
import "./QuizVisual.css";

/**
 * 三关练习里的模型小图。用纯数据描述，页面数据文件和测试里都能直接写，
 * 由 QuizDeck 统一渲染成 React 元素，不再拼 HTML 字符串。
 */
export type QuizVisual =
  | {
      readonly kind: "vertical";
      readonly top: string;
      readonly bottom: string;
      readonly operator: "＋" | "－";
      readonly answer?: string;
    }
  | {
      readonly kind: "place";
      readonly tens: number;
      readonly ones: number;
    }
  | {
      readonly kind: "hundred";
      readonly from: number;
      readonly to: number;
    }
  | {
      readonly kind: "sticks";
      readonly bundles: number;
      readonly loose: number;
    }
  | {
      readonly kind: "five";
      readonly blue: number;
      readonly orange?: number;
    }
  | {
      readonly kind: "ten";
      readonly blue: number;
      readonly extra: number;
      readonly empty: number;
    }
  | {
      readonly kind: "strategy";
      readonly blue: number;
      readonly orange?: number;
      readonly fade?: number;
    };

const FIVE_CELLS = 5;
const TEN_CELLS = 10;
const HUNDRED_PREVIEW_CELLS = 20;

function range(count: number): readonly number[] {
  return Array.from({ length: Math.max(0, count) }, (_, index) => index);
}

export function QuizVisualView({ visual }: { readonly visual: QuizVisual }) {
  switch (visual.kind) {
    case "vertical":
      return (
        <div
          className="mini-vertical"
          role="img"
          aria-label={`${visual.top}${visual.operator}${visual.bottom}，求结果`}
        >
          <span>
            {visual.top}
            <br />
            {visual.operator}
            {visual.bottom}
          </span>
          <b>{visual.answer ?? "？"}</b>
        </div>
      );

    case "place":
      return (
        <div
          className="mini-place"
          role="img"
          aria-label={`十位${visual.tens}，个位${visual.ones}`}
        >
          <div>
            <span>十位</span>
            <b>{visual.tens}</b>
          </div>
          <div>
            <span>个位</span>
            <b>{visual.ones}</b>
          </div>
        </div>
      );

    case "hundred": {
      const start = Math.floor((visual.from - 1) / 10) * 10 + 1;
      return (
        <div
          className="mini-hundred"
          role="img"
          aria-label={`百数表中${visual.from}和${visual.to}的位置`}
        >
          {range(HUNDRED_PREVIEW_CELLS).map(index => {
            const value = start + index;
            const className = value === visual.from ? "from" : value === visual.to ? "to" : undefined;
            return <i key={value} className={className} />;
          })}
        </div>
      );
    }

    case "sticks":
      return (
        <div
          className="mini-sticks"
          role="img"
          aria-label={`${visual.bundles}捆小棒和${visual.loose}根散棒`}
        >
          {range(visual.bundles).map(index => (
            <span className="mini-bundle" key={`bundle-${index}`} />
          ))}
          {range(visual.loose).map(index => (
            <i className="mini-stick" key={`stick-${index}`} />
          ))}
        </div>
      );

    case "five": {
      const orange = visual.orange ?? 0;
      return (
        <div
          className="mini-five"
          role="img"
          aria-label={`${visual.blue}个蓝圆点${orange ? `和${orange}个橙圆点` : `，${FIVE_CELLS - visual.blue}个空格`}`}
        >
          {range(FIVE_CELLS).map(index => (
            <i
              key={index}
              className={index < visual.blue ? "on" : index < visual.blue + orange ? "orange" : undefined}
            />
          ))}
        </div>
      );
    }

    case "ten":
      return (
        <div
          className="mini-ten"
          role="img"
          aria-label={`十格阵里${visual.blue}个蓝圆片、${visual.extra}个橙圆片、${visual.empty}个空格`}
        >
          {range(TEN_CELLS).map(index => (
            <i
              key={index}
              className={
                index < visual.blue ? "on" : index < visual.blue + visual.extra ? "extra" : undefined
              }
            />
          ))}
        </div>
      );

    case "strategy": {
      const orange = visual.orange ?? 0;
      const fade = visual.fade ?? 0;
      return (
        <div
          className="mini-strategy"
          role="img"
          aria-label={`十格里已有${visual.blue}个蓝圆点${orange ? `、${orange}个橙圆点` : ""}${fade ? `、${fade}个拿走` : ""}`}
        >
          {range(TEN_CELLS).map(index => (
            <i
              key={index}
              className={
                index < visual.blue
                  ? "blue"
                  : index < visual.blue + orange
                    ? "orange"
                    : index < visual.blue + orange + fade
                      ? "fade"
                      : undefined
              }
            />
          ))}
        </div>
      );
    }
  }
}
