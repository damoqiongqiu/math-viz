/** 单元综合练习：每个课程详情页在数学小史之后追加 6 屏练习（基础 3 屏、变式 2 屏、综合 1 屏），每屏 6 题。 */

export interface PracticeQuestion {
  /** fill：键盘作答；choice：点选选项。 */
  readonly kind: "fill" | "choice";
  readonly prompt: string;
  /** 题目前的直观图示（纯文本，如圆点、符号序列、简短算式表）。 */
  readonly visual?: string;
  /** choice 题的选项（已随机排序）。 */
  readonly choices?: readonly string[];
  /** choice 题的正确选项文本。 */
  readonly answer?: string;
  /** fill 题可接受的答案列表（支持等价分数、数值容差）。 */
  readonly answers?: readonly string[];
  readonly inputMode?: "numeric" | "decimal" | "text";
  readonly hint?: string;
  readonly explain: string;
}

export interface PracticeScreen {
  readonly title: string;
  readonly intro: string;
  readonly questions: readonly PracticeQuestion[];
}

export interface UnitPractice {
  readonly screens: readonly PracticeScreen[];
}

export interface PracticeData {
  readonly screens: readonly PracticeScreen[];
}
