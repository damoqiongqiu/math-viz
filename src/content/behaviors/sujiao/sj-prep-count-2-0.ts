// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-prep-count-2.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

  (() => {
    "use strict";
    const $ = id => document.getElementById(id);
    const positions = [
      [11,18],[31,14],[52,20],[75,14],[90,29],
      [17,53],[39,47],[62,55],[83,52],[52,82]
    ];
    let mode = "count";
    let counted = 0;
    let selectedPair = null;
    let pairedCount = 0;
    let pairedLeft = new Set();
    let pairedRight = new Set();

    const countTotal = $("countTotal");
    const leftTotal = $("leftTotal");
    const rightTotal = $("rightTotal");
    const countField = $("countField");
    const compareField = $("compareField");
    const stageMessage = $("stageMessage");

    const shuffled = source => {
      const copy = [...source];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    function setMessage(text, success = false) {
      stageMessage.textContent = text;
      stageMessage.classList.toggle("success", success);
    }

    function renderCount() {
      counted = 0;
      const total = Number(countTotal.value);
      $("countTotalOut").textContent = `${total} 个`;
      countField.innerHTML = "";
      shuffled(positions).slice(0, total).forEach((position, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "count-object";
        button.style.left = `${position[0]}%`;
        button.style.top = `${position[1]}%`;
        button.setAttribute("aria-label", `未点数的第 ${index + 1} 个圆片`);
        button.innerHTML = "<span></span>";
        button.addEventListener("click", () => {
          if (button.classList.contains("counted")) {
            setMessage("这个圆片已经数过了。找一个还没有序号的圆片。", false);
            return;
          }
          counted++;
          button.classList.add("counted");
          button.querySelector("span").textContent = counted;
          button.setAttribute("aria-label", `第 ${counted} 个已点数圆片`);
          $("statOne").textContent = counted;
          $("statTwo").textContent = total - counted;
          $("stageLabel").textContent = `数到 ${counted}`;
          if (counted === total) {
            $("statThree").textContent = total;
            setMessage(`最后数到 ${total}，所以一共有 ${total} 个。换一种摆法，总数也不会变。`, true);
          } else {
            setMessage(`已经点了 ${counted} 个。继续找没有序号的圆片。`, false);
          }
        });
        countField.appendChild(button);
      });
      $("stageLabel").textContent = "还没开始";
      $("statOne").textContent = "0";
      $("statTwo").textContent = total;
      $("statThree").textContent = "?";
      setMessage("任选一个圆片开始。点过的会留下序号，不会重复数。", false);
    }

    function renderPairBoard() {
      const left = Number(leftTotal.value);
      const right = Number(rightTotal.value);
      const pairs = Math.min(left, right);
      const rows = Math.max(left, right);
      const pairingFinished = pairedCount === pairs;
      $("leftTotalOut").textContent = `${left} 个`;
      $("rightTotalOut").textContent = `${right} 个`;
      const chip = (side, i) => {
        const used = side === "left" ? pairedLeft.has(i) : pairedRight.has(i);
        const selected = selectedPair && selectedPair.side === side && selectedPair.index === i;
        const extra = pairingFinished && !used;
        return `<button type="button" class="pair-chip${used ? " paired" : ""}${selected ? " selected" : ""}${extra ? " unpaired" : ""}" data-pair-side="${side}" data-pair-index="${i}" aria-label="${side === "left" ? "蓝" : "橙"}色第 ${i + 1} 枚${used ? "，已配对" : "，未配对"}">${used ? "" : i + 1}</button>`;
      };
      const leftItems = Array.from({length: rows}, (_, i) => i < left ? chip("left", i) : "<span></span>").join("");
      const rightItems = Array.from({length: rows}, (_, i) => i < right ? chip("right", i) : "<span></span>").join("");
      const lines = Array.from({length: rows}, (_, i) => `<span class="pair-line ${i < pairedCount ? "" : "empty"}"></span>`).join("");
      $("pairBoard").innerHTML = `<div class="pair-column left">${leftItems}</div><div class="pair-lines">${lines}</div><div class="pair-column right">${rightItems}</div>`;
      $("stageLabel").textContent = `${pairedCount} / ${pairs} 对`;
      $("statOne").textContent = left;
      $("statTwo").textContent = pairedCount;
      $("statThree").textContent = right;
    }

    function renderCompare() {
      selectedPair = null;
      pairedCount = 0;
      pairedLeft = new Set();
      pairedRight = new Set();
      renderPairBoard();
      document.querySelectorAll("[data-compare]").forEach(button => { button.classList.remove("active"); button.disabled = true; });
      setMessage("直接点一枚蓝圆片，再点一枚橙圆片，把它们配成一对。", false);
    }

    function setMode(next) {
      mode = next;
      document.querySelectorAll("[data-mode]").forEach(button => button.classList.toggle("active", button.dataset.mode === mode));
      document.querySelectorAll("[data-controls]").forEach(panel => panel.hidden = panel.dataset.controls !== mode);
      countField.hidden = mode !== "count";
      compareField.hidden = mode !== "compare";
      if (mode === "count") {
        $("stageTask").textContent = "每点一个，才说下一个数";
        $("statOneLabel").textContent = "已经点数"; $("statTwoLabel").textContent = "还没有点"; $("statThreeLabel").textContent = "一共有";
        renderCount();
      } else {
        $("stageTask").textContent = "在画面中逐个点蓝、橙圆片，把它们配成一对";
        $("statOneLabel").textContent = "蓝圆片"; $("statTwoLabel").textContent = "配成几对"; $("statThreeLabel").textContent = "橙圆片";
        renderCompare();
      }
    }

    document.querySelectorAll("[data-mode]").forEach(button => button.addEventListener("click", () => setMode(button.dataset.mode)));
    countTotal.addEventListener("input", renderCount);
    leftTotal.addEventListener("input", renderCompare);
    rightTotal.addEventListener("input", renderCompare);
    $("shuffleCount").addEventListener("click", renderCount);
    $("randomCompare").addEventListener("click", () => {
      leftTotal.value = 2 + Math.floor(Math.random() * 8);
      rightTotal.value = 2 + Math.floor(Math.random() * 8);
      renderCompare();
    });
    $("pairBoard").addEventListener("click", event => {
      const button = event.target.closest("[data-pair-side]");
      if (!button) return;
      const side = button.dataset.pairSide;
      const index = Number(button.dataset.pairIndex);
      const used = side === "left" ? pairedLeft.has(index) : pairedRight.has(index);
      if (used) { setMessage("这枚圆片已经有伙伴了，请选择还没有打勾的圆片。", false); return; }
      if (!selectedPair || selectedPair.side === side) {
        selectedPair = {side, index};
        renderPairBoard();
        setMessage(`已选中${side === "left" ? "蓝" : "橙"}圆片，再点另一边的一枚圆片。`, false);
        return;
      }
      if (side === "left") pairedLeft.add(index); else pairedRight.add(index);
      if (selectedPair.side === "left") pairedLeft.add(selectedPair.index); else pairedRight.add(selectedPair.index);
      pairedCount++;
      selectedPair = null;
      renderPairBoard();
      const possible = Math.min(Number(leftTotal.value), Number(rightTotal.value));
      if (pairedCount === possible) {
        const left = Number(leftTotal.value), right = Number(rightTotal.value);
        const result = left === right ? "两边都没有剩下，所以一样多。" : `${left > right ? "蓝色" : "橙色"}还有圆片没有伙伴，所以${left > right ? "蓝色" : "橙色"}更多。`;
        document.querySelectorAll("[data-compare]").forEach(button => button.disabled = false);
        setMessage(`配完 ${pairedCount} 对。${result}`, true);
      } else {
        setMessage(`已经配成 ${pairedCount} 对，继续选择两边各一枚没有打勾的圆片。`, false);
      }
    });
    document.querySelectorAll("[data-compare]").forEach(button => button.addEventListener("click", () => {
      const left = Number(leftTotal.value), right = Number(rightTotal.value);
      const answer = left === right ? "same" : left > right ? "left" : "right";
      const ok = button.dataset.compare === answer;
      document.querySelectorAll("[data-compare]").forEach(item => item.classList.toggle("active", item === button));
      setMessage(ok ? `判断正确：${left === right ? "两边正好一一配完，所以一样多。" : `${left > right ? "蓝色" : "橙色"}有剩下，所以更多。`}` : "再沿着虚线一对一对看，哪边还有圆片没有伙伴？", ok);
    }));

    renderCount();
  })();
  
// <<<PAGE_BEHAVIOR_END>>>
}
