/**
 * 苏教版 · 图形的拼组（一年级下册 · 综合实践）
 * 学习内容：两个完全一样的三角形可以拼成平行四边形、长方形、正方形或大三角形；4 个同样的小正方形拼成一个大正方形；用基本图形可以拼出图案。
 * 组件职责：用图形工具栏与拼组板演绎“选图形 → 放进格子 → 数一数用了几个”，并挂载苏教三关练习 QuizDeck。
 */
import { useMemo, useState } from "react";
import { SujiaoCourseLessonLayout, LessonSection } from "../../components/lesson/SujiaoLessonLayout";
import { QuizDeck } from "../../components/lesson/QuizDeck";
import type { QuizQuestion } from "../../components/lesson/QuizDeck";

type ShapeKind = "tri" | "sq" | "rect" | "circle";

const TOOLS: readonly { readonly kind: ShapeKind; readonly label: string }[] = [
  { kind: "tri", label: "三角形" },
  { kind: "sq", label: "正方形" },
  { kind: "rect", label: "长方形" },
  { kind: "circle", label: "圆" }
];

const PRESETS: readonly { readonly id: string; readonly label: string; readonly tip: string; readonly cells: readonly (ShapeKind | null)[] }[] = [
  { id: "two-tri", label: "两个三角形", tip: "把两个完全一样的三角形的一条边贴在一起。", cells: ["tri", "tri", "tri", "tri", null, null, null, null] },
  { id: "four-sq", label: "四个正方形", tip: "4 个同样的小正方形拼在一起，能拼成一个大正方形。", cells: ["sq", "sq", "sq", "sq", "sq", "sq", null, null] },
  { id: "free", label: "自由拼组", tip: "先选工具，再点格子放图形；再点一次可以拿走。", cells: [null, null, null, null, null, null, null, null] }
];

const questions: readonly QuizQuestion[] = [
  {
    id: "shapes-compose-1",
    tag: "LEVEL 1",
    question: "把两个完全一样的三角形的一条边贴在一起，可以拼成一个（ ）。",
    support: "填图形名称。",
    answers: ["平行四边形", "平行四边"],
    placeholder: "填写图形名称",
    inputMode: "text",
    hint: "把两条一样长的边贴在一起，斜斜地并排看。",
    explanation: "两个完全一样的三角形可以拼成一个平行四边形。"
  },
  {
    id: "shapes-compose-2",
    tag: "LEVEL 2",
    question: "用 4 个同样的小正方形拼在一起，可以拼成一个大（ ）。",
    support: "填图形名称。",
    answers: ["正方形", "大正方形", "正方"],
    placeholder: "填写图形名称",
    inputMode: "text",
    hint: "上下各放 2 个，左右对齐。",
    explanation: "4 个同样的小正方形可以拼成一个大正方形。"
  },
  {
    id: "shapes-compose-3",
    tag: "LEVEL 3",
    question: "把 2 个完全一样的正方形的一条边贴在一起，可以拼成一个（ ）。",
    support: "填图形名称。",
    answers: ["长方形", "大长方形"],
    placeholder: "填写图形名称",
    inputMode: "text",
    hint: "两个正方形左右并排，横着变长。",
    explanation: "两个完全一样的正方形可以拼成一个长方形。"
  }
];

const LAB_CSS = `
.sj-compose{display:grid;gap:16px}
.sj-compose-tabs{display:flex;flex-wrap:wrap;gap:8px}
.sj-compose-tabs button{border:2px solid var(--line);border-radius:var(--r-pill);background:var(--paper-light);color:var(--ink);font-weight:800;padding:8px 14px;cursor:pointer}
.sj-compose-tabs button.active{background:var(--grade);color:var(--grade-on);border-color:var(--grade)}
.sj-compose-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.sj-compose-tools button{display:inline-flex;align-items:center;gap:7px;border:2px solid var(--line);border-radius:var(--r-sm);background:var(--paper-light);color:var(--ink);font-weight:800;padding:7px 11px;cursor:pointer;white-space:nowrap}
.sj-compose-tools .sj-shape{flex:0 0 20px;width:20px;height:20px}
.sj-compose-tools .sj-shape.rect{flex-basis:24px;width:24px;height:14px}
.sj-compose-tools button.active{border-color:var(--blue);box-shadow:0 0 0 2px color-mix(in srgb,var(--blue) 30%,transparent)}
.sj-compose-board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;width:min(420px,100%);margin:6px auto 0}
.sj-slot{aspect-ratio:1;display:grid;place-items:center;border:2px dashed var(--line);border-radius:var(--r-sm);background:color-mix(in srgb,var(--paper-light) 80%,transparent);cursor:pointer;color:var(--ink-soft);font-weight:800;font-size:0.875rem}
.sj-slot.filled{border-style:solid;border-color:var(--line)}
.sj-shape{display:block;width:64%;height:64%}
.sj-shape.tri{background:var(--accent);clip-path:polygon(50% 4%,96% 96%,4% 96%)}
.sj-shape.sq{background:var(--blue);border-radius:6px}
.sj-shape.rect{width:74%;height:42%;background:var(--gold);border-radius:6px}
.sj-shape.circle{background:var(--green);border-radius:50%}
.sj-compose-readout{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:center;margin-top:12px;font-weight:800;color:var(--ink-soft)}
.sj-compose-readout b{color:var(--ink)}
.sj-compose-note{margin:10px 0 0;text-align:center;color:var(--ink-soft);font-weight:700}
@media (max-width:640px){.sj-compose-board{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.sj-slot{border-radius:10px}}
`;

