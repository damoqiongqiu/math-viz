import { useMemo, useState } from "react";
import {
  advanceVerticalStep,
  createVerticalColumnsView,
  defaultVerticalPair,
  findVerticalSampleIndex,
  randomVerticalPair,
  verticalSamplePair
} from "./vertical-columns-model";
import type {
  NumberPair,
  VerticalColumn,
  VerticalColumnsMode,
  VerticalStep
} from "./vertical-columns-model";

export function useVerticalColumns() {
  const [mode, setMode] = useState<VerticalColumnsMode>("add");
  const [pair, setPair] = useState<NumberPair>(() => defaultVerticalPair("add"));
  const [step, setStep] = useState<VerticalStep>(0);
  const view = useMemo(() => createVerticalColumnsView(mode, pair, step), [mode, pair, step]);

  const selectMode = (next: VerticalColumnsMode) => {
    setMode(next);
    setPair(defaultVerticalPair(next));
    setStep(0);
  };

  const selectCase = (index: number) => {
    setPair(verticalSamplePair(mode, index));
    setStep(0);
  };

  const columnAction = (column: VerticalColumn) => {
    setStep(current => advanceVerticalStep(current, column));
  };

  const randomize = () => {
    setPair(randomVerticalPair(mode));
    setStep(0);
  };

  return {
    view,
    activeCase: findVerticalSampleIndex(mode, pair),
    selectMode,
    selectCase,
    setStep,
    columnAction,
    randomize
  };
}
