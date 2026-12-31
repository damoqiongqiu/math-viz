/**
 * 期中 / 期末在线试卷 · 苏教版
 * 学习内容：苏教版（2024 年审定）1–6 年级 12 册的期中检测卷（前若干单元）与期末检测卷（全册），共 24 套、每套 32 题 100 分。
 * 组件职责：挂载共享试卷页组件 ExamPaperPage（edition="sujiao"），提供按册选择的入口与在线作答、自动阅卷、逐题解析。
 */
import { ExamPaperPage } from "../../components/lesson/ExamPaperPage";

export default function SujiaoExamPage() {
  return <ExamPaperPage edition="sujiao" />;
}
