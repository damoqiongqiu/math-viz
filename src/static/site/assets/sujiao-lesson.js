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


  // 物品小插画（与文字名称一一对应：苹果 / 一瓶牛奶 / 一袋米 / 一个西瓜 / 硬币 / 小朋友）
  const OBJECT_ART = {
    apple: `<svg class="lesson-object-icon" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 15c-4-4-13-4-15 4-2 7 2 18 8 21 2 1 4-.6 7-.6s5 1.6 7 .6c6-3 10-14 8-21-2-8-11-8-15-4z" fill="#e2574c" stroke="#8d2f25" stroke-width="1.6"/><path d="M24 15c0-5 2-8 6-10" fill="none" stroke="#6b4423" stroke-width="2.4" stroke-linecap="round"/><path d="M28 10c4-4 9-3 11-2-1 5-7 6-11 2z" fill="#4f9d5d" stroke="#2f6b3c" stroke-width="1.2"/><ellipse cx="17" cy="24" rx="2.2" ry="4.2" fill="#ffffff" opacity=".35" transform="rotate(-20 17 24)"/></svg>`,
    milk: `<svg class="lesson-object-icon" viewBox="0 0 48 48" aria-hidden="true"><path d="M18 10h12v6c0 2 4 4.5 4 8v15c0 3.2-2.2 5-5 5H19c-2.8 0-5-1.8-5-5V24c0-3.5 4-6 4-8z" fill="#f8fcfe" stroke="#5d7f93" stroke-width="1.8" stroke-linejoin="round"/><rect x="17" y="5.5" width="14" height="5.5" rx="2" fill="#3f78b5" stroke="#274f7a" stroke-width="1.2"/><rect x="14.8" y="22" width="18.4" height="12" fill="#dcecf5" stroke="#7ea8be" stroke-width="1.2"/><path d="M24 23c-2.6 3.1-4 5-4 6.5a4 4 0 0 0 8 0c0-1.5-1.4-3.4-4-6.5z" fill="#3f78b5"/><path d="M22.3 31.2a2 2 0 0 0 1.3 1.9" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity=".85"/><path d="M17 26c0 3 0 7 0 10" stroke="#ffffff" stroke-width="2.4" opacity=".7" stroke-linecap="round"/></svg>`,
    rice: `<svg class="lesson-object-icon" viewBox="0 0 48 48" aria-hidden="true"><path d="M20 12c-1-3 1-5 4-5s5 2 4 5c5.5 2.2 9 8.5 9 16.5 0 5-3 8.5-8 8.5H19c-5 0-8-3.5-8-8.5 0-8 3.5-14.3 9-16.5z" fill="#f2e2bd" stroke="#a9884c" stroke-width="1.7"/><path d="M18 12.5c4 2.6 8 2.6 12 0" fill="none" stroke="#b24a36" stroke-width="3.2" stroke-linecap="round"/><path d="M19 8.5l-3-3.5M29 8.5l3-3.5" stroke="#b24a36" stroke-width="1.5" stroke-linecap="round"/><rect x="17" y="21" width="14" height="14" rx="2" fill="#fffaf0" stroke="#c0a05e" stroke-width="1.2"/><text x="24" y="32.8" text-anchor="middle" font-size="14" font-weight="800" fill="#8a4b24" font-family="'STKaiti','KaiTi','Songti SC',serif">米</text></svg>`,
    watermelon: `<svg class="lesson-object-icon" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="15" fill="#62b366" stroke="#2e6b3a" stroke-width="1.8"/><path d="M18 12.5c-2 8-2 19 1 28M24 11.5c-1 9-1 20 0 29.5M30 12.5c2 8 2 19-1 28" fill="none" stroke="#2e6b3a" stroke-width="2.3" stroke-linecap="round"/><path d="M24 11c0-3 2-5 5-5" fill="none" stroke="#2e6b3a" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="17" cy="21" rx="2.4" ry="4" fill="#ffffff" opacity=".3" transform="rotate(-25 17 21)"/></svg>`,
    coin: `<svg class="lesson-object-icon" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16" fill="#e8c45a" stroke="#a67c1e" stroke-width="2"/><circle cx="24" cy="24" r="12.5" fill="none" stroke="#c49a32" stroke-width="1.2"/><text x="24" y="30" text-anchor="middle" font-size="16" font-weight="800" fill="#6b4a0f" font-family="Georgia,serif">1</text></svg>`,
    child: `<svg class="lesson-object-icon" viewBox="0 0 48 48" aria-hidden="true"><path d="M10 41c0-8.5 5.5-13.5 14-13.5S38 32.5 38 41z" fill="#4f8fc0" stroke="#2f5f86" stroke-width="1.6"/><circle cx="24" cy="17" r="9" fill="#f3c9a5" stroke="#9a6a4a" stroke-width="1.6"/><path d="M15 16.5c0-7 5-11 9-11s9 4 9 11c-2-2.2-5-3.2-9-3.2s-7 1-9 3.2z" fill="#3a2f2a"/><circle cx="20.7" cy="18.5" r="1.1" fill="#3a2f2a"/><circle cx="27.3" cy="18.5" r="1.1" fill="#3a2f2a"/><path d="M21 21.8q3 2.4 6 0" fill="none" stroke="#8d4a3a" stroke-width="1.3" stroke-linecap="round"/></svg>`
  };
  function objectIcon(kind) {
    return OBJECT_ART[kind] || "";
  }

  window.SujiaoLesson = { mountQuiz, ensureInteractiveNames, enableDragPlace, objectIcon };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
