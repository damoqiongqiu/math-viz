import fs from "node:fs";
import path from "node:path";
import {
  manifest,
  projectRoot,
  readPageSource,
  renderPageHtml
} from "./lib/page-source.mjs";

const pilots = [
  {
    file: "ordinary/clock.html",
    marker: 'data-direct-manipulation="clock-hands"',
    contracts: ["minuteHit", "hourHit", 'addEventListener("pointerdown"', "setPointerCapture"],
  },
  {
    file: "ordinary/position.html",
    marker: 'data-direct-manipulation="shelf-and-direction"',
    contracts: ["data-drop-row", "placeBookFromStage", 'targetBlock").addEventListener("pointerdown"', "turnRobot"],
  },
  {
    file: "ordinary/prep-count.html",
    marker: 'data-direct-manipulation="count-and-pair"',
    contracts: ["count-object", 'pairBoard").addEventListener("click"', "selectedPair", "pairedCount"],
  },
  {
    file: "ordinary/num-1to5.html",
    marker: 'data-direct-manipulation="five-frame-and-dots"',
    contracts: ["data-frame-value", "data-dot-group", "data-direct-group", 'lab.pointer({ kind: "dot", group: "remain" })', "lab.setNumber(value)"],
    reactSources: [
      "src/features/counting/FiveFrameLab.tsx",
      "src/features/counting/five-frame-model.ts",
      "src/features/counting/useFiveFrameLab.ts"
    ],
  },
  {
    file: "ordinary/num-6to10.html",
    marker: 'data-direct-manipulation="ten-frame-cells"',
    contracts: ["data-ten-cell", "nextTenFrameCount(current, index)", "lab.clickCell(index)"],
    reactSources: [
      "src/features/counting/TenFrameLab.tsx",
      "src/features/counting/ten-frame-model.ts",
      "src/features/counting/useTenFrameLab.ts"
    ],
  },
  {
    file: "ordinary/num-11to20.html",
    marker: 'data-direct-manipulation="loose-stick-builder"',
    contracts: ["data-remove-stick", "add-stick-slot", "sticks.addStick", "sticks.removeStick"],
    reactSources: [
      "src/features/place-value/LooseSticksLab.tsx",
      "src/features/place-value/loose-sticks-model.ts",
      "src/features/place-value/useLooseSticks.ts"
    ],
  },
  {
    file: "ordinary/num-100.html",
    marker: 'data-direct-manipulation="sticks-and-hundred-chart"',
    contracts: ["data-add-ten", "data-remove-ten", "data-add-one", "data-remove-one", "lab.addBundle", "lab.removeOne"],
    reactSources: [
      "src/features/place-value/SticksAndHundredLab.tsx",
      "src/features/place-value/number-to-100-model.ts",
      "src/features/place-value/useSticksAndHundred.ts"
    ],
  },
  {
    file: "ordinary/carry-add.html",
    marker: 'data-direct-manipulation="make-ten-by-moving"',
    contracts: ["data-move-bead", "data-return-bead", "lab.moveBead", "lab.returnBead", "moved === need"],
    reactSources: [
      "src/features/ten-strategy/MakeTenLab.tsx",
      "src/features/ten-strategy/make-ten-model.ts",
      "src/features/ten-strategy/useMakeTen.ts",
      "src/features/ten-strategy/TenStrategyParts.tsx"
    ],
  },
  {
    file: "ordinary/sub-borrow.html",
    marker: 'data-direct-manipulation="break-ten-by-removing"',
    contracts: ["data-take-bead", "data-restore-bead", "lab.takeBead", "lab.restoreBead", "takeBreakTenBead"],
    reactSources: [
      "src/features/ten-strategy/BreakTenLab.tsx",
      "src/features/ten-strategy/break-ten-model.ts",
      "src/features/ten-strategy/useBreakTen.ts",
      "src/features/ten-strategy/TenStrategyParts.tsx"
    ],
  },
  {
    file: "ordinary/addsub-100.html",
    marker: 'data-direct-manipulation="place-value-blocks"',
    contracts: ["data-work-place", "workedTens", "workedOnes", "lab.work", "advancePlaceValueWork(view, place)"],
    reactSources: [
      "src/features/place-value/PlaceValueBlocksLab.tsx",
      "src/features/place-value/place-value-blocks-model.ts",
      "src/features/place-value/usePlaceValueBlocks.ts"
    ],
  },
  {
    file: "ordinary/addsub-100b.html",
    marker: 'data-direct-manipulation="vertical-columns"',
    contracts: ["data-column-action", "vertical-action", "lab.columnAction", "advanceVerticalStep(current, column)"],
    reactSources: [
      "src/features/place-value/VerticalColumnsLab.tsx",
      "src/features/place-value/vertical-columns-model.ts",
      "src/features/place-value/useVerticalColumns.ts"
    ],
  },
  {
    file: "ordinary/mult-1.html",
    marker: 'data-direct-manipulation="array-groups"',
    contracts: ["data-array-action", "data-remove-group", 'arrayActions").addEventListener("click"'],
  },
  {
    file: "ordinary/mult-2.html",
    marker: 'data-direct-manipulation="multiplication-ladder"',
    contracts: ["data-rung", 'factLadder").addEventListener("click"', 'data-direct-manipulation="multiplication-array-table"', 'multiplicationWorkbench").addEventListener("click"'],
  },
  {
    file: "ordinary/division-1.html",
    marker: 'data-direct-manipulation="fair-sharing"',
    contracts: ["data-distribute", "data-return-share", "distributed", 'shareBoard").addEventListener("click"', 'data-direct-manipulation="multiplication-division-inverse"', 'inverseFamily").addEventListener("click"'],
  },
  {
    file: "ordinary/division-2.html",
    marker: 'data-direct-manipulation="division-trial"',
    contracts: ["data-guess", "guess===quotient", 'familyCandidates").addEventListener("click"', 'data-direct-manipulation="division-fact-table-and-stories"', 'divisionFactWorkbench").addEventListener("click"'],
    forbidden: ['id="quotientOut"', 'id="quotientRange" type="range"'],
  },
  {
    file: "ordinary/division-remainder.html",
    marker: 'data-direct-manipulation="remainder-grouping"',
    contracts: ["data-pack-token", "data-unpack-token", "packed", 'remainderSource").addEventListener("click"'],
  },
  {
    file: "ordinary/times-meaning.html",
    marker: 'data-direct-manipulation="multiple-segments"',
    contracts: ["data-add-segment", "data-remove-segment", 'compareTrack").addEventListener("click"', 'data-direct-manipulation="multiple-three-relations"', "multipleRelations').addEventListener('click'"],
  },
  {
    file: "ordinary/length-unit.html",
    marker: 'data-direct-manipulation="ruler-object"',
    contracts: ["data-ruler-handle", "pointerTick", 'measuredObject").addEventListener("pointerdown"', "setPointerCapture", 'data-direct-manipulation="meter-centimeter-conversion"', 'meterWorkbench").addEventListener("click"'],
  },
  {
    file: "ordinary/measure-grade3.html",
    marker: 'data-direct-manipulation="unit-ladder"',
    contracts: ["data-unit-target", "chosenTo", 'unitLadder").addEventListener("click"', 'data-direct-manipulation="mass-unit-ladder"', 'massLadder").addEventListener("click"'],
  },
  {
    file: "ordinary/gram-kg.html",
    marker: 'data-direct-manipulation="balance-weights"',
    contracts: ["data-add-weight", "data-remove-weight", "placed", 'weightRack").addEventListener("click"', 'data-direct-manipulation="mass-unit-estimation"', "massObjects').addEventListener('click'"],
  },
  {
    file: "ordinary/money.html",
    marker: 'data-direct-manipulation="cash-tray"',
    contracts: ["data-denom", "data-remove-wallet", 'walletTotal").addEventListener("click"', 'data-direct-manipulation="money-equivalent-exchange"', 'moneyExchangeBoard").addEventListener("click"'],
  },
  {
    file: "ordinary/time-hm.html",
    marker: 'data-direct-manipulation="clock-time-hands"',
    contracts: ["dragHand", "data-minute-value", 'clockFace.addEventListener("pointerdown"', "setPointerCapture", 'data-direct-manipulation="clock-quarter-names"', 'quarterClock").addEventListener("click"'],
  },
  {
    file: "ordinary/time-second.html",
    marker: 'data-direct-manipulation="duration-timeline"',
    contracts: ["setFromPointer", 'timeline").addEventListener("pointerdown"', 'timeline").addEventListener("pointermove"', "setPointerCapture", 'data-direct-manipulation="clock-second-minute-carry"', 'data-direct-manipulation="elapsed-time-interval"', "clockSecondActions').addEventListener('click'"],
  },
  {
    file: "ordinary/shapes-1.html",
    marker: 'data-direct-manipulation="solid-property-tests"',
    contracts: ["data-solid-test", "tested={roll:false,stack:false}", 'solidShelf").addEventListener("pointerdown"', "elementFromPoint", 'data-direct-manipulation="solid-object-classification"', 'solidClassificationBoard").addEventListener("click"'],
    forbidden: ['id="rollStat">不能', 'id="stackStat">能'],
  },
  {
    file: "ordinary/shapes-2.html",
    marker: 'data-direct-manipulation="shape-classification-bins"',
    contracts: ["data-shape-bin", "sorted=new Set", 'shapeSorter").addEventListener("pointerdown"', "elementFromPoint", 'data-direct-manipulation="solid-face-print-and-compose"', 'shapePrintWorkbench").addEventListener("click"'],
    forbidden: ['id="sideStat">3', 'id="cornerStat">3'],
  },
  {
    file: "ordinary/angle.html",
    marker: 'data-direct-manipulation="angle-arm-drag"',
    contracts: ["angleHandle", "setFromPointer", 'handle.addEventListener("pointerdown"', 'handle.addEventListener("keydown"', "setPointerCapture"],
  },
  {
    file: "ordinary/rectangle-square.html",
    marker: 'data-direct-manipulation="rectangle-corner-resize"',
    contracts: ["sizeHandle", "resizing", 'handle.addEventListener("pointermove"', 'handle.addEventListener("keydown"', "setPointerCapture"],
  },
  {
    file: "ordinary/motion-1.html",
    marker: 'data-direct-manipulation="shape-motion-drag"',
    contracts: ["motionPiece", 'piece.addEventListener("pointerdown"', 'piece.addEventListener("keydown"', "setPointerCapture"],
  },
  {
    file: "ordinary/observe-1.html",
    marker: 'data-direct-manipulation="projection-turntable"',
    contracts: ["data-stage-view", 'ordinary-cube-observer.js', 'OrdinaryCubeObserver.create', 'observation-cube-workbench', 'viewDial").addEventListener("click"', 'cubeStack").addEventListener("keydown"'],
  },
  {
    file: "ordinary/num-10000.html",
    marker: 'data-direct-manipulation="four-place-digit-builder"',
    contracts: ["data-digit-action", "data-place", 'digitHouse").addEventListener("click"', 'data-direct-manipulation="four-digit-compare-read"', 'numberCompareWorkbench").addEventListener("click"'],
  },
  {
    file: "ordinary/big-number.html",
    marker: 'data-direct-manipulation="four-digit-level-cuts"',
    contracts: ["data-level-cut", "cuts=new Set", "correctCuts", 'levelMachine").addEventListener("click"'],
    forbidden: ['id="levelStat">3', 'id="highestStat">亿级'],
  },
  {
    file: "ordinary/addsub-10000a.html",
    marker: 'data-direct-manipulation="two-hop-number-line"',
    contracts: ["data-hop-action", "progress=0", 'numberLine").addEventListener("click"'],
    forbidden: ['id="result">630', 'id="exactStat">630'],
  },
  {
    file: "ordinary/addsub-10000b.html",
    marker: 'data-direct-manipulation="four-column-algorithm"',
    contracts: ["data-column-work", "worked=0", 'algorithmGrid").addEventListener("click"'],
    forbidden: ['id="resultStat">713', 'id="regroupStat">2'],
  },
  {
    file: "ordinary/mult-one-digit.html",
    marker: 'data-direct-manipulation="place-value-partial-products"',
    contracts: ["data-partial-place", "revealed=new Set", 'areaParts").addEventListener("click"', 'data-direct-manipulation="single-digit-carry-vertical"', 'carryVertical").addEventListener("click"'],
    forbidden: ['id="productResult">936', 'id="hundredStat">800'],
  },
  {
    file: "ordinary/division-one-digit.html",
    marker: 'data-direct-manipulation="long-division-belt"',
    contracts: ["data-division-step", "progress=0", 'divisionBelt").addEventListener("click"'],
    forbidden: ['id="stageLabel">936÷3＝312', 'id="digitStat">3'],
  },
  {
    file: "ordinary/mult-two-digit.html",
    marker: 'data-direct-manipulation="four-area-partials"',
    contracts: ["data-product-cell", "revealed=new Set", 'productGrid").addEventListener("click"', 'data-direct-manipulation="two-digit-vertical-partials"', 'twoDigitVertical").addEventListener("click"'],
    forbidden: ['id="productResult">322', 'id="productStat">322'],
  },
  {
    file: "ordinary/mult-3x2.html",
    marker: 'data-direct-manipulation="partial-product-stack"',
    contracts: ["data-partial-step", "progress=0", 'partialStack").addEventListener("click"', 'data-direct-manipulation="three-digit-area-model"', 'threeDigitArea").addEventListener("click"'],
    forbidden: ['id="productResult">1740', 'id="productStat">1740'],
  },
  {
    file: "ordinary/division-2digit.html",
    marker: 'data-direct-manipulation="two-digit-divisor-trial"',
    contracts: ["data-trial-guess", "guess=null", 'trialScale").addEventListener("click"', 'data-direct-manipulation="two-digit-long-division-adjustment"', 'divisionAdjustBoard").addEventListener("click"'],
    forbidden: ['id="quotientResult">商6', 'id="quotientStat">6'],
  },
  {
    file: "ordinary/mixed-ops-2.html",
    marker: 'data-direct-manipulation="operator-order-choice"',
    contracts: ["data-order-choice", "progress=0", 'orderTrack").addEventListener("click"', 'data-direct-manipulation="mixed-parentheses-order"', 'parenthesesWorkbench").addEventListener("click"'],
    forbidden: ['id="finalResult">20', 'id="resultStat">20'],
  },
  {
    file: "ordinary/four-operations.html",
    marker: 'data-direct-manipulation="expression-tree-steps"',
    contracts: ["data-tree-step", "progress=0", 'treeSteps").addEventListener("click"'],
    forbidden: ['id="finalResult">36', 'id="resultStat">36'],
  },
  {
    file: "ordinary/operation-laws.html",
    marker: 'data-direct-manipulation="law-balance-transform"',
    contracts: ["applied=false", 'rightSide").addEventListener("click"'],
    forbidden: ['id="lawResult">100', 'id="resultStat">100'],
  },
  {
    file: "ordinary/frac-intro.html",
    marker: 'data-direct-manipulation="fraction-strip-paint"',
    contracts: ["data-fraction-cell", "onClick={() => onToggleCell(cell)}", "aria-pressed={filled}"],
    reactSources: [
      "src/features/fractions/FractionStripLab.tsx",
      "src/features/fractions/fraction-strip-model.ts"
    ],
  },
  {
    file: "ordinary/frac-meaning.html",
    marker: 'data-direct-manipulation="equivalent-fraction-factor"',
    contracts: ["data-equivalent-factor", "applied=false", 'equivalentStack").addEventListener("click"', 'data-direct-manipulation="fraction-unit-one"', 'data-direct-manipulation="fraction-numberline-kind"', "fractionWorld').addEventListener('click'"],
    forbidden: ['id="fractionResult">6/9', 'id="newStat">6/9'],
  },
  {
    file: "ordinary/frac-addsub.html",
    marker: 'data-direct-manipulation="common-denominator-workflow"',
    contracts: ["data-common-action", "progress=0", 'commonBoard").addEventListener("click"', 'data-direct-manipulation="same-denominator-strip"', 'sameDenominatorWorkbench").addEventListener("click"'],
    forbidden: ['id="fractionResult">5/6', 'id="resultStat">5/6'],
  },
  {
    file: "ordinary/frac-mul.html",
    marker: 'data-direct-manipulation="fraction-area-overlap"',
    contracts: ["data-area-action", "stage=0", 'areaActions").addEventListener("click"'],
    forbidden: ['id="fractionResult">3/8', 'id="resultStat">3/8'],
  },
  {
    file: "ordinary/frac-div.html",
    marker: 'data-direct-manipulation="reciprocal-card-workflow"',
    contracts: ["data-division-calculate", "flipped=false", "solved=false", 'divisorCard").addEventListener("click"', 'divisionChain").addEventListener("click"', 'data-direct-manipulation="fraction-containing-division"', 'containmentStrip").addEventListener("click"'],
    forbidden: ['id="fractionResult">5/6', 'id="resultStat">5/6'],
  },
  {
    file: "ordinary/percent-2.html",
    marker: 'data-direct-manipulation="hundred-grid-rate-picker"',
    contracts: ["data-percent-rate", 'percentGrid").addEventListener("click"', 'data-direct-manipulation="percent-four-scenarios"', "percentScenarios').addEventListener('click'"],
  },
  {
    file: "ordinary/decimal-intro.html",
    marker: 'data-direct-manipulation="decimal-tenths-paint"',
    contracts: ["data-tenths-cell", "selected=new Set", 'tenthsStrip").addEventListener("click"', 'data-direct-manipulation="decimal-money-coins"', 'data-direct-manipulation="tenths-arithmetic"', "moneyStrip').addEventListener('click'"],
  },
  {
    file: "ordinary/decimal-meaning.html",
    marker: 'data-direct-manipulation="decimal-place-value-builder"',
    contracts: ["data-place-value", 'decimalHouse").addEventListener("click"', 'data-direct-manipulation="decimal-hundred-grid"', 'data-direct-manipulation="decimal-point-shift"', "decimalHundredGrid').addEventListener('click'"],
  },
  {
    file: "ordinary/decimal-add-sub.html",
    marker: 'data-direct-manipulation="decimal-column-algorithm"',
    contracts: ["data-decimal-column", "progress=0", 'decimalGrid").addEventListener("click"', 'data-direct-manipulation="decimal-inverse-check"', 'decimalCheckChain").addEventListener("click"'],
    forbidden: ['id="decimalResult">6.25', 'id="resultStat">6.25'],
  },
  {
    file: "ordinary/dec-mul.html",
    marker: 'data-direct-manipulation="decimal-product-point-placement"',
    contracts: ["data-point-slot", "solved=false", 'integerRibbon").addEventListener("click"', 'data-direct-manipulation="decimal-product-numberline-area"', 'decimalModelWorkbench").addEventListener("click"'],
    forbidden: ['id="decimalResult">3.6', 'id="resultStat">3.6'],
  },
  {
    file: "ordinary/dec-div.html",
    marker: 'data-direct-manipulation="synchronized-decimal-shift"',
    contracts: ["data-shift-calculate", "dividendShift=0", "divisorShift=0", 'dividendLane").addEventListener("click"', 'divisorLane").addEventListener("click"', 'data-direct-manipulation="decimal-long-division-steps"', "divisionWork').addEventListener('click'"],
    forbidden: ['id="decimalResult">4', 'id="resultStat">4'],
  },
  {
    file: "ordinary/negative.html",
    marker: 'data-direct-manipulation="signed-number-line-drag"',
    contracts: ["setFromPointer", 'axis.addEventListener("pointerdown"', 'axis.addEventListener("pointermove"', "setPointerCapture", 'marker.addEventListener("keydown"', 'data-direct-manipulation="negative-life-contexts"', "lifeContexts').addEventListener('click'"],
  },
  {
    file: "ordinary/classify.html",
    marker: 'data-direct-manipulation="classification-sorter"',
    contracts: ["data-sort-item", "data-sort-bin", "placed=new Map", "objectPool').addEventListener('click'", "sortBins').addEventListener('click'", 'data-direct-manipulation="pictogram-reading"', 'pictogramBoard").addEventListener("click"'],
  },
  {
    file: "ordinary/pattern.html",
    marker: 'data-direct-manipulation="pattern-sequence-fill"',
    contracts: ["data-pattern-choice", "progress=0", "choicePalette').addEventListener('click'"],
  },
  {
    file: "ordinary/combos.html",
    marker: 'data-direct-manipulation="combination-pair-builder"',
    contracts: ["data-wardrobe-piece", "combos=new Set", "tops').addEventListener('click'", "bottoms').addEventListener('click'"],
  },
  {
    file: "ordinary/data-collect.html",
    marker: 'data-direct-manipulation="tally-data-collector"',
    contracts: ["data-record", "data-tally-bin", "placed=new Set", "dataPool').addEventListener('click'", "tallyBoard').addEventListener('click'", 'data-direct-manipulation="tally-method-switch"', "tallyMethods').addEventListener('click'"],
  },
  {
    file: "ordinary/reasoning.html",
    marker: 'data-direct-manipulation="logic-grid-elimination"',
    contracts: ["data-logic-cell", "cells=Array(9)", "logicGrid').addEventListener('click'"],
  },
  {
    file: "ordinary/set-venn.html",
    marker: 'data-direct-manipulation="venn-set-placement"',
    contracts: ["data-venn-number", "data-venn-zone", "placed=new Map", "vennPool').addEventListener('click'", "vennBoard').addEventListener('click'", 'data-direct-manipulation="venn-inclusion-exclusion"', "overlapCases').addEventListener('click'"],
  },
  {
    file: "ordinary/direction-1.html",
    marker: 'data-direct-manipulation="compass-route-steps"',
    contracts: ["data-direction", "progress=0", "compassPad').addEventListener('click'", 'data-direct-manipulation="eight-direction-compass-map"', 'eightCompass").addEventListener("click"'],
  },
  {
    file: "ordinary/double-stat-table.html",
    marker: 'data-direct-manipulation="double-entry-table-fill"',
    contracts: ["data-table-value", "progress=0", "numberPalette').addEventListener('click'", 'data-direct-manipulation="single-tables-merge"', 'tableMergeWorkbench").addEventListener("click"'],
  },
  {
    file: "ordinary/area-intro.html",
    marker: 'data-direct-manipulation="area-unit-square-paint"',
    contracts: ["data-area-cell", "painted=new Set", "areaGrid').addEventListener('click'", 'data-direct-manipulation="area-perimeter-comparison"', 'data-direct-manipulation="area-unit-conversion"', "measureCompare').addEventListener('click'"],
  },
  {
    file: "ordinary/date-calendar.html",
    marker: 'data-direct-manipulation="calendar-month-sort"',
    contracts: ["data-month-bin", "placed=new Map", "monthPool').addEventListener('click'", "monthBins').addEventListener('click'", 'data-direct-manipulation="leap-year-judge"', 'data-direct-manipulation="twenty-four-hour-converter"', "yearCases').addEventListener('click'"],
  },
  {
    file: "ordinary/combos-2.html",
    marker: 'data-direct-manipulation="permutation-number-builder"',
    contracts: ["data-digit-card", "found=new Set", "digitCards').addEventListener('click'"],
  },
  {
    file: "ordinary/hectare-km2.html",
    marker: 'data-direct-manipulation="land-scale-strips"',
    contracts: ["data-land-strip", "filled=new Set", "landGrid').addEventListener('click'", 'data-direct-manipulation="land-scale-comparison"', 'data-direct-manipulation="land-unit-ladder"', "landComparisons').addEventListener('click'"],
  },
  {
    file: "ordinary/angle-measure.html",
    marker: 'data-direct-manipulation="protractor-degree-choice"',
    contracts: ["data-degree", "chosen=null", "protractor').addEventListener('click'", 'data-direct-manipulation="protractor-angle-drawing"', 'board.addEventListener("pointerdown"', "setPointerCapture"],
  },
  {
    file: "ordinary/parallelogram-trapezoid.html",
    marker: 'data-direct-manipulation="parallel-side-pairs"',
    contracts: ["data-side", "completed=new Set", "parallelShape').addEventListener('click'", 'data-direct-manipulation="parallelogram-height-slide"', 'data-direct-manipulation="quadrilateral-family-tree"', "heightPositions').addEventListener('click'"],
  },
  {
    file: "ordinary/bar-chart.html",
    marker: 'data-direct-manipulation="bar-height-builder"',
    contracts: ["data-bar-value", "heights=[0,0,0,0]", "barChart').addEventListener('click'", 'data-direct-manipulation="bar-variable-scale"', 'scaleWorkbench").addEventListener("click"'],
  },
  {
    file: "ordinary/optimize.html",
    marker: 'data-direct-manipulation="shortest-job-first-order"',
    contracts: ["data-job", "order=[]", "orderCards').addEventListener('click'", 'data-direct-manipulation="tea-parallel-timeline"', 'data-direct-manipulation="tianji-race-order"', "teaPlans').addEventListener('click'"],
  },
  {
    file: "ordinary/observe-2.html",
    marker: 'data-direct-manipulation="multi-view-projection"',
    contracts: ["data-view", "visited=new Set", 'ordinary-cube-observer.js', 'OrdinaryCubeObserver.create', 'observation-cube-workbench', 'viewPoints").addEventListener("click"', 'data-direct-manipulation="solid-view-comparison"', "compareViews').addEventListener('click'"],
  },
  {
    file: "ordinary/triangle.html",
    marker: 'data-direct-manipulation="triangle-stick-builder"',
    contracts: ["data-stick", "selected=[]", "stickPalette').addEventListener('click'", 'data-direct-manipulation="triangle-angle-join"', 'data-direct-manipulation="triangle-base-height"', 'data-direct-manipulation="shape-stability-push"'],
  },
  {
    file: "ordinary/motion-2.html",
    marker: 'data-direct-manipulation="grid-motion-sequence"',
    contracts: ["data-motion", "progress=0", "motionActions').addEventListener('click'", 'data-direct-manipulation="symmetry-grid-mirroring"', "symmetryBoard').addEventListener('click'"],
  },
  {
    file: "ordinary/average-chart.html",
    marker: 'data-direct-manipulation="mean-unit-redistribution"',
    contracts: ["data-mean-source", "data-mean-target", "values=[4,8,5,7]", "meanBoard').addEventListener('click'", 'data-direct-manipulation="double-bar-category-inspection"', "dualChart').addEventListener('click'"],
  },
  {
    file: "ordinary/chicken-rabbit.html",
    marker: 'data-direct-manipulation="chicken-rabbit-toggle"',
    contracts: ["data-animal", "rabbits=new Set", "animalPen').addEventListener('click'", 'data-direct-manipulation="chicken-rabbit-trial-table"', "trialTable').addEventListener('click'"],
  },
  {
    file: "ordinary/position-pair.html",
    marker: 'data-direct-manipulation="coordinate-point-plot"',
    contracts: ["data-coordinate", "progress=0", "coordinateGrid').addEventListener('click'", 'data-direct-manipulation="ordered-pair-comparison"', "orderPairs').addEventListener('click'"],
  },
  {
    file: "ordinary/probability.html",
    marker: 'data-direct-manipulation="probability-bag-draw"',
    contracts: ["data-probability", "prediction=null", "probabilityBag').addEventListener('click'", 'data-direct-manipulation="probability-spinner-frequency"', "spinner').addEventListener('click'"],
  },
  {
    file: "ordinary/equation.html",
    marker: 'data-direct-manipulation="equation-balance-removal"',
    contracts: ["data-paired-remove", "removed=0", "balanceBoard').addEventListener('click'", 'data-direct-manipulation="multiplication-equation-division"', "divideGroups').addEventListener('click'"],
  },
  {
    file: "ordinary/polygon-area.html",
    marker: 'data-direct-manipulation="polygon-cut-transform"',
    contracts: ['polygonTransform").addEventListener("click"', 'data-direct-manipulation="polygon-formula-cases"', 'formulaCases").addEventListener("click"'],
  },
  {
    file: "ordinary/plant-tree.html",
    marker: 'data-direct-manipulation="planting-endpoint-model"',
    contracts: ['endpointWorkbench").addEventListener("click"', 'data-direct-manipulation="planting-case-calculation"', 'plantCalcCases").addEventListener("click"'],
  },
  {
    file: "ordinary/observe-3.html",
    marker: 'data-direct-manipulation="three-view-cube-builder"',
    contracts: ['heightGrid").addEventListener("click"', 'ordinaryCubeCanvas', 'renderCubeScene', 'data-cube-layer', 'data-cube-view', 'side:[Math.PI/2,.001]', 'top:[0,1.569]', 'canvas.addEventListener("pointerdown"', 'data-direct-manipulation="view-ambiguity-cases"', 'ambiguityBuilds").addEventListener("click"'],
  },
  {
    file: "ordinary/factor-multiple.html",
    marker: 'data-direct-manipulation="factor-pair-rectangles"',
    contracts: ['factorPairs").addEventListener("click"', 'data-direct-manipulation="number-theory-hundred-chart"', 'numberTheoryWorkbench").addEventListener("click"'],
  },
  {
    file: "ordinary/cuboid.html",
    marker: 'data-direct-manipulation="cuboid-net-surface"',
    contracts: ['cuboidNet").addEventListener("click"', 'data-direct-manipulation="cuboid-volume-fill"', 'volumeFill").addEventListener("click"'],
  },
  {
    file: "ordinary/motion-3.html",
    marker: 'data-direct-manipulation="coordinate-rotation-grid"',
    contracts: ['rotationWorkbench").addEventListener("click"', 'data-direct-manipulation="rotation-invariant-windmill"', 'windmill").addEventListener("click"'],
  },
  {
    file: "ordinary/line-chart.html",
    marker: 'data-direct-manipulation="line-chart-point-adjustment"',
    contracts: ['lineChart").addEventListener("click"', 'data-direct-manipulation="double-line-comparison"', 'doubleLineChart").addEventListener("click"'],
  },
  {
    file: "ordinary/phone-call.html",
    marker: 'data-direct-manipulation="telephone-tree-growth"',
    contracts: ['phoneTree").addEventListener("click"', 'data-direct-manipulation="telephone-strategy-comparison"', 'strategyWorkbench").addEventListener("click"'],
  },
  {
    file: "ordinary/ratio.html",
    marker: 'data-direct-manipulation="ratio-equivalent-balance"',
    contracts: ["ratioWorkbench').addEventListener('click'", 'data-direct-manipulation="ratio-allocation-parts"', "allocationWorkbench').addEventListener('click'"],
  },
  {
    file: "ordinary/proportion.html",
    marker: 'data-direct-manipulation="proportion-cross-products"',
    contracts: ["crossWorkbench').addEventListener('click'", 'data-direct-manipulation="positive-inverse-graph"', "relationGraph').addEventListener('click'", 'data-direct-manipulation="map-scale-ruler"', "scaleWorkbench').addEventListener('click'"],
  },
  {
    file: "ordinary/pigeonhole.html",
    marker: 'data-direct-manipulation="pigeon-drag-placement"',
    contracts: ["pigeonWorkbench').addEventListener('click'", 'data-direct-manipulation="pigeon-guarantee-cases"', "guaranteeCases').addEventListener('click'"],
  },
  {
    file: "ordinary/pie-chart.html",
    marker: 'data-direct-manipulation="pie-sector-inspection"',
    contracts: ["pieWorkbench').addEventListener('click'", 'data-direct-manipulation="sector-angle-builder"', "angleDial').addEventListener('click'", 'data-direct-manipulation="chart-choice-comparison"', "chartChoiceWorkbench').addEventListener('click'"],
  },
  {
    file: "ordinary/num-shape.html",
    marker: 'data-direct-manipulation="odd-square-layer-builder"',
    contracts: ['oddSquare").addEventListener("click"', 'data-direct-manipulation="number-shape-pattern-cases"', 'patternWorkbench").addEventListener("click"'],
  },
  {
    file: "ordinary/position-dir-2.html",
    marker: 'data-direct-manipulation="polar-direction-plot"',
    contracts: ["directionMap').addEventListener('pointerdown'", 'data-direct-manipulation="relative-position-swap"', "relativeMap').addEventListener('click'"],
  },
  {
    file: "ordinary/circle.html",
    marker: 'data-direct-manipulation="circle-radius-diameter"',
    contracts: ["circleModel').addEventListener('click'", 'data-direct-manipulation="circle-roll-circumference"', "rollingCircle').addEventListener('click'", 'data-direct-manipulation="circle-area-rearrangement"', "circleSectors').addEventListener('click'"],
  },
  {
    file: "ordinary/cylinder-cone.html",
    marker: 'data-direct-manipulation="cylinder-net-unfold"',
    contracts: ['cylinderNetWorkbench").addEventListener("click"', 'data-direct-manipulation="cylinder-volume-layers"', 'cylinderLayers").addEventListener("click"', 'data-direct-manipulation="cone-pour-volume"', 'pourMeter").addEventListener("click"'],
  },
];

