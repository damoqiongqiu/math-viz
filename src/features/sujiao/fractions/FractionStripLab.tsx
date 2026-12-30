/**
 * 分数条实验台：滑杆切分平均份数，直接点击小格涂色或取消，实时读出分子、分母、每份大小与对应分数。
 */
import type { CSSProperties } from "react";
import {
  ControlAction,
  LabControls,
  LabStage,
  LabWorkbench
} from "../../../components/lesson/LabWorkbench";
import { RangeControl } from "../../../components/lesson/RangeControl";
import "../../../static/site/assets/sujiao-fraction-lab.css";
import type { FractionStripSnapshot } from "./fraction-strip-model";
import { MAX_DENOMINATOR, MIN_DENOMINATOR } from "./fraction-strip-model";

export interface FractionStripLabProps {
  readonly snapshot: FractionStripSnapshot;
  readonly onDenominatorChange: (value: number) => void;
  readonly onNumeratorChange: (value: number) => void;
  readonly onToggleCell: (cell: number) => void;
  readonly onRandomize: () => void;
}

export function FractionStripLab({
  snapshot,
  onDenominatorChange,
  onNumeratorChange,
  onToggleCell,
  onRandomize
}: FractionStripLabProps) {
  const { denominator, numerator, selectedCells, reading, unitFraction, summary } = snapshot;
  const cells = Array.from({ length: denominator }, (_, index) => index);

  return (
    <LabWorkbench>
      <LabControls title="平均分切条台" note="左侧只负责切分份数，分子由右侧实际涂色格数决定。">
        <RangeControl
          label="平均分成"
          value={denominator}
          valueText={`${denominator}份`}
          min={MIN_DENOMINATOR}
          max={MAX_DENOMINATOR}
          onChange={onDenominatorChange}
        />
        <RangeControl
          label="取其中"
          value={numerator}
          valueText={`${numerator}份`}
          min={0}
          max={denominator}
          onChange={onNumeratorChange}
        />
        <ControlAction onClick={onRandomize}>随机切一条</ControlAction>
      </LabControls>

      <LabStage
        task="直接点击小格涂色，涂几格分子就是几"
        label={`平均分${denominator}份，取${numerator}份`}
        directManipulation="fraction-strip-paint"
        success={numerator > 0}
        stats={[
          { label: "分母：总份数", value: denominator },
          { label: "分子：取的份数", value: numerator },
          { label: "每份大小", value: unitFraction }
        ]}
        message={summary}
      >
        <div className="fraction-model">
          <div
            className="fraction-strip"
            style={{ "--den": denominator } as CSSProperties}
            role="group"
            aria-label={`平均分成${denominator}份的分数条`}
          >
            {cells.map(cell => {
              const filled = selectedCells.has(cell);
              return (
                <button
                  className={`fraction-cell direct${filled ? " filled" : ""}`}
                  type="button"
                  key={cell}
                  data-fraction-cell={cell}
                  aria-label={`第${cell + 1}份，${filled ? "已涂色，点击取消" : "未涂色，点击涂色"}`}
                  aria-pressed={filled}
                  onClick={() => onToggleCell(cell)}
                >
                  {cell + 1}
                </button>
              );
            })}
          </div>
          <div className="model-equation">
            <span>涂色部分</span>
            <strong>{reading}</strong>
          </div>
        </div>
      </LabStage>
    </LabWorkbench>
  );
}
