/**
 * 和差问题实验台（拔高区）：用两条对齐的条形展示补差成两大数、去差成两小数、和差变式三种模式，随滑杆与预设即时更新算式和解释。
 */
import { RangeControl } from "../../components/lesson/RangeControl";
import type {
  BarSegment,
  SumDifferenceMode,
  SumDifferenceView
} from "./sum-difference-model";
import { formatMathNumber } from "./sum-difference-model";

const modes: readonly { id: SumDifferenceMode; label: string }[] = [
  { id: "big", label: "补差·求大数" },
  { id: "small", label: "去差·求小数" },
  { id: "story", label: "应用·和差变式" }
];

function Bar({ segments, label }: { segments: readonly BarSegment[]; label: string }) {
  return (
    <div className="frow">
      <span>{label}</span>
      <div className="fbar" role="img" aria-label={segments.map(item => item.label).join("，")}>
        {segments.map(segment => (
          <div
            className={`fseg ${segment.tone}`}
            key={`${segment.tone}-${segment.label}`}
            style={{ width: `${segment.widthPercent}%` }}
          >
            {segment.showLabel ? segment.label : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function ResultExplanation({ view }: { view: SumDifferenceView }) {
  const { sum, difference, larger, smaller, mode } = view;
  if (mode === "small") {
    return (
      <>
        把大数去掉差 <b>{formatMathNumber(difference)}</b>，两条都变成小数。总量{" "}
        <b>
          {sum}−{difference}＝{sum - difference}
        </b>
        ，平分得小数{" "}
        <b>
          ({sum}−{difference})÷2＝{formatMathNumber(smaller)}
        </b>
        ，大数＝{formatMathNumber(smaller)}＋{difference}＝<b>{formatMathNumber(larger)}</b>。
      </>
    );
  }

  if (mode === "story") {
    return (
      <>
        许多应用题要先读出和与差：本组和 <b>{sum}</b>、差 <b>{difference}</b>。大数{" "}
        <b>
          ({sum}＋{difference})÷2＝{formatMathNumber(larger)}
        </b>
        ，小数 <b>({sum}−{difference})÷2＝{formatMathNumber(smaller)}</b>
        。像“调几人后相等”，差就是所调人数的 2 倍。
      </>
    );
  }

  return (
    <>
      给小数补上差 <b>{difference}</b>，两条都变成大数。总量{" "}
      <b>
        {sum}＋{difference}＝{sum + difference}
      </b>
      ，平分得大数{" "}
      <b>
        ({sum}＋{difference})÷2＝{formatMathNumber(larger)}
      </b>
      ，小数＝{sum}−{formatMathNumber(larger)}＝<b>{formatMathNumber(smaller)}</b>。
    </>
  );
}

export interface SumDifferenceLabProps {
  readonly mode: SumDifferenceMode;
  readonly view: SumDifferenceView;
  readonly onModeChange: (mode: SumDifferenceMode) => void;
  readonly onSumChange: (sum: number) => void;
  readonly onDifferenceChange: (difference: number) => void;
  readonly onRandomize: () => void;
}

export function SumDifferenceLab({
  mode,
  view,
  onModeChange,
  onSumChange,
  onDifferenceChange,
  onRandomize
}: SumDifferenceLabProps) {
  return (
    <div className="lab">
      <div className="stage">
        <div className="stagebar">
          <span>{view.hint}</span>
          <b>{view.expression}</b>
        </div>
        <div className="field">
          <Bar segments={view.largerSegments} label={mode === "story" ? "甲班" : "大数"} />
          <Bar segments={view.smallerSegments} label={mode === "story" ? "乙班" : "小数"} />
          <div className="axis">
            <span>0</span>
            <span>{view.axisLabel}</span>
          </div>
        </div>
        <div className="stats">
          <div>
            {mode === "story" ? "甲" : "大数"}
            <b>{formatMathNumber(view.larger)}</b>
          </div>
          <div>
            {mode === "story" ? "乙" : "小数"}
            <b>{formatMathNumber(view.smaller)}</b>
          </div>
          <div>
            目标
            <b>{view.targetExpression}</b>
          </div>
        </div>
        <div className="result" role="status" aria-live="polite">
          <ResultExplanation view={view} />
        </div>
      </div>

      <aside className="console">
        <div className="tabs" aria-label="选择观察方法">
          {modes.map(item => (
            <button
              className={`tab${mode === item.id ? " active" : ""}`}
              type="button"
              key={item.id}
              data-mode={item.id}
              aria-pressed={mode === item.id}
              onClick={() => onModeChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <RangeControl
          label="两数的和"
          value={view.sum}
          valueText={String(view.sum)}
          min={6}
          max={100}
          step={2}
          groupClassName="control"
          onChange={onSumChange}
        />
        <RangeControl
          label="两数的差"
          value={view.difference}
          valueText={String(view.difference)}
          min={0}
          max={Math.min(40, view.sum)}
          step={2}
          groupClassName="control"
          onChange={onDifferenceChange}
        />
        <button className="random" type="button" onClick={onRandomize}>
          随机一组和差
        </button>
        <p
          style={{
            margin: "16px 0 0",
            color: "#9d8fa5",
            fontSize: "0.875rem",
            lineHeight: 1.6,
            fontWeight: 800
          }}
        >
          和与差要能同时是双数或单数，大数小数才是整数。这里已帮你限制成整数。
        </p>
      </aside>
    </div>
  );
}
