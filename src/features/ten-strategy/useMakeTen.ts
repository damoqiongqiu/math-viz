import { useMemo, useState } from "react";
import {
  createMakeTenView,
  makeTenNeed,
  moveMakeTenBead,
  normalizeMakeTen,
  randomMakeTenPair,
  returnMakeTenBead
} from "./make-ten-model";
import type { MakeTenStep } from "./make-ten-model";

interface MakeTenState {
  readonly a: number;
  readonly b: number;
  readonly step: MakeTenStep;
  readonly moved: number;
}

function initialMakeTenState(): MakeTenState {
  const pair = normalizeMakeTen(9, 5);
  return { a: pair.a, b: pair.b, step: 0, moved: 0 };
}

export function useMakeTen() {
  const [state, setState] = useState<MakeTenState>(initialMakeTenState);
  const view = useMemo(
    () => createMakeTenView(state.a, state.b, state.step, state.moved),
    [state]
  );

  const setA = (value: number) => {
    setState(current => {
      const next = normalizeMakeTen(value, current.b);
      return { a: next.a, b: next.b, step: 0, moved: 0 };
    });
  };

  const setB = (value: number) => {
    setState(current => {
      const next = normalizeMakeTen(current.a, value);
      return { a: next.a, b: next.b, step: 0, moved: 0 };
    });
  };

  const selectStep = (step: MakeTenStep) => {
    setState(current => {
      const need = makeTenNeed(current.a);
      return { ...current, step, moved: step === 0 ? 0 : need };
    });
  };

  const moveBead = () => {
    setState(current => {
      const currentView = createMakeTenView(current.a, current.b, current.step, current.moved);
      return { ...current, ...moveMakeTenBead(currentView) };
    });
  };

  const returnBead = () => {
    setState(current => {
      const currentView = createMakeTenView(current.a, current.b, current.step, current.moved);
      return { ...current, ...returnMakeTenBead(currentView) };
    });
  };

  const randomize = () => {
    const raw = randomMakeTenPair();
    const pair = normalizeMakeTen(raw.a, raw.b);
    setState({ a: pair.a, b: pair.b, step: 0, moved: 0 });
  };

  return { view, setA, setB, selectStep, moveBead, returnBead, randomize };
}
