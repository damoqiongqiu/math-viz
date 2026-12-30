import assert from "node:assert/strict";
import test from "node:test";
import {
  LAST_LESSON_KEY,
  LEGACY_LAST_LESSON_KEY,
  displayLessonTitle,
  lessonFromCatalogItem,
  parseLastLesson,
  readLastLesson,
  readLegacyLessonId,
  rememberLesson
} from "../../src/data/learning-progress.ts";

function memoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    dump() {
      return Object.fromEntries(map);
    }
  };
}

test("学习进度：进入课程后记录到 localStorage，并可读取与兼容旧键", () => {
  const storage = memoryStorage();
  const item = {
    id: "frac-intro",
    title: "分数是什么",
    href: "ordinary/frac-intro.html",
    grade: "三年级",
    unit: "分数的初步认识"
  };
  const saved = rememberLesson(lessonFromCatalogItem(item), storage);
  assert.equal(saved.kind, "ordinary");
  assert.equal(saved.href, "ordinary/frac-intro.html");
  assert.equal(saved.subtitle, "三年级 · 分数的初步认识");
  assert.equal(typeof saved.visitedAt, "number");
  assert.ok(storage.dump()[LAST_LESSON_KEY]);
  assert.deepEqual(readLastLesson(storage), saved);

  const boost = rememberLesson(
    {
      id: "boost/page-026",
      kind: "boost",
      title: "和差问题",
      href: "boost/sum-difference-problems.html",
      subtitle: "拔高专题"
    },
    storage
  );
  assert.deepEqual(readLastLesson(storage), boost);

  const game = rememberLesson(
    {
      id: "games/page-002",
      kind: "games",
      title: "凑24点 · 数感训练",
      href: "games/make-24.html",
      subtitle: "思维训练营"
    },
    storage
  );
  assert.deepEqual(readLastLesson(storage), game);

  // 旧键只存 catalog id：新键缺失时返回 legacy id 供首页映射回目录条目
  const legacy = memoryStorage();
  legacy.setItem(LEGACY_LAST_LESSON_KEY, "frac-intro");
  assert.equal(readLastLesson(legacy), null);
  assert.equal(readLegacyLessonId(legacy), "frac-intro");
  legacy.setItem(LEGACY_LAST_LESSON_KEY, "../evil");
  assert.equal(readLegacyLessonId(legacy), null);
});

test("学习进度：非法存储被忽略，标题清理适配三类页面", () => {
  assert.equal(parseLastLesson(null), null);
  assert.equal(parseLastLesson("{bad"), null);
  assert.equal(
    parseLastLesson(
      JSON.stringify({ id: "x", kind: "ordinary", title: "x", subtitle: "x", href: "boost/x.html" })
    ),
    null
  );
  assert.equal(
    parseLastLesson(
      JSON.stringify({ id: "x", kind: "other", title: "x", subtitle: "x", href: "ordinary/x.html" })
    ),
    null
  );
  assert.equal(
    parseLastLesson(
      JSON.stringify({ id: "x", kind: "boost", title: "x", subtitle: "x", href: "javascript:alert(1)" })
    ),
    null
  );
  const valid = parseLastLesson(
    JSON.stringify({
      id: "p",
      kind: "games",
      title: "猜数字",
      subtitle: "思维训练营",
      href: "games/guess-number.html",
      visitedAt: 123
    })
  );
  assert.equal(valid?.kind, "games");
  assert.equal(valid?.visitedAt, 123);

  assert.equal(displayLessonTitle("百分数（二）｜看得见的数学"), "百分数（二）");
  assert.equal(displayLessonTitle("按比例分配 · 拔高区"), "按比例分配");
  assert.equal(displayLessonTitle("猜数字 · 范围缩小 · 思维训练营"), "猜数字 · 范围缩小");
});
