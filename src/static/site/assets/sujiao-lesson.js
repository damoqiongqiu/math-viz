(() => {
  "use strict";

  const normalize = value => String(value ?? "").trim().replace(/\s+/g, "").toLowerCase();

  const GRADE_MAP = { "一": "g1", "二": "g2", "三": "g3", "四": "g4", "五": "g5", "六": "g6" };
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 根据 .lesson-kicker（如"三年级上册 · …"）自动给 <body> 打年级主题，93 个页面零手改。
  function applyGradeTheme() {
    if (document.body.dataset.grade) return;
    const kicker = document.querySelector(".lesson-kicker")?.textContent || "";
    const match = kicker.match(/([一二三四五六])年级/);
    if (match && GRADE_MAP[match[1]]) document.body.dataset.grade = GRADE_MAP[match[1]];
  }

  // 答对时：卡片轻跳一下 + 冒几颗星（尊重 reduced-motion）。
  function celebrate(card) {
    if (!card || prefersReducedMotion()) return;
    card.classList.remove("just-solved");
    void card.offsetWidth; // 重启动画
    card.classList.add("just-solved");
    const layer = document.createElement("span");
    layer.className = "solve-stars";
    layer.setAttribute("aria-hidden", "true");
    const glyphs = ["⭐", "✨", "🌟"];
    for (let i = 0; i < 3; i++) {
      const star = document.createElement("i");
      star.textContent = glyphs[i % glyphs.length];
      star.style.setProperty("--sx", `${(i - 1) * 26}px`);
      star.style.setProperty("--sy", `${-30 - i * 8}px`);
      star.style.animationDelay = `${i * 60}ms`;
      star.style.left = `${20 + i * 30}px`;
      layer.appendChild(star);
    }
    card.appendChild(layer);
    setTimeout(() => layer.remove(), 1000);
  }

  function ensureInteractiveNames(root = document) {
    const candidates = [];
    if (root instanceof Element && root.matches("button, [role='button']")) candidates.push(root);
    root.querySelectorAll?.("button, [role='button']").forEach(element => candidates.push(element));
    candidates.forEach((element, index) => {
      const existing = element.getAttribute("aria-label") || element.getAttribute("title") || element.textContent?.trim();
      if (existing) return;
      const section = element.closest(".lesson-section");
      const context = section?.querySelector("h2")?.textContent?.trim() || "数学模型";
      const action = element.classList.contains("odd-cell") ? "切换方格层"
        : element.classList.contains("result") ? "计算这一数位"
          : element.classList.contains("angle-dial") ? "切换圆心角"
            : element.disabled ? "空白模型格"
              : "操作模型对象";
      element.setAttribute("aria-label", `${action}：${context}（${index + 1}）`);
    });
  }

  function accepted(card, value) {
    const answers = (card.dataset.answer || "").split("|").map(normalize);
    const given = normalize(value);
    const tolerance = Number(card.dataset.tolerance || 0);
    if (tolerance && Number.isFinite(Number(given))) {
      return answers.some(answer => Number.isFinite(Number(answer)) && Math.abs(Number(answer) - Number(given)) <= tolerance);
    }
    return answers.includes(given);
  }

  function mountQuiz(root = document) {
    const quiz = root.querySelector("[data-quiz]");
    if (!quiz || quiz.dataset.mounted) return;
    quiz.dataset.mounted = "true";
    const cards = [...quiz.querySelectorAll(".challenge-card")];
    const score = quiz.querySelector("[data-score]");
    const scoreText = quiz.querySelector("[data-score-text]");

    let stars = quiz.querySelector(".stars");
    if (!stars && score) {
      stars = document.createElement("span");
      stars.className = "stars";
      stars.setAttribute("aria-hidden", "true");
      score.closest("strong")?.after(stars);
    }
    const updateScore = () => {
      const solved = cards.filter(card => card.dataset.solved === "true").length;
      if (score) score.textContent = solved;
      if (stars) stars.textContent = "★".repeat(solved) + "☆".repeat(Math.max(0, cards.length - solved));
      if (scoreText) scoreText.textContent = solved === cards.length ? "三关通过，已经会用了。" : solved ? "继续，把方法用到下一关。" : "先观察，再动手作答。";
    };

    const ensureAccessibleNames = (card, index) => {
      const title = card.querySelector("h3")?.textContent?.trim() || `第 ${index + 1} 题`;
      const input = card.querySelector("input");
      if (input && !input.labels?.length && !input.getAttribute("aria-label")) input.setAttribute("aria-label", `作答：${title}`);
      const hintButton = card.querySelector(".hint-toggle");
      const hint = card.querySelector(".challenge-hint");
      if (hintButton && hint) {
        if (!hint.id) hint.id = `sujiao-hint-${index + 1}`;
        hintButton.setAttribute("aria-controls", hint.id);
        if (!hintButton.hasAttribute("aria-expanded")) hintButton.setAttribute("aria-expanded", "false");
      }
    };

    const judge = (card, value, button) => {
      const feedback = card.querySelector(".answer-feedback");
      const ok = accepted(card, value);
      if (button?.classList.contains("choice-answer")) {
        card.querySelectorAll(".choice-answer").forEach(item => {
          item.classList.remove("is-wrong", "is-correct");
          item.setAttribute("aria-pressed", "false");
        });
        button.classList.add(ok ? "is-correct" : "is-wrong");
        button.setAttribute("aria-pressed", "true");
      }
      if (feedback) {
        feedback.className = `answer-feedback ${ok ? "good" : "bad"}`;
        feedback.textContent = ok ? `答对了。${card.dataset.explain || ""}` : `再看一眼画面。${card.dataset.retry || "可以打开提示，只看下一步。"}`;
      }
      const wasSolved = card.dataset.solved === "true";
      card.dataset.solved = String(ok);
      if (ok && !wasSolved) celebrate(card);
      updateScore();
    };

    cards.forEach((card, index) => {
      ensureAccessibleNames(card, index);
      const input = card.querySelector("input");
      const check = card.querySelector(".check-answer");
      if (check && input) {
        check.addEventListener("click", () => judge(card, input.value, check));
        input.addEventListener("keydown", event => { if (event.key === "Enter") judge(card, input.value, check); });
      }
      card.querySelectorAll(".choice-answer").forEach(button => {
        button.setAttribute("aria-pressed", "false");
        button.addEventListener("click", () => judge(card, button.dataset.value ?? button.textContent, button));
      });
      const hintButton = card.querySelector(".hint-toggle");
      const hint = card.querySelector(".challenge-hint");
      if (hintButton && hint) hintButton.addEventListener("click", () => {
        const open = hint.classList.toggle("open");
        hintButton.setAttribute("aria-expanded", String(open));
        hintButton.textContent = open ? "收起提示" : "给一点提示";
      });
    });

    quiz.querySelector(".reset-quiz")?.addEventListener("click", () => {
      cards.forEach(card => {
        delete card.dataset.solved;
        const input = card.querySelector("input");
        if (input) input.value = "";
        card.querySelectorAll(".choice-answer").forEach(item => {
          item.classList.remove("is-wrong", "is-correct");
          item.setAttribute("aria-pressed", "false");
        });
        const feedback = card.querySelector(".answer-feedback");
        if (feedback) { feedback.className = "answer-feedback"; feedback.textContent = ""; }
        const hint = card.querySelector(".challenge-hint");
        if (hint) hint.classList.remove("open");
        const hintButton = card.querySelector(".hint-toggle");
        if (hintButton) { hintButton.textContent = "给一点提示"; hintButton.setAttribute("aria-expanded", "false"); }
      });
      updateScore();
    });

    updateScore();
    ensureInteractiveNames(root);
  }

  function boot() {
    applyGradeTheme();
    mountQuiz();
    ensureInteractiveNames();
    new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType === Node.ELEMENT_NODE) ensureInteractiveNames(node);
    }))).observe(document.body, { childList: true, subtree: true });
  }


  // 拖拽投放增强：把“先点选、再点栏目/秤盘”的点击流程升级为可直接拖动，
  // 原有点击操作保持可用（未拖动时不拦截 click）。供苏教版内容页行为模块调用。
  function enableDragPlace(options = {}) {
    const source = typeof options.source === "string" ? document.querySelector(options.source) : options.source;
    const dropRoot = typeof options.dropRoot === "string" ? document.querySelector(options.dropRoot) : options.dropRoot;
    if (!source || !dropRoot) return false;
    if (source.dataset.dragPlaceBound === "1") return true;
    source.dataset.dragPlaceBound = "1";
    const itemSelector = options.itemSelector || "button";
    const dropSelector = options.dropSelector || null;
    let state = null;
    let suppressClick = false;

    const findDrop = (x, y) => {
      const el = document.elementFromPoint(x, y);
      if (!el || !dropRoot.contains(el)) return null;
      if (!dropSelector) return dropRoot;
      const drop = el.closest(dropSelector);
      return drop && dropRoot.contains(drop) ? drop : null;
    };
    const clearHover = () => { dropRoot.classList.remove("drop-hover"); dropRoot.querySelectorAll(".drop-hover").forEach(node => node.classList.remove("drop-hover")); };

    // 拖拽结束后浏览器可能补发一次原生 click，只屏蔽紧随其后的那一次，不影响之后的正常点击。
    window.addEventListener("click", event => {
      if (suppressClick && event.isTrusted) {
        suppressClick = false;
        event.stopPropagation();
        event.preventDefault();
      }
    }, true);

    source.addEventListener("pointerdown", event => {
      if (event.button !== undefined && event.button !== 0) return;
      const target = event.target instanceof Element ? event.target : null;
      const item = target ? target.closest(itemSelector) : null;
      if (!item || !source.contains(item) || item.disabled || item.classList.contains("placed")) return;
      state = { pointerId: event.pointerId, item, startX: event.clientX, startY: event.clientY, active: false, ghost: null };
    });

    window.addEventListener("pointermove", event => {
      if (!state || event.pointerId !== state.pointerId) return;
      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      if (!state.active) {
        if (Math.hypot(dx, dy) < 7) return;
        state.active = true;
        const rect = state.item.getBoundingClientRect();
        state.offsetX = state.startX - rect.left;
        state.offsetY = state.startY - rect.top;
        const ghost = state.item.cloneNode(true);
        ghost.removeAttribute("id");
        ghost.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
        ghost.classList.add("drag-ghost");
        ghost.style.width = `${rect.width}px`;
        ghost.style.height = `${rect.height}px`;
        document.body.appendChild(ghost);
        state.ghost = ghost;
        state.item.classList.add("is-dragging");
        dropRoot.classList.add("drop-ready");
        document.documentElement.classList.add("is-drag-placing");
      }
      event.preventDefault();
      state.ghost.style.transform = `translate(${event.clientX - state.offsetX}px, ${event.clientY - state.offsetY}px)`;
      clearHover();
      const drop = findDrop(event.clientX, event.clientY);
      if (drop) drop.classList.add("drop-hover");
    }, { passive: false });

    const finish = event => {
      if (!state || event.pointerId !== state.pointerId) return;
      const current = state;
      state = null;
      if (!current.active) return;
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 120);
      current.item.classList.remove("is-dragging");
      if (current.ghost) current.ghost.remove();
      dropRoot.classList.remove("drop-ready");
      clearHover();
      document.documentElement.classList.remove("is-drag-placing");
      const drop = findDrop(event.clientX, event.clientY);
      if (!drop && !options.onDrop) return;
      if (typeof options.onDrop === "function") {
        options.onDrop(current.item, drop);
        return;
      }
      if (!drop) return;
      current.item.click();
      const dropAfter = findDrop(event.clientX, event.clientY);
      if (dropAfter) dropAfter.click();
    };
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    return true;
  }

  window.SujiaoLesson = { mountQuiz, ensureInteractiveNames, enableDragPlace };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
