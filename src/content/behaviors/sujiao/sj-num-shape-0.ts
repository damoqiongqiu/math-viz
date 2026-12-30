// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-num-shape.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

      (() => {
        "use strict";
        const $ = (id) => document.getElementById(id);
        let n = 3;
        function renderOdd() {
          $("oddSquare").style.setProperty("--odd-size", n);
          $("oddSquare").innerHTML = Array.from(
            { length: n * n },
            (_, i) => {
              const row = Math.floor(i / n),
                column = i % n,
                isLayer = row === n - 1 || column === n - 1;
              return `<button type="button" class="odd-cell${isLayer ? " new-layer" : ""}" data-odd-cell="${i}"></button>`;
            },
          ).join("");
          const odds = Array.from({ length: n }, (_, i) => 2 * i + 1);
          $("oddStage").textContent = `${n}×${n}`;
          $("oddN").textContent = n;
          $("nextOdd").textContent = 2 * n + 1;
          $("oddTotal").textContent = n * n;
          $("oddFormula").textContent = `${odds.join("＋")}＝${n * n}＝${n}²`;
          $("oddMessage").textContent =
            `点方格补上${2 * n + 1}个点，正方形会长成${n + 1}×${n + 1}。`;
        }
        $("oddSquare").addEventListener("click", (event) => {
          if (!event.target.closest("[data-odd-cell]")) return;
          n = n >= 8 ? 1 : n + 1;
          renderOdd();
        });
        $("oddBack").addEventListener("click", () => {
          n = Math.max(1, n - 1);
          renderOdd();
        });
        $("oddReset").addEventListener("click", () => {
          n = 1;
          renderOdd();
        });
        let triangleN = 5,
          fractionCount = 0;
        const fractions = ["1/2", "1/4", "1/8", "1/16"];
        function fractionText(count) {
          if (!count) return "0";
          const denominator = 2 ** count;
          return `${denominator - 1}/${denominator}`;
        }
        function renderPatterns() {
          $("triangleDots").innerHTML = Array.from(
            { length: triangleN },
            (_, row) =>
              `<button type="button" class="triangle-row" data-triangle-level="${row + 1}" aria-label="${row + 1}层">${Array.from({ length: row + 1 }, () => "<i></i>").join("")}</button>`,
          ).join("");
          $("fractionPieces").innerHTML = fractions
            .map(
              (f, i) =>
                `<button type="button" class="fraction-piece${i < fractionCount ? " active" : ""}" style="flex:${8 / 2 ** i}" data-fraction-piece="${i}">${f}</button>`,
            )
            .join("");
          const total = (triangleN * (triangleN + 1)) / 2;
          $("triangleN").textContent = triangleN;
          $("triangleTotal").textContent = total;
          $("fractionSum").textContent = fractionText(fractionCount);
          $("patternStage").textContent = `三角形数${total}`;
          $("patternFormula").textContent =
            `1＋2＋…＋${triangleN}＝${triangleN}×${triangleN + 1}÷2＝${total}`;
        }
        $("patternWorkbench").addEventListener("click", (event) => {
          const row = event.target.closest("[data-triangle-level]"),
            piece = event.target.closest("[data-fraction-piece]");
          if (row) {
            triangleN = Number(row.dataset.triangleLevel);
            renderPatterns();
          }
          if (piece) {
            fractionCount = Number(piece.dataset.fractionPiece) + 1;
            renderPatterns();
            $("patternMessage").textContent =
              `前${fractionCount}块合计${fractionText(fractionCount)}，还差1/${2 ** fractionCount}填满整体。`;
          }
        });
        renderOdd();
        renderPatterns();
      })();
    
// <<<PAGE_BEHAVIOR_END>>>
}
