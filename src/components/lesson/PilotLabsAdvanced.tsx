/**
 * 北京版 / 沪教版中高年级试点互动实验扩展：表内乘除与多位数计算、分数、小数、周长与面积、
 * 线与角、统计图表、运算律、因数与倍数、长方体体积、年月日、方向与数对、搭配与植树、平移旋转、计算器。
 */
import { useMemo, useState } from "react";

function AdvStepper({
  label,
  value,
  onChange,
  min,
  max
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
}) {
  return (
    <div className="pilot-stepper">
      <span className="pilot-stepper-label">{label}</span>
      <div className="pilot-stepper-controls">
        <button type="button" className="pilot-btn pilot-btn-small" aria-label={`${label} 减少 1`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
          −1
        </button>
        <output className="pilot-stepper-value">{value}</output>
        <button type="button" className="pilot-btn pilot-btn-small" aria-label={`${label} 增加 1`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
          +1
        </button>
      </div>
    </div>
  );
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

function fmtNum(value: number, digits = 2): string {
  return String(Number(value.toFixed(digits)));
}

/* ---------------- 乘除法 / 多位数 / 混合运算 ---------------- */
function CalcLab({ lab }: { lab: any }) {
  const mode = lab.mode as string;
  const [a, setA] = useState<number>(lab.a ?? 3);
  const [b, setB] = useState<number>(lab.b ?? 4);
  const [c, setC] = useState<number>(lab.c ?? 2);
  const [op, setOp] = useState<"+" | "-">(lab.sign ?? "+");
  if (mode === "table") {
    const rows = Math.min(a, 9);
    const cols = Math.min(b, 9);
    return (
      <div className="pilot-lab-body" data-lab="multdiv" data-mode="table">
        <p className="pilot-lab-prompt">{rows} 个 {cols} 相加，用乘法算一算：每行 {cols} 个，一共 {rows} 行。</p>
        <div className="adv-dot-array" aria-hidden="true">
          {Array.from({ length: rows }, (_, r) => (
            <div key={r} className="adv-dot-row">
              {Array.from({ length: cols }, (_, k) => (
                <span key={k} className="pilot-dot pilot-dot-left" />
              ))}
            </div>
          ))}
        </div>
        <p className="pilot-equation" data-result={rows * cols}>
          {rows} × {cols} ＝ <strong>{rows * cols}</strong>
        </p>
        <p className="pilot-tip">口诀：{rows === cols ? `${rows}${cols === 1 ? "一" : ""}得${rows * cols}` : `想一想“${rows}${cols}”的乘法口诀。`} 交换两个乘数，积不变。</p>
        <div className="pilot-controls-row">
          <AdvStepper label="第一个乘数" value={rows} onChange={setA} min={1} max={9} />
          <AdvStepper label="第二个乘数" value={cols} onChange={setB} min={1} max={9} />
        </div>
      </div>
    );
  }
  if (mode === "divide") {
    const divisor = Math.min(Math.max(b, 2), 9);
    const quotient = Math.min(Math.max(a, 1), 9);
    const dividend = divisor * quotient;
    return (
      <div className="pilot-lab-body" data-lab="multdiv" data-mode="divide">
        <p className="pilot-lab-prompt">把 {dividend} 个圆片平均分成 {divisor} 份，每份有几个？想乘法口诀求商。</p>
        <div className="adv-group-grid" aria-hidden="true">
          {Array.from({ length: divisor }, (_, g) => (
            <div key={g} className="adv-group-box">
              {Array.from({ length: quotient }, (_, k) => (
                <span key={k} className="pilot-dot pilot-dot-right" />
              ))}
            </div>
          ))}
        </div>
        <p className="pilot-equation" data-result={quotient}>
          {dividend} ÷ {divisor} ＝ <strong>{quotient}</strong>
        </p>
        <p className="pilot-tip">想：{divisor} × 几 ＝ {dividend}？因为 {divisor} × {quotient} ＝ {dividend}，所以商是 {quotient}。</p>
        <div className="pilot-controls-row">
          <AdvStepper label="被除数（每份数）" value={quotient} onChange={setA} min={1} max={9} />
          <AdvStepper label="除数（份数）" value={divisor} onChange={setB} min={2} max={9} />
        </div>
      </div>
    );
  }
  if (mode === "remainder") {
    const divisor = Math.min(Math.max(b, 2), 9);
    const dividend = Math.max(1, a);
    const quotient = Math.floor(dividend / divisor);
    const remainder = dividend % divisor;
    return (
      <div className="pilot-lab-body" data-lab="multdiv" data-mode="remainder">
        <p className="pilot-lab-prompt">把 {dividend} 个物品每 {divisor} 个分一份，能分几份？还剩几个？余数一定要比除数小。</p>
        <div className="pilot-equation" data-result={`${quotient}-${remainder}`}>
          {dividend} ÷ {divisor} ＝ <strong>{quotient}</strong> …… <strong>{remainder}</strong>
        </div>
        <p className="pilot-tip">
          验算：{quotient} × {divisor} ＋ {remainder} ＝ {dividend}；余数 {remainder} {remainder < divisor ? "＜" : "≥"} 除数 {divisor}。
        </p>
        <div className="pilot-controls-row">
          <AdvStepper label="要分的总数" value={dividend} onChange={setA} min={1} max={40} />
          <AdvStepper label="每份个数（除数）" value={divisor} onChange={setB} min={2} max={9} />
        </div>
      </div>
    );
  }
  if (mode === "mult") {
    const x = Math.min(Math.max(a, 10), 99);
    const y = Math.min(Math.max(b, 2), 29);
    const tens = Math.floor(y / 10);
    const ones = y % 10;
    const result = x * y;
    return (
      <div className="pilot-lab-body" data-lab="multdiv" data-mode="mult">
        <p className="pilot-lab-prompt">把第二个乘数拆成整十数和个位数，分别乘再加起来。</p>
        <p className="pilot-equation" data-result={result}>
          {x} × {y} ＝ <strong>{result}</strong>
        </p>
        <p className="pilot-tip">
          {tens > 0
            ? `先算 ${x} × ${tens * 10} ＝ ${x * tens * 10}，再算 ${x} × ${ones} ＝ ${x * ones}，最后 ${x * tens * 10} ＋ ${x * ones} ＝ ${result}。`
            : `把 ${x} 拆成 ${Math.floor(x / 10) * 10} 和 ${x % 10}：${Math.floor(x / 10) * 10} × ${y} ＝ ${Math.floor(x / 10) * 10 * y}，${x % 10} × ${y} ＝ ${(x % 10) * y}，合起来 ${result}。`}
        </p>
        <div className="pilot-controls-row">
          <AdvStepper label="第一个乘数" value={x} onChange={setA} min={10} max={99} />
          <AdvStepper label="第二个乘数" value={y} onChange={setB} min={1} max={29} />
        </div>
      </div>
    );
  }
  if (mode === "divideBig") {
    const divisor = Math.min(Math.max(b, 2), 29);
    const dividend = Math.max(a, divisor);
    const quotient = Math.floor(dividend / divisor);
    const remainder = dividend % divisor;
    return (
      <div className="pilot-lab-body" data-lab="multdiv" data-mode="divideBig">
        <p className="pilot-lab-prompt">先看被除数的前几位，够除就除；余数要比除数小。</p>
        <p className="pilot-equation" data-result={`${quotient}-${remainder}`}>
          {dividend} ÷ {divisor} ＝ <strong>{quotient}</strong>
          {remainder ? (
            <>
              {" "}…… <strong>{remainder}</strong>
            </>
          ) : null}
        </p>
        <p className="pilot-tip">
          验算：{quotient} × {divisor} {remainder ? `＋ ${remainder}` : ""} ＝ {dividend}。
        </p>
        <div className="pilot-controls-row">
          <AdvStepper label="被除数" value={dividend} onChange={setA} min={divisor} max={999} />
          <AdvStepper label="除数" value={divisor} onChange={setB} min={2} max={29} />
        </div>
      </div>
    );
  }
  // mixed：a op b × c 或 (a op b) × c
  const bracket = Boolean(lab.bracket);
  const valAB = op === "+" ? a + b : a - b;
  const result = bracket ? valAB * c : a + b * c;
  return (
    <div className="pilot-lab-body" data-lab="multdiv" data-mode="mixed">
      <p className="pilot-lab-prompt">{bracket ? "有小括号先算小括号里面的，再算括号外面的。" : "没有小括号时，先算乘法，再算加法。"}</p>
      <p className="pilot-equation" data-result={result}>
        {bracket ? `（${a} ${op} ${b}）× ${c}` : `${a} ＋ ${b} × ${c}`} ＝ <strong>{result}</strong>
      </p>
      <p className="pilot-tip">
        {bracket
          ? `先算括号里：${a} ${op} ${b} ＝ ${valAB}；再算 ${valAB} × ${c} ＝ ${result}。`
          : `先算乘法：${b} × ${c} ＝ ${b * c}；再算 ${a} ＋ ${b * c} ＝ ${result}。`}
      </p>
      <div className="pilot-controls-row">
        <AdvStepper label="第一个数" value={a} onChange={setA} min={1} max={20} />
        <AdvStepper label="第二个数" value={b} onChange={setB} min={1} max={20} />
        <AdvStepper label="第三个数" value={c} onChange={setC} min={2} max={9} />
        {!bracket ? (
          <div className="pilot-toggle-row" role="group" aria-label="选择括号内运算">
            <button type="button" className={`pilot-btn${op === "+" ? " is-active" : ""}`} onClick={() => setOp("+")}>＋</button>
            <button type="button" className={`pilot-btn${op === "-" ? " is-active" : ""}`} disabled={a < b} onClick={() => setOp("-")}>－</button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ---------------- 分数 ---------------- */
function FractionBar({ num, den }: { num: number; den: number }) {
  return (
    <div className="adv-frac-bar" role="img" aria-label={`${den} 份中取 ${num} 份`}>
      {Array.from({ length: den }, (_, i) => (
        <span key={i} className={`adv-frac-cell${i < num ? " is-filled" : ""}`} />
      ))}
    </div>
  );
}

function FractionLab({ lab }: { lab: any }) {
  const mode = lab.mode as string;
  const [n1, setN1] = useState<number>(lab.num ?? 1);
  const [d1, setD1] = useState<number>(lab.den ?? 2);
  const [n2, setN2] = useState<number>(lab.num2 ?? 1);
  const [d2, setD2] = useState<number>(lab.den2 ?? 3);
  const [op, setOp] = useState<"+" | "-" | "×" | "÷">(lab.op ?? "+");
  if (mode === "concept") {
    const den = d1;
    const num = Math.min(n1, den);
    return (
      <div className="pilot-lab-body" data-lab="fractions" data-mode="concept">
        <p className="pilot-lab-prompt">把一个整体平均分成 {den} 份，涂色部分占几份，就用几分之几表示。</p>
        <FractionBar num={num} den={den} />
        <p className="pilot-equation" data-result={`${num}/${den}`}>
          涂色部分：<strong>{num}</strong> / <strong>{den}</strong>
        </p>
        <p className="pilot-tip">平均分成 {den} 份，分母是 {den}；取其中 {num} 份，分子是 {num}。</p>
        <div className="pilot-controls-row">
          <AdvStepper label="分子" value={num} onChange={setN1} min={0} max={den} />
          <AdvStepper label="分母" value={den} onChange={v => { setD1(v); setN1(Math.min(n1, v)); }} min={2} max={12} />
        </div>
      </div>
    );
  }
  if (mode === "equiv") {
    const k = Math.min(Math.max(d2, 1), 5);
    const num = n1;
    const den = d1;
    return (
      <div className="pilot-lab-body" data-lab="fractions" data-mode="equiv">
        <p className="pilot-lab-prompt">分子和分母同时乘同一个数（0 除外），分数的大小不变。</p>
        <div className="adv-frac-stack">
          <div>
            <small>{num}/{den}</small>
            <FractionBar num={num} den={den} />
          </div>
          <div>
            <small>{num * k}/{den * k}</small>
            <FractionBar num={num * k} den={den * k} />
          </div>
        </div>
        <p className="pilot-equation">
          {num}/{den} ＝ <strong>{num * k}/{den * k}</strong>
        </p>
        <p className="pilot-tip">分子、分母同时乘 {k}：{num}×{k}＝{num * k}，{den}×{k}＝{den * k}，大小不变。</p>
        <div className="pilot-controls-row">
          <AdvStepper label="分子" value={num} onChange={setN1} min={1} max={Math.max(1, den - 1)} />
          <AdvStepper label="分母" value={den} onChange={setD1} min={2} max={8} />
          <AdvStepper label="同时乘的数" value={k} onChange={setD2} min={1} max={5} />
        </div>
      </div>
    );
  }
  if (mode === "compare") {
    const a = n1 * d2;
    const b = n2 * d1;
    const symbol = a > b ? "＞" : a < b ? "＜" : "＝";
    return (
      <div className="pilot-lab-body" data-lab="fractions" data-mode="compare">
        <p className="pilot-lab-prompt">比较两个分数的大小：分母相同看分子；分母不同先通分。</p>
        <div className="adv-frac-stack">
          <div><small>{n1}/{d1}</small><FractionBar num={n1} den={d1} /></div>
          <div><small>{n2}/{d2}</small><FractionBar num={n2} den={d2} /></div>
        </div>
        <p className="pilot-equation" data-result={symbol}>
          {n1}/{d1} <strong>{symbol}</strong> {n2}/{d2}
        </p>
        <p className="pilot-tip">通分到分母 {d1 * d2}：{n1 * d2}/{d1 * d2} {symbol} {n2 * d1}/{d1 * d2}。</p>
        <div className="pilot-controls-row">
          <AdvStepper label="第一个分子" value={n1} onChange={setN1} min={0} max={d1} />
          <AdvStepper label="第一个分母" value={d1} onChange={v => { setD1(v); setN1(Math.min(n1, v)); }} min={2} max={10} />
          <AdvStepper label="第二个分子" value={n2} onChange={setN2} min={0} max={d2} />
          <AdvStepper label="第二个分母" value={d2} onChange={v => { setD2(v); setN2(Math.min(n2, v)); }} min={2} max={10} />
        </div>
      </div>
    );
  }
  if (mode === "addsub") {
    const isAdd = op === "+";
    const common = d1 * d2;
    const left = n1 * d2;
    const right = n2 * d1;
    const rawNum = isAdd ? left + right : left - right;
    const g = gcd(rawNum, common);
    const simpNum = rawNum / g;
    const simpDen = common / g;
    return (
      <div className="pilot-lab-body" data-lab="fractions" data-mode="addsub">
        <p className="pilot-lab-prompt">异分母分数相加减，先通分变成同分母，再按同分母分数加减法计算。</p>
        <p className="pilot-equation" data-result={`${simpNum}/${simpDen}`}>
          {n1}/{d1} {op} {n2}/{d2} ＝ {left}/{common} {op} {right}/{common} ＝ <strong>{rawNum}/{common}</strong>
          {g > 1 ? <> ＝ <strong>{simpNum}/{simpDen}</strong></> : null}
        </p>
        <p className="pilot-tip">公分母取 {common}：{n1}/{d1}＝{left}/{common}，{n2}/{d2}＝{right}/{common}；最后结果能约分的要约分。</p>
        <div className="pilot-controls-row">
          <div className="pilot-toggle-row" role="group" aria-label="选择加法或减法">
            <button type="button" className={`pilot-btn${isAdd ? " is-active" : ""}`} aria-pressed={isAdd} onClick={() => setOp("+")}>加法 ＋</button>
            <button type="button" className={`pilot-btn${!isAdd ? " is-active" : ""}`} aria-pressed={!isAdd} onClick={() => setOp("-")}>减法 －</button>
          </div>
          <AdvStepper label="第一个分子" value={n1} onChange={setN1} min={0} max={d1} />
          <AdvStepper label="第一个分母" value={d1} onChange={v => { setD1(v); setN1(Math.min(n1, v)); }} min={2} max={8} />
          <AdvStepper label="第二个分子" value={n2} onChange={setN2} min={0} max={d2} />
          <AdvStepper label="第二个分母" value={d2} onChange={v => { setD2(v); setN2(Math.min(n2, v)); }} min={2} max={8} />
        </div>
      </div>
    );
  }
  // muldiv：分数乘除法
  const isMul = op === "×";
  const rawNum = isMul ? n1 * n2 : n1 * d2;
  const rawDen = isMul ? d1 * d2 : d1 * n2;
  const g = gcd(rawNum, rawDen);
  return (
    <div className="pilot-lab-body" data-lab="fractions" data-mode="muldiv">
      <p className="pilot-lab-prompt">{isMul ? "分数乘分数：分子乘分子作分子，分母乘分母作分母，能约分的先约分。" : "除以一个不为 0 的数，等于乘这个数的倒数。"}</p>
      <p className="pilot-equation" data-result={`${rawNum / g}/${rawDen / g}`}>
        {n1}/{d1} {op} {n2}/{d2} ＝ <strong>{rawNum / g}/{rawDen / g}</strong>
      </p>
      <p className="pilot-tip">
        {isMul ? `分子相乘：${n1}×${n2}＝${rawNum}；分母相乘：${d1}×${d2}＝${rawDen}；约分后得 ${rawNum / g}/${rawDen / g}。` : `把 ÷${n2}/${d2} 变成 ×${d2}/${n2}：${n1}×${d2}＝${rawNum}，${d1}×${n2}＝${rawDen}，约分后得 ${rawNum / g}/${rawDen / g}。`}
      </p>
      <div className="pilot-controls-row">
        <div className="pilot-toggle-row" role="group" aria-label="选择乘法或除法">
          <button type="button" className={`pilot-btn${isMul ? " is-active" : ""}`} aria-pressed={isMul} onClick={() => setOp("×")}>乘法 ×</button>
          <button type="button" className={`pilot-btn${!isMul ? " is-active" : ""}`} aria-pressed={!isMul} onClick={() => setOp("÷")}>除法 ÷</button>
        </div>
        <AdvStepper label="第一个分子" value={n1} onChange={setN1} min={1} max={9} />
        <AdvStepper label="第一个分母" value={d1} onChange={setD1} min={2} max={9} />
        <AdvStepper label="第二个分子" value={n2} onChange={setN2} min={1} max={9} />
        <AdvStepper label="第二个分母" value={d2} onChange={setD2} min={2} max={9} />
      </div>
    </div>
  );
}

/* ---------------- 小数 ---------------- */
function DecimalLab({ lab }: { lab: any }) {
  const mode = lab.mode as string;
  const [a, setA] = useState<number>(lab.a ?? 3.4);
  const [b, setB] = useState<number>(lab.b ?? 1.2);
  const [whole, setWhole] = useState<number>(3);
  const [tenths, setTenths] = useState<number>(4);
  const [hundredths, setHundredths] = useState<number>(5);
  const [op, setOp] = useState<"+" | "-" | "×" | "÷">(lab.op ?? "+");
  const [roundMode, setRoundMode] = useState<"int" | "one" | "two">("one");
  if (mode === "place") {
    const value = whole + tenths / 10 + hundredths / 100;
    return (
      <div className="pilot-lab-body" data-lab="decimals" data-mode="place">
        <p className="pilot-lab-prompt">小数点左边是个位，小数点右边第一位是十分位、第二位是百分位。</p>
        <div className="adv-place-table" aria-label="小数数位表">
          <div><small>个位</small><b>{whole}</b></div>
          <div><small>十分位</small><b>{tenths}</b></div>
          <div><small>百分位</small><b>{hundredths}</b></div>
        </div>
        <p className="pilot-equation" data-result={fmtNum(value)}>
          {whole} ＋ {tenths}/10 ＋ {hundredths}/100 ＝ <strong>{fmtNum(value)}</strong>
        </p>
        <div className="pilot-controls-row">
          <AdvStepper label="个位" value={whole} onChange={setWhole} min={0} max={9} />
          <AdvStepper label="十分位" value={tenths} onChange={setTenths} min={0} max={9} />
          <AdvStepper label="百分位" value={hundredths} onChange={setHundredths} min={0} max={9} />
        </div>
      </div>
    );
  }
  if (mode === "point") {
    return (
      <div className="pilot-lab-body" data-lab="decimals" data-mode="point">
        <p className="pilot-lab-prompt">小数点向右移动一位，数扩大到原来的 10 倍；向左移动一位，数缩小到原来的 1/10。</p>
        <p className="pilot-equation" data-result={fmtNum(a, 3)}>
          现在的数：<strong>{fmtNum(a, 3)}</strong>
        </p>
        <div className="pilot-actions">
          <button type="button" className="pilot-btn pilot-btn-primary" onClick={() => setA(v => Number((v * 10).toFixed(3)))}>×10（小数点右移）</button>
          <button type="button" className="pilot-btn" onClick={() => setA(v => Number((v / 10).toFixed(3)))}>÷10（小数点左移）</button>
        </div>
        <div className="pilot-actions">
          <button type="button" className="pilot-btn" onClick={() => setA(3.45)}>回到 3.45</button>
        </div>
      </div>
    );
  }
  if (mode === "compare") {
    const relation = a > b ? "＞" : a < b ? "＜" : "＝";
    return (
      <div className="pilot-lab-body" data-lab="decimals" data-mode="compare">
        <p className="pilot-lab-prompt">比较两个小数的大小：先比整数部分，整数部分相同再依次比较十分位和百分位。</p>
        <p className="pilot-equation" data-result={`${fmtNum(a)}${relation}${fmtNum(b)}`}>
          {fmtNum(a)} <strong>{relation}</strong> {fmtNum(b)}
        </p>
        <p className="pilot-tip">整数部分大的小数就大；整数部分相同，十分位大的就大，十分位也相同再比百分位。</p>
        <div className="pilot-controls-row">
          <AdvStepper label="第一个数（百分位）" value={Math.round(a * 100)} onChange={v => setA(v / 100)} min={1} max={999} />
          <AdvStepper label="第二个数（百分位）" value={Math.round(b * 100)} onChange={v => setB(v / 100)} min={1} max={999} />
        </div>
      </div>
    );
  }
  if (mode === "approx") {
    const rounded = roundMode === "int" ? Math.round(a) : roundMode === "one" ? Number(a.toFixed(1)) : Number(a.toFixed(2));
    return (
      <div className="pilot-lab-body" data-lab="decimals" data-mode="approx">
        <p className="pilot-lab-prompt">求小数的近似数用“四舍五入”法，看保留位数的下一位数字。</p>
        <p className="pilot-equation" data-result={fmtNum(rounded, 2)}>
          {fmtNum(a, 3)} ≈ <strong>{fmtNum(rounded, 2)}</strong>
        </p>
        <p className="pilot-tip">
          {roundMode === "int" ? "保留整数：看十分位。" : roundMode === "one" ? "保留一位小数：看百分位。" : "保留两位小数：看千分位。"}
        </p>
        <div className="pilot-choice-row" role="group" aria-label="选择保留位数">
          <button type="button" className={`pilot-btn${roundMode === "int" ? " is-active" : ""}`} onClick={() => setRoundMode("int")}>保留整数</button>
          <button type="button" className={`pilot-btn${roundMode === "one" ? " is-active" : ""}`} onClick={() => setRoundMode("one")}>一位小数</button>
          <button type="button" className={`pilot-btn${roundMode === "two" ? " is-active" : ""}`} onClick={() => setRoundMode("two")}>两位小数</button>
        </div>
        <div className="pilot-controls-row">
          <AdvStepper label="原数整数部分" value={Math.floor(a)} onChange={v => setA(Number((v + (a - Math.floor(a))).toFixed(3)))} min={0} max={9} />
          <AdvStepper label="原数小数部分（0.001）" value={Math.round((a - Math.floor(a)) * 1000)} onChange={v => setA(Number((Math.floor(a) + v / 1000).toFixed(3)))} min={0} max={999} />
        </div>
      </div>
    );
  }
  if (mode === "muldiv") {
    const isMul = op === "×";
    const result = isMul ? a * b : a / b;
    return (
      <div className="pilot-lab-body" data-lab="decimals" data-mode="muldiv">
        <p className="pilot-lab-prompt">小数乘除法可以转化成整数乘除法：先按整数算，再数清小数点该往哪移。</p>
        <p className="pilot-equation" data-result={fmtNum(result, 3)}>
          {fmtNum(a)} {op} {fmtNum(b)} ＝ <strong>{fmtNum(result, 3)}</strong>
        </p>
        <p className="pilot-tip">
          {isMul ? `把 ${fmtNum(a)} 看成整数相乘，再看两个因数一共有几位小数，就在积里点出几位小数。` : `除数是整数，商的小数点要和被除数的小数点对齐。`}
        </p>
        <div className="pilot-controls-row">
          <div className="pilot-toggle-row" role="group" aria-label="选择乘法或除法">
            <button type="button" className={`pilot-btn${isMul ? " is-active" : ""}`} onClick={() => setOp("×")}>乘法 ×</button>
            <button type="button" className={`pilot-btn${!isMul ? " is-active" : ""}`} onClick={() => setOp("÷")}>除法 ÷</button>
          </div>
          <AdvStepper label="第一个数（十分位）" value={Math.round(a * 10)} onChange={v => setA(v / 10)} min={2} max={99} />
          <AdvStepper label="第二个数" value={b} onChange={setB} min={2} max={9} />
        </div>
      </div>
    );
  }
  // addsub
  const isPlus = op === "+";
  const result = isPlus ? a + b : a - b;
  return (
    <div className="pilot-lab-body" data-lab="decimals" data-mode="addsub">
      <p className="pilot-lab-prompt">小数加减法要把小数点对齐，也就是相同数位对齐。</p>
      <p className="pilot-equation" data-result={fmtNum(result, 2)}>
        {fmtNum(a)} {op} {fmtNum(b)} ＝ <strong>{fmtNum(result, 2)}</strong>
      </p>
      <p className="pilot-tip">小数点对齐后，从最低位算起，进位和退位都和整数加减法一样。</p>
      <div className="pilot-controls-row">
        <div className="pilot-toggle-row" role="group" aria-label="选择加法或减法">
          <button type="button" className={`pilot-btn${isPlus ? " is-active" : ""}`} onClick={() => setOp("+")}>加法 ＋</button>
          <button type="button" className={`pilot-btn${!isPlus ? " is-active" : ""}`} onClick={() => setOp("-")}>减法 －</button>
        </div>
        <AdvStepper label="第一个数（十分位）" value={Math.round(a * 10)} onChange={v => setA(v / 10)} min={1} max={99} />
        <AdvStepper label="第二个数（十分位）" value={Math.round(b * 10)} onChange={v => setB(v / 10)} min={1} max={99} />
      </div>
    </div>
  );
}

/* ---------------- 几何：周长面积 / 线角 ---------------- */
function GeometryLab({ lab }: { lab: any }) {
  const mode = lab.mode as string;
  const [w, setW] = useState<number>(lab.w ?? 6);
  const [h, setH] = useState<number>(lab.h ?? 4);
  const [top, setTop] = useState<number>(lab.top ?? 3);
  const [r, setR] = useState<number>(lab.r ?? 3);
  const [deg, setDeg] = useState<number>(lab.deg ?? 60);
  if (mode === "rect") {
    const perimeter = 2 * (w + h);
    const area = w * h;
    return (
      <div className="pilot-lab-body" data-lab="geometry" data-mode="rect">
        <p className="pilot-lab-prompt">拖动数字按钮改变长和宽，观察周长和面积怎样变化。</p>
        <div className="adv-geo-stage">
          <div className="adv-rect" style={{ width: `${Math.min(w * 22 + 60, 340)}px`, height: `${Math.min(h * 16 + 36, 170)}px` }}>
            <span>长 {w}</span>
            <span>宽 {h}</span>
          </div>
        </div>
        <p className="pilot-equation" data-perimeter={perimeter} data-area={area}>
          周长＝（{w}＋{h}）×2＝<strong>{perimeter}</strong>；面积＝{w}×{h}＝<strong>{area}</strong>
        </p>
        <div className="pilot-controls-row">
          <AdvStepper label="长" value={w} onChange={setW} min={1} max={12} />
          <AdvStepper label="宽" value={h} onChange={setH} min={1} max={10} />
        </div>
      </div>
    );
  }
  if (mode === "parallelogram") {
    const area = w * h;
    return (
      <div className="pilot-lab-body" data-lab="geometry" data-mode="parallelogram">
        <p className="pilot-lab-prompt">把平行四边形沿着高剪开，可以拼成一个长方形，所以面积＝底×高。</p>
        <div className="adv-geo-stage">
          <svg viewBox="0 0 240 130" className="adv-geo-svg" role="img" aria-label={`底 ${w} 高 ${h} 的平行四边形`}>
            <polygon points={`${44 + 16},95 ${44 + w * 14 + 16},95 ${44 + w * 14},30 44,30`} className="adv-geo-shape" />
            <line x1={44 + 16} y1="30" x2={44 + 16} y2="95" className="adv-geo-dash" />
            <text x={44 + 6} y="110" className="adv-geo-label">底 {w}</text>
            <text x={44 + 20} y="66" className="adv-geo-label">高 {h}</text>
          </svg>
        </div>
        <p className="pilot-equation" data-result={area}>
          面积＝底×高＝{w}×{h}＝<strong>{area}</strong>
        </p>
        <div className="pilot-controls-row">
          <AdvStepper label="底" value={w} onChange={setW} min={2} max={10} />
          <AdvStepper label="高" value={h} onChange={setH} min={2} max={8} />
        </div>
      </div>
    );
  }
  if (mode === "triangle") {
    const area = (w * h) / 2;
    return (
      <div className="pilot-lab-body" data-lab="geometry" data-mode="triangle">
        <p className="pilot-lab-prompt">两个完全一样的三角形可以拼成一个平行四边形，所以三角形面积＝底×高÷2。</p>
        <div className="adv-geo-stage">
          <svg viewBox="0 0 240 130" className="adv-geo-svg" role="img" aria-label={`底 ${w} 高 ${h} 的三角形`}>
            <polygon points={`30,100 ${30 + w * 16},100 ${30 + w * 8},${100 - h * 10}`} className="adv-geo-shape" />
            <line x1={30 + w * 16} y1="100" x2={30 + w * 8} y2={100 - h * 10} className="adv-geo-dash" />
            <text x={30 + w * 8 - 8} y="116" className="adv-geo-label">底 {w}</text>
            <text x={30 + w * 8 + 6} y={100 - h * 5} className="adv-geo-label">高 {h}</text>
          </svg>
        </div>
        <p className="pilot-equation" data-result={area}>
          面积＝{w}×{h}÷2＝<strong>{fmtNum(area)}</strong>
        </p>
        <div className="pilot-controls-row">
          <AdvStepper label="底" value={w} onChange={setW} min={2} max={12} />
          <AdvStepper label="高" value={h} onChange={setH} min={2} max={8} />
        </div>
      </div>
    );
  }
  if (mode === "trapezoid") {
    const area = ((top + w) * h) / 2;
    return (
      <div className="pilot-lab-body" data-lab="geometry" data-mode="trapezoid">
        <p className="pilot-lab-prompt">梯形面积＝（上底＋下底）×高÷2。</p>
        <div className="adv-geo-stage">
          <svg viewBox="0 0 240 130" className="adv-geo-svg" role="img" aria-label={`上底 ${top} 下底 ${w} 高 ${h} 的梯形`}>
            <polygon points={`${50 - top * 5},30 ${50 + top * 5 + 20},30 ${50 + w * 12 + 20},100 30,100`} className="adv-geo-shape" />
            <line x1={70 + top * 5} y1="30" x2={70 + top * 5} y2="100" className="adv-geo-dash" />
            <text x="54" y="20" className="adv-geo-label">上底 {top}</text>
            <text x="54" y="116" className="adv-geo-label">下底 {w}</text>
            <text x={76 + top * 5} y="70" className="adv-geo-label">高 {h}</text>
          </svg>
        </div>
        <p className="pilot-equation" data-result={area}>
          面积＝（{top}＋{w}）×{h}÷2＝<strong>{fmtNum(area)}</strong>
        </p>
        <div className="pilot-controls-row">
          <AdvStepper label="上底" value={top} onChange={setTop} min={1} max={6} />
          <AdvStepper label="下底" value={w} onChange={setW} min={2} max={10} />
          <AdvStepper label="高" value={h} onChange={setH} min={2} max={8} />
        </div>
      </div>
    );
  }
  if (mode === "circle") {
    const c = 2 * 3.14 * r;
    const area = 3.14 * r * r;
    return (
      <div className="pilot-lab-body" data-lab="geometry" data-mode="circle">
        <p className="pilot-lab-prompt">圆的周长总是直径的 π 倍（π 取 3.14）；面积＝π×半径×半径。</p>
        <div className="adv-geo-stage">
          <svg viewBox="0 0 200 130" className="adv-geo-svg" role="img" aria-label={`半径 ${r} 的圆`}>
            <circle cx="100" cy="65" r={Math.min(16 + r * 10, 54)} className="adv-geo-shape" />
            <line x1="100" y1="65" x2={100 + Math.min(16 + r * 10, 54)} y2="65" className="adv-geo-dash" />
            <text x="100" y="58" textAnchor="middle" className="adv-geo-label">r＝{r}</text>
          </svg>
        </div>
        <p className="pilot-equation" data-result={fmtNum(area, 2)}>
          周长＝2×3.14×{r}＝<strong>{fmtNum(c, 2)}</strong>；面积＝3.14×{r}×{r}＝<strong>{fmtNum(area, 2)}</strong>
        </p>
        <div className="pilot-controls-row">
          <AdvStepper label="半径" value={r} onChange={setR} min={1} max={6} />
        </div>
      </div>
    );
  }
  if (mode === "lines") {
    const classify = deg === 90 ? "垂直" : deg === 0 || deg === 180 ? "平行（或重合）" : "相交";
    return (
      <div className="pilot-lab-body" data-lab="geometry" data-mode="lines">
        <p className="pilot-lab-prompt">转动其中一条直线，看看两条直线什么时候相交、垂直或平行。</p>
        <div className="adv-geo-stage">
          <svg viewBox="0 0 240 130" className="adv-geo-svg" role="img" aria-label={`两条直线夹角 ${deg} 度`}>
            <line x1="20" y1="65" x2="220" y2="65" className="adv-geo-line" />
            <line x1="120" y1="65" x2={120 + Math.cos((deg * Math.PI) / 180) * 90} y2={65 - Math.sin((deg * Math.PI) / 180) * 90} className="adv-geo-line alt" />
            <circle cx="120" cy="65" r="3" className="adv-geo-pin" />
            <text x="140" y="56" className="adv-geo-label">{deg}°</text>
          </svg>
        </div>
        <p className="pilot-equation" data-result={classify}>
          两条直线：<strong>{classify}</strong>
        </p>
        <div className="pilot-actions">
          <button type="button" className="pilot-btn" aria-label="夹角增加 15 度" onClick={() => setDeg(d => Math.min(180, d + 15))}>＋15°</button>
          <button type="button" className="pilot-btn pilot-btn-primary" aria-label="夹角减少 15 度" onClick={() => setDeg(d => Math.max(0, d - 15))}>−15°</button>
        </div>
      </div>
    );
  }
  // angle
  const typeName = deg === 90 ? "直角" : deg === 180 ? "平角" : deg < 90 ? "锐角" : "钝角";
  return (
    <div className="pilot-lab-body" data-lab="geometry" data-mode="angle">
      <p className="pilot-lab-prompt">转动角的一条边，量一量角的度数，认一认锐角、直角、钝角和平角。</p>
      <div className="adv-geo-stage">
        <svg viewBox="0 0 200 120" className="adv-geo-svg" role="img" aria-label={`${deg} 度的${typeName}`}>
          <line x1="40" y1="95" x2="170" y2="95" className="adv-geo-line" />
          <line x1="40" y1="95" x2={40 + Math.cos((deg * Math.PI) / 180) * 120} y2={95 - Math.sin((deg * Math.PI) / 180) * 120} className="adv-geo-line alt" />
          <circle cx="40" cy="95" r="4" className="adv-geo-pin" />
          <text x="130" y="88" className="adv-geo-label">{deg}° {typeName}</text>
        </svg>
      </div>
      <p className="pilot-equation" data-result={typeName}>
        这个角是 <strong>{typeName}</strong>（{deg}°）
      </p>
      <div className="pilot-actions">
        <button type="button" className="pilot-btn" aria-label="角度增加 15 度" onClick={() => setDeg(d => Math.min(180, d + 15))}>＋15°</button>
        <button type="button" className="pilot-btn pilot-btn-primary" aria-label="角度减少 15 度" onClick={() => setDeg(d => Math.max(0, d - 15))}>−15°</button>
        <button type="button" className="pilot-btn" onClick={() => setDeg(90)}>变成直角</button>
      </div>
    </div>
  );
}

/* ---------------- 统计图表 ---------------- */
function StatsLab({ lab }: { lab: any }) {
  const mode = lab.mode as string;
  const baseValues: number[] = lab.values ?? [6, 9, 7, 10];
  const [values, setValues] = useState<number[]>(baseValues);
  const labels: string[] = lab.labels ?? (mode === "line" ? ["1月", "2月", "3月", "4月", "5月"] : ["语文", "数学", "英语", "体育"]);
  const maxVal = Math.max(...values);
  const bump = (index: number, delta: number) =>
    setValues(prev => prev.map((v, i) => (i === index ? Math.min(mode === "line" ? 20 : 15, Math.max(1, v + delta)) : v)));
  if (mode === "average") {
    const total = values.reduce((s, v) => s + v, 0);
    const mean = total / values.length;
    return (
      <div className="pilot-lab-body" data-lab="stats" data-mode="average">
        <p className="pilot-lab-prompt">平均数＝总数量÷总份数。改变每份数量，看看平均数怎样跟着变。</p>
        <div className="adv-stat-bars" aria-hidden="true">
          {values.map((v, i) => (
            <div key={i} className="adv-stat-col">
              <span className="adv-stat-val">{v}</span>
              <span className="adv-stat-bar" style={{ height: `${v * 8 + 8}px` }} />
              <small>{labels[i]}</small>
            </div>
          ))}
        </div>
        <p className="pilot-equation" data-result={fmtNum(mean, 2)}>
          平均数＝（{values.join("＋")}）÷{values.length}＝{total}÷{values.length}＝<strong>{fmtNum(mean, 2)}</strong>
        </p>
        <div className="adv-stat-controls">
          {values.map((v, i) => (
            <div key={i} className="adv-stat-ctl">
              <span>{labels[i]} {v}</span>
              <button type="button" className="pilot-btn pilot-btn-small" aria-label={`${labels[i]} 减少 1`} onClick={() => bump(i, -1)}>−1</button>
              <button type="button" className="pilot-btn pilot-btn-small" aria-label={`${labels[i]} 增加 1`} onClick={() => bump(i, 1)}>+1</button>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (mode === "line") {
    const points = values.map((v, i) => `${24 + (i * 180) / Math.max(1, values.length - 1)},${104 - v * 4}`).join(" ");
    return (
      <div className="pilot-lab-body" data-lab="stats" data-mode="line">
        <p className="pilot-lab-prompt">折线统计图既能看出数量的多少，又能看出数量增减变化的趋势。</p>
        <div className="adv-line-wrap">
          <svg viewBox="0 0 228 120" className="adv-line-svg" role="img" aria-label="折线统计图">
            <line x1="20" y1="104" x2="220" y2="104" className="adv-axis" />
            <line x1="20" y1="12" x2="20" y2="104" className="adv-axis" />
            <polyline points={points} className="adv-line-poly" />
            {values.map((v, i) => (
              <g key={i}>
                <circle cx={24 + (i * 180) / Math.max(1, values.length - 1)} cy={104 - v * 4} r="4" className="adv-line-dot" />
                <text x={24 + (i * 180) / Math.max(1, values.length - 1)} y={114 - v * 4 - 6} textAnchor="middle" className="adv-geo-label">{v}</text>
                <text x={24 + (i * 180) / Math.max(1, values.length - 1)} y="117" textAnchor="middle" className="adv-geo-label">{labels[i]}</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="adv-stat-controls">
          {values.map((v, i) => (
            <div key={i} className="adv-stat-ctl">
              <span>{labels[i]} {v}</span>
              <button type="button" className="pilot-btn pilot-btn-small" aria-label={`${labels[i]} 减少 1`} onClick={() => bump(i, -1)}>−1</button>
              <button type="button" className="pilot-btn pilot-btn-small" aria-label={`${labels[i]} 增加 1`} onClick={() => bump(i, 1)}>+1</button>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="pilot-lab-body" data-lab="stats" data-mode="bar">
      <p className="pilot-lab-prompt">条形统计图用直条的长短表示数量的多少。改变数据，看看哪条最高。</p>
      <div className="adv-stat-bars" aria-hidden="true">
        {values.map((v, i) => (
          <div key={i} className="adv-stat-col">
            <span className="adv-stat-val">{v}</span>
            <span className="adv-stat-bar" style={{ height: `${v * 9 + 8}px` }} />
            <small>{labels[i]}</small>
          </div>
        ))}
      </div>
      <p className="pilot-equation" data-result={maxVal}>
        最高的是 <strong>{labels[values.indexOf(maxVal)]}</strong>，有 <strong>{maxVal}</strong> 个。
      </p>
      <div className="adv-stat-controls">
        {values.map((v, i) => (
          <div key={i} className="adv-stat-ctl">
            <span>{labels[i]} {v}</span>
            <button type="button" className="pilot-btn pilot-btn-small" aria-label={`${labels[i]} 减少 1`} onClick={() => bump(i, -1)}>−1</button>
            <button type="button" className="pilot-btn pilot-btn-small" aria-label={`${labels[i]} 增加 1`} onClick={() => bump(i, 1)}>+1</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- 运算律 / 运算性质 ---------------- */
function AlgebraLab({ lab }: { lab: any }) {
  const mode = lab.mode as string;
  const [a, setA] = useState<number>(lab.a ?? 3);
  const [b, setB] = useState<number>(lab.b ?? 4);
  const [c, setC] = useState<number>(lab.c ?? 2);
  const [n, setN] = useState<number>(lab.n ?? 2);
  if (mode === "letter") {
    const coef = lab.coef ?? 3;
    const constant = lab.const ?? 1;
    const result = coef * n + constant;
    return (
      <div className="pilot-lab-body" data-lab="algebra" data-mode="letter">
        <p className="pilot-lab-prompt">用字母表示数：{coef}n＋{constant} 表示 n 的 {coef} 倍再加 {constant}。</p>
        <p className="pilot-equation" data-result={result}>
          当 n＝{n} 时，{coef}n＋{constant}＝{coef}×{n}＋{constant}＝<strong>{result}</strong>
        </p>
        <p className="pilot-tip">把字母表示的数代入式子，就能求出式子的值；字母表示的数要根据实际情况确定范围。</p>
        <div className="pilot-controls-row">
          <AdvStepper label="n" value={n} onChange={setN} min={1} max={12} />
        </div>
      </div>
    );
  }
  if (mode === "balance") {
    const result = a * b;
    return (
      <div className="pilot-lab-body" data-lab="algebra" data-mode="balance">
        <p className="pilot-lab-prompt">等量代换：1 个西瓜换 {a} 个苹果，1 个苹果换 {b} 个橘子，1 个西瓜能换几个橘子？</p>
        <p className="pilot-equation" data-result={result}>
          1 个西瓜＝{a} 个苹果，1 个苹果＝{b} 个橘子，所以 1 个西瓜＝{a}×{b}＝<strong>{result}</strong> 个橘子
        </p>
        <p className="pilot-tip">先找到相等的中间量，再用乘法一步一步替换，这就是等量代换。</p>
        <div className="pilot-controls-row">
          <AdvStepper label="苹果个数" value={a} onChange={setA} min={1} max={9} />
          <AdvStepper label="橘子个数" value={b} onChange={setB} min={1} max={9} />
        </div>
      </div>
    );
  }
  const left = mode === "commute" ? a + b : mode === "associate" ? (a + b) + c : mode === "distribute" ? a * (b + c) : a - b - c;
  const right = mode === "commute" ? b + a : mode === "associate" ? a + (b + c) : mode === "distribute" ? a * b + a * c : a - (b + c);
  return (
    <div className="pilot-lab-body" data-lab="algebra" data-mode={mode}>
      <p className="pilot-lab-prompt">
        {mode === "commute"
          ? "两个数相加（或相乘），交换位置，和（或积）不变。"
          : mode === "associate"
            ? "三个数相加，先把前两个数相加或先把后两个数相加，和不变。"
            : mode === "distribute"
              ? "两个数的和与一个数相乘，可以先把它们分别与这个数相乘，再相加。"
              : "一个数连续减去两个数，等于这个数减去这两个数的和。"}
      </p>
      <p className="pilot-equation" data-result={left}>
        {mode === "commute" ? (
          <>{a} ＋ {b} ＝ <strong>{left}</strong>　　{b} ＋ {a} ＝ <strong>{right}</strong></>
        ) : mode === "associate" ? (
          <>（{a}＋{b}）＋{c} ＝ <strong>{left}</strong>　　{a}＋（{b}＋{c}）＝ <strong>{right}</strong></>
        ) : mode === "distribute" ? (
          <>{a}×（{b}＋{c}）＝ <strong>{left}</strong>　　{a}×{b}＋{a}×{c} ＝ <strong>{right}</strong></>
        ) : (
          <>{a}－{b}－{c} ＝ <strong>{left}</strong>　　{a}－（{b}＋{c}）＝ <strong>{right}</strong></>
        )}
      </p>
      <p className="pilot-tip">两种算法的结果相同，都是 {left}。用运算律可以让计算更简便。</p>
      <div className="pilot-controls-row">
        <AdvStepper label="a" value={a} onChange={setA} min={1} max={9} />
        <AdvStepper label="b" value={b} onChange={setB} min={1} max={9} />
        {mode !== "commute" ? <AdvStepper label="c" value={c} onChange={setC} min={1} max={9} /> : null}
      </div>
    </div>
  );
}

/* ---------------- 因数与倍数 ---------------- */
function FactorsLab({ lab }: { lab: any }) {
  const [n, setN] = useState<number>(lab.start ?? 12);
  const factors = useMemo(() => {
    const list: number[] = [];
    for (let i = 1; i <= n; i += 1) if (n % i === 0) list.push(i);
    return list;
  }, [n]);
  const prime = n >= 2 && factors.length === 2;
  return (
    <div className="pilot-lab-body" data-lab="factors">
      <p className="pilot-lab-prompt">哪两个整数相乘等于这个数，它们就是这个数的因数；这个数是它们的倍数。</p>
      <p className="pilot-equation" data-result={n}>
        研究数：<strong>{n}</strong>（{n === 1 ? "既不是素数也不是合数" : prime ? "素数" : "合数"}）
      </p>
      <p className="pilot-tip" data-factors={factors.join(",")}>
        {n} 的因数：{factors.join("、")}；{n} 的倍数：{n}、{n * 2}、{n * 3}、{n * 4}……
      </p>
      <p className="pilot-tip">
        {n % 2 === 0 ? `${n} 是 2 的倍数；` : `${n} 不是 2 的倍数；`}
        {n % 5 === 0 ? `${n} 是 5 的倍数；` : `${n} 不是 5 的倍数；`}
        {n % 3 === 0 ? `${n} 是 3 的倍数。` : `${n} 不是 3 的倍数。`}
      </p>
      <div className="pilot-controls-row">
        <AdvStepper label="研究的数" value={n} onChange={setN} min={2} max={36} />
      </div>
    </div>
  );
}

/* ---------------- 长方体与正方体 ---------------- */
function SolidLab({ lab }: { lab: any }) {
  const mode = lab.mode as string;
  const [l, setL] = useState<number>(lab.l ?? 4);
  const [w, setW] = useState<number>(lab.w ?? 3);
  const [h, setH] = useState<number>(lab.h ?? 2);
  const [r, setR] = useState<number>(lab.r ?? 3);
  if (mode === "cylinder" || mode === "cone") {
    const PI = 3.14;
    const base = PI * r * r;
    const round = (value: number) => fmtNum(value, 2);
    const isCone = mode === "cone";
    const volume = isCone ? (base * h) / 3 : base * h;
    const lateral = 2 * PI * r * h;
    return (
      <div className="pilot-lab-body" data-lab="solid" data-mode={mode}>
        <p className="pilot-lab-prompt">
          {isCone
            ? "圆锥体积是与它等底等高的圆柱体积的 1/3：V＝1/3×πr²×h。"
            : "圆柱侧面展开是长方形：表面积＝2πr²＋2πrh，体积＝πr²h。"}
        </p>
        <div className="adv-solid-stage">
          <svg viewBox="0 0 220 130" className="adv-geo-svg" role="img" aria-label={`${isCone ? "圆锥" : "圆柱"} 半径 ${r} 高 ${h}`}>
            {isCone ? (
              <>
                <polygon points="110,18 58,100 162,100" className="adv-solid-front" />
                <ellipse cx="110" cy="100" rx="52" ry="14" className="adv-solid-top" />
                <line x1="110" y1="18" x2="110" y2="100" className="adv-geo-dash" />
              </>
            ) : (
              <>
                <rect x="64" y="30" width="92" height="72" className="adv-solid-front" />
                <ellipse cx="110" cy="30" rx="46" ry="12" className="adv-solid-top" />
                <ellipse cx="110" cy="102" rx="46" ry="12" className="adv-solid-top" />
                <line x1="110" y1="30" x2="110" y2="102" className="adv-geo-dash" />
              </>
            )}
            <text x="120" y="72" className="adv-geo-label">r＝{r}，h＝{h}</text>
          </svg>
        </div>
        <p className="pilot-equation" data-result={round(volume)}>
          {isCone
            ? `圆锥体积＝1/3×3.14×${r}×${r}×${h}＝${round(volume)}`
            : `表面积＝2×3.14×${r}×${r}＋2×3.14×${r}×${h}＝${round(2 * base + lateral)}；体积＝3.14×${r}×${r}×${h}＝${round(volume)}`}
        </p>
        <div className="pilot-controls-row">
          <AdvStepper label="底面半径" value={r} onChange={setR} min={1} max={9} />
          <AdvStepper label="高" value={h} onChange={setH} min={1} max={9} />
        </div>
      </div>
    );
  }
  const surface = 2 * (l * w + l * h + w * h);
  const volume = l * w * h;
  return (
    <div className="pilot-lab-body" data-lab="solid" data-mode={mode}>
      <p className="pilot-lab-prompt">{mode === "area" ? "长方体相对的面完全相同，表面积＝（长×宽＋长×高＋宽×高）×2。" : "长方体体积＝长×宽×高；容器所能容纳物体的体积叫容积。"}</p>
      <div className="adv-solid-stage">
        <svg viewBox="0 0 220 130" className="adv-geo-svg" role="img" aria-label={`长 ${l} 宽 ${w} 高 ${h} 的长方体`}>
          <polygon points="45,45 165,45 190,25 70,25" className="adv-solid-top" />
          <polygon points="45,45 165,45 165,105 45,105" className="adv-solid-front" />
          <polygon points="165,45 190,25 190,85 165,105" className="adv-solid-side" />
          <text x="78" y="118" className="adv-geo-label">长 {l}</text>
          <text x="170" y="82" className="adv-geo-label">宽 {w}</text>
          <text x="196" y="70" className="adv-geo-label">高 {h}</text>
        </svg>
      </div>
      <p className="pilot-equation" data-result={mode === "area" ? surface : volume}>
        表面积＝（{l}×{w}＋{l}×{h}＋{w}×{h}）×2＝<strong>{surface}</strong>
        {mode === "area" ? null : (
          <>
            ；体积＝{l}×{w}×{h}＝<strong>{volume}</strong>
          </>
        )}
      </p>
      <div className="pilot-controls-row">
        <AdvStepper label="长" value={l} onChange={setL} min={1} max={9} />
        <AdvStepper label="宽" value={w} onChange={setW} min={1} max={9} />
        <AdvStepper label="高" value={h} onChange={setH} min={1} max={9} />
      </div>
    </div>
  );
}

/* ---------------- 年月日 ---------------- */
function CalendarLab({ lab }: { lab: any }) {
  const [month, setMonth] = useState<number>(lab.month ?? 3);
  const year = 2026;
  const days = month === 2 ? (year % 4 === 0 ? 29 : 28) : [4, 6, 9, 11].includes(month) ? 30 : 31;
  const type = month === 2 ? (days === 29 ? "闰年 2 月" : "平年 2 月") : days === 31 ? "大月" : "小月";
  return (
    <div className="pilot-lab-body" data-lab="calendar">
      <p className="pilot-lab-prompt">一年有 12 个月，大月 31 天，小月 30 天；2 月平年 28 天、闰年 29 天。2026 年是平年。</p>
      <div className="adv-calendar-head">
        <button type="button" className="pilot-btn pilot-btn-small" aria-label="上一个月" onClick={() => setMonth(m => (m === 1 ? 12 : m - 1))}>← 上个月</button>
        <b data-month={month} data-days={days}>{year} 年 {month} 月 · {type} · {days} 天</b>
        <button type="button" className="pilot-btn pilot-btn-small" aria-label="下一个月" onClick={() => setMonth(m => (m === 12 ? 1 : m + 1))}>下个月 →</button>
      </div>
      <div className="adv-calendar-grid" aria-hidden="true">
        {Array.from({ length: days }, (_, i) => (
          <span key={i} className="adv-cal-cell">{i + 1}</span>
        ))}
      </div>
    </div>
  );
}

/* ---------------- 方向 / 数对 ---------------- */
function DirectionLab({ lab }: { lab: any }) {
  const mode = lab.mode as string;
  const [x, setX] = useState<number>(lab.x ?? 2);
  const [y, setY] = useState<number>(lab.y ?? 2);
  const [heading, setHeading] = useState<string>(lab.heading ?? "北");
  const dirs = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
  if (mode === "coords") {
    return (
      <div className="pilot-lab-body" data-lab="direction" data-mode="coords">
        <p className="pilot-lab-prompt">数对表示位置：先写列，再写行。点击按钮移动棋子，观察数对的变化。</p>
        <div className="adv-coord-grid" aria-hidden="true">
          {Array.from({ length: 8 }, (_, row) => (
            <div key={row} className="adv-coord-row">
              {Array.from({ length: 8 }, (_, col) => {
                const cx = col + 1;
                const cy = 8 - row;
                return <span key={col} className={`adv-coord-cell${cx === x && cy === y ? " is-here" : ""}`}>{cx === x && cy === y ? "●" : ""}</span>;
              })}
            </div>
          ))}
        </div>
        <p className="pilot-equation" data-result={`${x},${y}`}>
          棋子在数对 <strong>（{x}，{y}）</strong>：第 {x} 列第 {y} 行
        </p>
        <div className="pilot-actions">
          <button type="button" className="pilot-btn" aria-label="向左移动一列" onClick={() => setX(v => Math.max(1, v - 1))}>← 列减 1</button>
          <button type="button" className="pilot-btn" aria-label="向右移动一列" onClick={() => setX(v => Math.min(8, v + 1))}>列加 1 →</button>
          <button type="button" className="pilot-btn" aria-label="向下移动一行" onClick={() => setY(v => Math.max(1, v - 1))}>行减 1 ↓</button>
          <button type="button" className="pilot-btn" aria-label="向上移动一行" onClick={() => setY(v => Math.min(8, v + 1))}>↑ 行加 1</button>
        </div>
      </div>
    );
  }
  if (mode === "eight") {
    return (
      <div className="pilot-lab-body" data-lab="direction" data-mode="eight">
        <p className="pilot-lab-prompt">辨认八个方向：上北下南、左西右东，再在每两个方向之间找出东北、东南、西北、西南。</p>
        <div className="adv-compass" role="group" aria-label="八个方向">
          {["西北", "北", "东北", "西", "东", "西南", "南", "东南"].map(item => (
            <button key={item} type="button" className={`pilot-btn${heading === item ? " is-active" : ""}`} aria-pressed={heading === item} onClick={() => setHeading(item)}>
              {item}
            </button>
          ))}
        </div>
        <p className="pilot-equation" data-result={heading}>
          面对的方向是 <strong>{heading}</strong>
        </p>
      </div>
    );
  }
  return (
    <div className="pilot-lab-body" data-lab="direction" data-mode="four">
      <p className="pilot-lab-prompt">在方格图上认方向：上北、下南、左西、右东。移动棋子，看看位置怎样变化。</p>
      <div className="adv-gridmap" aria-hidden="true">
        {Array.from({ length: 25 }, (_, i) => {
          const col = i % 5;
          const row = Math.floor(i / 5);
          const here = col === x && row === y;
          return <span key={i} className={`adv-map-cell${here ? " is-here" : ""}`}>{here ? "●" : ""}</span>;
        })}
      </div>
      <p className="pilot-equation" data-result={`${x},${y}`}>
        棋子在第 {x + 1} 列、第 {y + 1} 行
      </p>
      <div className="pilot-actions">
        <button type="button" className="pilot-btn" aria-label="向北移动" onClick={() => setY(v => Math.max(0, v - 1))}>↑ 北</button>
        <button type="button" className="pilot-btn" aria-label="向南移动" onClick={() => setY(v => Math.min(4, v + 1))}>↓ 南</button>
        <button type="button" className="pilot-btn" aria-label="向西移动" onClick={() => setX(v => Math.max(0, v - 1))}>← 西</button>
        <button type="button" className="pilot-btn" aria-label="向东移动" onClick={() => setX(v => Math.min(4, v + 1))}>→ 东</button>
      </div>
    </div>
  );
}

/* ---------------- 搭配 / 比赛 / 植树 ---------------- */
function ComboLab({ lab }: { lab: any }) {
  const mode = lab.mode as string;
  const [a, setA] = useState<number>(lab.a ?? 3);
  const [b, setB] = useState<number>(lab.b ?? 4);
  if (mode === "roundrobin") {
    const matches = (a * (a - 1)) / 2;
    return (
      <div className="pilot-lab-body" data-lab="combo" data-mode="roundrobin">
        <p className="pilot-lab-prompt">单循环赛：每两支队伍之间都要赛一场，不重复也不遗漏。</p>
        <div className="pilot-equation" data-result={matches}>
          {a} 支队伍：{a} ×（{a}－1）÷ 2 ＝ <strong>{matches}</strong> 场
        </div>
        <p className="pilot-tip">每支队伍要和其余的 {a - 1} 支各赛一场，每场比赛被算了两遍，所以再除以 2。</p>
        <div className="pilot-controls-row"><AdvStepper label="队伍数" value={a} onChange={setA} min={2} max={8} /></div>
      </div>
    );
  }
  if (mode === "knockout") {
    const matches = a - 1;
    return (
      <div className="pilot-lab-body" data-lab="combo" data-mode="knockout">
        <p className="pilot-lab-prompt">淘汰赛：每赛一场淘汰一支队伍，最后剩 1 支冠军。</p>
        <div className="pilot-equation" data-result={matches}>
          {a} 支队伍淘汰到 1 支冠军，要赛 <strong>{matches}</strong> 场
        </div>
        <p className="pilot-tip">每场淘汰 1 支，要淘汰 {a - 1} 支，所以一共 {a - 1} 场。</p>
        <div className="pilot-controls-row"><AdvStepper label="队伍数" value={a} onChange={setA} min={2} max={16} /></div>
      </div>
    );
  }
  if (mode === "tree") {
    const count = Math.floor(a / b) + 1;
    return (
      <div className="pilot-lab-body" data-lab="combo" data-mode="tree">
        <p className="pilot-lab-prompt">在一条路的一边植树，两端都栽：棵数＝间隔数＋1，间隔数＝全长÷间隔长。</p>
        <div className="adv-tree-row" aria-hidden="true">
          {Array.from({ length: Math.min(count, 12) }, (_, i) => (
            <span key={i} className="adv-tree" />
          ))}
        </div>
        <p className="pilot-equation" data-result={count}>
          全长 {a} 米，每隔 {b} 米栽一棵：{a} ÷ {b} ＝ {Math.floor(a / b)} 段，{Math.floor(a / b)} ＋ 1 ＝ <strong>{count}</strong> 棵
        </p>
        <div className="pilot-controls-row">
          <AdvStepper label="全长（米）" value={a} onChange={setA} min={b} max={48} />
          <AdvStepper label="间隔（米）" value={b} onChange={setB} min={2} max={8} />
        </div>
      </div>
    );
  }
  // pairs
  const total = a * b;
  return (
    <div className="pilot-lab-body" data-lab="combo" data-mode="pairs">
      <p className="pilot-lab-prompt">选一件上装和一件下装搭配，每件上装都可以和每件下装搭配。</p>
      <div className="pilot-equation" data-result={total}>
        {a} 件上装 × {b} 件下装 ＝ <strong>{total}</strong> 种搭配
      </div>
      <div className="pilot-tip">有顺序地搭配：固定一件上装，依次配完所有下装，再换下一件上装。</div>
      <div className="pilot-controls-row">
        <AdvStepper label="上装件数" value={a} onChange={setA} min={2} max={6} />
        <AdvStepper label="下装件数" value={b} onChange={setB} min={2} max={6} />
      </div>
    </div>
  );
}

/* ---------------- 平移旋转 ---------------- */
function MotionLab({ lab }: { lab: any }) {
  const [x, setX] = useState<number>(0);
  const [y, setY] = useState<number>(0);
  const [rot, setRot] = useState<number>(0);
  const [flip, setFlip] = useState<boolean>(false);
  return (
    <div className="pilot-lab-body" data-lab="motion">
      <p className="pilot-lab-prompt">图形的平移改变位置、不改变形状和大小；旋转绕一个点转动；轴对称图形沿对称轴翻折后两边完全重合。</p>
      <div className="adv-motion-stage">
        <svg viewBox="0 0 240 130" className="adv-geo-svg" role="img" aria-label="图形运动舞台">
          <line x1="120" y1="10" x2="120" y2="120" className="adv-geo-dash" />
          <g transform={`translate(${120 + x * 20} ${65 + y * 16}) rotate(${rot}) scale(${flip ? -1 : 1} 1) translate(-20 -14)`}>
            <polygon points="0,0 40,0 20,28" className="adv-geo-shape" />
          </g>
        </svg>
      </div>
      <p className="pilot-equation" data-result={`${x},${y},${rot},${flip ? "flip" : "normal"}`}>
        位置（{x}，{y}）· 旋转 {rot}° · {flip ? "已轴对称翻折" : "未翻折"}
      </p>
      <div className="pilot-actions">
        <button type="button" className="pilot-btn" aria-label="向左平移一格" onClick={() => setX(v => Math.max(-2, v - 1))}>← 左移</button>
        <button type="button" className="pilot-btn" aria-label="向右平移一格" onClick={() => setX(v => Math.min(2, v + 1))}>右移 →</button>
        <button type="button" className="pilot-btn" aria-label="向上平移一格" onClick={() => setY(v => Math.max(-2, v - 1))}>↑ 上移</button>
        <button type="button" className="pilot-btn" aria-label="向下平移一格" onClick={() => setY(v => Math.min(2, v + 1))}>↓ 下移</button>
        <button type="button" className="pilot-btn pilot-btn-primary" aria-label="顺时针旋转 90 度" onClick={() => setRot(v => (v + 90) % 360)}>旋转 90°</button>
        <button type="button" className="pilot-btn" aria-label="沿竖轴对称翻折" onClick={() => setFlip(v => !v)}>轴对称翻折</button>
        <button type="button" className="pilot-btn" onClick={() => { setX(0); setY(0); setRot(0); setFlip(false); }}>复原</button>
      </div>
    </div>
  );
}

/* ---------------- 计算器 ---------------- */
function CalculatorLab(_props: { lab: any }) {
  const [display, setDisplay] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);
  const inputDigit = (d: string) => {
    setDisplay(prev => (fresh || prev === "0" ? d : prev.length < 9 ? prev + d : prev));
    setFresh(false);
  };
  const compute = (a: number, b: number, op: string): number => {
    if (op === "+") return a + b;
    if (op === "-") return a - b;
    if (op === "×") return a * b;
    if (!b) return 0;
    return a / b;
  };
  const pressOp = (op: string) => {
    const current = Number(display);
    if (acc !== null && pending && !fresh) {
      const value = compute(acc, current, pending);
      setAcc(value);
      setDisplay(String(Number(value.toFixed(6))));
    } else {
      setAcc(current);
    }
    setPending(op);
    setFresh(true);
  };
  const equals = () => {
    if (acc === null || !pending) return;
    const value = compute(acc, Number(display), pending);
    setDisplay(String(Number(value.toFixed(6))));
    setAcc(null);
    setPending(null);
    setFresh(true);
  };
  return (
    <div className="pilot-lab-body" data-lab="calculator">
      <p className="pilot-lab-prompt">计算器上的键可以帮我们做较大的计算；先按第一个数，再按运算符号，再按第二个数，最后按＝。</p>
      <output className="adv-calc-display" data-display={display}>{display}</output>
      <div className="adv-calc-keys">
        {["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "C", "+"].map(key => (
          <button
            key={key}
            type="button"
            className={`pilot-btn${["÷", "×", "−", "+"].includes(key) ? " pilot-btn-primary" : ""}`}
            aria-label={key === "−" ? "减" : key === "×" ? "乘" : key === "÷" ? "除" : key === "+" ? "加" : key}
            onClick={() => {
              if (key === "C") { setDisplay("0"); setAcc(null); setPending(null); setFresh(true); return; }
              if (["+", "−", "×", "÷"].includes(key)) { pressOp(key === "−" ? "-" : key); return; }
              if (key === "=") { equals(); return; }
              inputDigit(key);
            }}
          >
            {key}
          </button>
        ))}
        <button type="button" className="pilot-btn pilot-btn-primary" aria-label="等于" onClick={equals}>=</button>
      </div>
    </div>
  );
}

/* ---------------- 比与按比分配 ---------------- */
function RatioLab({ lab }: { lab: any }) {
  const a = lab.a ?? 2;
  const b = lab.b ?? 3;
  const [total, setTotal] = useState<number>(lab.total ?? 100);
  const [c, setC] = useState<number>(lab.c ?? 6);
  if (lab.mode === "proportion") {
    const d = (b * c) / a;
    return (
      <div className="pilot-lab-body" data-lab="ratio" data-mode="proportion">
        <p className="pilot-lab-prompt">解比例根据比例的基本性质：两个外项的积等于两个内项的积。</p>
        <p className="pilot-equation" data-result={fmtNum(d, 2)}>
          {a}∶{b}＝{c}∶x，所以 {a}x＝{b}×{c}，x＝<strong>{fmtNum(d, 2)}</strong>
        </p>
        <p className="pilot-tip">先把比例写成等积式，再根据等式的性质求出未知项；求出后可以代回原比例检验两个比的比值是否相等。</p>
        <div className="pilot-controls-row">
          <AdvStepper label="已知外项" value={c} onChange={setC} min={1} max={24} />
        </div>
      </div>
    );
  }
  const parts = a + b;
  const partA = (total * a) / parts;
  const partB = (total * b) / parts;
  return (
    <div className="pilot-lab-body" data-lab="ratio" data-mode="split">
      <p className="pilot-lab-prompt">按比分配：把总数按 {a}∶{b} 分成两部分，先求一份是多少，再分别乘份数。</p>
      <div className="adv-ratio-bar" aria-hidden="true">
        <span style={{ flexGrow: a }}>前项 {fmtNum(partA, 2)}</span>
        <span style={{ flexGrow: b }}>后项 {fmtNum(partB, 2)}</span>
      </div>
      <p className="pilot-equation" data-result={`${fmtNum(partA, 2)}-${fmtNum(partB, 2)}`}>
        总份数＝{a}＋{b}＝{parts}；每份 {fmtNum(total / parts, 2)}，前项 {fmtNum(partA, 2)}、后项 {fmtNum(partB, 2)}
      </p>
      <p className="pilot-tip">按比分配可以先求总份数，再求每份数；也可以用分数乘法，先求各部分占总数的几分之几。</p>
      <div className="pilot-controls-row">
        <AdvStepper label="总数量" value={total} onChange={setTotal} min={parts} max={240} />
      </div>
    </div>
  );
}

export function PilotAdvancedLab({ lab }: { lab: any }) {
  if (lab.kind === "multidiv") return <CalcLab lab={lab} />;
  if (lab.kind === "ratio") return <RatioLab lab={lab} />;
  if (lab.kind === "fractions") return <FractionLab lab={lab} />;
  if (lab.kind === "decimals") return <DecimalLab lab={lab} />;
  if (lab.kind === "geometry") return <GeometryLab lab={lab} />;
  if (lab.kind === "stats") return <StatsLab lab={lab} />;
  if (lab.kind === "algebra") return <AlgebraLab lab={lab} />;
  if (lab.kind === "factors") return <FactorsLab lab={lab} />;
  if (lab.kind === "solid") return <SolidLab lab={lab} />;
  if (lab.kind === "calendar") return <CalendarLab lab={lab} />;
  if (lab.kind === "direction") return <DirectionLab lab={lab} />;
  if (lab.kind === "combo") return <ComboLab lab={lab} />;
  if (lab.kind === "motion") return <MotionLab lab={lab} />;
  if (lab.kind === "calculator") return <CalculatorLab lab={lab} />;
  return null;
}
