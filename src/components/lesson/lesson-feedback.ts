/**
 * 互动反馈音效 / 静音开关 / 庆祝横幅（试点课程、手写页与拔高三关共用）。
 * 与内容树共享脚本 sujiao-lesson.js / renjiao-lesson.js 的 sound 模块同一套行为：
 * - WebAudio 合成 ok / bad / win 三种提示音，无音频资源文件；
 * - 右下角 .lesson-sound-toggle 开关，偏好写入 localStorage `math-viz:lesson-sound`（on / off）；
 * - 样式一次性注入（不依赖站点全局 CSS），带浅色 / 深色 / 电视模式与 ≤480px 手机适配。
 */
export type LessonSoundKind = "ok" | "bad" | "win";

const STORAGE_KEY = "math-viz:lesson-sound";
const STYLE_ID = "lesson-feedback-style";
let audioCtx: AudioContext | null = null;
let toggleButton: HTMLButtonElement | null = null;

const ICON_ON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_OFF =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>';

const STYLE_TEXT = `
.lesson-sound-toggle{position:fixed;right:16px;bottom:16px;z-index:1100;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;padding:0;border-radius:50%;border:1.5px solid var(--line,#ddd8cb);background:var(--paper-light,#fffdf8);color:var(--ink,#1d3245);box-shadow:0 6px 18px rgba(16,24,36,.18);cursor:pointer}
html[data-theme="dark"] .lesson-sound-toggle{border-color:#2d3648;background:#1c222f;color:#d4dce3}
.lesson-sound-toggle:hover{border-color:var(--grade,#176e59)}
.lesson-sound-toggle:focus-visible{outline:3px solid var(--ink,#1d3245);outline-offset:2px}
.lesson-sound-toggle svg{width:20px;height:20px;display:block}
html[data-tv-mode="1"] .lesson-sound-toggle{width:56px;height:56px;right:24px;bottom:24px;border-width:2px}
html[data-tv-mode="1"] .lesson-sound-toggle svg{width:26px;height:26px}
@media(pointer:coarse){.lesson-sound-toggle{width:46px;height:46px;right:14px;bottom:14px}}
.lesson-celebrate{position:fixed;left:50%;top:26%;z-index:1200;transform:translate(-50%,-50%);width:max-content;max-width:88vw;padding:14px 26px;border-radius:999px;background:#256a4a;color:#fffdf8;font-size:1.12rem;font-weight:900;line-height:1.4;text-align:center;box-shadow:0 16px 34px rgba(12,20,30,.28);pointer-events:none;animation:lessonCelebrate 2.6s ease forwards}
html[data-theme="dark"] .lesson-celebrate{background:#1c5038;color:#fffdf8}
html[data-tv-mode="1"] .lesson-celebrate{top:30%;padding:18px 36px;font-size:1.5rem}
@media(max-width:480px){.lesson-celebrate{font-size:1rem;padding:12px 20px}}
@keyframes lessonCelebrate{0%{opacity:0;transform:translate(-50%,-50%) scale(.86)}10%{opacity:1;transform:translate(-50%,-50%) scale(1.05)}18%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-56%) scale(1)}}
@media(prefers-reduced-motion:reduce){.lesson-celebrate{animation:none}}
`;

function injectLessonFeedbackStyle(): void {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = STYLE_TEXT;
  document.head.appendChild(style);
}

export function isLessonSoundMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "off";
  } catch {
    return false;
  }
}

