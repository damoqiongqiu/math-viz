import { useMemo, useState } from "react";
import {
  advancePlaceValueWork,
  createPlaceValueBlocksView,
  defaultPair,
  findSampleIndex,
  randomPlaceValuePair,
  samplePair
} from "./place-value-blocks-model";
import type {
  NumberPair,
  PlaceValueBlocksMode,
  PlaceValuePlace
} from "./place-value-blocks-model";

export function usePlaceValueBlocks() {
  const [mode, setMode] = useState<PlaceValueBlocksMode>("add");
  const [pair, setPair] = useState<NumberPair>(() => defaultPair("add"));
  const [worked, setWorked] = useState({ workedTens: 0, workedOnes: 0 });
  const view = useMemo(
    () => createPlaceValueBlocksView(mode, pair, worked.workedTens, worked.workedOnes),
    [mode, pair, worked]
  );

  const selectMode = (next: PlaceValueBlocksMode) => {
    setMode(next);
    setPair(defaultPair(next));
    setWorked({ workedTens: 0, workedOnes: 0 });
  };

  const selectCase = (index: number) => {
    setPair(samplePair(mode, index));
    setWorked({ workedTens: 0, workedOnes: 0 });
  };

  const work = (place: PlaceValuePlace) => {
    setWorked(advancePlaceValueWork(view, place));
  };

  const randomize = () => {
    setPair(randomPlaceValuePair(mode));
    setWorked({ workedTens: 0, workedOnes: 0 });
  };

  return {
    view,
    activeCase: findSampleIndex(mode, pair),
    selectMode,
    selectCase,
    work,
    randomize
  };
}
