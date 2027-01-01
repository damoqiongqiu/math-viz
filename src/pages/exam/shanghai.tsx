/**
 * 期中 / 期末在线试卷 · 沪教版
 * 学习内容：沪教版（五四制 2024 新教材）1–5 年级 10 册单元测试卷（69 套，每套 20 题 100 分）与期中、期末在线检测卷（20 套，每套 32 题 100 分）。
 * 组件职责：挂载共享试卷页组件 ExamPaperPage（edition="shanghai"），支持在线作答、自动阅卷与逐题解析。
 */
import { ExamPaperPage } from "../../components/lesson/ExamPaperPage";

export default function ShanghaiExamPage() {
  return <ExamPaperPage edition="shanghai" />;
}
