/**
 * 100以内加减法（一）实验台：十位积木与个位圆点分行摆放，学生逐个点合入或拿走，分别计算相同数位后再合成结果。
 */
import type { ReactNode } from "react";
import {
  ControlAction,
  LabControls,
  LabStage,
  LabWorkbench,
  OptionButtons,
  Tabs
} from "../../../components/lesson/LabWorkbench";
import {
  PLACE_VALUE_BLOCKS_MODES,
  PLACE_VALUE_BLOCKS_SAMPLES
} from "./place-value-blocks-model";
import type { PlaceValuePlace } from "./place-value-blocks-model";
import { usePlaceValueBlocks } from "./usePlaceValueBlocks";
import "../../../static/site/assets/sujiao-place-value.css";

interface BlockProps {
  readonly kind: "ten" | "one";
  readonly action?: PlaceValuePlace;
  readonly moved?: boolean;
  readonly onWork?: (place: PlaceValuePlace) => void;
}

function Block({ kind, action, moved = false, onWork }: BlockProps) {
  const className = [
    kind === "ten" ? "ten-block" : "one-block",
    action ? "direct-block" : "",
    moved ? "moved-block" : ""
  ]
    .filter(Boolean)
    .join(" ");

  if (action) {
    return (
      <button
        type="button"
        className={className}
        data-work-place={action}
        aria-label={`操作一个${kind === "ten" ? "十" : "一"}`}
        onClick={() => onWork?.(action)}
      />
    );
  }
  return <i className={className} />;
}

function repeat(count: number, render: (index: number) => ReactNode) {
  return Array.from({ length: Math.max(0, count) }, (_, index) => render(index));
}

export function PlaceValueBlocksLab() {
  const lab = usePlaceValueBlocks();
  const { view } = lab;
  const caseItems = PLACE_VALUE_BLOCKS_SAMPLES[view.mode].map(([a, b], index) => ({
    value: String(index),
    label: `${a}${view.mode === "add" ? "＋" : "－"}${b}`
  }));
  const adding = view.mode === "add";

  return (
    <LabWorkbench>
      <LabControls title="数位积木台" note="本页只处理相同数位直接算的题。">
        <Tabs
          label="选择计算类型"
          value={view.mode}
          options={PLACE_VALUE_BLOCKS_MODES}
          onChange={lab.selectMode}
        />
        <OptionButtons
          label="选择一组算式"
          className="case-list"
          items={caseItems}
          activeValue={lab.activeCase >= 0 ? String(lab.activeCase) : undefined}
          onSelect={value => lab.selectCase(Number(value))}
        />
        <ControlAction onClick={lab.randomize}>随机出一道</ControlAction>
      </LabControls>

      <LabStage
        task={view.stageTask}
        label={view.stageLabel}
        directManipulation="place-value-blocks"
        success={view.done}
        stats={[
          { label: "十位结果", value: view.done ? view.rt : "?" },
          { label: "个位结果", value: view.done ? view.ro : "?" },
          { label: "合起来", value: view.done ? view.result : "?" }
        ]}
        message={view.message}
      >
        <div className="place-model" data-place-model>
          <div className="place-row">
            <strong>第一个数</strong>
            <div className="place-bin">
              <label>十位</label>
              <div className="blocks">{repeat(view.at, index => <Block key={index} kind="ten" />)}</div>
            </div>
            <div className="place-bin">
              <label>个位</label>
              <div className="blocks">{repeat(view.ao, index => <Block key={index} kind="one" />)}</div>
            </div>
          </div>

          <div className="place-row">
            <strong>{view.opLabel}</strong>
            <div className="place-bin">
              <label>十位</label>
              <div className="blocks">
                {adding
                  ? repeat(view.remainingTens, index => (
                      <Block key={index} kind="ten" action="tens" onWork={lab.work} />
                    ))
                  : repeat(view.bt, index => <Block key={index} kind="ten" />)}
              </div>
            </div>
            <div className="place-bin">
              <label>个位</label>
              <div className="blocks">
                {adding
                  ? repeat(view.remainingOnes, index => (
                      <Block key={index} kind="one" action="ones" onWork={lab.work} />
                    ))
                  : repeat(view.bo, index => <Block key={index} kind="one" />)}
              </div>
            </div>
          </div>

          <div className="place-row">
            <strong>得到</strong>
            <div className="place-bin">
              <label>十位</label>
              <div className="blocks">
                {adding
                  ? [
                      ...repeat(view.at, index => <Block key={`base-${index}`} kind="ten" />),
                      ...repeat(view.workedTens, index => (
                        <Block key={`moved-${index}`} kind="ten" moved />
                      ))
                    ]
                  : repeat(view.at - view.workedTens, index =>
                      view.workedTens < view.bt ? (
                        <Block key={index} kind="ten" action="tens" onWork={lab.work} />
                      ) : (
                        <Block key={index} kind="ten" />
                      )
                    )}
              </div>
            </div>
            <div className="place-bin">
              <label>个位</label>
              <div className="blocks">
                {adding
                  ? [
                      ...repeat(view.ao, index => <Block key={`base-${index}`} kind="one" />),
                      ...repeat(view.workedOnes, index => (
                        <Block key={`moved-${index}`} kind="one" moved />
                      ))
                    ]
                  : repeat(view.ao - view.workedOnes, index =>
                      view.workedOnes < view.bo ? (
                        <Block key={index} kind="one" action="ones" onWork={lab.work} />
                      ) : (
                        <Block key={index} kind="one" />
                      )
                    )}
              </div>
            </div>
          </div>

          <div className="place-equation" aria-live="polite">
            <div>{view.tensEquation}</div>
            <div>{view.onesEquation}</div>
          </div>
        </div>
      </LabStage>
    </LabWorkbench>
  );
}
