/**
 * 北京版 / 沪教版一年级试点互动实验组件：数一数/比多少/数的组成、分与合、加减法、认识图形、
 * 认识钟表、认识人民币、数据分类、找规律、长度测量共 8 类可点击互动舞台，全部为纯 React 状态驱动。
 */
import { useState } from "react";
import { PilotAdvancedLab } from "./PilotLabsAdvanced";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function Stepper({
  label,
  value,
  onChange,
  min,
  max,
  testId
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
  testId?: string;
}) {
  return (
    <div className="pilot-stepper" data-stepper={testId}>
      <span className="pilot-stepper-label">{label}</span>
      <div className="pilot-stepper-controls">
        <button type="button" className="pilot-btn pilot-btn-small" aria-label={`${label} 减少 1`} disabled={value <= min} onClick={() => onChange(clamp(value - 1, min, max))}>
          −1
        </button>
        <output className="pilot-stepper-value">{value}</output>
        <button type="button" className="pilot-btn pilot-btn-small" aria-label={`${label} 增加 1`} disabled={value >= max} onClick={() => onChange(clamp(value + 1, min, max))}>
          +1
        </button>
      </div>
    </div>
  );
}

function CountLab({ lab }: { lab: any }) {
  if (lab.mode === "count") {
    const target = lab.target as number;
    const [counted, setCounted] = useState<number[]>([]);
    const toggle = (index: number) =>
      setCounted(prev => (prev.includes(index) ? prev.filter(n => n !== index) : [...prev, index]));
    const done = counted.length;
    return (
      <div className="pilot-lab-body" data-lab="count" data-mode="count">
        <p className="pilot-lab-prompt">
          点一点{lab.label}，点过的会标上数字。已经数出 <b data-counted={done}>{done}</b> 个。
        </p>
        <div className="pilot-object-grid" role="group" aria-label={`数一数${lab.label}`}>
          {Array.from({ length: target }, (_, index) => {
            const order = counted.indexOf(index);
            const active = order >= 0;
            return (
              <button
                key={index}
                type="button"
                className={`pilot-object${active ? " is-counted" : ""}`}
                aria-pressed={active}
                aria-label={`第 ${index + 1} 个${lab.label}${active ? `，已数到 ${order + 1}` : ""}`}
                onClick={() => toggle(index)}
              >
                <span className="pilot-object-dot" aria-hidden="true" />
                {active ? <span className="pilot-object-index">{order + 1}</span> : null}
              </button>
            );
          })}
        </div>
        <div className="pilot-actions">
          <button type="button" className="pilot-btn" onClick={() => setCounted([])}>
            重新数
          </button>
        </div>
      </div>
    );
  }
  if (lab.mode === "compare") {
    const [left, setLeft] = useState<number>(lab.left);
    const [right, setRight] = useState<number>(lab.right);
    const [choice, setChoice] = useState("");
    const answer = left > right ? ">" : left < right ? "<" : "=";
    return (
      <div className="pilot-lab-body" data-lab="count" data-mode="compare">
        <p className="pilot-lab-prompt">左、右两边各添上或拿走一些{lab.label}，再选出合适的符号。</p>
        <div className="pilot-compare-rows">
          <div className="pilot-compare-row">
            <span className="pilot-compare-tag">左边</span>
            <div className="pilot-dot-row">
              {Array.from({ length: left }, (_, i) => (
                <span key={i} className="pilot-dot pilot-dot-left" aria-hidden="true" />
              ))}
            </div>
            <b>{left}</b>
          </div>
          <div className="pilot-compare-row">
            <span className="pilot-compare-tag">右边</span>
            <div className="pilot-dot-row">
              {Array.from({ length: right }, (_, i) => (
                <span key={i} className="pilot-dot pilot-dot-right" aria-hidden="true" />
              ))}
            </div>
            <b>{right}</b>
          </div>
        </div>
        <div className="pilot-controls-row">
          <Stepper label="左边" value={left} onChange={setLeft} min={0} max={12} testId="left" />
          <Stepper label="右边" value={right} onChange={setRight} min={0} max={12} testId="right" />
        </div>
        <div className="pilot-compare-answer">
          <span>
            {left} <b className="pilot-symbol">{choice || "?"}</b> {right}
          </span>
          <div className="pilot-choice-row" role="group" aria-label="选择比较符号">
            {[">", "<", "="].map(symbol => (
              <button
                key={symbol}
                type="button"
                className={`pilot-btn pilot-btn-symbol${choice === symbol ? (symbol === answer ? " is-correct" : " is-wrong") : ""}`}
                aria-pressed={choice === symbol}
                onClick={() => setChoice(symbol)}
              >
                {symbol}
              </button>
            ))}
          </div>
        </div>
        {choice ? (
          <p className={`pilot-feedback ${choice === answer ? "good" : "bad"}`} aria-live="polite">
            {choice === answer ? `答对了！${left} ${answer} ${right}。` : `再想想：左边有 ${left} 个，右边有 ${right} 个。`}
          </p>
        ) : null}
      </div>
    );
  }
  const [value, setValue] = useState<number>(clamp(lab.start, 0, lab.max));
  const tens = Math.floor(value / 10);
  const ones = value % 10;
  const isBig = lab.max > 99;
  const units = ["个", "十", "百", "千", "万", "十万", "百万", "千万", "亿"];
  const bigDigits = String(value).split("").map((ch, index, arr) => ({
    digit: Number(ch),
    unit: units[arr.length - 1 - index] ?? ""
  })).reverse();
  const expanded = bigDigits.filter(item => item.digit !== 0).reverse().map(item => `${item.digit} 个${item.unit}`).join("、");
  return (
    <div className="pilot-lab-body" data-lab="count" data-mode="place">
      <p className="pilot-lab-prompt">{isBig ? "从右往左依次是个位、十位、百位、千位……每个数位上的数字表示几个这样的计数单位。" : "每 10 根捆成 1 捆。点击加一或减一，观察十位和个位怎样变化。"}</p>
      {isBig ? (
        <div className="adv-place-table" role="group" aria-label="数位表">
          {bigDigits.map((item, i) => (
            <div key={`${item.unit}-${i}`}>
              <small>{item.unit}位</small>
              <b>{item.digit}</b>
            </div>
          ))}
        </div>
      ) : (
        <div className="pilot-place" role="group" aria-label="小棒组成">
          {tens > 0 ? (
            <div className="pilot-rods">
              {Array.from({ length: tens }, (_, i) => (
                <span key={i} className="pilot-rod" aria-hidden="true" />
              ))}
            </div>
          ) : null}
          <div className="pilot-ones">
            {Array.from({ length: ones }, (_, i) => (
              <span key={i} className="pilot-one" aria-hidden="true" />
            ))}
          </div>
        </div>
      )}
      <p className="pilot-equation" data-value={value}>
        {isBig ? (
          <>
            {expanded || "0"}，合起来是 <strong>{value}</strong>。
          </>
        ) : (
          <>
            <b>{tens}</b> 个十和 <b>{ones}</b> 个一，合起来是 <strong>{value}</strong>。
          </>
        )}
      </p>
      <div className="pilot-controls-row">
        <button type="button" className="pilot-btn" aria-label="减少 1" disabled={value <= 0} onClick={() => setValue(v => clamp(v - 1, 0, lab.max))}>
          −1
        </button>
        <button type="button" className="pilot-btn pilot-btn-primary" aria-label="增加 1" disabled={value >= lab.max} onClick={() => setValue(v => clamp(v + 1, 0, lab.max))}>
          +1
        </button>
        <button type="button" className="pilot-btn" onClick={() => setValue(clamp(lab.start, 0, lab.max))}>
          回到 {lab.start}
        </button>
      </div>
    </div>
  );
}

