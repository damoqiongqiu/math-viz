// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-cylinder-cone.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

      (() => {
        "use strict";
        const $ = (id) => document.getElementById(id);
        let unfolded = false;
        function renderNet() {
          $("cylinderNetWorkbench").innerHTML = unfolded
              ? '<div class="cylinder-net-view" data-cylinder-model role="button" tabindex="0"><i class="cylinder-circle"></i><i class="cylinder-rectangle"></i><i class="cylinder-circle"></i></div>'
              : '<div class="cylinder-model" data-cylinder-model role="button" tabindex="0" aria-label="点击展开圆柱"></div>';
          $("netStage").textContent = unfolded ? "侧面已展开" : "等待展开";
          $("netMessage").textContent = unfolded
            ? "长方形长12.56、宽5，旁边两个圆是上下底面。"
            : "点圆柱，观察两个圆与一个长方形。";
        }
        function toggleNet() {
          unfolded = !unfolded;
          renderNet();
        }
        $("cylinderNetWorkbench").addEventListener("click", (event) => {
          if (event.target.closest("[data-cylinder-model]")) toggleNet();
        });
        $("cylinderNetWorkbench").addEventListener("keydown", (event) => {
          if (
            (event.key === "Enter" || event.key === " ") &&
            event.target.closest("[data-cylinder-model]")
          ) {
            event.preventDefault();
            toggleNet();
          }
        });
        $("cylinderReset").addEventListener("click", () => {
          unfolded = false;
          renderNet();
        });
        let layers = Array(4).fill(false);
        function renderLayers() {
          $("cylinderLayers").innerHTML = layers
            .map(
              (filled, i) =>
                `<button type="button" class="volume-layer${filled ? " filled" : ""}" data-cylinder-layer="${i}">第${4 - i}层</button>`,
            )
            .join("");
          const count = layers.filter(Boolean).length;
          $("volumeStage").textContent = `${count}层`;
          $("volumeFormula").textContent =
            `V＝28.26×${count}＝${(28.26 * count).toFixed(2)}`;
          $("volumeMessage").textContent =
            `已填${count}层，当前体积${(28.26 * count).toFixed(2)}。`;
        }
        $("cylinderLayers").addEventListener("click", (event) => {
          const layer = event.target.closest("[data-cylinder-layer]");
          if (!layer) return;
          const i = Number(layer.dataset.cylinderLayer);
          layers[i] = !layers[i];
          renderLayers();
        });
        let pours = 0;
        function renderPours() {
          document
            .querySelectorAll("[data-pour]")
            .forEach((item, i) => item.classList.toggle("filled", i < pours));
          $("pourStage").textContent = `已倒${pours}次`;
          $("pourCount").textContent = pours;
          $("pourFraction").textContent =
            pours === 0 ? "0" : pours === 3 ? "1" : `${pours}/3`;
          $("pourFormula").textContent =
            pours === 3 ? "3/3＝1，圆柱装满" : `${pours}/3`;
          $("pourMessage").textContent =
            pours === 3
              ? "三只等底等高圆锥的水刚好装满圆柱。"
              : "继续点击下一层，每次增加圆柱容积的1/3。";
        }
        $("pourMeter").addEventListener("click", (event) => {
          const third = event.target.closest("[data-pour]");
          if (!third) return;
          pours = Math.max(pours, Number(third.dataset.pour));
          renderPours();
        });
        $("pourReset").addEventListener("click", () => {
          pours = 0;
          renderPours();
        });
        renderNet();
        renderLayers();
        renderPours();
      })();
    
// <<<PAGE_BEHAVIOR_END>>>
}
