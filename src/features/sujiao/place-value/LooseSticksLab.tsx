/**
 * 11～20 各数的认识实验台：滑杆、加减、预设与直接点散棒改变小棒总数，满十自动成捆，20 可拆捆，并同步十位/个位表。
 */
import type { CSSProperties } from "react";
import {
  ControlAction,
  LabControls,
  LabStage,
  LabWorkbench,
  OptionButtons
} from "../../../components/lesson/LabWorkbench";
import { RangeControl } from "../../../components/lesson/RangeControl";
import {
  MAX_STICKS,
  MIN_STICKS,
  STICK_PRESETS
} from "./loose-sticks-model";
import { useLooseSticks } from "./useLooseSticks";
import "./place-value.css";

const TEN_STICKS = Array.from({ length: 10 }, (_, index) => index);

function StickBundle() {
  return (
    <span className="bundle" aria-label="十根小棒捆成的一捆">
      {TEN_STICKS.map(index => (
        <i className="stick" key={index} />
      ))}
    </span>
  );
}

export function LooseSticksLab() {
  const sticks = useLooseSticks();
  const { view } = sticks;
  const presets = STICK_PRESETS.map(value => ({ value: String(value), label: String(value) }));
  const looseIndexes = Array.from({ length: view.ones }, (_, index) => index);
  const atMax = view.total === MAX_STICKS;

  return (
    <LabWorkbench>
      <LabControls title="捆十实验台" note="用加一、减一或滑杆改变小棒总数。">
        <RangeControl
          label="小棒总数"
          value={view.total}
          valueText={String(view.total)}
          min={MIN_STICKS}
          max={MAX_STICKS}
          onChange={sticks.setTotal}
        >
          <div className="number-stepper">
            <button type="button" aria-label="减一" onClick={() => sticks.step(-1)}>
              −
            </button>
            <span aria-live="polite">{view.total}</span>
            <button type="button" aria-label="加一" onClick={() => sticks.step(1)}>
              ＋
            </button>
          </div>
        </RangeControl>
        <div className="control-group">
          <div className="control-label">
            <span>快速看看</span>
            <output>典型数</output>
          </div>
          <OptionButtons
            label="快速选择小棒总数"
            className="preset-row"
            items={presets}
            activeValue={String(view.total)}
            onSelect={value => sticks.setTotal(Number(value))}
          />
        </div>
        <ControlAction onClick={sticks.randomize}>随机换一个数</ControlAction>
      </LabControls>

      <LabStage
        task="点虚线棒放一根，点散棒拿走一根"
        label={view.stageLabel}
        directManipulation="loose-stick-builder"
        success
        stats={[
          { label: "一共有", value: view.total },
          { label: "几个十", value: view.tens },
          { label: "几个一", value: view.ones }
        ]}
        message={view.message}
      >
        <div className="sticks-board">
          <div className="stick-lane">
            <div className="lane-title">
              <span>成捆的小棒</span>
              <b>{view.bundleText}</b>
            </div>
            <div className="stick-row">
              {Array.from({ length: view.tens }, (_, index) => (
                <StickBundle key={index} />
              ))}
            </div>
          </div>

          <div className="stick-lane">
            <div className="lane-title">
              <span>零散的小棒</span>
              <b>{view.looseText}</b>
            </div>
            <div className="stick-row">
              {looseIndexes.map(index => (
                <button
                  key={index}
                  type="button"
                  className="loose-stick"
                  data-remove-stick
                  style={{ "--tilt": `${((index % 3) - 1) * 2}deg` } as CSSProperties}
                  aria-label="拿走一根散棒"
                  disabled={!view.canRemoveStick}
                  onClick={sticks.removeStick}
                />
              ))}
              <button
                type="button"
                className="add-stick-slot"
                aria-label={atMax ? "拆开一捆并拿走一根" : "放入一根散棒"}
                onClick={sticks.addStick}
              >
                {atMax ? "拆" : "＋"}
              </button>
            </div>
          </div>

          <div className="place-board" aria-label="十位个位数位表">
            <div className="place-column">
              <div className="place-name">十位</div>
              <div className="place-value">{view.tens}</div>
              <div className="place-note">表示几个十</div>
            </div>
            <div className="place-column">
              <div className="place-name">个位</div>
              <div className="place-value">{view.ones}</div>
              <div className="place-note">表示几个一</div>
            </div>
          </div>
        </div>
      </LabStage>
    </LabWorkbench>
  );
}