function SplitLab({ lab }: { lab: any }) {
  const total = lab.total as number;
  const [left, setLeft] = useState<number>(Math.floor(total / 2));
  const right = total - left;
  const setLeftValue = (next: number) => setLeft(clamp(next, 0, total));
  return (
    <div className="pilot-lab-body" data-lab="split">
      <p className="pilot-lab-prompt">把 {total} 分成左右两堆，调一调左边，右边会自动变少。一共有 {total + 1} 种分法。</p>
      <div className="pilot-split-stage">
        <div className="pilot-split-box">
          <div className="pilot-dot-row">
            {Array.from({ length: left }, (_, i) => (
              <span key={i} className="pilot-dot pilot-dot-left" aria-hidden="true" />
            ))}
          </div>
          <b data-left>{left}</b>
        </div>
        <span className="pilot-split-plus" aria-hidden="true">
          ＋
        </span>
        <div className="pilot-split-box">
          <div className="pilot-dot-row">
            {Array.from({ length: right }, (_, i) => (
              <span key={i} className="pilot-dot pilot-dot-right" aria-hidden="true" />
            ))}
          </div>
          <b data-right>{right}</b>
        </div>
      </div>
      <p className="pilot-equation">
        {total} ＝ <b>{left}</b> ＋ <b>{right}</b>
      </p>
      <div className="pilot-controls-row">
        <button type="button" className="pilot-btn" aria-label="左边减少 1" disabled={left <= 0} onClick={() => setLeftValue(left - 1)}>
          −1
        </button>
        <button type="button" className="pilot-btn pilot-btn-primary" aria-label="左边增加 1" disabled={left >= total} onClick={() => setLeftValue(left + 1)}>
          +1
        </button>
        <button type="button" className="pilot-btn" onClick={() => setLeftValue((left + 1) % (total + 1))}>
          下一种分法
        </button>
      </div>
    </div>
  );
}