function getAudioContext(): AudioContext | null {
  if (isLessonSoundMuted()) return null;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtx) audioCtx = new Ctor();
    if (audioCtx.state === "suspended") {
      const pending = audioCtx.resume();
      if (pending && typeof pending.catch === "function") pending.catch(() => undefined);
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(ctx: AudioContext, frequency: number, delay: number, duration: number, type: OscillatorType, volume: number): void {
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
}

export function playLessonSound(kind: LessonSoundKind): void {
  if (!toggleButton || isLessonSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (kind === "win") {
      tone(ctx, 523.25, 0, 0.16, "sine", 0.06);
      tone(ctx, 659.25, 0.12, 0.16, "sine", 0.06);
      tone(ctx, 783.99, 0.24, 0.28, "sine", 0.07);
    } else if (kind === "ok") {
      tone(ctx, 783.99, 0, 0.12, "sine", 0.055);
      tone(ctx, 1046.5, 0.08, 0.18, "sine", 0.05);
    } else {
      tone(ctx, 246.94, 0, 0.16, "triangle", 0.07);
      tone(ctx, 196, 0.1, 0.2, "triangle", 0.05);
    }
  } catch {
    /* 忽略音频设备不可用 */
  }
}

export function enableLessonSoundToggle(): void {
  if (typeof document === "undefined" || !document.body) return;
  injectLessonFeedbackStyle();
  if (toggleButton && toggleButton.isConnected) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "lesson-sound-toggle";
  const sync = () => {
    const muted = isLessonSoundMuted();
    button.setAttribute("aria-pressed", muted ? "true" : "false");
    button.setAttribute("aria-label", muted ? "打开互动音效" : "关闭互动音效");
    button.setAttribute("title", muted ? "互动音效已关闭" : "关闭互动音效");
    button.innerHTML = muted ? ICON_OFF : ICON_ON;
  };
  button.addEventListener("click", () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, isLessonSoundMuted() ? "on" : "off");
    } catch {
      /* 忽略隐私模式写入失败 */
    }
    sync();
  });
  document.body.appendChild(button);
  toggleButton = button;
  sync();
}

export function celebrateLessonBanner(text: string): void {
  if (typeof document === "undefined" || !document.body || !text) return;
  injectLessonFeedbackStyle();
  document.querySelectorAll(".lesson-celebrate").forEach(node => node.remove());
  const banner = document.createElement("div");
  banner.className = "lesson-celebrate";
  banner.setAttribute("aria-hidden", "true");
  banner.textContent = text;
  document.body.appendChild(banner);
  window.setTimeout(() => banner.remove(), 2600);
}

const FEEDBACK_SELECTOR = ".pilot-feedback, .answer-feedback, .feedback";

const feedbackStates = new WeakMap<Element, string>();
let feedbackObserver: MutationObserver | null = null;

/**
 * 监听页面内答题反馈（.pilot-feedback / .answer-feedback / .feedback）的 good/bad 类切换并播放音效；初始已有状态不播。
 * 页面整屏拆分（page-snap）会把 .quiz-deck 容器的子卡片移入 .quiz-screen，因此观察器挂在 document.body 上（全局单例，幂等）。
 */
export function observeLessonFeedback(_root?: HTMLElement): () => void {
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") return () => undefined;
  if (feedbackObserver) return () => undefined;
  const readKind = (el: Element): "" | "ok" | "bad" => {
    if (!el.matches(FEEDBACK_SELECTOR)) return "";
    if (el.classList.contains("good") || el.classList.contains("ok")) return "ok";
    if (el.classList.contains("bad")) return "bad";
    return "";
  };
  document.querySelectorAll(FEEDBACK_SELECTOR).forEach(el => feedbackStates.set(el, readKind(el)));
  feedbackObserver = new MutationObserver(records => {
    for (const record of records) {
      if (record.type !== "attributes" || record.attributeName !== "class") continue;
      const el = record.target;
      if (!(el instanceof Element)) continue;
      const next = readKind(el);
      if (!next) {
        feedbackStates.delete(el);
        continue;
      }
      const previous = feedbackStates.get(el) ?? "";
      feedbackStates.set(el, next);
      if (next !== previous) playLessonSound(next);
    }
  });
  feedbackObserver.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"] });
  return () => undefined;
}

/** 监听 root 内多张题卡（默认 .pilot-challenge）全部通过时播放通关音效并弹出庆祝横幅。 */
export function observeLessonCompletion(root: HTMLElement, selector = ".pilot-challenge"): () => void {
  const readSolved = (el: Element): boolean =>
    el.getAttribute("data-state") === "correct" || el.getAttribute("data-solved") === "true";
  const list = () => Array.from(root.querySelectorAll(selector));
  const initial = list();
  let celebrated = initial.length > 0 && initial.every(readSolved);
  const check = () => {
    const items = list();
    if (!items.length) {
      celebrated = false;
      return;
    }
    const solved = items.filter(readSolved).length;
    if (solved === items.length && !celebrated) {
      celebrated = true;
      celebrateLessonBanner("三关通过，已经会用了！");
      playLessonSound("win");
    } else if (solved < items.length) {
      celebrated = false;
    }
  };
  if (typeof MutationObserver === "undefined") return () => undefined;
  const observer = new MutationObserver(check);
  observer.observe(root, { subtree: true, attributes: true, attributeFilter: ["class", "data-state", "data-solved"] });
  return () => observer.disconnect();
}
