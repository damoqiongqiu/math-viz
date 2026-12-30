// @ts-nocheck
// 页面行为模块：从 boost/classification-and-tallying.html 的原始内联脚本 #0 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>

    (() => {
      "use strict";

      const ITEMS = [
        { id: 1, shape: "circle", color: "red", size: "big" },
        { id: 2, shape: "circle", color: "red", size: "small" },
        { id: 3, shape: "circle", color: "blue", size: "big" },
        { id: 4, shape: "circle", color: "blue", size: "small" },
        { id: 5, shape: "circle", color: "yellow", size: "big" },
        { id: 6, shape: "circle", color: "blue", size: "small" },
        { id: 7, shape: "square", color: "red", size: "big" },
        { id: 8, shape: "square", color: "red", size: "small" },
        { id: 9, shape: "square", color: "blue", size: "big" },
        { id: 10, shape: "square", color: "yellow", size: "small" },
        { id: 11, shape: "square", color: "blue", size: "small" },
        { id: 12, shape: "triangle", color: "red", size: "big" },
        { id: 13, shape: "triangle", color: "blue", size: "big" },
        { id: 14, shape: "triangle", color: "yellow", size: "small" },
        { id: 15, shape: "triangle", color: "yellow", size: "small" }
      ];

      const LABELS = {
        shape: { circle: "圆形", square: "方形", triangle: "三角形" },
        color: { red: "红色", blue: "蓝色", yellow: "黄色" },
        size: { big: "大图形", small: "小图形" }
      };

      const $ = (selector, root = document) => root.querySelector(selector);
      const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

      function shapeMarkup(item, asButton = false) {
        const tag = asButton ? "button" : "span";
        const type = asButton ? ' type="button"' : "";
        const sizeClass = item.size === "small" ? " small" : "";
        const label = `${LABELS.color[item.color]}${LABELS.size[item.size]}${LABELS.shape[item.shape]}`;
        return `<${tag}${type} class="shape-item${sizeClass}" data-id="${item.id}" data-color="${item.color}" aria-label="${label}"><span class="shape-glyph ${item.shape}"></span><span class="size-dot" aria-hidden="true"></span></${tag}>`;
      }

      function renderHero() {
        const samples = [ITEMS[0], ITEMS[8], ITEMS[14], ITEMS[5], ITEMS[11], ITEMS[7]];
        $("#heroShapes").innerHTML = samples.map(item => shapeMarkup(item)).join("");
      }

      function groupItems(standard) {
        return ITEMS.reduce((groups, item) => {
          const key = item[standard];
          (groups[key] ||= []).push(item);
          return groups;
        }, {});
      }

      function renderLab(standard) {
        const groups = groupItems(standard);
        const order = Object.keys(LABELS[standard]);
        const maxCount = Math.max(...order.map(key => groups[key].length));

        $$(".standard-btn").forEach(button => {
          button.setAttribute("aria-pressed", String(button.dataset.standard === standard));
        });
        $("#sortDescription").textContent = `正在按“${standard === "shape" ? "形状" : standard === "color" ? "颜色" : "大小"}”分类`;

        const trays = order.map(key => {
          const list = groups[key];
          return `<section class="tray" aria-label="${LABELS[standard][key]}，${list.length} 个">
            <div class="tray-head"><span>${LABELS[standard][key]}</span><span class="tray-count">${list.length}</span></div>
            <div class="tray-items">${list.map((item, index) => shapeMarkup(item).replace('class="shape-item', `style="animation-delay:${index * 28}ms" class="shape-item`)).join("")}</div>
          </section>`;
        }).join("");
        $("#trays").innerHTML = trays;
        $("#trays").style.setProperty("--tray-columns", order.length);

        $("#recordBody").innerHTML = order.map(key => {
          const count = groups[key].length;
          return `<tr><td>${LABELS[standard][key]}</td><td>${count}</td><td><span class="count-bar" style="--bar-width:${count / maxCount * 100}%"></span></td></tr>`;
        }).join("");

        const expression = order.map(key => groups[key].length).join(" + ");
        $("#checkCard").innerHTML = `<strong>${expression} = ${ITEMS.length}</strong><br>合计正好等于总数，没有遗漏；每个图形只出现一次，没有重复。`;
      }

      function setupLab() {
        $$(".standard-btn").forEach(button => {
          button.addEventListener("click", () => renderLab(button.dataset.standard));
        });
        renderLab("shape");
      }

      const practice = { score: 0, solved: new Set() };

      function updateScore() {
        $("#scoreValue").textContent = practice.score;
        [0, 1, 2].forEach(index => {
          $("#progress" + index).classList.toggle("done", practice.solved.has(index));
        });
      }

      function solveQuestion(index, feedbackText, nextButton) {
        if (!practice.solved.has(index)) {
          practice.solved.add(index);
          practice.score += 1;
          updateScore();
        }
        const feedback = $("#feedback" + index);
        feedback.textContent = feedbackText;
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
                const text = index === 0
                  ? "答对了：有几种不同的颜色，就分成几类。"
                  : "答对了：红色、形状是两种不同标准，不能在同一轮混用。";
                solveQuestion(index, text, $(".next-btn", question));
              } else {
                choice.classList.add("wrong");
                choice.disabled = true;
                const feedback = $("#feedback" + index);
                feedback.textContent = index === 0 ? "再看看：这里问的是颜色有几种，不是图形有几个。" : "再想想：每一组必须用同一个理由分出来。";
                feedback.className = "feedback error";
              }
            });
          });
        });
      }

      function renderMistakeQuestion() {
        const mistakeItems = [
          { id: "m1", shape: "circle", color: "red", size: "big" },
          { id: "m2", shape: "square", color: "red", size: "small" },
          { id: "m3", shape: "triangle", color: "blue", size: "big" },
          { id: "m4", shape: "triangle", color: "red", size: "small" }
        ];
        $("#mistakeRow").innerHTML = mistakeItems.map(item => shapeMarkup(item, true)).join("");
        $$(".shape-item", $("#mistakeRow")).forEach(button => {
          button.addEventListener("click", () => {
            if (practice.solved.has(1)) return;
            if (button.dataset.color === "blue") {
              button.classList.add("correct");
              $$(".shape-item", $("#mistakeRow")).forEach(item => item.disabled = true);
              solveQuestion(1, "找到了！蓝色三角形不属于红色组。", $(".next-btn", button.closest(".question")));
            } else {
              button.classList.add("wrong");
              button.disabled = true;
              const feedback = $("#feedback1");
              feedback.textContent = "它虽然形状不同，但颜色仍然是红色，所以没有放错。";
              feedback.className = "feedback error";
            }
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
        renderMistakeQuestion();
        updateScore();
        showQuestion(0);
      }

      function setupPractice() {
        setupChoices();
        renderMistakeQuestion();
        $$(".next-btn").forEach(button => {
          button.addEventListener("click", () => showQuestion(button.dataset.next));
        });
        $("#resetPractice").addEventListener("click", resetPractice);
        updateScore();
      }

      renderHero();
      setupLab();
      setupPractice();
    })();
  
// <<<PAGE_BEHAVIOR_END>>>
}
