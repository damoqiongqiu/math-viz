/**
 * 西南大学版知识点思维导图页（xinan/mindmap.html）。
 * 学习内容：西南大学版 1–6 年级 12 册 90 个知识点的单元思维导图与目录大纲。
 * 组件职责：挂载共享思维导图页组件 MindMapPage（edition="xinan"），为知识点提供直达互动课程的入口。
 */
import { MindMapPage } from "../../components/lesson/MindMapPage";

export default function XinanMindMapPage() {
  return <MindMapPage edition="xinan" />;
}
