import { useMemo, useState } from "react";
import {
  DEFAULT_HUNDRED,
  clampHundredNumber,
  createHundredLabView,
  randomHundredNumber,
  stepHundredNumber
} from "./number-to-100-model";
import type { HundredLabMode } from "./number-to-100-model";

export function useSticksAndHundred(initial: number = DEFAULT_HUNDRED) {
  const [mode, setMode] = useState<HundredLabMode>("sticks");
  const [number, setNumberState] = useState(() => clampHundredNumber(initial));
  const view = useMemo(() => createHundredLabView(mode, number), [mode, number]);

  const step = (delta: number) => setNumberState(current => stepHundredNumber(current, delta));

  return {
    view,
    setMode,
    setNumber: (value: number) => setNumberState(clampHundredNumber(value)),
    step,
    addBundle: () => step(10),
    removeBundle: () => step(-10),
    addOne: () => step(1),
    removeOne: () => step(-1),
    randomize: () => setNumberState(randomHundredNumber())
  };
}
