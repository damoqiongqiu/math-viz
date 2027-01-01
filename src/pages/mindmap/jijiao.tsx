/**
 * 冀教版知识点思维导图页（jijiao/mindmap.html）。
 * 学习内容：冀教版 1–6 年级 12 册 82 个知识点的单元思维导图与目录大纲。
 * 组件职责：挂载共享思维导图页组件 MindMapPage（edition="jijiao"），为知识点提供直达互动课程的入口。
 */
import { MindMapPage } from "../../components/lesson/MindMapPage";

export default function JijiaoMindMapPage() {
  return <MindMapPage edition="jijiao" />;
}
