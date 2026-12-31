/**
 * 数学小史插图：全部为本地内联 SVG（不引用任何外部图片/字体），沿用课程页 CSS 变量，浅色与深色主题自动适配。
 */
import type { HistoryArtKind } from "../../data/math-history";

export interface HistoryArtProps {
  readonly kind: HistoryArtKind;
  readonly title: string;
}

export function HistoryArt({ kind, title }: HistoryArtProps) {
  return (
    <svg className="history-art" viewBox="0 0 320 220" role="img" aria-label={title}>
      <rect x="8" y="8" width="304" height="204" rx="22" className="ha-panel" />
      {renderArt(kind)}
    </svg>
  );
}

function renderArt(kind: HistoryArtKind) {
  switch (kind) {
    case "parentheses":
      return (
        <>
          <text x="160" y="88" textAnchor="middle" className="ha-text ha-soft" fontSize="18">
            1544 · 1556
          </text>
          <path d="M88 84 Q68 124 88 164" className="ha-stroke-ink ha-bracket" />
          <path d="M232 84 Q252 124 232 164" className="ha-stroke-ink ha-bracket" />
          <text x="160" y="140" textAnchor="middle" className="ha-text ha-ink" fontSize="32">
            (8 + 4) × 3
          </text>
          <text x="160" y="184" textAnchor="middle" className="ha-soft" fontSize="15">
            先算括号里面的
          </text>
        </>
      );
    case "zero":
      return (
        <>
          <circle cx="160" cy="112" r="60" className="ha-stroke-ink ha-ring" />
          <text x="160" y="136" textAnchor="middle" className="ha-text ha-accent" fontSize="74">
            0
          </text>
          <circle cx="62" cy="62" r="7" className="ha-gold" />
          <circle cx="258" cy="72" r="5" className="ha-gold" />
          <circle cx="250" cy="170" r="6" className="ha-soft" />
          <text x="160" y="196" textAnchor="middle" className="ha-soft" fontSize="14">
            表示“没有”，也占住数位
          </text>
        </>
      );
    case "place-value":
      return (
        <>
          {["千", "百", "十", "个"].map((label, i) => (
            <text key={label} x={96 + i * 44} y="70" textAnchor="middle" className="ha-soft" fontSize="18">
              {label}
            </text>
          ))}
          <rect x="62" y="84" width="196" height="74" rx="14" className="ha-stroke-ink ha-box" />
          {["2", "0", "4", "8"].map((digit, i) => (
            <text key={i} x={96 + i * 44} y="136" textAnchor="middle" className="ha-text ha-ink" fontSize="40">
              {digit}
            </text>
          ))}
          <text x="160" y="194" textAnchor="middle" className="ha-soft" fontSize="14">
            满十进一 · 每四位分一级
          </text>
        </>
      );
    case "negative":
      return (
        <>
          <line x1="34" y1="120" x2="286" y2="120" className="ha-stroke-ink ha-axis" />
          {[0, 1, 2, 3, 4].map(i => (
            <line key={i} x1={60 + i * 50} y1="112" x2={60 + i * 50} y2="128" className="ha-stroke-ink ha-axis" />
          ))}
          {["-2", "-1", "0", "1", "2"].map((label, i) => (
            <text key={label} x={60 + i * 50} y="154" textAnchor="middle" className="ha-text ha-ink" fontSize="17">
              {label}
            </text>
          ))}
          <circle cx="160" cy="120" r="7" className="ha-accent" />
          <path d="M232 96 L266 120 L232 144 Z" className="ha-forest" />
          <path d="M88 96 L54 120 L88 144 Z" className="ha-blue" />
          <text x="160" y="188" textAnchor="middle" className="ha-soft" fontSize="14">
            向右越大，向左越小
          </text>
        </>
      );
    case "fraction":
      return (
        <>
          <circle cx="160" cy="112" r="62" className="ha-stroke-ink ha-ring" />
          <path d="M160 50 A62 62 0 0 1 222 112 L160 112 Z" className="ha-accent" />
          <line x1="160" y1="50" x2="160" y2="174" className="ha-stroke-ink ha-axis" />
          <line x1="98" y1="112" x2="222" y2="112" className="ha-stroke-ink ha-axis" />
          <text x="160" y="205" textAnchor="middle" className="ha-soft" fontSize="14">
            平均分成 4 份，取 1 份 → 1/4
          </text>
        </>
      );
    case "equation":
      return (
        <>
          <line x1="160" y1="46" x2="160" y2="164" className="ha-stroke-ink ha-axis" />
          <path d="M160 164 L130 190 L190 190 Z" className="ha-forest" />
          <line x1="54" y1="74" x2="266" y2="74" className="ha-stroke-ink ha-axis" />
          <path d="M54 74 L84 110 L24 110 Z" className="ha-gold" />
          <path d="M266 74 L296 110 L236 110 Z" className="ha-gold" />
          <text x="54" y="134" textAnchor="middle" className="ha-text ha-ink" fontSize="22">
            x + 3
          </text>
          <text x="266" y="134" textAnchor="middle" className="ha-text ha-ink" fontSize="22">
            8
          </text>
          <text x="160" y="44" textAnchor="middle" className="ha-soft" fontSize="14">
            两边做同样的事，天平仍平衡
          </text>
        </>
      );
    case "circle":
      return (
        <>
          <circle cx="160" cy="112" r="66" className="ha-stroke-ink ha-ring" />
          <polygon
            points="160,52 212,82 212,142 160,172 108,142 108,82"
            className="ha-stroke-ink ha-box"
          />
          <text x="160" y="130" textAnchor="middle" className="ha-text ha-accent" fontSize="46">
            π
          </text>
          <text x="160" y="204" textAnchor="middle" className="ha-soft" fontSize="14">
            祖冲之算到 3.1415926～3.1415927
          </text>
        </>
      );
    case "area":
      return (
        <>
          <polygon points="58,74 198,74 198,168 58,168" className="ha-stroke-ink ha-box" />
          <line x1="58" y1="74" x2="198" y2="168" className="ha-stroke-ink ha-axis ha-dash" />
          <polygon points="198,74 198,168 268,168" className="ha-accent" />
          <text x="128" y="130" textAnchor="middle" className="ha-soft" fontSize="15">
            剪开
          </text>
          <text x="232" y="150" textAnchor="middle" className="ha-soft" fontSize="15">
            拼合
          </text>
          <text x="160" y="202" textAnchor="middle" className="ha-soft" fontSize="14">
            面积不变，公式就出来了
          </text>
        </>
      );
    case "time":
      return (
        <>
          <circle cx="160" cy="112" r="66" className="ha-stroke-ink ha-ring" />
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = 160 + Math.sin(angle) * 54;
            const y1 = 112 - Math.cos(angle) * 54;
            const x2 = 160 + Math.sin(angle) * 62;
            const y2 = 112 - Math.cos(angle) * 62;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="ha-stroke-ink ha-axis" />;
          })}
          <line x1="160" y1="112" x2="160" y2="68" className="ha-stroke-ink ha-hand" />
          <line x1="160" y1="112" x2="196" y2="126" className="ha-stroke-ink ha-hand" />
          <circle cx="160" cy="112" r="6" className="ha-accent" />
          <text x="160" y="202" textAnchor="middle" className="ha-soft" fontSize="14">
            1 小时 = 60 分 · 1 分 = 60 秒
          </text>
        </>
      );
    case "chicken":
      return (
        <>
          <ellipse cx="96" cy="104" rx="34" ry="26" className="ha-gold" />
          <circle cx="122" cy="78" r="18" className="ha-gold" />
          <path d="M138 78 L156 86 L138 92 Z" className="ha-accent" />
          <line x1="86" y1="128" x2="86" y2="152" className="ha-stroke-ink ha-axis" />
          <line x1="106" y1="128" x2="106" y2="152" className="ha-stroke-ink ha-axis" />
          <circle cx="222" cy="104" r="30" className="ha-soft" />
          <ellipse cx="210" cy="58" rx="9" ry="26" className="ha-soft" />
          <ellipse cx="234" cy="58" rx="9" ry="26" className="ha-soft" />
          <circle cx="212" cy="100" r="3" className="ha-ink" />
          <circle cx="232" cy="100" r="3" className="ha-ink" />
          <text x="160" y="190" textAnchor="middle" className="ha-soft" fontSize="14">
            头 35 · 脚 94：鸡和兔各几只？
          </text>
        </>
      );
    case "chart":
      return (
        <>
          <line x1="50" y1="168" x2="276" y2="168" className="ha-stroke-ink ha-axis" />
          <line x1="50" y1="56" x2="50" y2="168" className="ha-stroke-ink ha-axis" />
          <rect x="72" y="118" width="30" height="50" rx="5" className="ha-blue" />
          <rect x="118" y="92" width="30" height="76" rx="5" className="ha-forest" />
          <rect x="164" y="72" width="30" height="96" rx="5" className="ha-gold" />
          <rect x="210" y="102" width="30" height="66" rx="5" className="ha-accent" />
          <polyline points="87,104 133,78 179,58 225,86" className="ha-stroke-ink ha-hand" />
          <text x="160" y="202" textAnchor="middle" className="ha-soft" fontSize="14">
            直条看多少，折线看变化
          </text>
        </>
      );
    case "tangram":
      return (
        <>
          <rect x="76" y="28" width="168" height="168" className="ha-stroke-ink ha-box" />
          <polygon points="76,28 160,28 160,112 76,112" className="ha-accent" />
          <polygon points="160,28 244,28 160,112" className="ha-gold" />
          <polygon points="76,112 160,112 118,168" className="ha-blue" />
          <polygon points="160,112 244,28 244,112" className="ha-forest" />
          <polygon points="160,112 190,154 130,168" className="ha-gold" />
          <polygon points="118,154 160,168 196,168" className="ha-soft" />
          <text x="160" y="214" textAnchor="middle" className="ha-soft" fontSize="13">
            5 个三角形 + 1 个正方形 + 1 个平行四边形
          </text>
        </>
      );
    case "binary":
      return (
        <>
          {[0, 1, 2, 3].map(i => (
            <g key={i}>
              <rect x={76 + i * 44} y="64" width="36" height="52" rx="9" className="ha-stroke-ink ha-box" />
              <text x={94 + i * 44} y="130" textAnchor="middle" className="ha-soft" fontSize="16">
                {[8, 4, 2, 1][i]}
              </text>
            </g>
          ))}
          {[1, 0, 1, 1].map((bit, i) => (
            <text key={i} x={94 + i * 44} y="102" textAnchor="middle" className="ha-text ha-ink" fontSize="30">
              {bit}
            </text>
          ))}
          <text x="160" y="170" textAnchor="middle" className="ha-soft" fontSize="15">
            8 + 0 + 2 + 1 = 11
          </text>
          <text x="160" y="196" textAnchor="middle" className="ha-soft" fontSize="13">
            只用 0 和 1，满二进一
          </text>
        </>
      );
    case "golden":
      return (
        <>
          <rect x="62" y="44" width="196" height="122" className="ha-stroke-ink ha-box" />
          <line x1="184" y1="44" x2="184" y2="166" className="ha-stroke-ink ha-axis" />
          <line x1="184" y1="120" x2="258" y2="120" className="ha-stroke-ink ha-axis" />
          <rect x="62" y="44" width="122" height="122" className="ha-grade ha-fill-soft" />
          <text x="123" y="108" textAnchor="middle" className="ha-text ha-ink" fontSize="24">
            0.618
          </text>
          <text x="241" y="98" textAnchor="middle" className="ha-soft" fontSize="15">
            黄金比
          </text>
          <text x="160" y="192" textAnchor="middle" className="ha-soft" fontSize="14">
            长段∶全段 = 短段∶长段
          </text>
        </>
      );
    case "measurement":
      return (
        <>
          <path d="M56 136 Q160 166 264 136 L244 166 Q160 184 76 166 Z" className="ha-forest" />
          <line x1="44" y1="136" x2="276" y2="136" className="ha-stroke-ink ha-axis ha-dash" />
          <circle cx="118" cy="118" r="14" className="ha-soft" />
          <circle cx="150" cy="120" r="10" className="ha-soft" />
          <circle cx="204" cy="116" r="13" className="ha-gold" />
          <circle cx="232" cy="120" r="9" className="ha-gold" />
          <line x1="204" y1="103" x2="204" y2="128" className="ha-stroke-ink ha-axis" />
          <line x1="191" y1="116" x2="217" y2="116" className="ha-stroke-ink ha-axis" />
          <text x="160" y="204" textAnchor="middle" className="ha-soft" fontSize="14">
            船沉到同一位置，重量就相等
          </text>
        </>
      );
    case "triangle":
      return (
        <>
          <polygon points="76,166 244,166 158,56" className="ha-stroke-ink ha-box" />
          <path d="M158 56 Q178 68 176 78" className="ha-stroke-ink ha-axis" />
          <path d="M76 166 Q102 166 104 148" className="ha-stroke-ink ha-axis" />
          <path d="M244 166 Q218 166 216 148" className="ha-stroke-ink ha-axis" />
          <text x="160" y="202" textAnchor="middle" className="ha-soft" fontSize="14">
            三个角拼起来正好是 180°
          </text>
        </>
      );
    case "probability":
      return (
        <>
          <rect x="66" y="62" width="88" height="88" rx="16" className="ha-stroke-ink ha-box" />
          <circle cx="90" cy="86" r="7" className="ha-ink" />
          <circle cx="110" cy="106" r="7" className="ha-ink" />
          <circle cx="130" cy="126" r="7" className="ha-ink" />
          <circle cx="220" cy="106" r="42" className="ha-stroke-ink ha-ring" />
          <text x="220" y="118" textAnchor="middle" className="ha-text ha-accent" fontSize="34">
            ½
          </text>
          <text x="160" y="190" textAnchor="middle" className="ha-soft" fontSize="14">
            大量重复试验，发现其中的规律
          </text>
        </>
      );
  }
}
