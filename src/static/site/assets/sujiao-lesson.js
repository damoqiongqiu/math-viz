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

  function celebrateFixedBanner(text) {
    if (!text) return;
    document.querySelectorAll(".stage-celebrate.is-fixed").forEach(node => node.remove());
    const banner = document.createElement("div");
    banner.className = "stage-celebrate is-fixed";
    banner.setAttribute("aria-hidden", "true");
    banner.textContent = text;
    document.body.appendChild(banner);
    window.setTimeout(() => banner.remove(), 2600);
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
    soundEffect.enable();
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
      if (cards.length > 0 && solved === cards.length && quiz.dataset.celebrated !== "true") {
        quiz.dataset.celebrated = "true";
        celebrateFixedBanner("三关通过，已经会用了！");
        soundEffect.play("win");
      } else if (solved < cards.length) {
        delete quiz.dataset.celebrated;
      }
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
        feedback.classList.remove("is-flash");
        void feedback.offsetWidth;
        feedback.classList.add("is-flash");
      }
      if (!ok) {
        const shakeTarget = card.querySelector("input") || (button && button.classList ? button : null);
        if (shakeTarget) {
          shakeTarget.classList.remove("stage-shake");
          void shakeTarget.offsetWidth;
          shakeTarget.classList.add("stage-shake");
          window.setTimeout(() => shakeTarget.classList.remove("stage-shake"), 480);
        }
      }
      soundEffect.play(ok ? "ok" : "bad");
      const wasSolved = card.dataset.solved === "true";
      card.dataset.solved = String(ok);
      if (ok && !wasSolved) celebrate(card);
      updateScore();
    };

    cards.forEach((card, index) => {
      ensureAccessibleNames(card, index);
      const feedbackEl = card.querySelector(".answer-feedback");
      if (feedbackEl && !feedbackEl.hasAttribute("aria-live")) {
        feedbackEl.setAttribute("role", "status");
        feedbackEl.setAttribute("aria-live", "polite");
        feedbackEl.setAttribute("aria-atomic", "true");
      }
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
    initFeedback();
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

  // ===== 互动反馈增强（2027-01-02）：三态提示 / 就近气泡 / 动作定位 / 音效 =====
  // 所有 .stage-message 自动补 role=status + aria-live=polite，文本变化时自动分三态并重播动效，
  // 同时在最近一次操作的元素附近弹出气泡（旧页面零改动生效）。新页面可调用 feedback(el, text, kind, opts) 显式控制；
  // sound.enable() 后右下角出现静音开关，play("ok"|"bad"|"win") 使用 WebAudio 合成提示音（偏好写入 localStorage）。
  const FEEDBACK_ERROR_PATTERN = /(不属于|不匹配|不对|不正确|再想|再试|错误|不是|还差|不能|超出|少了|多了)/;
  let lastActivated = null;
  let bubbleEl = null;
  let bubbleHideTimer = 0;
  let bubbleRemoveTimer = 0;

  function enhanceFeedback(root = document) {
    if (!root) return;
    const list = [];
    if (root.querySelectorAll) list.push(...root.querySelectorAll(".stage-message"));
    if (root instanceof Element && root.matches(".stage-message")) list.push(root);
    list.forEach(el => {
      if (!el.hasAttribute("role")) el.setAttribute("role", "status");
      if (!el.hasAttribute("aria-live")) el.setAttribute("aria-live", "polite");
      if (!el.hasAttribute("aria-atomic")) el.setAttribute("aria-atomic", "true");
      if (el.dataset.feedbackText === undefined) syncFeedbackMessage(el, { silent: true });
    });
  }

  function inferFeedbackKind(el, text) {
    if (el.classList.contains("success") || el.classList.contains("is-ok")) return "ok";
    if (el.classList.contains("is-bad")) return "bad";
    return FEEDBACK_ERROR_PATTERN.test(text || "") ? "bad" : "info";
  }

  function syncFeedbackMessage(el, options = {}) {
    if (!el || !el.isConnected) return;
    const text = (el.textContent || "").trim();
    const previous = el.dataset.feedbackText;
    const initial = previous === undefined;
    const forced = options.force === true;
    const quiet = options.silent === true || (initial && !forced);
    const kind = options.kind || (quiet ? (el.classList.contains("success") ? "ok" : "info") : inferFeedbackKind(el, text));
    const kindClass = "is-" + kind;
    const otherKinds = ["info", "ok", "bad"].filter(item => item !== kind && el.classList.contains("is-" + item));
    const classesOk = el.classList.contains(kindClass) && otherKinds.length === 0;
    const changed = text !== previous;
    if (!forced && !changed && classesOk) return;
    otherKinds.forEach(item => el.classList.remove("is-" + item));
    el.classList.add(kindClass);
    el.dataset.feedbackText = text;
    el.dataset.feedbackKind = kind;
    if (!el.hasAttribute("role")) el.setAttribute("role", "status");
    if (!el.hasAttribute("aria-live")) el.setAttribute("aria-live", "polite");
    if (!el.hasAttribute("aria-atomic")) el.setAttribute("aria-atomic", "true");
    if (quiet || !text) return;
    if (!changed && !forced) return;
    if (options.animate !== false) {
      el.classList.remove("is-flash");
      void el.offsetWidth;
      el.classList.add("is-flash");
    }
    if (options.bubble !== false) {
      const anchor = options.anchor !== undefined ? options.anchor : suggestFeedbackAnchor(el);
      // 判错时让锚点元素（刚点的按钮 / 盒子）抖一下，把注意力拉回出错的位置
      if (kind === "bad" && anchor && anchor.nodeType === 1 && anchor !== el) {
        anchor.classList.remove("stage-shake");
        void anchor.offsetWidth;
        anchor.classList.add("stage-shake");
        window.setTimeout(() => anchor.classList.remove("stage-shake"), 480);
      }
      // 页面加载阶段自动兜底的文案变化不弹气泡；只有在用户操作过（或显式指定锚点）后才就近提示
      if (options.anchor !== undefined || lastActivated) showFeedbackBubble(text, kind, anchor || el);
    } else {
      hideFeedbackBubble();
    }
  }

  function suggestFeedbackAnchor(el) {
    if (!lastActivated || !lastActivated.isConnected) return null;
    const scope = el.closest(".lesson-section") || document;
    return scope.contains(lastActivated) ? lastActivated : null;
  }

  function hideFeedbackBubble() {
    window.clearTimeout(bubbleHideTimer);
    window.clearTimeout(bubbleRemoveTimer);
    if (!bubbleEl) return;
    const el = bubbleEl;
    el.classList.remove("is-in");
    window.setTimeout(() => {
      if (bubbleEl === el && !el.classList.contains("is-in")) { el.remove(); bubbleEl = null; }
    }, 180);
  }

  function showFeedbackBubble(text, kind, anchor) {
    if (!text) return;
    if (!bubbleEl) {
      bubbleEl = document.createElement("div");
      bubbleEl.setAttribute("aria-hidden", "true");
      document.body.appendChild(bubbleEl);
    }
    window.clearTimeout(bubbleHideTimer);
    window.clearTimeout(bubbleRemoveTimer);
    bubbleEl.className = `stage-bubble is-${kind}`;
    bubbleEl.textContent = text;
    bubbleEl.style.removeProperty("--arrow-x");
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // 电视端（1920 视口 + 遥控器）用更宽的气泡，手机 / 平板 / 桌面保持 300px
    const bubbleLimit = document.documentElement.dataset.tvMode === "1" ? 460 : 300;
    bubbleEl.style.maxWidth = Math.min(bubbleLimit, vw - 24) + "px";
    const rect = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null;
    const bw = bubbleEl.offsetWidth || Math.min(bubbleLimit, vw - 24);
    const bh = bubbleEl.offsetHeight || 44;
    let cx = vw / 2;
    let top = vh * 0.34;
    let bottom = top;
    if (rect && (rect.width > 0 || rect.height > 0)) {
      cx = rect.left + rect.width / 2;
      top = rect.top;
      bottom = rect.bottom;
    }
    cx = Math.max(bw / 2 + 12, Math.min(vw - bw / 2 - 12, cx));
    const left = Math.max(12, Math.min(vw - bw - 12, cx - bw / 2));
    let y = top - bh - 16;
    let below = false;
    if (y < 12) { y = bottom + 16; below = true; }
    y = Math.max(12, Math.min(vh - bh - 12, y));
    bubbleEl.style.left = Math.round(left) + "px";
    bubbleEl.style.top = Math.round(y) + "px";
    if (below) bubbleEl.classList.add("is-below");
    bubbleEl.style.setProperty("--arrow-x", Math.round(Math.max(18, Math.min(bw - 18, cx - left))) + "px");
    void bubbleEl.offsetWidth;
    requestAnimationFrame(() => { if (bubbleEl) bubbleEl.classList.add("is-in"); });
    bubbleHideTimer = window.setTimeout(() => {
      if (bubbleEl) bubbleEl.classList.remove("is-in");
      bubbleRemoveTimer = window.setTimeout(() => {
        if (bubbleEl && !bubbleEl.classList.contains("is-in")) { bubbleEl.remove(); bubbleEl = null; }
      }, 260);
    }, 2300);
  }

  function celebrateStage(el, text) {
    const stage = el.closest(".lab-stage") || el.parentElement;
    if (!stage || !text) return;
    stage.classList.add("is-complete");
    stage.querySelectorAll(".stage-celebrate").forEach(node => node.remove());
    const banner = document.createElement("div");
    banner.className = "stage-celebrate";
    banner.setAttribute("aria-hidden", "true");
    banner.textContent = text;
    stage.appendChild(banner);
    window.setTimeout(() => banner.remove(), 2700);
  }

  function feedback(target, text, kind, options = {}) {
    const el = typeof target === "string" ? document.getElementById(target) : target;
    if (!el) return null;
    if (typeof text === "string" && el.textContent !== text) el.textContent = text;
    const nextKind = kind === "ok" || kind === "bad" || kind === "info"
      ? kind
      : inferFeedbackKind(el, typeof text === "string" ? text : el.textContent || "");
    syncFeedbackMessage(el, {
      kind: nextKind,
      anchor: options.anchor,
      bubble: options.bubble,
      animate: options.animate,
      force: options.force !== false
    });
    const stage = el.closest(".lab-stage");
    if (nextKind === "ok" && options.banner) celebrateStage(el, options.banner);
    if (stage && nextKind !== "ok") {
      stage.classList.remove("is-complete");
      stage.querySelectorAll(".stage-celebrate").forEach(node => node.remove());
    }
    if (options.sound) soundEffect.play(options.sound);
    return el;
  }

  const soundEffect = (() => {
    const STORAGE_KEY = "math-viz:lesson-sound";
    let audioCtx = null;
    let mounted = false;
    let toggleButton = null;
    const isMuted = () => { try { return window.localStorage.getItem(STORAGE_KEY) === "off"; } catch { return false; } };
    const getContext = () => {
      if (isMuted()) return null;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === "suspended") { const pending = audioCtx.resume(); if (pending && pending.catch) pending.catch(() => {}); }
        return audioCtx;
      } catch { return null; }
    };
    const tone = (ctx, frequency, delay, duration, type, volume) => {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.03);
    };
    const play = kind => {
      if (!mounted || isMuted()) return;
      const ctx = getContext();
      if (!ctx) return;
      try {
        if (kind === "win") {
          tone(ctx, 523.25, 0, 0.16, "sine", 0.06);
          tone(ctx, 659.25, 0.12, 0.16, "sine", 0.06);
          tone(ctx, 783.99, 0.24, 0.28, "sine", 0.07);
        } else if (kind === "ok") {
          tone(ctx, 783.99, 0, 0.12, "sine", 0.055);
          tone(ctx, 1046.5, 0.08, 0.18, "sine", 0.05);
        } else if (kind === "bad") {
          tone(ctx, 246.94, 0, 0.16, "triangle", 0.07);
          tone(ctx, 196, 0.1, 0.2, "triangle", 0.05);
        }
      } catch {}
    };
    const ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
    const ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>';
    const syncToggle = () => {
      if (!toggleButton) return;
      const muted = isMuted();
      toggleButton.setAttribute("aria-pressed", muted ? "true" : "false");
      toggleButton.setAttribute("aria-label", muted ? "打开互动音效" : "关闭互动音效");
      toggleButton.setAttribute("title", muted ? "互动音效已关闭" : "关闭互动音效");
      toggleButton.innerHTML = muted ? ICON_OFF : ICON_ON;
    };
    const enable = () => {
      if (mounted || !document.body) return soundEffect;
      mounted = true;
      toggleButton = document.createElement("button");
      toggleButton.type = "button";
      toggleButton.className = "lesson-sound-toggle";
      toggleButton.addEventListener("click", () => {
        try { window.localStorage.setItem(STORAGE_KEY, isMuted() ? "on" : "off"); } catch {}
        syncToggle();
      });
      document.body.appendChild(toggleButton);
      syncToggle();
      return soundEffect;
    };
    return { enable, play, isMuted };
  })();

  function initFeedback() {
    const rememberActivated = event => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      lastActivated = target.closest("button, [role='button'], a, input, select, textarea, .month-card, .month-bin, .data-card, .tally-bin, [data-month], [data-month-bin]") || target;
    };
    document.addEventListener("pointerdown", rememberActivated, true);
    // 电视遥控器 / 键盘以 click 激活控件（不产生 pointerdown），同样记录锚点
    document.addEventListener("click", rememberActivated, true);
    enhanceFeedback(document);
    if (!window.MutationObserver || document.body.dataset.feedbackObserved === "1") return;
    document.body.dataset.feedbackObserved = "1";
    const pending = new Set();
    let scheduled = false;
    const collect = node => {
      if (!node) return;
      if (node.nodeType === Node.TEXT_NODE) node = node.parentElement;
      if (!(node instanceof Element)) return;
      const message = node.closest ? node.closest(".stage-message") : null;
      if (message) pending.add(message);
      if (node.querySelectorAll) node.querySelectorAll(".stage-message").forEach(item => pending.add(item));
    };
    const flush = () => {
      scheduled = false;
      const items = [...pending];
      pending.clear();
      items.forEach(item => {
        if (item.dataset.feedbackText === undefined) enhanceFeedback(item);
        else syncFeedbackMessage(item, {});
      });
    };
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "attributes") {
          if (record.attributeName === "class") collect(record.target);
        } else if (record.type === "characterData") {
          collect(record.target);
        } else if (record.type === "childList") {
          collect(record.target);
          record.addedNodes.forEach(node => { if (node.nodeType === Node.ELEMENT_NODE) collect(node); });
        }
      }
      if (pending.size && !scheduled) { scheduled = true; window.setTimeout(flush, 30); }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class"] });
  }

  window.SujiaoLesson = { mountQuiz, ensureInteractiveNames, enableDragPlace, objectIcon, feedback, enhanceFeedback, sound: soundEffect };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
