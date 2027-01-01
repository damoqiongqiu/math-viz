/**
 * 知识点思维导图 · 北京版
 * 学习内容：北京版（2024 新教材）小学数学 1–6 年级 12 册课程目录的「册 → 单元 → 知识点」思维导图。
 * 组件职责：挂载共享思维导图页组件 MindMapPage（edition="beijing"），为知识点提供直达互动课程的入口。
 */
import { MindMapPage } from "../../components/lesson/MindMapPage";

export default function BeijingMindMapPage() {
  return <MindMapPage edition="beijing" />;
}
