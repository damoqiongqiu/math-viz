import { useMemo, useState } from "react";
import {
  DEFAULT_TEN,
  clampTenNumber,
  createTenFrameView,
  nextTenFrameCount,
  randomTenNumber
} from "./ten-frame-model";

export function useTenFrameLab(initial: number = DEFAULT_TEN) {
  const [total, setTotalState] = useState(() => clampTenNumber(initial));
  const view = useMemo(() => createTenFrameView(total), [total]);

  return {
    view,
    setTotal: (value: number) => setTotalState(clampTenNumber(value)),
    step: (delta: number) => setTotalState(current => clampTenNumber(current + delta)),
    clickCell: (index: number) => setTotalState(current => nextTenFrameCount(current, index)),
    randomize: () => setTotalState(randomTenNumber())
  };
}
