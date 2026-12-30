/**
 * 滑杆控件组件：统一标签、当前值输出与 range 输入，并允许通过 children 挂载加减按钮等附属操作。
 */
import { useId } from "react";
import type { ReactNode } from "react";

export interface RangeControlProps {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly valueText?: string;
  readonly groupClassName?: string;
  readonly labelClassName?: string;
  readonly disabled?: boolean;
  /** 紧跟滑杆的附属操作，例如加减按钮或快捷预设。 */
  readonly children?: ReactNode;
  readonly onChange: (value: number) => void;
}

export function RangeControl({
  label,
  value,
  min,
  max,
  step = 1,
  valueText = String(value),
  groupClassName = "control-group",
  labelClassName = "control-label",
  disabled = false,
  children,
  onChange
}: RangeControlProps) {
  const id = useId();
  return (
    <div className={groupClassName}>
      <label className={labelClassName} htmlFor={id}>
        {label} <output htmlFor={id}>{valueText}</output>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={event => onChange(Number(event.target.value))}
      />
      {children}
    </div>
  );
}
