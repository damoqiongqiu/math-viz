// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-line-chart.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

      (() => {
        "use strict";
        const $ = (id) => document.getElementById(id);
        let values = [10, 20, 25, 15, 20, 25];
        const labels = ["一", "二", "三", "四", "五", "六"],
          presets = {
            rise: [5, 10, 15, 20, 25, 30],
            mixed: [10, 20, 25, 15, 20, 25],
            flat: [15, 15, 15, 15, 15, 15],
          },
          points = (data, max) =>
            data
              .map(
                (value, i) =>
                  `${(i / (data.length - 1)) * 100},${100 - (value / max) * 100}`,
              )
              .join(" ");
        function renderLine() {
          $("lineChart").innerHTML =
            `<svg class="line-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points(values, 30)}"></polyline></svg>` +
            values
              .map(
                (value, i) =>
                  `<div class="line-point-column"><button type="button" class="line-point" data-point="${i}" style="bottom:${(value / 30) * 100}%" title="${value}℃"></button><span class="line-label">周${labels[i]}</span></div>`,
              )
              .join("");
          const changes = values
            .slice(1)
            .map((v, i) => Math.abs(v - values[i]));
          $("maxValue").textContent = `${Math.max(...values)}℃`;
          $("minValue").textContent = `${Math.min(...values)}℃`;
          $("changeValue").textContent = `${Math.max(...changes)}℃`;
          $("trendReading").textContent = values
            .slice(1)
            .map((v, i) =>
              v > values[i] ? "上升" : v < values[i] ? "下降" : "平稳",
            )
            .join(" → ");
        }
        $("trendPresets").addEventListener("click", (event) => {
          const button = event.target.closest("[data-preset]");
          if (!button) return;
          values = [...presets[button.dataset.preset]];
          document
            .querySelectorAll("[data-preset]")
            .forEach((item) =>
              item.classList.toggle("active", item === button),
            );
          $("singleStage").textContent = button.textContent;
          renderLine();
        });
        $("lineChart").addEventListener("click", (event) => {
          const point = event.target.closest("[data-point]");
          if (!point) return;
          const i = Number(point.dataset.point),
            before = values[i];
          values[i] = before >= 30 ? 5 : before + 5;
          renderLine();
          $("singleMessage").textContent =
            `周${labels[i]}从${before}℃调到${values[i]}℃，与前后数据形成的新趋势已经更新。`;
        });
        const a = [10, 12, 15, 17, 18],
          b = [8, 11, 15, 18, 21];
        $("doubleLineChart").innerHTML =
          `<svg class="double-chart-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="甲乙两组复式折线"><polyline points="${points(a, 21)}"></polyline><polyline points="${points(b, 21)}"></polyline></svg>` +
          a
            .map(
              (value, i) =>
                `<button type="button" class="double-point" data-day="${i}"><b>第${i + 1}天</b><span>甲 ${value}</span><i style="width:${(value / 21) * 100}%"></i><span>乙 ${b[i]}</span><i class="series-b" style="width:${(b[i] / 21) * 100}%"></i></button>`,
            )
            .join("");
        $("doubleLineChart").addEventListener("click", (event) => {
          const card = event.target.closest("[data-day]");
          if (!card) return;
          const i = Number(card.dataset.day),
            diff = Math.abs(a[i] - b[i]),
            higher =
              a[i] === b[i]
                ? "两组相同"
                : a[i] > b[i]
                  ? "甲组更高"
                  : "乙组更高";
          document
            .querySelectorAll("[data-day]")
            .forEach((item) => item.classList.toggle("active", item === card));
          $("doubleStage").textContent = `第${i + 1}天差${diff}本`;
          $("doubleReading").textContent =
            `第${i + 1}天：甲${a[i]}本，乙${b[i]}本，${higher}`;
          $("doubleMessage").textContent =
            `对齐第${i + 1}天比较，差值是${diff}本。`;
        });
        renderLine();
      })();
    
// <<<PAGE_BEHAVIOR_END>>>
}
