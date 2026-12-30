// @ts-nocheck
// 页面行为模块（苏教版独立副本）：从 sujiao/sj-position.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

  (() => {
    "use strict";
    const $ = id => document.getElementById(id);
    const names = {front:"前面",right:"右边",back:"后面",left:"左边"};
    const facingNames = ["画面上方","画面右方","画面下方","画面左方"];
    const relativeVectors = {front:[0,-1],right:[1,0],back:[0,1],left:[-1,0]};
    let mode = "shelf";
    let shelfPlace = "above";
    let referenceSwapped = false;
    let facing = 0;
    let relative = "front";

    function rotateVector([x,y], turns) {
      let result = [x,y];
      for (let i = 0; i < turns; i++) result = [-result[1], result[0]];
      return result;
    }

    function setMessage(text, success = false) {
      $("stageMessage").textContent = text;
      $("stageMessage").classList.toggle("success", success);
    }

    function renderShelf() {
      const redRow = shelfPlace === "above" ? 0 : 2;
      const blueRow = 1;
      $("shelfStage").innerHTML = [0,1,2].map(row => {
        const items = [];
        if (row === redRow) items.push('<span class="book red">红书</span>');
        if (row === blueRow) items.push('<span class="book blue">蓝书</span>');
        items.push('<span class="book gold">练习</span>');
        const blocked = row === blueRow ? " blocked" : "";
        return `<div class="shelf-row${blocked}" role="button" tabindex="0" data-drop-row="${row}" aria-label="${row === blueRow ? "蓝书所在层" : `把红书放到第 ${row + 1} 层`}">${items.join("")}</div>`;
      }).join("");
      const relation = shelfPlace === "above" ? "上面" : "下面";
      $("shelfOut").textContent = relation;
      document.querySelectorAll("[data-shelf]").forEach(button => button.classList.toggle("active", button.dataset.shelf === shelfPlace));
      if (!referenceSwapped) {
        $("stageLabel").textContent = `红书在${relation}`;
        $("statOne").textContent = "蓝书"; $("statTwo").textContent = "红书"; $("statThree").textContent = relation;
        setMessage(`以蓝书为参照，红书在蓝书的${relation}。`, true);
      } else {
        const reverse = relation === "上面" ? "下面" : "上面";
        $("stageLabel").textContent = `蓝书在${reverse}`;
        $("statOne").textContent = "红书"; $("statTwo").textContent = "蓝书"; $("statThree").textContent = reverse;
        setMessage(`换成红书作参照，同一幅图要说：蓝书在红书的${reverse}。`, true);
      }
    }

    function renderDirection() {
      const [baseX,baseY] = relativeVectors[relative];
      const [x,y] = rotateVector([baseX,baseY], facing);
      $("robot").style.setProperty("--turn", `${facing * 90}deg`);
      $("targetBlock").style.left = `${50 + x * 25}%`;
      $("targetBlock").style.top = `${50 + y * 25}%`;
      $("relativeOut").textContent = names[relative];
      document.querySelectorAll("[data-relative]").forEach(button => button.classList.toggle("active", button.dataset.relative === relative));
      $("stageLabel").textContent = `圆片在${names[relative]}`;
      $("statOne").textContent = facingNames[facing];
      $("statTwo").textContent = "机器人";
      $("statThree").textContent = names[relative];
      setMessage(`机器人面向${facingNames[facing]}，圆片在它自己的${names[relative]}。转身后，画面方向和自己的方向不能混在一起。`, true);
    }

    function setMode(next) {
      mode = next;
      document.querySelectorAll("[data-mode]").forEach(button => button.classList.toggle("active", button.dataset.mode === mode));
      document.querySelectorAll("[data-controls]").forEach(panel => panel.hidden = panel.dataset.controls !== mode);
      $("shelfStage").hidden = mode !== "shelf";
      $("directionStage").hidden = mode !== "direction";
      if (mode === "shelf") {
        $("stageTask").textContent = "直接点书架层，把红书放到蓝书上面或下面";
        $("statOneLabel").textContent = "参照物"; $("statTwoLabel").textContent = "观察对象"; $("statThreeLabel").textContent = "位置关系";
        renderShelf();
      } else {
        $("stageTask").textContent = "拖动圆片改变位置；点机器人让它转身";
        $("statOneLabel").textContent = "面对方向"; $("statTwoLabel").textContent = "参照物"; $("statThreeLabel").textContent = "圆片在";
        renderDirection();
      }
    }

    document.querySelectorAll("[data-mode]").forEach(button => button.addEventListener("click", () => setMode(button.dataset.mode)));
    document.querySelectorAll("[data-shelf]").forEach(button => button.addEventListener("click", () => { shelfPlace = button.dataset.shelf; referenceSwapped = false; renderShelf(); }));
    $("swapReference").addEventListener("click", () => { referenceSwapped = !referenceSwapped; renderShelf(); });
    document.querySelectorAll("[data-relative]").forEach(button => button.addEventListener("click", () => { relative = button.dataset.relative; renderDirection(); }));
    $("turnLeft").addEventListener("click", () => { facing = (facing + 3) % 4; renderDirection(); });
    $("turnRight").addEventListener("click", () => { facing = (facing + 1) % 4; renderDirection(); });
    $("randomDirection").addEventListener("click", () => { facing = Math.floor(Math.random() * 4); relative = Object.keys(names)[Math.floor(Math.random() * 4)]; renderDirection(); });

    function placeBookFromStage(row) {
      if (row === 1) { setMessage("这一层已经放着蓝书，请把红书放到它的上层或下层。", false); return; }
      shelfPlace = row === 0 ? "above" : "below";
      referenceSwapped = false;
      renderShelf();
    }
    $("shelfStage").addEventListener("click", event => {
      const row = event.target.closest("[data-drop-row]");
      if (row) placeBookFromStage(Number(row.dataset.dropRow));
    });
    $("shelfStage").addEventListener("keydown", event => {
      const row = event.target.closest("[data-drop-row]");
      if (row && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); placeBookFromStage(Number(row.dataset.dropRow)); }
    });

    function turnRobot() { facing = (facing + 1) % 4; renderDirection(); }
    $("robot").addEventListener("click", turnRobot);
    $("robot").addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); turnRobot(); } });

    let draggingTarget = false;
    function placeTargetFromPointer(event) {
      const board = $("directionStage");
      const box = board.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const screenVector = Math.abs(dx) > Math.abs(dy) ? [dx >= 0 ? 1 : -1, 0] : [0, dy >= 0 ? 1 : -1];
      const relativeVector = rotateVector(screenVector, (4 - facing) % 4);
      relative = Object.keys(relativeVectors).find(key => relativeVectors[key][0] === relativeVector[0] && relativeVectors[key][1] === relativeVector[1]);
      renderDirection();
    }
    $("targetBlock").addEventListener("pointerdown", event => {
      draggingTarget = true;
      $("directionStage").classList.add("dragging");
      $("targetBlock").setPointerCapture(event.pointerId);
      event.stopPropagation();
      event.preventDefault();
    });
    $("targetBlock").addEventListener("pointermove", event => {
      if (!draggingTarget) return;
      const box = $("directionStage").getBoundingClientRect();
      $("targetBlock").style.left = `${Math.max(14, Math.min(86, (event.clientX - box.left) / box.width * 100))}%`;
      $("targetBlock").style.top = `${Math.max(14, Math.min(86, (event.clientY - box.top) / box.height * 100))}%`;
    });
    function finishTargetDrag(event) {
      if (!draggingTarget) return;
      draggingTarget = false;
      $("directionStage").classList.remove("dragging");
      placeTargetFromPointer(event);
    }
    $("targetBlock").addEventListener("pointerup", finishTargetDrag);
    $("targetBlock").addEventListener("pointercancel", () => { draggingTarget = false; $("directionStage").classList.remove("dragging"); renderDirection(); });

    renderShelf();
  })();
  
// <<<PAGE_BEHAVIOR_END>>>
}
