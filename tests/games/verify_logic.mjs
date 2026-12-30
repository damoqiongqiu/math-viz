// ============================================================
//  逻辑推理游戏 · 出题器 + 唯一解求解器 · Node 断言验证
// ============================================================
//  命门：每一道生成的题，必须【有且仅有一个】排列满足全部线索。
//  本脚本 = 该出题器的“单元测试”。它必须先跑绿，logic-reasoning.html
//  再原样内联同一套 makePuzzle / countSolutions，一字不差。
//
//  运行：  node tests/games/verify_logic.mjs
// ============================================================
"use strict";

// ---- 无外部依赖的确定性/非确定性随机（供出题用随机，验证用大样本）----
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================
//  1. 求解器：枚举全排列，返回满足全部线索的解的个数（和第一个解）
//     clue 类型：
//       {type:"pos", p, i}                     人 p 拿 物 i
//       {type:"neg", p, i}                     人 p 不拿 物 i
//       {type:"rel", p, q, cmp:"less"|"greater"}  物是有序域时：
//                                              p 的物序号 < / > q 的物序号
//     perm[p] = i  表示人 p 拿第 i 个物（物用 0..n-1 的序号，
//                  序号本身即“有序域上的位置”，用于 rel 比较）
// ============================================================
function checkClue(perm, c) {
  switch (c.type) {
    case "pos": return perm[c.p] === c.i;
    case "neg": return perm[c.p] !== c.i;
    case "rel":
      return c.cmp === "less" ? perm[c.p] < perm[c.q]
                              : perm[c.p] > perm[c.q];
    default: throw new Error("未知线索类型 " + c.type);
  }
}

// 生成 0..n-1 的全排列，逐个测线索。n<=5，最多 120 个排列，极快。
function countSolutions(n, clues, stopAt) {
  const perm = new Array(n);
  const used = new Array(n).fill(false);
  let count = 0;
  let first = null;
  const cap = stopAt || Infinity;

  (function rec(pos) {
    if (count >= cap) return;               // 提前剪枝：只关心 0/1/≥2
    if (pos === n) {
      for (let k = 0; k < clues.length; k++) {
        if (!checkClue(perm, clues[k])) return;
      }
      count++;
      if (!first) first = perm.slice();
      return;
    }
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      // 部分剪枝：pos 类线索若已确定 perm[pos] 必须等于某值
      used[i] = true; perm[pos] = i;
      rec(pos + 1);
      used[i] = false;
    }
  })(0);

  return { count, first };
}

// ============================================================
//  2. 生成候选线索池（全部对给定 solution 为真）
//     - pos：每人一条（谁拿谁）
//     - neg：每对(人,非其所拿的物)一条
//     - rel：仅当该关允许，且 solution 中两人物序号可比较
// ============================================================
function buildCluePool(n, solution, allowRel) {
  const pool = [];
  for (let p = 0; p < n; p++) {
    pool.push({ type: "pos", p, i: solution[p] });
    for (let i = 0; i < n; i++) {
      if (i !== solution[p]) pool.push({ type: "neg", p, i });
    }
  }
  if (allowRel) {
    // 每对人物只保留一个规范化比较，避免同时出现“A<B”和“B>A”这种同义重复线索。
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (solution[p] < solution[q]) pool.push({ type: "rel", p, q, cmp: "less" });
        else                           pool.push({ type: "rel", p, q, cmp: "greater" });
      }
    }
  }
  return pool;
}

// ============================================================
//  3. 出题：构造已知解 → 贪心选线索直到唯一解 → 再尝试删冗余
//     难度档 level (1..5) 控制：
//       n（人/物数）、是否允许 rel（相对线索）、以及 pos 线索的稀缺度。
//     返回 { n, solution, clues } 且保证 countSolutions===1。
// ============================================================
// minPos/maxPos 控制直接肯定线索；minNeg 控制“否定+比较”总量；minRel 单独控制比较线索。
const LEVELS = {
  1: { n: 3, allowRel: false, minPos: 1, maxPos: 1, minNeg: 1, minRel: 0, maxRelDegree: 0, label: "3人3物 · 1条肯定+排除" },
  2: { n: 3, allowRel: false, minPos: 0, maxPos: 0, minNeg: 3, minRel: 0, maxRelDegree: 0, label: "3人3物 · 全靠否定排除" },
  3: { n: 4, allowRel: false, minPos: 1, maxPos: 1, minNeg: 3, minRel: 0, maxRelDegree: 0, label: "4人4物 · 肯定否定混合" },
  4: { n: 4, allowRel: true,  minPos: 0, maxPos: 1, minNeg: 3, minRel: 1, maxRelDegree: 2, label: "4人4物 · 每题含比较线索" },
  5: { n: 5, allowRel: true,  minPos: 0, maxPos: 1, minNeg: 4, minRel: 2, maxRelDegree: 2, label: "5人5物 · 至少2条比较线索" },
};

