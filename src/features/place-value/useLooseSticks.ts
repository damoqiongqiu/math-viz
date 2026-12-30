import { useMemo, useState } from "react";
import {
  DEFAULT_STICKS,
  addLooseStick,
  clampSticks,
  createLooseSticksView,
  randomSticks,
  removeLooseStick,
  stepSticks
} from "./loose-sticks-model";

export function useLooseSticks(initial: number = DEFAULT_STICKS) {
  const [total, setTotal] = useState(() => clampSticks(initial));
  const view = useMemo(() => createLooseSticksView(total), [total]);

  return {
    view,
    setTotal: (next: number) => setTotal(clampSticks(next)),
    step: (delta: number) => setTotal(current => stepSticks(current, delta)),
    addStick: () => setTotal(current => addLooseStick(current)),
    removeStick: () => setTotal(current => removeLooseStick(current)),
    randomize: () => setTotal(randomSticks())
  };
}
