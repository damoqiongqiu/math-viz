// @ts-nocheck
/** 综合练习生成器注册表。 */
import type { PracticeQuestion } from "./types.ts";
import type { PracticeRng } from "./rng.ts";
import {
  addSub, algebra, bigMultDiv, countCompare, mixedOps, multTable, numSense, operationLaws, timesMeaning, wordProblems
} from "./generators-arithmetic.ts";
import { decimals, fractions, patterns, percentages, ratioProportion } from "./generators-rational.ts";
import {
  angles, areaPerimeter, chickenRabbit, circleMath, combinations, dataInterpret, moneyMath, motionMath, observeMath,
  optimize, phoneCall, pigeonhole, plantTree, positionMath, probabilityMath, reasoning, setVenn, shapes, solidMath,
  timeDate, triangleQuad, unitConvert
} from "./generators-domain.ts";
import { factorMultiple, negativeMath, parityMath } from "./generators-misc.ts";

export type PracticeGenerator = (rng: PracticeRng, params: any, count: number, level: number) => PracticeQuestion[];

export const GENERATORS: Readonly<Record<string, PracticeGenerator>> = {
  countCompare,
  numSense,
  addSub,
  multTable,
  timesMeaning,
  bigMultDiv,
  mixedOps,
  operationLaws,
  wordProblems,
  algebra,
  fractions,
  decimals,
  percentages,
  ratioProportion,
  patterns,
  unitConvert,
  timeDate,
  moneyMath,
  areaPerimeter,
  angles,
  shapes,
  triangleQuad,
  circleMath,
  solidMath,
  positionMath,
  motionMath,
  observeMath,
  dataInterpret,
  probabilityMath,
  combinations,
  chickenRabbit,
  plantTree,
  pigeonhole,
  optimize,
  phoneCall,
  setVenn,
  reasoning,
  factorMultiple,
  negativeMath,
  parityMath
};