function AddSubLab({ lab }: { lab: any }) {
  const mode = lab.mode as string;
  const isCarry = mode === "carry";
  const isBorrow = mode === "borrow";
  const isBig = mode === "big";
  const isHundred = mode === "within100" || isBig;
  const opFixed = isCarry || isBorrow;
  const aMin = isBorrow ? 11 : isCarry ? 6 : isBig ? 100 : 1;
  const aMax = isBorrow ? 18 : isCarry ? 9 : isBig ? 900 : isHundred ? 90 : 10;
  const bMax = isBorrow ? 9 : isHundred ? (isBig ? 800 : 70) : isCarry ? 9 : 9;
  const [a, setA] = useState<number>(lab.a);
  const [b, setB] = useState<number>(lab.b);
  const [op, setOp] = useState<"+" | "-">(lab.op);
  const effectiveOp: "+" | "-" = opFixed ? lab.op : op;
  const safeA = clamp(a, aMin, aMax);
  const limitB = isBorrow ? 9 : isBig ? 800 : isHundred ? 70 : mode === "within10" ? Math.max(1, 10 - safeA) : 9;
  const safeB = clamp(b, 1, limitB);
  const raw = effectiveOp === "+" ? safeA + safeB : safeA - safeB;
  const result = isHundred ? clamp(raw, 0, isBig ? 1000 : 100) : raw >= 0 ? raw : 0;
  const changeOp = (next: "+" | "-") => {
    setOp(next);
    if (next === "+") {
      setA(clamp(a, 1, isHundred ? 60 : 10));
      setB(clamp(b, 1, isHundred ? 40 : 9));
    } else {
      setA(clamp(Math.max(a, 11), 11, isHundred ? 90 : 18));
      setB(clamp(b, 1, 9));
    }
  };
  return (
    <div className="pilot-lab-body" data-lab="addsub" data-mode={mode}>
      <p className="pilot-lab-prompt">
        {isCarry ? "用凑十法：先把大数凑成 10，再加剩下的数。" : isBorrow ? "个位不够减，就用 10 去减，再加剩下的个位数。" : isBig ? "相同数位对齐，从个位算起；哪一位满十向前一位进一，不够减向前一位退一。" : isHundred ? "十位和十位相加，个位和个位相加；个位满十向十位进一。" : "摆一摆，合起来用加法，去掉一部分用减法。"}
      </p>
      {!isBig ? (
        <div className="pilot-dots-stage" aria-hidden="true">
          {Array.from({ length: Math.min(safeA, isHundred ? 9 : 20) }, (_, i) => (
            <span key={`a-${i}`} className="pilot-dot pilot-dot-left" />
          ))}
          <span className="pilot-dots-op">{effectiveOp === "+" ? "＋" : "－"}</span>
          {Array.from({ length: Math.min(safeB, isHundred ? 9 : 20) }, (_, i) => (
            <span key={`b-${i}`} className={`pilot-dot pilot-dot-right${effectiveOp === "-" ? " is-removed" : ""}`} />
          ))}
        </div>
      ) : null}
      <p className="pilot-equation" data-result={result} data-a={safeA} data-b={safeB} data-op={effectiveOp}>
        {safeA} {effectiveOp} {safeB} ＝ <strong>{result}</strong>
      </p>
      {isCarry && safeA + safeB > 10 ? (
        <p className="pilot-tip">
          凑十：{safeA} ＋ {10 - safeA} ＝ 10，{safeB} 拆成 {10 - safeA} 和 {safeB - (10 - safeA)}，10 ＋ {safeB - (10 - safeA)} ＝ {result}。
        </p>
      ) : null}
      {isBorrow && safeA % 10 < safeB ? (
        <p className="pilot-tip">
          破十：把 {safeA} 分成 10 和 {safeA % 10}，10 － {safeB} ＝ {10 - safeB}，{10 - safeB} ＋ {safeA % 10} ＝ {result}。
        </p>
      ) : null}
      <div className="pilot-controls-col">
        {!opFixed ? (
          <div className="pilot-toggle-row" role="group" aria-label="选择运算">
            <button type="button" className={`pilot-btn${effectiveOp === "+" ? " is-active" : ""}`} aria-pressed={effectiveOp === "+"} onClick={() => changeOp("+")}>
              加法 ＋
            </button>
            <button type="button" className={`pilot-btn${effectiveOp === "-" ? " is-active" : ""}`} aria-pressed={effectiveOp === "-"} onClick={() => changeOp("-")}>
              减法 －
            </button>
          </div>
        ) : null}
        <div className="pilot-controls-row">
          <Stepper label="第一个数" value={safeA} onChange={setA} min={isBorrow ? 11 : isBig ? 100 : isHundred ? 10 : 1} max={aMax} testId="a" />
          <Stepper label="第二个数" value={safeB} onChange={setB} min={1} max={limitB} testId="b" />
        </div>
      </div>
    </div>
  );
}

