import boostPracticeCoach from "../../static/site/assets/boost-practice-coach.js?raw";
import ordinaryCubeObserver from "../../static/site/assets/ordinary-cube-observer.js?raw";
import ordinaryLesson from "../../static/site/assets/ordinary-lesson.js?raw";
import foldGameBundle from "../../static/site/games/fold-game.bundle.js?raw";

const sharedScripts: Readonly<Record<string, string>> = {
  "assets/boost-practice-coach.js": boostPracticeCoach,
  "assets/ordinary-cube-observer.js": ordinaryCubeObserver,
  "assets/ordinary-lesson.js": ordinaryLesson,
  "games/fold-game.bundle.js": foldGameBundle
};

/**
 * 运行页面依赖的共享脚本（三关判题、拔高陪练、立体观察与折叠游戏等）。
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
