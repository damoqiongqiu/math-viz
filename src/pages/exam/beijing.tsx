/**
 * 期中 / 期末在线试卷 · 北京版
 * 学习内容：北京版（2024 新教材）1–6 年级 12 册单元测试卷（96 套，每套 20 题 100 分）与期中、期末在线检测卷（24 套，每套 32 题 100 分）。
 * 组件职责：挂载共享试卷页组件 ExamPaperPage（edition="beijing"），支持在线作答、自动阅卷与逐题解析。
 */
import { ExamPaperPage } from "../../components/lesson/ExamPaperPage";

export default function BeijingExamPage() {
  return <ExamPaperPage edition="beijing" />;
}
