/**
 * 北师大版知识点思维导图页（beishida/mindmap.html）。
 * 学习内容：北师大版 1–6 年级 12 册 110 个知识点的单元思维导图与目录大纲。
 * 组件职责：挂载共享思维导图页组件 MindMapPage（edition="beishida"），为知识点提供直达互动课程的入口。
 */
import { MindMapPage } from "../../components/lesson/MindMapPage";

export default function BeishidaMindMapPage() {
  return <MindMapPage edition="beishida" />;
}
