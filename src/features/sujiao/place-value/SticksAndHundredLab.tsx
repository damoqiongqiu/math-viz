/**
 * 100以内数的认识实验台：在“十捆与散棒”和“百数表”之间切换，直接增减成捆/散棒或在百数表中点数，观察数的组成与相邻关系。
 */
import {
  ControlAction,
  LabControls,
  LabStage,
  LabWorkbench,
  OptionButtons,
  Tabs
} from "../../../components/lesson/LabWorkbench";
import { RangeControl } from "../../../components/lesson/RangeControl";
import {
  HUNDRED_MODES,
  HUNDRED_STEPS,
  MAX_HUNDRED,
  MIN_HUNDRED,
  hundredCellClassName
} from "./number-to-100-model";
import { useSticksAndHundred } from "./useSticksAndHundred";
import "./place-value.css";

const TEN_TINY_STICKS = Array.from({ length: 10 }, (_, index) => index);
const HUNDRED_CELLS = Array.from({ length: 100 }, (_, index) => index + 1);
const STEP_OPTIONS = HUNDRED_STEPS.map(step => ({ value: step.value, label: step.label }));

export function SticksAndHundredLab() {
  const lab = useSticksAndHundred();
  const { view } = lab;

  return (
    <LabWorkbench>
      <LabControls title="百数实验台" note="切换“小棒组成”和“百数表”，数值会保持一致。">
        <Tabs
          label="选择实验画面"
          value={view.mode}
          options={HUNDRED_MODES}
          onChange={lab.setMode}
        />
        <RangeControl
          label="当前数字"
          value={view.number}
          valueText={String(view.number)}
          min={MIN_HUNDRED}
          max={MAX_HUNDRED}
          onChange={lab.setNumber}
        />
        <OptionButtons
          label="按步长调整当前数字"
          className="number-pad"
          items={STEP_OPTIONS}
          onSelect={value => lab.step(Number(value))}
        />
        <ControlAction onClick={lab.randomize}>随机换一个数</ControlAction>
      </LabControls>

      <LabStage
        task={view.stageTask}
        label={view.stageLabel}
        directManipulation="sticks-and-hundred-chart"
        success
        stats={view.stats}
        message={view.message}
      >
        {view.mode === "sticks" ? (
          <div className="tens-scene">
            <div className="bundle-grid" role="group" aria-label="成捆的小棒">
              {view.tens === 0 ? <span className="empty-note">还没有凑成一个十</span> : null}
              {Array.from({ length: view.tens }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  className="ten-bundle"
                  data-remove-ten
                  aria-label="拿走一捆十根小棒"
                  disabled={!view.canRemoveBundle}
                  onClick={lab.removeBundle}
                >
                  {TEN_TINY_STICKS.map(stick => (
                    <i className="tiny-stick" key={stick} />
                  ))}
                </button>
              ))}
              {view.canAddBundle ? (
                <button
                  type="button"
                  className="add-bundle-slot"
                  data-add-ten
                  aria-label="放入一捆十根小棒"
                  onClick={lab.addBundle}
                >
                  ＋ 放一捆
                </button>
              ) : null}
            </div>

            <div className="ones-tray" role="group" aria-label="零散的小棒">
              {view.ones === 0 ? <span className="empty-note">没有零散的小棒</span> : null}
              {Array.from({ length: view.ones }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  className="one-stick"
                  data-remove-one
                  aria-label="拿走一根小棒"
                  disabled={!view.canRemoveOne}
                  onClick={lab.removeOne}
                />
              ))}
              {view.canAddOne ? (
                <button
                  type="button"
                  className="add-one-slot"
                  data-add-one
                  aria-label="放入一根小棒"
                  onClick={lab.addOne}
                >
                  ＋
                </button>
              ) : null}
            </div>

            <div className="decompose-line" aria-live="polite">
              <strong>{view.number}</strong>
              <span>＝</span>
              <b>{view.decomposeText}</b>
            </div>
          </div>
        ) : (
          <div className="hundred-wrap">
            <div className="hundred-grid" role="group" aria-label="1到100的百数表">
              {HUNDRED_CELLS.map(value => (
                <button
                  key={value}
                  type="button"
                  className={hundredCellClassName(value, view.number)}
                  data-value={value}
                  aria-pressed={value === view.number}
                  aria-label={`第${Math.ceil(value / 10)}行第${((value - 1) % 10) + 1}列，${value}`}
                  onClick={() => lab.setNumber(value)}
                >
                  {value}
                </button>
              ))}
            </div>
            <div className="hundred-rule">
              <span>
                左右相邻：相差 <b>1</b>
              </span>
              <span>
                上下相邻：相差 <b>10</b>
              </span>
            </div>
          </div>
        )}
      </LabStage>
    </LabWorkbench>
  );
}
