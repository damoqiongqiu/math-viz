/**
 * 凑十法实验台：调整两个加数（保证进位），直接点右框橙色圆片移入左框凑满十，可退回，并展示“原题 / 凑十 / 得数”三步。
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
  MAKE_TEN_A_RANGE,
  MAKE_TEN_B_RANGE,
  MAKE_TEN_STEPS
} from "./make-ten-model";
import { useMakeTen } from "./useMakeTen";
import "../../../static/site/assets/sujiao-ten-strategy.css";

const CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function MakeTenLab() {
  const lab = useMakeTen();
  const { view } = lab;

  const firstCells = CELLS.map(index => {
    if (index < view.a) {
      return (
        <span key={index}>
          <TenBead />
        </span>
      );
    }
    if (index < view.a + view.moved) {
      return (
        <button
          key={index}
          type="button"
          className="ten-slot direct"
          data-return-bead
          aria-label="把移入的圆片退回右框"
          onClick={lab.returnBead}
        >
          <TenBead tone="orange" extra="moved" />
        </button>
      );
    }
    return (
      <span key={index}>
        <TenBead extra="empty" />
      </span>
    );
  });

  const secondCells = CELLS.map(index => {
    if (index < view.b - view.moved) {
      return (
        <button
          key={index}
          type="button"
          className="ten-slot direct"
          data-move-bead
          aria-label="把这枚圆片移到左框"
          onClick={lab.moveBead}
        >
          <TenBead tone="orange" />
        </button>
      );
    }
    return (
      <span key={index}>
        <TenBead extra="empty" />
      </span>
    );
  });

  const equation =
    view.phase === "moving" ? (
      <>
        {view.a} 还差 <b>{view.need - view.moved}</b> 个圆片到 10。
      </>
    ) : view.phase === "madeTen" ? (
      <>
        把 {view.b} 分成 <b>{view.need}</b> 和 <b>{view.remain}</b>，先凑成 10。
      </>
    ) : (
      <>
        {view.a}＋{view.b}＝10＋{view.remain}＝<b>{view.result}</b>
      </>
    );

  return (
    <LabWorkbench>
      <LabControls title="凑十工作台" note="调整两个加数，系统只保留需要进位的题。">
        <div className="strategy-fields">
          <RangeControl
            label="第一个加数"
            value={view.a}
            valueText={String(view.a)}
            min={MAKE_TEN_A_RANGE.min}
            max={MAKE_TEN_A_RANGE.max}
            onChange={lab.setA}
          />
          <RangeControl
            label="第二个加数"
            value={view.b}
            valueText={String(view.b)}
            min={MAKE_TEN_B_RANGE.min}
            max={MAKE_TEN_B_RANGE.max}
            onChange={lab.setB}
          />
        </div>
        <Tabs
          label="凑十步骤"
          variant="steps"
          value={view.step}
          options={MAKE_TEN_STEPS}
          onChange={lab.selectStep}
        />
        <ControlAction onClick={lab.randomize}>随机出一道</ControlAction>
      </LabControls>

      <LabStage
        task={view.stageTask}
        label={view.stageLabel}
        directManipulation="make-ten-by-moving"
        success
        stats={[
          { label: "还差到10", value: view.needStat },
          { label: "第二个数剩", value: view.remainStat },
          { label: "最后得数", value: view.resultStat }
        ]}
        message={view.message}
      >
        <StrategyBoard equation={equation}>
          <TenBox label="第一个加数 · 点移入的圆片可退回" cells={firstCells} />
          <TenBox label="第二个加数 · 点圆片移过去" cells={secondCells} />
        </StrategyBoard>
      </LabStage>
    </LabWorkbench>
  );
}
