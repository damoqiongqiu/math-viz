import { useMemo, useState } from "react";
import {
  DEFAULT_FIVE,
  applyFiveFramePointer,
  clampFrameNumber,
  createFiveFrameView,
  normalizeOperands,
  randomFrameNumber,
  randomFrameOperands
} from "./five-frame-model";
import type { FiveFrameMode, FiveFrameOperands, FiveFrameTarget } from "./five-frame-model";

export function useFiveFrameLab() {
  const [mode, setModeState] = useState<FiveFrameMode>("number");
  const [number, setNumberState] = useState(DEFAULT_FIVE);
  const [operands, setOperands] = useState<FiveFrameOperands>({ a: 2, b: 2 });
  const view = useMemo(
    () => createFiveFrameView(mode, number, operands.a, operands.b),
    [mode, number, operands]
  );

  const setMode = (next: FiveFrameMode) => {
    setModeState(next);
    setOperands(current => normalizeOperands(next, current.a, current.b));
  };

  const setA = (value: number) => {
    setOperands(current => normalizeOperands(mode, value, current.b));
  };

  const setB = (value: number) => {
    setOperands(current => normalizeOperands(mode, current.a, value));
  };

  const pointer = (target: FiveFrameTarget) => {
    setOperands(current => applyFiveFramePointer(mode, current, target));
  };

  const randomize = () => {
    if (mode === "number") {
      setNumberState(randomFrameNumber());
      return;
    }
    const next = randomFrameOperands();
    setOperands(normalizeOperands(mode, next.a, next.b));
  };

  return {
    view,
    setMode,
    setNumber: (value: number) => setNumberState(clampFrameNumber(value)),
    setA,
    setB,
    pointer,
    randomize
  };
}
