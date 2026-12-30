import boostPracticeCoach from "../../static/site/assets/boost-practice-coach.js?raw";
import renjiaoCubeObserver from "../../static/site/assets/renjiao-cube-observer.js?raw";
import renjiaoLesson from "../../static/site/assets/renjiao-lesson.js?raw";
import sujiaoCubeObserver from "../../static/site/assets/sujiao-cube-observer.js?raw";
import sujiaoLesson from "../../static/site/assets/sujiao-lesson.js?raw";
import foldGameBundle from "../../static/site/games/fold-game.bundle.js?raw";

const sharedScripts: Readonly<Record<string, string>> = {
  "assets/boost-practice-coach.js": boostPracticeCoach,
  "assets/renjiao-cube-observer.js": renjiaoCubeObserver,
  "assets/renjiao-lesson.js": renjiaoLesson,
  "assets/sujiao-cube-observer.js": sujiaoCubeObserver,
  "assets/sujiao-lesson.js": sujiaoLesson,
  "games/fold-game.bundle.js": foldGameBundle
};

/**
 * 运行页面依赖的共享脚本（三关判题、立体观察、拔高陪练与折叠游戏等）。
 * 人教版与苏教版各自拥有独立的共享脚本副本（renjiao-* / sujiao-*），互不引用。
 * 入口 src 可能带缓存参数（如 fold-game.bundle.js?v=7），查找时统一去掉查询串。
 */
export function runSharedScript(requested: string): void {
  const key = requested.split("?")[0] ?? requested;
  const source = sharedScripts[key];
  if (source === undefined) {
    throw new Error(`找不到页面共享脚本：${requested}`);
  }
  const element = document.createElement("script");
  element.dataset.source = "shared";
  element.textContent = source;
  document.body.appendChild(element);
}
