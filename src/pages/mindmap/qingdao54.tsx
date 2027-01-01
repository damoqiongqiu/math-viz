/**
 * 青岛版（五四制）知识点思维导图页（qingdao54/mindmap.html）。
 * 学习内容：青岛版（五四制） 1–5 年级 10 册 94 个知识点的单元思维导图与目录大纲。
 * 组件职责：挂载共享思维导图页组件 MindMapPage（edition="qingdao54"），为知识点提供直达互动课程的入口。
 */
import { MindMapPage } from "../../components/lesson/MindMapPage";

export default function Qingdao54MindMapPage() {
  return <MindMapPage edition="qingdao54" />;
}
