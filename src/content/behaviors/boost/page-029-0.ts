// @ts-nocheck
// 页面行为模块：从 boost/ordinal-and-cardinal.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

    (() => {
      "use strict";

      const PEOPLE = [
        { name: "小鹿", mark: "鹿", color: "#c76845" },
        { name: "小兔", mark: "兔", color: "#447ca4" },
        { name: "小熊", mark: "熊", color: "#c79335" },
        { name: "小猫", mark: "猫", color: "#4e8068" },
        { name: "小狐", mark: "狐", color: "#b75d48" },
        { name: "小鸟", mark: "鸟", color: "#56709a" },
        { name: "小象", mark: "象", color: "#967052" },
        { name: "小羊", mark: "羊", color: "#6e8b60" },
        { name: "小鸭", mark: "鸭", color: "#d19635" },
        { name: "小松鼠", mark: "松", color: "#a85f3d" }
      ];

      const $ = (selector, root = document) => root.querySelector(selector);
      const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
      const state = { total: 7, position: 4, direction: "left" };

      function heroPerson(person, index) {
        return `<div class="mini-person ${index === 3 ? "hot" : ""}" style="--person-color:${person.color}"><span>${person.mark}</span><span>${index + 1}</span></div>`;
      }

      function renderHero() {
        $("#heroQueue").innerHTML = PEOPLE.slice(0, 6).map(heroPerson).join("");
      }

      function leftIndexFromPosition() {
        return state.direction === "left" ? state.position - 1 : state.total - state.position;
      }

      function personButton(person, leftIndex, selectedIndex) {
        const shownPosition = state.direction === "left" ? leftIndex + 1 : state.total - leftIndex;
        const selected = leftIndex === selectedIndex ? " selected" : "";
        return `<button class="person${selected}" type="button" data-index="${leftIndex}" style="--person-color:${person.color};animation-delay:${leftIndex * 26}ms" aria-label="${person.name}，从${state.direction === "left" ? "左" : "右"}数第 ${shownPosition} 个">
          <span class="avatar">${person.mark}</span>
          <span class="person-name">${person.name}</span>
          <span class="position-tag">${shownPosition}</span>
        </button>`;
      }

      function renderQueue() {
        const selectedIndex = leftIndexFromPosition();
        const selectedPerson = PEOPLE[selectedIndex];
        const leftPosition = selectedIndex + 1;
        const rightPosition = state.total - selectedIndex;
        const directionWord = state.direction === "left" ? "左" : "右";

        $("#queue").style.setProperty("--total", state.total);
        $("#queue").innerHTML = PEOPLE.slice(0, state.total).map((person, index) => personButton(person, index, selectedIndex)).join("");
        $$(".person", $("#queue")).forEach(button => {
          button.addEventListener("click", () => {
            const index = Number(button.dataset.index);
            state.position = state.direction === "left" ? index + 1 : state.total - index;
            $("#positionRange").value = state.position;
            renderQueue();
          });
        });

        $("#totalOutput").textContent = state.total;
        $("#positionOutput").textContent = state.position;
        $("#quantityAnswer").textContent = `一共有 ${state.total} 个`;
        $("#orderAnswer").textContent = `${selectedPerson.name}从${directionWord}数第 ${state.position} 个`;
        $("#directionText").textContent = `起点在${directionWord}边，向${state.direction === "left" ? "右" : "左"}一个一个数`;
        $("#directionArrow").textContent = state.direction === "left" ? "第 1 个 → 第 2 个 → ……" : "…… ← 第 2 个 ← 第 1 个";
        $("#relationCard").innerHTML = `<strong class="relation-formula">${leftPosition} + ${rightPosition} = ${state.total} + 1</strong>${selectedPerson.name}从左数第 ${leftPosition} 个，从右数第 ${rightPosition} 个。左右位置相加，等于总数加 1。`;
      }

      function setupLab() {
        const totalRange = $("#totalRange");
        const positionRange = $("#positionRange");

        totalRange.addEventListener("input", () => {
          const selectedIndex = leftIndexFromPosition();
          state.total = Number(totalRange.value);
          positionRange.max = state.total;
          const safeIndex = Math.min(selectedIndex, state.total - 1);
          state.position = state.direction === "left" ? safeIndex + 1 : state.total - safeIndex;
          positionRange.value = state.position;
          renderQueue();
        });
        positionRange.addEventListener("input", () => {
          state.position = Number(positionRange.value);
          renderQueue();
        });
        $$(".direction-btn").forEach(button => {
          button.addEventListener("click", () => {
            const selectedIndex = leftIndexFromPosition();
            state.direction = button.dataset.direction;
            state.position = state.direction === "left" ? selectedIndex + 1 : state.total - selectedIndex;
            positionRange.value = state.position;
            $$(".direction-btn").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
            renderQueue();
          });
        });
        renderQueue();
      }

      function quizPerson(person) {
        return `<div class="quiz-person" style="--person-color:${person.color}"><span>${person.mark}</span><small>${person.name}</small></div>`;
      }

      function renderQuizQueues() {
        const markup = PEOPLE.slice(0, 7).map(quizPerson).join("");
        $("#quizQueue0").innerHTML = markup;
        $("#quizQueue1").innerHTML = markup;
      }

      const practice = { score: 0, solved: new Set() };

      function updateScore() {
        $("#scoreValue").textContent = practice.score;
        [0, 1, 2].forEach(index => $("#progress" + index).classList.toggle("done", practice.solved.has(index)));
      }

      function solveQuestion(index, text, nextButton) {
        if (!practice.solved.has(index)) {
          practice.solved.add(index);
          practice.score += 1;
          updateScore();
        }
        const feedback = $("#feedback" + index);
        feedback.textContent = text;
        feedback.className = "feedback success";
        nextButton.classList.add("show");
      }

      function setupChoices() {
        $$(".choices").forEach(group => {
          const question = group.closest(".question");
          const index = Number(question.dataset.question);
          const answer = group.dataset.answer;

          $$(".choice", group).forEach(choice => {
            choice.addEventListener("click", () => {
              if (practice.solved.has(index)) return;
              if (choice.dataset.value === answer) {
                choice.classList.add("correct");
                $$(".choice", group).forEach(button => button.disabled = true);
                const messages = [
                  "答对了：题目问“有几个”，所以把整支队伍全部数一遍。",
                  "答对了：从右边开始，小象第 1、小鸟第 2、小狐第 3。",
                  "答对了：4 + 5 - 1 = 8。同一只小兔不能重复计算。"
                ];
                solveQuestion(index, messages[index], $(".next-btn", question));
              } else {
                choice.classList.add("wrong");
                choice.disabled = true;
                const hints = [
                  "再数一次：这题问的是整支队伍的总数量。",
                  "注意起点在右边，要从小象开始往左数。",
                  "左右两段都有小兔，合并时要减去重复的 1 个。"
                ];
                const feedback = $("#feedback" + index);
                feedback.textContent = hints[index];
                feedback.className = "feedback error";
              }
            });
          });
        });
      }

      function showQuestion(target) {
        $$(".question").forEach(question => question.classList.remove("active"));
        if (target === "done") {
          $("#completion").classList.add("active");
          return;
        }
        $("#completion").classList.remove("active");
        $(`.question[data-question="${target}"]`).classList.add("active");
      }

      function resetPractice() {
        practice.score = 0;
        practice.solved.clear();
        $$(".choice").forEach(choice => {
          choice.disabled = false;
          choice.classList.remove("correct", "wrong");
        });
        $$(".feedback").forEach(feedback => {
          feedback.textContent = "";
          feedback.className = "feedback";
        });
        $$(".next-btn").forEach(button => button.classList.remove("show"));
        updateScore();
        showQuestion(0);
      }

      function setupPractice() {
        renderQuizQueues();
        setupChoices();
        $$(".next-btn").forEach(button => button.addEventListener("click", () => showQuestion(button.dataset.next)));
        $("#resetPractice").addEventListener("click", resetPractice);
        updateScore();
      }

      renderHero();
      setupLab();
      setupPractice();
    })();
  
// <<<PAGE_BEHAVIOR_END>>>
}