const SHAPE_ITEMS = [
  { id: "cube", name: "正方体", kind: "solid", draw: "cube" },
  { id: "cuboid", name: "长方体", kind: "solid", draw: "cuboid" },
  { id: "cylinder", name: "圆柱", kind: "solid", draw: "cylinder" },
  { id: "sphere", name: "球", kind: "solid", draw: "sphere" },
  { id: "square", name: "正方形", kind: "flat", draw: "square" },
  { id: "rect", name: "长方形", kind: "flat", draw: "rect" },
  { id: "triangle", name: "三角形", kind: "flat", draw: "triangle" },
  { id: "circle", name: "圆", kind: "flat", draw: "circle" }
] as const;

function ShapeIcon({ kind }: { kind: string }) {
  if (kind === "cube")
    return (
      <svg viewBox="0 0 64 64" className="pilot-shape-svg" aria-hidden="true">
        <path d="M14 22 L32 14 L50 22 L50 44 L32 52 L14 44 Z" />
        <path d="M14 22 L32 30 L50 22 M32 30 L32 52" />
      </svg>
    );
  if (kind === "cuboid")
    return (
      <svg viewBox="0 0 64 64" className="pilot-shape-svg" aria-hidden="true">
        <path d="M10 26 L24 18 L56 18 L42 26 L42 46 L10 46 Z" />
        <path d="M10 26 L42 26 M24 18 L24 38 M42 26 L56 18 L56 38 L42 46" />
      </svg>
    );
  if (kind === "cylinder")
    return (
      <svg viewBox="0 0 64 64" className="pilot-shape-svg" aria-hidden="true">
        <ellipse cx="32" cy="18" rx="16" ry="6" />
        <path d="M16 18 V46 C16 52 48 52 48 46 V18" />
        <ellipse cx="32" cy="46" rx="16" ry="6" />
      </svg>
    );
  if (kind === "sphere")
    return (
      <svg viewBox="0 0 64 64" className="pilot-shape-svg" aria-hidden="true">
        <circle cx="32" cy="32" r="18" />
        <ellipse cx="32" cy="32" rx="18" ry="6" />
      </svg>
    );
  if (kind === "square") return <svg viewBox="0 0 64 64" className="pilot-shape-svg" aria-hidden="true"><rect x="16" y="16" width="32" height="32" /></svg>;
  if (kind === "rect") return <svg viewBox="0 0 64 64" className="pilot-shape-svg" aria-hidden="true"><rect x="10" y="20" width="44" height="24" /></svg>;
  if (kind === "triangle") return <svg viewBox="0 0 64 64" className="pilot-shape-svg" aria-hidden="true"><path d="M32 12 L54 50 L10 50 Z" /></svg>;
  return <svg viewBox="0 0 64 64" className="pilot-shape-svg" aria-hidden="true"><circle cx="32" cy="32" r="20" /></svg>;
}

