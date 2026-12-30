/**
 * 凑十法 / 破十法共用展示组件：TenBead（圆片）、TenBox（十格框）与 StrategyBoard（双框 + 算式说明）。
 */
import type { ReactNode } from "react";

export type BeadTone = "" | "orange" | "green";

/** 凑十 / 破十实验台里的一枚圆片。 */
export function TenBead({ tone = "", extra = "" }: { readonly tone?: BeadTone; readonly extra?: string }) {
  const className = ["ten-bead", tone, extra].filter(Boolean).join(" ");
  return <i className={className} />;
}

export interface TenBoxProps {
  readonly label: string;
  readonly cells: readonly ReactNode[];
}

/** 十格圆片框：左右两个加数 / 被减数共用。 */
export function TenBox({ label, cells }: TenBoxProps) {
  return (
    <div className="frame-wrap">
      <h3>{label}</h3>
      <div className="ten-box">{cells}</div>
    </div>
  );
}

export interface StrategyBoardProps {
  readonly equation: ReactNode;
  readonly children: ReactNode;
}

export function StrategyBoard({ equation, children }: StrategyBoardProps) {
  return (
    <div className="strategy-board">
      <div className="frame-pair">{children}</div>
      <div className="strategy-equation" aria-live="polite">
        {equation}
      </div>
    </div>
  );
}
