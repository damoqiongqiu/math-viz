/**
 * 100以内加减法（二）实验台：竖式按数位对齐，直接点“算个位 / 算十位”推进进位加或退位减的三步计算。
 */
import {
  ControlAction,
  LabControls,
  LabStage,
  LabWorkbench,
  OptionButtons,
  Tabs
} from "../../../components/lesson/LabWorkbench";
import {
  VERTICAL_COLUMNS_MODES,
  VERTICAL_COLUMNS_SAMPLES,
  VERTICAL_STEPS
} from "./vertical-columns-model";
import { useVerticalColumns } from "./useVerticalColumns";
import "../../../static/site/assets/sujiao-place-value.css";

export function VerticalColumnsLab() {
  const lab = useVerticalColumns();
  const { view } = lab;
  const adding = view.mode === "add";
  const caseItems = VERTICAL_COLUMNS_SAMPLES[view.mode].map(([a, b], index) => ({
    value: String(index),
    label: `${a}${adding ? "＋" : "－"}${b}`
  }));

  return (
    <LabWorkbench>
      <LabControls title="竖式工作台" note="每一组例子都一定发生进位或退位。">
        <Tabs
          label="选择计算类型"
          value={view.mode}
          options={VERTICAL_COLUMNS_MODES}
          onChange={lab.selectMode}
        />
        <OptionButtons
          label="选择一组算式"
          className="case-list"
          items={caseItems}
          activeValue={lab.activeCase >= 0 ? String(lab.activeCase) : undefined}
          onSelect={value => lab.selectCase(Number(value))}
        />
        <Tabs
          label="计算步骤"
          variant="steps"
          value={view.step}
          options={VERTICAL_STEPS}
          onChange={lab.setStep}
        />
        <ControlAction onClick={lab.randomize}>随机出一道</ControlAction>
      </LabControls>

      <LabStage
        task={view.stageTask}
        label={view.stageLabel}
        directManipulation="vertical-columns"
        success={view.success}
        stats={[
          { label: view.statOneLabel, value: view.statOne },
          { label: view.statTwoLabel, value: view.statTwo },
          { label: "最后得数", value: view.resultStat }
        ]}
        message={view.message}
      >
        <div className="vertical-board">
          <div className="vertical-grid">
            <div className="head">数位</div>
            <div className="head">十位</div>
            <div className="head">个位</div>

            <div aria-hidden="true" />
            <div className="mark">{view.step >= 1 ? view.mark : ""}</div>
            <div className="mark">
              {view.step >= 1
                ? adding
                  ? `${view.ao}+${view.bo}`
                  : `${view.ao + 10}-${view.bo}`
                : ""}
            </div>

            <div aria-hidden="true" />
            <div className="digit">{view.at}</div>
            <div className="digit">{view.ao}</div>

            <div className="sign">{view.operand}</div>
            <div className="digit">{view.bt}</div>
            <div className="digit">{view.bo}</div>

            <div className="result">＝</div>
            <div className="digit result">
              {view.step === 2 ? (
                view.rt
              ) : view.step === 1 ? (
                <button
                  type="button"
                  className="vertical-action"
                  data-column-action="tens"
                  onClick={() => lab.columnAction("tens")}
                >
                  算十位
                </button>
              ) : (
                "?"
              )}
            </div>
            <div className="digit result">
              {view.step >= 1 ? (
                view.ro
              ) : (
                <button
                  type="button"
                  className="vertical-action"
                  data-column-action="ones"
                  onClick={() => lab.columnAction("ones")}
                >
                  算个位
                </button>
              )}
            </div>
          </div>
          <div className="regroup-note" aria-live="polite">
            {view.regroupNote}
          </div>
        </div>
      </LabStage>
    </LabWorkbench>
  );
}
