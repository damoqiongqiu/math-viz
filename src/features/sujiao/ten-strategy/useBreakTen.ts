import { useMemo, useState } from "react";
import {
  createBreakTenView,
  normalizeBreakTen,
  randomBreakTenPair,
  restoreBreakTenBead,
  takeBreakTenBead
} from "./break-ten-model";
import type { BreakTenStep } from "./break-ten-model";

interface BreakTenState {
  readonly a: number;
  readonly b: number;
  readonly step: BreakTenStep;
  readonly removed: number;
}

function initialBreakTenState(): BreakTenState {
  const pair = normalizeBreakTen(13, 8);
  return { a: pair.a, b: pair.b, step: 0, removed: 0 };
}

export function useBreakTen() {
  const [state, setState] = useState<BreakTenState>(initialBreakTenState);
  const view = useMemo(
    () => createBreakTenView(state.a, state.b, state.step, state.removed),
    [state]
  );

  const setA = (value: number) => {
    setState(current => {
      const next = normalizeBreakTen(value, current.b);
      return { a: next.a, b: next.b, step: 0, removed: 0 };
    });
  };

  const setB = (value: number) => {
    setState(current => {
      const next = normalizeBreakTen(current.a, value);
      return { a: next.a, b: next.b, step: 0, removed: 0 };
    });
  };

  const selectStep = (step: BreakTenStep) => {
    setState(current => ({
      ...current,
      step,
      removed: step === 0 ? 0 : current.b
    }));
  };

  const takeBead = () => {
    setState(current => {
      const currentView = createBreakTenView(current.a, current.b, current.step, current.removed);
      return { ...current, ...takeBreakTenBead(currentView) };
    });
  };

  const restoreBead = () => {
    setState(current => {
      const currentView = createBreakTenView(current.a, current.b, current.step, current.removed);
      return { ...current, ...restoreBreakTenBead(currentView) };
    });
  };

  const randomize = () => {
    const raw = randomBreakTenPair();
    const pair = normalizeBreakTen(raw.a, raw.b);
    setState({ a: pair.a, b: pair.b, step: 0, removed: 0 });
  };

  return { view, setA, setB, selectStep, takeBead, restoreBead, randomize };
}
