/**
 * 实验台公共组件集合：LabWorkbench / LabControls / LabStage / StatStrip / Tabs / OptionButtons / ControlAction，
 * 统一左侧控件区、右侧可操作舞台、三格统计条、模式/步骤切换与预设按钮的布局和交互。
 */
import type { ReactNode } from "react";
import "./LabWorkbench.css";

/** 实验台统一栅格：左侧控制栏 + 右侧可操作舞台。 */
export function LabWorkbench({ children }: { readonly children: ReactNode }) {
  return <div className="lab-grid">{children}</div>;
}

export interface LabControlsProps {
  readonly title: string;
  readonly note?: ReactNode;
  readonly children: ReactNode;
}

export function LabControls({ title, note, children }: LabControlsProps) {
  return (
    <aside className="lab-controls">
      <h3>{title}</h3>
      {note ? <p>{note}</p> : null}
      {children}
    </aside>
  );
}

export interface LabStat {
  readonly label: string;
  readonly value: ReactNode;
}

export function StatStrip({ stats }: { readonly stats: readonly LabStat[] }) {
  return (
    <div className="stat-strip">
      {stats.map((stat, index) => (
        <div key={`${index}-${stat.label}`}>
          <span>{stat.label}</span>
          <b>{stat.value}</b>
        </div>
      ))}
    </div>
  );
}

export interface LabStageProps {
  readonly task: ReactNode;
  readonly label: ReactNode;
  readonly directManipulation: string;
  readonly canvasClassName?: string;
  readonly stats: readonly LabStat[];
  readonly message: ReactNode;
  readonly success?: boolean;
  readonly children: ReactNode;
}

/** 右侧舞台：顶栏提示 + 直接操作画布 + 三格统计 + 讲解反馈。 */
export function LabStage({
  task,
  label,
  directManipulation,
  canvasClassName,
  stats,
  message,
  success = false,
  children
}: LabStageProps) {
  return (
    <div className="lab-stage">
      <div className="stage-topline">
        <span>{task}</span>
        <b>{label}</b>
      </div>
      <div
        className={`stage-canvas${canvasClassName ? ` ${canvasClassName}` : ""}`}
        data-direct-manipulation={directManipulation}
      >
        {children}
      </div>
      <StatStrip stats={stats} />
      <div
        className={`stage-message${success ? " success" : ""}`}
        role="status"
        aria-live="polite"
      >
        {message}
      </div>
    </div>
  );
}

export type LabValue = string | number;

export interface LabOption<T extends LabValue> {
  readonly value: T;
  readonly label: ReactNode;
}

export interface TabsProps<T extends LabValue> {
  readonly label: string;
  readonly value: T;
  readonly options: readonly LabOption<T>[];
  readonly variant?: "tabs" | "steps";
  readonly onChange: (value: T) => void;
}

/** 模式切换（control-tabs）或步骤切换（step-tabs）。 */
export function Tabs<T extends LabValue>({
  label,
  value,
  options,
  variant = "tabs",
  onChange
}: TabsProps<T>) {
  const className = variant === "steps" ? "step-tabs" : "control-tabs";
  return (
    <div className={className} role="group" aria-label={label}>
      {options.map(option => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            className={active ? "active" : undefined}
            aria-pressed={active}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export interface OptionButtonsProps<T extends LabValue> {
  readonly label: string;
  readonly items: readonly LabOption<T>[];
  readonly activeValue?: T;
  readonly className: string;
  readonly onSelect: (value: T) => void;
}

/** 竖排预设按钮：例题列表、数字快捷按钮、步进按钮共用。 */
export function OptionButtons<T extends LabValue>({
  label,
  items,
  activeValue,
  className,
  onSelect
}: OptionButtonsProps<T>) {
  return (
    <div className={className} role="group" aria-label={label}>
      {items.map(item => {
        const active = item.value === activeValue;
        return (
          <button
            key={String(item.value)}
            type="button"
            className={active ? "active" : undefined}
            aria-pressed={active}
            onClick={() => onSelect(item.value)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export interface ControlActionProps {
  readonly children: ReactNode;
  readonly onClick: () => void;
}

export function ControlAction({ children, onClick }: ControlActionProps) {
  return (
    <button className="control-action" type="button" onClick={onClick}>
      {children}
    </button>
  );
}
