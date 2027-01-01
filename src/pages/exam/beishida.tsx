/**
 * 北师大版在线试卷页（beishida/exam.html）。
 * 学习内容：北师大版 1–6 年级 12 册单元测试卷与期中/期末检测卷，支持在线作答与自动阅卷。
 * 组件职责：挂载共享试卷页组件 ExamPaperPage（edition="beishida"），支持在线作答、自动阅卷与逐题解析。
 */
import { ExamPaperPage } from "../../components/lesson/ExamPaperPage";

export default function BeishidaExamPage() {
  return <ExamPaperPage edition="beishida" />;
}