function shuffle(arr, rnd) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randomSolution(n, rnd) {
  const s = Array.from({ length: n }, (_, i) => i);
  return shuffle(s, rnd);
}

// 贪心加线索：优先按“信息量”混合（少量 pos + 若干 neg/rel），
// 每加一条就查解数，降到 1 即停；然后做“最小化”把可删的删掉，
// 使题目既唯一又不过度冗余（更像人推理，不是一眼给答案）。
function isPos(c) { return c.type === "pos"; }
function isNegRel(c) { return c.type === "neg" || c.type === "rel"; }
function relationDegree(clues, person) {
  return clues.filter(c => c.type === "rel" && (c.p === person || c.q === person)).length;
}
function canAddClue(clues, clue, cfg) {
  return clue.type !== "rel" || (
    relationDegree(clues, clue.p) < cfg.maxRelDegree &&
    relationDegree(clues, clue.q) < cfg.maxRelDegree
  );
}

function makePuzzle(level, rnd) {
  const cfg = LEVELS[level];
  const n = cfg.n;

  // 出题可能偶发选到需要更多 pos 兜底的组合；用有限重试拿到合规题。
  // （合规 = 唯一解 且 neg/rel≥minNeg 且 pos≤maxPos）
  for (let attempt = 0; attempt < 60; attempt++) {
    const solution = randomSolution(n, rnd);
    const pool = buildCluePool(n, solution, cfg.allowRel);
    const posPool = shuffle(pool.filter(isPos), rnd);
    const negPool = shuffle(pool.filter(c => c.type === "neg"), rnd);
    const relPool = shuffle(pool.filter(c => c.type === "rel"), rnd);

    const chosen = [];
    // 1) 先放入本档必须出现的线索类型，保证“档位标签”对每一道题都成立。
    const nPos = Math.min(cfg.maxPos, posPool.length);
    for (let k = 0; k < nPos; k++) chosen.push(posPool[k]);
    const requiredRels = [];
    for (const clue of relPool) {
      if (requiredRels.length >= cfg.minRel) break;
      if (!canAddClue(chosen, clue, cfg)) continue;
      chosen.push(clue);
      requiredRels.push(clue);
    }
    if (requiredRels.length < cfg.minRel) continue;
    const requiredPlainNeg = Math.max(0, cfg.minNeg - cfg.minRel);
    for (let k = 0; k < Math.min(requiredPlainNeg, negPool.length); k++) chosen.push(negPool[k]);

    // 2) 再从尚未使用的否定/比较线索中补充，直到只剩唯一解。
    const otherPool = shuffle(
      negPool.slice(requiredPlainNeg).concat(relPool.filter(c => !requiredRels.includes(c))), rnd
    );
    let idx = 0;
    while (countSolutions(n, chosen, 2).count > 1 && idx < otherPool.length) {
      const candidate = otherPool[idx++];
      if (canAddClue(chosen, candidate, cfg)) chosen.push(candidate);
    }

    // 3) 若 neg/rel 用尽仍不唯一，本次尝试作废，重来（不靠加 pos 兜底，
    //    以免破坏“靠排除”的性质）
    if (countSolutions(n, chosen, 2).count !== 1) continue;

    // 4) 最小化，但【保护】：删 pos 优先、且不得让 neg/rel 少于 minNeg。
    //    先删多余 pos（越少直接答案越好），再删多余 neg/rel（但守住下限）。
    function tryDrop(predicate) {
      for (let k = chosen.length - 1; k >= 0; k--) {
        if (!predicate(chosen[k])) continue;
        const left = chosen.filter((_, j) => j !== k);
        const negRelLeft = left.filter(isNegRel).length;
        const posLeft = left.filter(isPos).length;
        const relLeft = left.filter(c => c.type === "rel").length;
        if (isNegRel(chosen[k]) && negRelLeft < cfg.minNeg) continue;
        if (isPos(chosen[k]) && posLeft < cfg.minPos) continue;
        if (chosen[k].type === "rel" && relLeft < cfg.minRel) continue;
        const trial = chosen.slice(0, k).concat(chosen.slice(k + 1));
        if (countSolutions(n, trial, 2).count === 1) chosen.splice(k, 1);
      }
    }
    tryDrop(isPos);      // 先尽量减少“直接给答案”的肯定线索
    tryDrop(isNegRel);   // 再精简排除线索，但不低于 minNeg

    // 5) 合规校验：唯一解 + 排除性质量 + 【纯排除法可解(不猜)】。
    //    最后一条至关重要：页面的“分步演示”用的正是 eliminationSolve，
    //    只有它能解出的题，演示才不会卡住、小学生才推得动。
    const negRelCount = chosen.filter(isNegRel).length;
    const posCount = chosen.filter(isPos).length;
    const relOnlyCount = chosen.filter(c => c.type === "rel").length;
    if (negRelCount >= cfg.minNeg && posCount >= cfg.minPos && posCount <= cfg.maxPos &&
        relOnlyCount >= cfg.minRel &&
        countSolutions(n, chosen, 2).count === 1 &&
        eliminationSolve(n, chosen).solved) {
      // 打乱线索展示顺序，避免“肯定线索总在最前”的模式泄漏
      shuffle(chosen, rnd);
      return { n, solution, clues: chosen, level };
    }
  }

  // 理论兜底：极小概率主循环没拿到合规题。此路径放宽“排除性质量下限”，
  // 但仍【死守】两条底线：唯一解 + 纯排除法可解。靠补 pos 一定能达成
  // （pos 让 eliminationSolve 直接定格，必可解），故此兜底保证成功。
  for (let attempt = 0; attempt < 200; attempt++) {
    const solution = randomSolution(n, rnd);
    const pool = buildCluePool(n, solution, cfg.allowRel);
    const otherPool = shuffle(pool.filter(isNegRel), rnd);
    const posPool = shuffle(pool.filter(isPos), rnd);
    const chosen = [];
    let idx = 0;
    while (countSolutions(n, chosen, 2).count > 1 && idx < otherPool.length) {
      const candidate = otherPool[idx++];
      if (canAddClue(chosen, candidate, cfg)) chosen.push(candidate);
    }
    let pk = 0;
    while ((countSolutions(n, chosen, 2).count > 1 || !eliminationSolve(n, chosen).solved)
           && pk < posPool.length) {
      chosen.push(posPool[pk++]);
    }
    if (countSolutions(n, chosen, 2).count === 1 && eliminationSolve(n, chosen).solved) {
      shuffle(chosen, rnd);
      return { n, solution, clues: chosen, level, _fallback: true };
    }
  }
  // 绝对兜底：全 pos（一定唯一且一定可解），保证函数永不返回坏题。
  const solution = randomSolution(n, rnd);
  const clues = [];
  for (let p = 0; p < n; p++) clues.push({ type: "pos", p, i: solution[p] });
  shuffle(clues, rnd);
  return { n, solution, clues, level, _fallback: true };
}

