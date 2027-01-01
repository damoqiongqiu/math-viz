/**
 * 青岛版（五四制）在线试卷页（qingdao54/exam.html）。
 * 学习内容：青岛版（五四制） 1–5 年级 10 册单元测试卷与期中/期末检测卷，支持在线作答与自动阅卷。
 * 组件职责：挂载共享试卷页组件 ExamPaperPage（edition="qingdao54"），支持在线作答、自动阅卷与逐题解析。
 */
import { ExamPaperPage } from "../../components/lesson/ExamPaperPage";

export default function Qingdao54ExamPage() {
  return <ExamPaperPage edition="qingdao54" />;
}