export default function SujiaoShapesComposeLesson() {
  const [presetId, setPresetId] = useState("two-tri");
  const [tool, setTool] = useState<ShapeKind>("tri");
  const [cells, setCells] = useState<readonly (ShapeKind | null)[]>(PRESETS[0]?.cells ?? []);
  const preset = PRESETS.find(item => item.id === presetId) ?? PRESETS[0]!;

  const counts = useMemo(() => {
    const summary: Record<ShapeKind, number> = { tri: 0, sq: 0, rect: 0, circle: 0 };
    for (const cell of cells) if (cell) summary[cell] += 1;
    return summary;
  }, [cells]);

  const pickPreset = (id: string) => {
    const next = PRESETS.find(item => item.id === id);
    if (!next) return;
    setPresetId(id);
    setCells(next.cells);
  };

  const clickCell = (index: number) => {
    setCells(current => current.map((cell, i) => (i === index ? (cell === tool ? null : tool) : cell)));
  };

  const total = counts.tri + counts.sq + counts.rect + counts.circle;

  return (
    <SujiaoCourseLessonLayout
      currentId="sj-shapes-compose"
      grade="g1"
      kicker="一年级下册 · ☆ 图形的拼组"
      title={
        <>
          用同样的图形，<em>拼出新的图形</em>
        </>
      }
      lead={"两个完全一样的三角形可以拼成\n平行四边形、长方形或大三角形；\n4 个同样的小正方形可以拼成一个大正方形。\n选一选、放一放、数一数，看看图形怎么拼出来。"}
      stamp={
        <>
          边贴边
          <br />
          拼新形
        </>
      }
      footerMemory="两个完全一样的三角形可以拼成平行四边形；4 个同样的小正方形拼成一个大正方形。"
      footerMeta="一年级下册 · ☆ 图形的拼组"
    >
      <style>{LAB_CSS}</style>
      <LessonSection
        number="01"
        headingId="compose-title"
        title="图形拼组台"
        intro="先选一个拼法看一看，再选图形工具，点格子放图形或拿走它。"
      >
        <div className="lab-grid">
          <aside className="lab-controls">
            <h3>拼组工具</h3>
            <p>选一个基本图形，再把它放进右边的格子。</p>
            <div className="sj-compose-tabs" role="tablist" aria-label="拼组方式">
              {PRESETS.map(item => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.id === presetId}
                  className={item.id === presetId ? "active" : ""}
                  onClick={() => pickPreset(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="control-note" id="composeTip">
              {preset.tip}
            </p>
            <button
              type="button"
              className="control-action"
              id="composeClear"
              onClick={() => setCells([null, null, null, null, null, null, null, null])}
            >
              清空拼组板
            </button>
          </aside>
          <div className="lab-stage">
            <div className="sj-compose">
              <div className="sj-compose-tools" role="group" aria-label="图形工具">
                {TOOLS.map(item => (
                  <button
                    key={item.kind}
                    type="button"
                    className={tool === item.kind ? "active" : ""}
                    aria-pressed={tool === item.kind}
                    id={`tool-${item.kind}`}
                    onClick={() => setTool(item.kind)}
                  >
                    <span className={`sj-shape ${item.kind}`} aria-hidden="true" />
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="sj-compose-board" aria-label="拼组板">
                {cells.map((cell, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`sj-slot${cell ? " filled" : ""}`}
                    aria-label={cell ? `格子 ${index + 1}：${TOOLS.find(t => t.kind === cell)?.label ?? ""}，点击修改` : `空格子 ${index + 1}`}
                    onClick={() => clickCell(index)}
                  >
                    {cell ? <span className={`sj-shape ${cell}`} aria-hidden="true" /> : index + 1}
                  </button>
                ))}
              </div>
              <div className="sj-compose-readout" aria-live="polite">
                <span>
                  一共用了 <b id="composeTotal">{total}</b> 块图形
                </span>
                <span>
                  三角形 <b id="countTri">{counts.tri}</b> 个
                </span>
                <span>
                  正方形 <b id="countSq">{counts.sq}</b> 个
                </span>
                <span>
                  长方形 <b id="countRect">{counts.rect}</b> 个
                </span>
                <span>
                  圆 <b id="countCircle">{counts.circle}</b> 个
                </span>
              </div>
              <p className="sj-compose-note" id="composeNote">
                {presetId === "two-tri"
                  ? "两个完全一样的三角形，一条边贴在一起，可以拼成平行四边形、长方形或大三角形。"
                  : presetId === "four-sq"
                    ? "4 个同样的小正方形拼在一起，可以拼成一个大正方形。"
                    : "换几个图形试试：用同样的图形能不能拼出新的图形？"}
              </p>
            </div>
          </div>
        </div>
      </LessonSection>

      <LessonSection
        number="02"
        headingId="compose-quiz-title"
        title="三关：说清楚是怎么拼的"
        intro="先想“哪条边贴在一起”，再填出拼成的图形名称。"
        className="sujiao-quiz-section"
      >
        <QuizDeck questions={questions} />
      </LessonSection>
    </SujiaoCourseLessonLayout>
  );
}
