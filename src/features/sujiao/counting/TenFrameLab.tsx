/**
 * 6～10 认识与加减法实验台：十格阵点击放入或拿走圆片，第一排先满 5，第二排用橙色表示多出的部分，并显示还差几到 10。
 */
import {
  ControlAction,
  LabControls,
  LabStage,
  LabWorkbench,
  OptionButtons
} from "../../../components/lesson/LabWorkbench";
import { RangeControl } from "../../../components/lesson/RangeControl";
import { MAX_TEN, MIN_TEN, TEN_PRESETS } from "./ten-frame-model";
import { useTenFrameLab } from "./useTenFrameLab";
import "./counting.css";

const TEN_CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const PRESET_ITEMS = TEN_PRESETS.map(value => ({ value: String(value), label: String(value) }));

export function TenFrameLab() {
  const lab = useTenFrameLab();
  const { view } = lab;

  return (
    <LabWorkbench>
      <LabControls title="十格阵实验台" note="选择 6～10 中的一个数。">
        <OptionButtons
          label="快捷选择数量"
          className="quick-numbers"
          items={PRESET_ITEMS}
          activeValue={String(view.total)}
          onSelect={value => lab.setTotal(Number(value))}
        />
        <RangeControl
          label="当前数量"
          value={view.total}
          valueText={String(view.total)}
          min={MIN_TEN}
          max={MAX_TEN}
          onChange={lab.setTotal}
        />
        <ControlAction onClick={lab.randomize}>随机换一个数</ControlAction>
      </LabControls>

      <LabStage
        task="直接点十格阵放入或拿走圆片"
        label={view.stageLabel}
        directManipulation="ten-frame-cells"
        success
        stats={[
          { label: "第一排", value: 5 },
          { label: "第二排有", value: view.extra },
          { label: "还差到10", value: view.missing }
        ]}
        message={view.message}
      >
        <div className="ten-board">
          <div className="ten-frame" role="group" aria-label="点击格子直接改变圆片数量">
            {TEN_CELLS.map(index => {
              const filled = index < view.total;
              const extra = index >= 5 && index < view.total;
              const empty = index >= view.total;
              return (
                <button
                  key={index}
                  type="button"
                  className="ten-cell"
                  data-ten-cell={index}
                  aria-pressed={filled}
                  aria-label={
                    filled
                      ? `第 ${index + 1} 个圆片，点击从这里拿走`
                      : `第 ${index + 1} 个空格，点击放入圆片`
                  }
                  onClick={() => lab.clickCell(index)}
                >
                  <i className={`counter${extra ? " extra" : empty ? " empty" : ""}`} />
                </button>
              );
            })}
          </div>
          <div className="five-split" aria-hidden="true">
            <div className="split-box">
              先放满
              <b>5</b>
            </div>
            <span className="split-plus">＋</span>
            <div className="split-box">
              再放
              <b>{view.extra}</b>
            </div>
          </div>
        </div>
      </LabStage>
    </LabWorkbench>
  );
}