// ============================================================
//  3.5 人类排除法求解器（与页面里的分步演示同构）
//      只用“同行同列排除 + 某行/列只剩一个 + rel 边界排除”推理，
//      不猜。返回 { solved(是否只靠排除就能定解), rounds(扫描轮数) }。
//      —— 用它保证：题目对小学生【可用排除法解出】，且难度=推理轮数递增。
// ============================================================
function eliminationSolve(n, clues) {
  // grid[p][i]: null 未知 / true 是 / false 否
  const grid = Array.from({ length: n }, () => Array(n).fill(null));
  let rounds = 0;

  function setNo(p, i) { if (grid[p][i] === null) grid[p][i] = false; }
  function setYes(p, i) {
    if (grid[p][i] === true) return;
    grid[p][i] = true;
    for (let k = 0; k < n; k++) { if (k !== i) setNo(p, k); if (k !== p) setNo(k, i); }
  }

  // 放入初始线索
  for (const c of clues) {
    if (c.type === "pos") setYes(c.p, c.i);
    else if (c.type === "neg") setNo(c.p, c.i);
    // rel 在传播阶段按“已知边界”反复利用
  }

  let changed = true, guard = 0;
  while (changed && guard++ < 300) {
    changed = false; rounds++;

    // rel 传播（有序物域）：把每条 rel 归一成 lo 的序号 < hi 的序号。
    // 用“可行位置区间”推理，迭代到不动点即得传递闭包，全程不猜：
    //   · lo 必须存在一个更大的 hi 开放位 → lo 不能 ≥ hi 的最大开放位；
    //   · hi 必须存在一个更小的 lo 开放位 → hi 不能 ≤ lo 的最小开放位。
    // openMin/openMax 每轮据当前 grid 现算，故 A<B<C 会因 B 被夹紧而传导到 A、C。
    for (const c of clues) {
      if (c.type !== "rel") continue;
      const lo = c.cmp === "less" ? c.p : c.q;   // lo 序号 < hi 序号
      const hi = c.cmp === "less" ? c.q : c.p;

      let hiMax = -1, hiMin = n, loMax = -1, loMin = n;
      for (let v = 0; v < n; v++) {
        if (grid[hi][v] !== false) { if (v > hiMax) hiMax = v; if (v < hiMin) hiMin = v; }
        if (grid[lo][v] !== false) { if (v > loMax) loMax = v; if (v < loMin) loMin = v; }
      }
      for (let v = 0; v < n; v++) {
        // lo 不能取到 ≥ hi 能达到的最大开放位（否则没有更大的位留给 hi）
        if (grid[lo][v] === null && v >= hiMax) { grid[lo][v] = false; changed = true; }
        // hi 不能取到 ≤ lo 能达到的最小开放位（否则没有更小的位留给 lo）
        if (grid[hi][v] === null && v <= loMin) { grid[hi][v] = false; changed = true; }
      }
    }

    // 行：某人只剩一个未排除 → 定它
    for (let p = 0; p < n; p++) {
      if (grid[p].includes(true)) continue;
      const cand = []; for (let i = 0; i < n; i++) if (grid[p][i] !== false) cand.push(i);
      if (cand.length === 1) { setYes(p, cand[0]); changed = true; }
    }
    // 列：某物只剩一个人 → 定它
    for (let i = 0; i < n; i++) {
      let done = false; for (let p = 0; p < n; p++) if (grid[p][i] === true) { done = true; break; }
      if (done) continue;
      const cand = []; for (let p = 0; p < n; p++) if (grid[p][i] !== false) cand.push(p);
      if (cand.length === 1) { setYes(cand[0], i); changed = true; }
    }
  }

  // 读解
  const sol = Array(n).fill(-1);
  let complete = true;
  for (let p = 0; p < n; p++) {
    let c = 0; for (let i = 0; i < n; i++) if (grid[p][i] === true) { sol[p] = i; c++; }
    if (c !== 1) complete = false;
  }
  return { solved: complete, rounds, sol };
}