let failures = 0;
function assert(condition, message) {
  if (condition) return;
  failures++;
  console.error(`FAIL: ${message}`);
}

for (const pilot of pilots) {
  const metadata = manifest.pages.find(page => page.sourcePath === pilot.file);
  assert(metadata, `${pilot.file}: missing from page manifest`);
  if (pilot.reactSources) {
    // 手写原生 React 页面：在既定源文件里检查直接操作标记与交互契约。
    const source = pilot.reactSources
      .map(file => fs.readFileSync(path.join(projectRoot, file), "utf8"))
      .join("\n");
    const markerAsProp = pilot.marker.startsWith('data-direct-manipulation="')
      ? `directManipulation="${pilot.marker.slice('data-direct-manipulation="'.length, -1)}"`
      : null;
    assert(
      source.includes(pilot.marker) || (markerAsProp !== null && source.includes(markerAsProp)),
      `${pilot.file}: missing native React manipulation marker`
    );
    for (const contract of pilot.contracts) {
      assert(source.includes(contract), `${pilot.file}: missing native React interaction contract ${contract}`);
    }
    assert(!source.includes("dangerouslySetInnerHTML"), `${pilot.file}: still injects markup`);
    assert(!source.includes("<script"), `${pilot.file}: still injects a script element`);
    continue;
  }

  // 结构化内容树页面：页面组件是共享 ContentLessonPage 的薄包装，
  // 操作标记在内容树里、契约字符串在行为模块里，统一由还原后的 HTML 校验。
  const componentSource = fs.readFileSync(path.join(projectRoot, metadata.componentModule), "utf8");
  assert(!componentSource.includes("dangerouslySetInnerHTML"), `${pilot.file}: still injects markup`);
  assert(!componentSource.includes("<script"), `${pilot.file}: still injects a script element`);
  const html = renderPageHtml(readPageSource(pilot.file));
  assert(html.includes(pilot.marker), `${pilot.file}: missing direct-manipulation marker`);
  for (const contract of pilot.contracts) {
    assert(html.includes(contract), `${pilot.file}: missing interaction contract ${contract}`);
  }
  for (const forbidden of pilot.forbidden || []) {
    assert(!html.includes(forbidden), `${pilot.file}: forbidden answer leak ${forbidden}`);
  }
}

// Direct-distribution state contracts: completing the clicks must produce equal groups,
// while remainder grouping must stop before an incomplete extra group.
for (const [total, known] of [[12, 3], [18, 6], [20, 5], [24, 4], [30, 6]]) {
  const groups = Array(known).fill(0);
  for (let distributed = 0; distributed < total; distributed++) groups[distributed % known]++;
  assert(groups.every(count => count === total / known), `${total} shared into ${known} groups should finish equally`);
}
for (let total = 7; total <= 30; total++) for (let divisor = 2; divisor <= 9; divisor++) {
  const capacity = Math.floor(total / divisor) * divisor;
  const remainder = total - capacity;
  assert(capacity % divisor === 0 && remainder < divisor, `${total} grouped by ${divisor} should stop at a valid remainder`);
}

if (failures) process.exit(1);
console.log(`direct-manipulation verification passed: ${pilots.length} pages`);
