import { useMemo, useState } from "react";
import {
  clampDenominator,
  contiguousSelection,
  createFractionSnapshot,
  randomFraction,
  toggleFractionCell
} from "./fraction-strip-model";

export function useFractionStrip(initialDenominator = 4, initialNumerator = 0) {
  const [denominator, setDenominatorState] = useState(() => clampDenominator(initialDenominator));
  const [selected, setSelected] = useState<ReadonlySet<number>>(() =>
    contiguousSelection(initialNumerator, initialDenominator)
  );

  const snapshot = useMemo(
    () => createFractionSnapshot(selected, denominator),
    [denominator, selected]
  );

  const setDenominator = (value: number) => {
    setDenominatorState(clampDenominator(value));
    // A new cut changes the unit fraction, so painted parts must be chosen again.
    setSelected(new Set());
  };

  const setNumerator = (value: number) => {
    setSelected(contiguousSelection(value, denominator));
  };

  const toggleCell = (cell: number) => {
    setSelected(current => toggleFractionCell(current, cell, denominator));
  };

  const randomize = () => {
    const next = randomFraction();
    setDenominatorState(next.denominator);
    setSelected(contiguousSelection(next.numerator, next.denominator));
  };

  return {
    snapshot,
    setDenominator,
    setNumerator,
    toggleCell,
    randomize
  };
}
