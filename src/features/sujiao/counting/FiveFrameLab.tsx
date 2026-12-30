/**
 * 1～5 认识与加减法实验台：数字与数量模式下点五格摆圆点；加法/减法模式下直接点圆点区合起或拿走，每一步都不超过 5。
 */
import {
  ControlAction,
  LabControls,
  LabStage,
  LabWorkbench,
  Tabs
} from "../../../components/lesson/LabWorkbench";
import { RangeControl } from "../../../components/lesson/RangeControl";
import {
  FIVE_FRAME_MODES,
  MAX_FIVE,
  MIN_FIVE
} from "./five-frame-model";
import { useFiveFrameLab } from "./useFiveFrameLab";
import "./counting.css";

const FIVE_CELLS = [1, 2, 3, 4, 5];

export function FiveFrameLab() {
  const lab = useFiveFrameLab();
  const { view } = lab;
  const adding = view.mode === "add";

  return (
    <LabWorkbench>
      <LabControls title="小小数量台" note="先认数，再用同样的圆点做加减。">
        <Tabs
          label="选择操作方式"
          value={view.mode}
          options={FIVE_FRAME_MODES}
          onChange={lab.setMode}
        />
        {view.mode === "number" ? (
          <RangeControl
            label="数字"
            value={view.number}
            valueText={String(view.number)}
            min={MIN_FIVE}
            max={MAX_FIVE}
            onChange={lab.setNumber}
          />
        ) : (
          <div className="mode-fields">
            <label className="field-line">
              第一个数 / 总数
              <input
                type="number"
                min={0}
                max={MAX_FIVE}
                value={view.a}
                onChange={event => lab.setA(Number(event.target.value))}
              />
            </label>
            <label className="field-line">
              第二个数 / 拿走
              <input
                type="number"
                min={0}
                max={MAX_FIVE}
                value={view.b}
                onChange={event => lab.setB(Number(event.target.value))}
              />
            </label>
          </div>
        )}
        <ControlAction onClick={lab.randomize}>随机换一组</ControlAction>
      </LabControls>

      <LabStage
        task={view.stageTask}
        label={view.stageLabel}
        directManipulation="five-frame-and-dots"
        success
        stats={view.stats}
        message={view.message}
      >
        {view.mode === "number" ? (
          <div className="number-show">
            <div className="big-digit" aria-hidden="true">
              {view.number}
            </div>
            <div className="five-frame" role="group" aria-label="点击格子直接改变圆点数量">
              {FIVE_CELLS.map(value => (
                <button
                  key={value}
                  type="button"
                  className="frame-cell"
                  data-frame-value={value}
                  aria-label={`摆成 ${value} 个圆点`}
                  aria-pressed={value <= view.number}
                  onClick={() => lab.setNumber(value)}
                >
                  {value <= view.number ? <i className="frame-dot" /> : null}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="calc-board">
            <div className="group-row">
              <div
                className="dot-group"
                data-direct-group="a"
                role="group"
                aria-label="第一堆圆点：点空白增加，点圆点减少"
                onClick={() => lab.pointer({ kind: "blank", group: "a" })}
              >
                {Array.from({ length: view.a }, (_, index) => (
                  <button
                    key={`a-${index}`}
                    type="button"
                    className="calc-dot"
                    data-dot-group="a"
                    data-dot-index={index}
                    aria-label="点击拿走这枚圆点"
                    onClick={event => {
                      event.stopPropagation();
                      lab.pointer({ kind: "dot", group: "a" });
                    }}
                  />
                ))}
              </div>

              <span className="math-sign" aria-hidden="true">
                {view.operator}
              </span>

              <div
                className="dot-group"
                data-direct-group="b"
                role="group"
                aria-label={adding ? "第二堆圆点：点空白增加，点圆点减少" : "剩下的蓝点和拿走的橙点"}
                onClick={() => lab.pointer({ kind: "blank", group: "b" })}
              >
                {adding
                  ? Array.from({ length: view.b }, (_, index) => (
                      <button
                        key={`b-${index}`}
                        type="button"
                        className="calc-dot orange"
                        data-dot-group="b"
                        data-dot-index={index}
                        aria-label="点击拿走这枚圆点"
                        onClick={event => {
                          event.stopPropagation();
                          lab.pointer({ kind: "dot", group: "b" });
                        }}
                      />
                    ))
                  : [
                      ...Array.from({ length: view.result }, (_, index) => (
                        <button
                          key={`remain-${index}`}
                          type="button"
                          className="calc-dot"
                          data-dot-group="remain"
                          data-dot-index={index}
                          aria-label="点击把这枚圆点拿走"
                          onClick={event => {
                            event.stopPropagation();
                            lab.pointer({ kind: "dot", group: "remain" });
                          }}
                        />
                      )),
                      ...Array.from({ length: view.b }, (_, index) => (
                        <button
                          key={`taken-${index}`}
                          type="button"
                          className="calc-dot orange taken"
                          data-dot-group="taken"
                          data-dot-index={index}
                          aria-label="点击把这枚圆点放回"
                          onClick={event => {
                            event.stopPropagation();
                            lab.pointer({ kind: "dot", group: "taken" });
                          }}
                        />
                      ))
                    ]}
              </div>

              <span className="math-sign" aria-hidden="true">
                ＝
              </span>
              <div className="result-box" aria-live="polite">
                {view.result}
              </div>
            </div>
          </div>
        )}
      </LabStage>
    </LabWorkbench>
  );
}
