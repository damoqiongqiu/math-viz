import { useMemo, useState } from "react";
import {
  createSumDifferenceView,
  normalizeSumDifference,
  randomSumDifference
} from "./sum-difference-model";
import type {
  SumDifferenceInput,
  SumDifferenceMode
} from "./sum-difference-model";

export function useSumDifferenceLab(initial: SumDifferenceInput = { sum: 20, difference: 4 }) {
  const [mode, setMode] = useState<SumDifferenceMode>("big");
  const [input, setInput] = useState<SumDifferenceInput>(() => normalizeSumDifference(initial));
  const view = useMemo(() => createSumDifferenceView(input, mode), [input, mode]);

  const setSum = (sum: number) => {
    setInput({ sum, difference: view.difference });
  };

  const setDifference = (difference: number) => {
    setInput({ sum: view.sum, difference });
  };

  const randomize = () => {
    setInput(randomSumDifference());
  };

  return {
    mode,
    view,
    setMode,
    setSum,
    setDifference,
    randomize
  };
}
