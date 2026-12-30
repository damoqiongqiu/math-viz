/**
 * 破十法实验台：调整被减数与减数（保证退位），直接点左框圆片从 10 里逐枚拿走、点灰圆片放回，再把剩下部分与个位合起来。
 */
import {
  ControlAction,
  LabControls,
  LabStage,
  LabWorkbench,
  Tabs
} from "../../../components/lesson/LabWorkbench";
import { RangeControl } from "../../../components/lesson/RangeControl";
import { StrategyBoard, TenBead, TenBox } from "./TenStrategyParts";
import {
  BREAK_TEN_A_RANGE,
  BREAK_TEN_B_RANGE,
  BREAK_TEN_STEPS
} from "./break-ten-model";
import { useBreakTen } from "./useBreakTen";
import "../../../static/site/assets/sujiao-ten-strategy.css";

const CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function BreakTenLab() {
  const lab = useBreakTen();
  const { view } = lab;

  const tenCells = CELLS.map(index => {
    if (index < view.removed) {
      return (
        <button
          key={index}
          type="button"
          className="ten-slot direct"
          data-restore-bead
          aria-label="把拿走的圆片放回"
          onClick={lab.restoreBead}
        >
          <TenBead extra="removed" />
        </button>
      );
    }
    const tone = view.removed ? "green" : "";
    if (view.removed < view.b) {
      return (
        <button
          key={index}
          type="button"
          className="ten-slot direct"
          data-take-bead
          aria-label="拿走一枚圆片"
          onClick={lab.takeBead}
        >
          <TenBead tone={tone} />
        </button>
      );
    }
    return (
      <span key={index}>
        <TenBead tone={tone} />
      </span>
    );
  });

  const onesCells = CELLS.map(index => (
    <span key={index}>
      {index < view.ones ? <TenBead tone="orange" /> : <TenBead extra="empty" />}
    </span>
  ));

  const equation =
    view.phase === "taking" ? (
      <>
        已经从 10 里拿走 <b>{view.removed}</b>，还要拿走 <b>{view.b - view.removed}</b>。
      </>
    ) : view.phase === "tenDone" ? (
      <>
        从完整的 10 里拿走 {view.b}，还剩 <b>{view.tenRemain}</b>。
      </>
    ) : (
      <>
        {view.a}－{view.b}＝10－{view.b}＋{view.ones}＝<b>{view.result}</b>
      </>
    );

  return (
    <LabWorkbench>
      <LabControls title="破十工作台" note="调整被减数和减数，只显示需要退位的题。">
        <div className="strategy-fields">
          <RangeControl
            label="被减数"
            value={view.a}
            valueText={String(view.a)}
            min={BREAK_TEN_A_RANGE.min}
            max={BREAK_TEN_A_RANGE.max}
            onChange={lab.setA}
          />
          <RangeControl
            label="减数"
            value={view.b}
            valueText={String(view.b)}
            min={BREAK_TEN_B_RANGE.min}
            max={BREAK_TEN_B_RANGE.max}
            onChange={lab.setB}
          />
        </div>
        <Tabs
          label="破十步骤"
          variant="steps"
          value={view.step}
          options={BREAK_TEN_STEPS}
          onChange={lab.selectStep}
        />
        <ControlAction onClick={lab.randomize}>随机出一道</ControlAction>
      </LabControls>

      <LabStage
        task={view.stageTask}
        label={view.stageLabel}
        directManipulation="break-ten-by-removing"
        success
        stats={[
          { label: "已经拿走", value: view.takeStat },
          { label: "十里剩下", value: view.tenRemainStat },
          { label: "最后得数", value: view.resultStat }
        ]}
        message={view.message}
      >
        <StrategyBoard equation={equation}>
          <TenBox label="完整的 10 · 从这里拿走" cells={tenCells} />
          <TenBox label="原来的个位 · 最后加回来" cells={onesCells} />
        </StrategyBoard>
      </LabStage>
    </LabWorkbench>
  );
}