function ShapesLab({ lab }: { lab: any }) {
  const wanted = lab.mode === "solid" ? "solid" : "flat";
  const label = wanted === "solid" ? "立体图形" : "平面图形";
  const expected: string[] = SHAPE_ITEMS.filter(item => item.kind === wanted).map(item => item.id as string);
  const [selected, setSelected] = useState<string[]>([]);
  const target = SHAPE_ITEMS.filter(item => item.kind === wanted);
  const toggle = (id: string) =>
    setSelected(prev => (prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]));
  const correctCount = selected.filter(id => expected.includes(id)).length;
  const wrongCount = selected.filter(id => !expected.includes(id)).length;
  const solved = correctCount === expected.length && wrongCount === 0;
  return (
    <div className="pilot-lab-body" data-lab="shapes" data-mode={wanted}>
      <p className="pilot-lab-prompt">
        点出所有<b>{label}</b>。需要找出 {target.length} 个，已选对 <b>{correctCount}</b> 个。
      </p>
      <div className="pilot-shape-grid" role="group" aria-label={`找出${label}`}>
        {SHAPE_ITEMS.map(item => {
          const picked = selected.includes(item.id);
          const good = picked && item.kind === wanted;
          const bad = picked && item.kind !== wanted;
          return (
            <button
              key={item.id}
              type="button"
              className={`pilot-shape${good ? " is-correct" : bad ? " is-wrong" : ""}`}
              aria-pressed={picked}
              aria-label={item.name}
              onClick={() => toggle(item.id)}
            >
              <ShapeIcon kind={item.draw} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>
      <p className={`pilot-feedback ${solved ? "good" : selected.length ? "bad" : ""}`} aria-live="polite">
        {solved ? `答对了！这 ${target.length} 个都是${label}。` : selected.length ? `已选 ${selected.length} 个，再检查一下有没有选错或漏选。` : `提示：${wanted === "solid" ? "能立起来、占空间的是立体图形。" : "平平地贴在纸面上、没有厚度的是平面图形。"}`}
      </p>
      {selected.length > 0 ? (
        <div className="pilot-actions">
          <button type="button" className="pilot-btn" onClick={() => setSelected([])}>
            重新选
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ClockLab({ lab }: { lab: any }) {
  const mode = lab.mode as string;
  const isMinute = mode === "minute";
  const [minutes, setMinutes] = useState<number>(isMinute ? 200 : mode === "half" ? 210 : 180);
  const shift = (delta: number) => setMinutes(current => (current + delta + 12 * 60) % (12 * 60));
  const hour = Math.floor(minutes / 60) % 12 || 12;
  const minuteValue = minutes % 60;
  const isHalf = minuteValue === 30;
  const hourAngle = ((minutes / 60) % 12) * 30;
  const minuteAngle = minuteValue * 6;
  return (
    <div className="pilot-lab-body" data-lab="clock" data-mode={mode}>
      <p className="pilot-lab-prompt">
        {mode === "hour" ? "分针指向 12，时针指向几就是几时。" : isMinute ? "钟面上有 12 个大格，每个大格是 5 分钟；分针走一小格是 1 分钟。" : "分针指向 12 是整时；分针指向 6，时针走过几就是几时半。"}
      </p>
      <div className="pilot-clock-stage">
        <svg viewBox="0 0 200 200" className="pilot-clock-svg" role="img" aria-label={`钟面显示 ${hour} 时${isHalf ? "半" : ""}`}>
          <circle cx="100" cy="100" r="92" className="pilot-clock-face" />
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = 100 + Math.sin(angle) * 82;
            const y1 = 100 - Math.cos(angle) * 82;
            const x2 = 100 + Math.sin(angle) * 88;
            const y2 = 100 - Math.cos(angle) * 88;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="pilot-clock-tick" />;
          })}
          {[12, 3, 6, 9].map((n, i) => {
            const angle = (i * 90 * Math.PI) / 180;
            return (
              <text key={n} x={100 + Math.sin(angle) * 70} y={100 - Math.cos(angle) * 70} className="pilot-clock-number" textAnchor="middle" dominantBaseline="central">
                {n}
              </text>
            );
          })}
          <line x1="100" y1="100" x2="100" y2="46" className="pilot-clock-hour" transform={`rotate(${hourAngle} 100 100)`} />
          <line x1="100" y1="100" x2="100" y2="26" className="pilot-clock-minute" transform={`rotate(${minuteAngle} 100 100)`} />
          <circle cx="100" cy="100" r="6" className="pilot-clock-pin" />
        </svg>
        <div className="pilot-clock-readout">
          <p className="pilot-equation" data-clock={`${hour}:${String(minuteValue).padStart(2, "0")}`}>
            {isMinute ? (
              <><b>{hour}</b> 时 <b>{minuteValue}</b> 分</>
            ) : (
              <><b>{hour}</b> 时{isHalf ? <b>半</b> : null}</>
            )}
          </p>
          <p className="pilot-tip">
            {isMinute
              ? `分针指向 ${minuteValue} 分的位置，时针在 ${hour} 和 ${hour % 12 + 1} 之间，是 ${hour} 时 ${minuteValue} 分。`
              : isHalf
                ? `分针指向 6，时针走过 ${hour}，是 ${hour} 时半。`
                : `分针指向 12，时针指向 ${hour}，是 ${hour} 时。`}
          </p>
        </div>
      </div>
      <div className="pilot-actions">
        {isMinute ? (
          <>
            <button type="button" className="pilot-btn" aria-label="拨慢 5 分钟" onClick={() => shift(-5)}>−5 分</button>
            <button type="button" className="pilot-btn" aria-label="拨慢 1 分钟" onClick={() => shift(-1)}>−1 分</button>
            <button type="button" className="pilot-btn pilot-btn-primary" aria-label="拨快 1 分钟" onClick={() => shift(1)}>+1 分</button>
            <button type="button" className="pilot-btn pilot-btn-primary" aria-label="拨快 5 分钟" onClick={() => shift(5)}>+5 分</button>
          </>
        ) : (
          <>
            {mode !== "half" ? (
              <>
                <button type="button" className="pilot-btn" aria-label="拨慢 1 小时" onClick={() => shift(-60)}>−1 小时</button>
                <button type="button" className="pilot-btn pilot-btn-primary" aria-label="拨快 1 小时" onClick={() => shift(60)}>+1 小时</button>
              </>
            ) : null}
            {mode !== "hour" ? (
              <>
                <button type="button" className="pilot-btn" aria-label="拨慢半时" onClick={() => shift(-30)}>−半时</button>
                <button type="button" className="pilot-btn pilot-btn-primary" aria-label="拨快半时" onClick={() => shift(30)}>+半时</button>
              </>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

function formatJiao(total: number): string {
  const yuan = Math.floor(total / 10);
  const jiao = total % 10;
  if (yuan === 0) return `${jiao} 角`;
  if (jiao === 0) return `${yuan} 元`;
  return `${yuan} 元 ${jiao} 角`;
}

function MoneyLab({ lab }: { lab: any }) {
  const price = lab.price as number;
  const [paid, setPaid] = useState<number[]>([]);
  const total = paid.reduce((sum, coin) => sum + coin, 0);
  const diff = price - total;
  return (
    <div className="pilot-lab-body" data-lab="money">
      <p className="pilot-lab-prompt">
        商品价钱是 <b>{formatJiao(price)}</b>。点击硬币放进钱包，正好凑出这个价钱。
      </p>
      <div className="pilot-money-stage">
        <div className="pilot-money-item">
          <span className="pilot-money-bag" aria-hidden="true" />
          <strong>文具盒</strong>
          <b>{formatJiao(price)}</b>
        </div>
        <div className="pilot-money-wallet">
          <span>钱包里：</span>
          <div className="pilot-money-coins" data-wallet>
            {paid.length === 0 ? <small>还没有放硬币</small> : paid.map((coin, i) => (
              <span key={i} className="pilot-coin">
                {coin === 10 ? "1 元" : coin === 5 ? "5 角" : "1 角"}
              </span>
            ))}
          </div>
          <b className="pilot-money-total" data-total={total}>
            共 {formatJiao(total)}
          </b>
        </div>
      </div>
      <div className="pilot-actions">
        <button type="button" className="pilot-btn pilot-btn-primary" aria-label="放入 1 元" onClick={() => setPaid(prev => [...prev, 10])}>
          + 1 元
        </button>
        <button type="button" className="pilot-btn pilot-btn-primary" aria-label="放入 5 角" onClick={() => setPaid(prev => [...prev, 5])}>
          + 5 角
        </button>
        <button type="button" className="pilot-btn pilot-btn-primary" aria-label="放入 1 角" onClick={() => setPaid(prev => [...prev, 1])}>
          + 1 角
        </button>
        <button type="button" className="pilot-btn" onClick={() => setPaid([])}>
          清空
        </button>
      </div>
      <p className={`pilot-feedback ${diff === 0 ? "good" : diff < 0 ? "bad" : ""}`} aria-live="polite">
        {diff === 0 ? `正好付清 ${formatJiao(price)}！` : diff > 0 ? `还差 ${formatJiao(diff)}。` : `多付了 ${formatJiao(-diff)}，可以换少一点的硬币。`}
      </p>
    </div>
  );
}

function ClassifyLab({ lab }: { lab: any }) {
  const bins = lab.bins as { name: string; items: string[] }[];
  const [assigned, setAssigned] = useState<Record<string, string>>({});
  const [active, setActive] = useState<string>("");
  const allItems = bins.flatMap(bin => bin.items);
  const remaining = allItems.filter(item => !assigned[item]);
  const wrongItems = allItems.filter(item => assigned[item] && assigned[item] !== bins.find(bin => bin.items.includes(item))?.name);
  const done = remaining.length === 0;
  const place = (binName: string) => {
    if (!active) return;
    setAssigned(prev => ({ ...prev, [active]: binName }));
    setActive("");
  };
  return (
    <div className="pilot-lab-body" data-lab="classify">
      <p className="pilot-lab-prompt">
        {done ? "全部分好了，数一数每一类各有几个。" : "先点一个物品，再点它应该去的分类框；每个物品只能放一次。"}
      </p>
      <div className="pilot-classify-pool" role="group" aria-label="待分类物品">
        {remaining.length === 0 ? (
          <span className="pilot-pool-empty">物品都分完了</span>
        ) : (
          remaining.map(item => (
            <button
              key={item}
              type="button"
              className={`pilot-item-chip${active === item ? " is-active" : ""}`}
              aria-pressed={active === item}
              onClick={() => setActive(item)}
            >
              {item}
            </button>
          ))
        )}
      </div>
      <div className="pilot-classify-bins">
        {bins.map(bin => (
          <button
            key={bin.name}
            type="button"
            className="pilot-bin"
            disabled={!active}
            aria-label={`把${active || "所选物品"}放入${bin.name}`}
            onClick={() => place(bin.name)}
          >
            <span className="pilot-bin-name">{bin.name}</span>
            <span className="pilot-bin-items">
              {bin.items.filter(item => assigned[item] === bin.name).map(item => (
                <span key={item} className="pilot-bin-chip">
                  {item}
                </span>
              ))}
            </span>
            <b>{bin.items.filter(item => assigned[item] === bin.name).length} 个</b>
          </button>
        ))}
      </div>
      {done ? (
        <p className={`pilot-feedback ${wrongItems.length === 0 ? "good" : "bad"}`} aria-live="polite">
          {wrongItems.length === 0
            ? `分好了！${bins.map(bin => `${bin.name} ${bin.items.length} 个`).join("，")}。`
            : `有 ${wrongItems.length} 个物品放错了，再检查一下它们的特点。`}
        </p>
      ) : null}
      {Object.keys(assigned).length > 0 ? (
        <div className="pilot-actions">
          <button type="button" className="pilot-btn" onClick={() => setAssigned({})}>
            全部重分
          </button>
        </div>
      ) : null}
    </div>
  );
}

function PatternLab({ lab }: { lab: any }) {
  const rounds = lab.rounds as { seq: string[]; options: string[]; answer: string; tip: string }[];
  const [round, setRound] = useState(0);
  const [choice, setChoice] = useState("");
  const current = rounds[round]!;
  return (
    <div className="pilot-lab-body" data-lab="pattern">
      <p className="pilot-lab-prompt">
        观察排列规律，选出问号处应该填什么。第 {round + 1} / {rounds.length} 组。
      </p>
      <div className="pilot-pattern-seq" role="group" aria-label="规律序列">
        {current.seq.map((item, index) => (
          <span key={index} className={`pilot-pattern-cell${item === "?" ? " is-blank" : ""}`}>
            {item === "?" ? (choice || "?") : item}
          </span>
        ))}
      </div>
      <div className="pilot-choice-row" role="group" aria-label="选择答案">
        {current.options.map(option => (
          <button
            key={option}
            type="button"
            className={`pilot-btn pilot-btn-option${choice === option ? (option === current.answer ? " is-correct" : " is-wrong") : ""}`}
            aria-pressed={choice === option}
            onClick={() => setChoice(option)}
          >
            {option}
          </button>
        ))}
      </div>
      {choice ? (
        <p className={`pilot-feedback ${choice === current.answer ? "good" : "bad"}`} aria-live="polite">
          {choice === current.answer ? `答对了！${current.tip}` : `再想想：${current.tip}`}
        </p>
      ) : null}
      {choice === current.answer && round < rounds.length - 1 ? (
        <div className="pilot-actions">
          <button
            type="button"
            className="pilot-btn pilot-btn-primary"
            onClick={() => {
              setChoice("");
              setRound(value => value + 1);
            }}
          >
            下一组
          </button>
        </div>
      ) : null}
      {choice === current.answer && round === rounds.length - 1 ? (
        <div className="pilot-actions">
          <button
            type="button"
            className="pilot-btn"
            onClick={() => {
              setChoice("");
              setRound(0);
            }}
          >
            从第一组再来
          </button>
        </div>
      ) : null}
    </div>
  );
}

function MeasureLab({ lab }: { lab: any }) {
  if (lab.mode === "body") {
    const rounds = lab.rounds as { object: string; options: string[]; answer: string; tip: string }[];
    const [round, setRound] = useState(0);
    const [choice, setChoice] = useState("");
    const current = rounds[round]!;
    return (
      <div className="pilot-lab-body" data-lab="measure" data-mode="body">
        <p className="pilot-lab-prompt">
          {current.object} 用哪种身体尺量更合适？第 {round + 1} / {rounds.length} 题。
        </p>
        <div className="pilot-choice-row" role="group" aria-label="选择测量工具">
          {current.options.map(option => (
            <button
              key={option}
              type="button"
              className={`pilot-btn pilot-btn-option${choice === option ? (option === current.answer ? " is-correct" : " is-wrong") : ""}`}
              aria-pressed={choice === option}
              onClick={() => setChoice(option)}
            >
              {option}
            </button>
          ))}
        </div>
        {choice ? (
          <p className={`pilot-feedback ${choice === current.answer ? "good" : "bad"}`} aria-live="polite">
            {choice === current.answer ? `答对了！${current.tip}` : `再想想：${current.tip}`}
          </p>
        ) : null}
        {choice === current.answer && round < rounds.length - 1 ? (
          <div className="pilot-actions">
            <button
              type="button"
              className="pilot-btn pilot-btn-primary"
              onClick={() => {
                setChoice("");
                setRound(value => value + 1);
              }}
            >
              下一题
            </button>
          </div>
        ) : null}
      </div>
    );
  }
  const left = lab.left as number;
  const right = lab.right as number;
  const unit = lab.unit as string;
  const [choice, setChoice] = useState("");
  const answer = left > right ? "左边长" : left < right ? "右边长" : "一样长";
  return (
    <div className="pilot-lab-body" data-lab="measure" data-mode="ruler">
      <p className="pilot-lab-prompt">数一数两条彩带各有几根{unit}长，再比一比哪条长。</p>
      <div className="pilot-measure-bars">
        <div className="pilot-measure-row">
          <span className="pilot-measure-tag">左边</span>
          <div className="pilot-measure-track" aria-label={`左边 ${left} 个${unit}`}>
            {Array.from({ length: left }, (_, i) => (
              <span key={i} className="pilot-measure-block pilot-block-left" />
            ))}
          </div>
          <b>{left} 个{unit}</b>
        </div>
        <div className="pilot-measure-row">
          <span className="pilot-measure-tag">右边</span>
          <div className="pilot-measure-track" aria-label={`右边 ${right} 个${unit}`}>
            {Array.from({ length: right }, (_, i) => (
              <span key={i} className="pilot-measure-block pilot-block-right" />
            ))}
          </div>
          <b>{right} 个{unit}</b>
        </div>
      </div>
      <div className="pilot-choice-row" role="group" aria-label="比较长短">
        {["左边长", "右边长", "一样长"].map(option => (
          <button
            key={option}
            type="button"
            className={`pilot-btn pilot-btn-option${choice === option ? (option === answer ? " is-correct" : " is-wrong") : ""}`}
            aria-pressed={choice === option}
            onClick={() => setChoice(option)}
          >
            {option}
          </button>
        ))}
      </div>
      {choice ? (
        <p className={`pilot-feedback ${choice === answer ? "good" : "bad"}`} aria-live="polite">
          {choice === answer
            ? `答对了！左边 ${left} 个${unit}，右边 ${right} 个${unit}，${answer}。`
            : `再数一数：左边有 ${left} 个${unit}，右边有 ${right} 个${unit}。`}
        </p>
      ) : null}
    </div>
  );
}

export function PilotLabView({ lab }: { lab: any }) {
  return (
    <div className="pilot-lab" data-lab-kind={lab.kind}>
      {lab.kind === "count" ? <CountLab lab={lab} /> : null}
      {lab.kind === "split" ? <SplitLab lab={lab} /> : null}
      {lab.kind === "addsub" ? <AddSubLab lab={lab} /> : null}
      {lab.kind === "shapes" ? <ShapesLab lab={lab} /> : null}
      {lab.kind === "clock" ? <ClockLab lab={lab} /> : null}
      {lab.kind === "money" ? <MoneyLab lab={lab} /> : null}
      {lab.kind === "classify" ? <ClassifyLab lab={lab} /> : null}
      {lab.kind === "pattern" ? <PatternLab lab={lab} /> : null}
      {lab.kind === "measure" ? <MeasureLab lab={lab} /> : null}
      {!["count", "split", "addsub", "shapes", "clock", "money", "classify", "pattern", "measure"].includes(lab.kind) ? (
        <PilotAdvancedLab lab={lab} />
      ) : null}
    </div>
  );
}