// ============================================================
//  4. 断言：每档大量生成，验证——
//     (a) 恰好唯一解  (b) 每条线索对 solution 为真  (c) n 正确
//     (d) 排除性质量  (e) 可被排除法解出 + 难度(推理轮数)递进
// ============================================================
function assert(cond, msg) {
  if (!cond) { console.error("❌ 断言失败：" + msg); process.exit(1); }
}

function clueIsTrueFor(c, solution) {
  return checkClue(solution, c);   // solution 本身就是一个 perm
}

function run() {
  const N_PER_LEVEL = 3000;
  let grand = 0;
  const t0 = Date.now();
  const avgRoundsByLevel = [];

  for (let level = 1; level <= 5; level++) {
    const cfg = LEVELS[level];
    let minClues = Infinity, maxClues = 0, sumClues = 0;
    let relCount = 0, negCount = 0, posCount = 0;
    let fallbacks = 0;
    let sumRounds = 0;

    for (let t = 0; t < N_PER_LEVEL; t++) {
      // 每题一个不同随机流（用 t 与 level 派生种子，保证可复现又多样）
      const rnd = mulberry32((level * 1000003 + t * 97 + 12345) >>> 0);
      const pz = makePuzzle(level, rnd);
      if (pz._fallback) fallbacks++;

      // (c) n 正确
      assert(pz.n === cfg.n, `L${level} #${t} n应为${cfg.n}得到${pz.n}`);

      // (b) 每条线索对 solution 为真
      let thisNegRel = 0, thisPos = 0;
      const relationKeys = new Set();
      const relationDegrees = Array(pz.n).fill(0);
      for (const c of pz.clues) {
        assert(clueIsTrueFor(c, pz.solution),
          `L${level} #${t} 存在对答案为假的线索 ${JSON.stringify(c)} 解=${pz.solution}`);
        if (c.type === "rel") {
          const key = c.cmp === "less" ? `${c.p}<${c.q}` : `${c.q}<${c.p}`;
          assert(!relationKeys.has(key), `L${level} #${t} 出现同义重复比较线索 ${key}`);
          relationKeys.add(key);
          relationDegrees[c.p]++;
          relationDegrees[c.q]++;
          relCount++; thisNegRel++;
        }
        else if (c.type === "neg") { negCount++; thisNegRel++; }
        else { posCount++; thisPos++; }
      }
      assert(Math.max(...relationDegrees) <= cfg.maxRelDegree,
        `L${level} #${t} 比较线索过度集中：人物关联数=${relationDegrees.join(",")}，上限=${cfg.maxRelDegree}`);

      // (a) 恰好唯一解 —— 核心断言
      const res = countSolutions(pz.n, pz.clues, 3);
      assert(res.count === 1,
        `L${level} #${t} 解数=${res.count}（必须=1）clues=${JSON.stringify(pz.clues)} 解=${pz.solution}`);

      // 唯一解必须就是构造时的 solution
      assert(res.first.every((v, k) => v === pz.solution[k]),
        `L${level} #${t} 唯一解与构造解不一致`);

      // 至少 2 条线索（否则太送分）
      assert(pz.clues.length >= 2, `L${level} #${t} 线索太少 ${pz.clues.length}`);

      // (d) 排除性：非兜底题必须满足“靠排除”的质量下限
      if (!pz._fallback) {
        assert(thisNegRel >= cfg.minNeg,
          `L${level} #${t} 排除线索(neg/rel)=${thisNegRel} < 下限${cfg.minNeg}，会变成直接读答案`);
        assert(thisPos >= cfg.minPos,
          `L${level} #${t} 肯定线索=${thisPos} < 下限${cfg.minPos}，档位标签不成立`);
        assert(thisPos <= cfg.maxPos,
          `L${level} #${t} 肯定线索=${thisPos} > 上限${cfg.maxPos}，直接给答案太多`);
        const thisRel = pz.clues.filter(c => c.type === "rel").length;
        assert(thisRel >= cfg.minRel,
          `L${level} #${t} 比较线索=${thisRel} < 下限${cfg.minRel}，档位标签不成立`);
      }

      // (e) 可被“排除法”（不猜）解出，且解正确 —— 保证小学生能推
      const elim = eliminationSolve(pz.n, pz.clues);
      assert(elim.solved,
        `L${level} #${t} 排除法解不出（需要猜）clues=${JSON.stringify(pz.clues)} 解=${pz.solution}`);
      assert(elim.sol.every((v, k) => v === pz.solution[k]),
        `L${level} #${t} 排除法得到的解与唯一解不符`);
      sumRounds += elim.rounds;

      const c = pz.clues.length;
      minClues = Math.min(minClues, c); maxClues = Math.max(maxClues, c); sumClues += c;
      grand++;
    }

    // level 允许 rel 时，统计里应确实出现过 rel（否则难度没体现）
    if (cfg.allowRel) {
      assert(relCount > 0, `L${level} 允许相对线索却一条都没生成，难度没体现`);
    } else {
      assert(relCount === 0, `L${level} 不该出现相对线索却出现了`);
    }

    // 兜底路径必须极罕见（否则说明主策略有问题）——上限 1%
    assert(fallbacks <= N_PER_LEVEL * 0.01,
      `L${level} 兜底触发 ${fallbacks}/${N_PER_LEVEL} 次过多，主出题策略需改`);

    const avgR = sumRounds / N_PER_LEVEL;
    avgRoundsByLevel.push(avgR);

    console.log(
      `✅ L${level} [${cfg.label}]  ` +
      `${N_PER_LEVEL}题全唯一解·全可排除法解出  |  线索 ${minClues}~${maxClues}(均${(sumClues / N_PER_LEVEL).toFixed(1)})  ` +
      `|  pos:${posCount} neg:${negCount} rel:${relCount}  |  推理轮数均${avgR.toFixed(2)}`
    );
  }

  // (f) 难度递进：整体上高档位平均推理轮数应≥低档位（允许相邻档持平，但首尾必须递增）
  assert(avgRoundsByLevel[4] > avgRoundsByLevel[0],
    `难度未递进：L5平均轮数${avgRoundsByLevel[4].toFixed(2)} 未高于 L1 ${avgRoundsByLevel[0].toFixed(2)}`);

  const dt = ((Date.now() - t0) / 1000).toFixed(2);
  console.log(`\n🎉 全部通过：5档 × ${N_PER_LEVEL} = ${grand} 道题；每题【唯一解】、【可纯排除法推出】、【难度首尾递进】。用时 ${dt}s`);
}

run();
