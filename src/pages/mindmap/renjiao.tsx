/**
 * 知识点思维导图 · 人教版
 * 学习内容：人教版小学数学 1–6 年级 12 册课程目录的「册 → 单元 → 知识点」思维导图，可按册切换、折叠展开与打印。
 * 组件职责：挂载共享思维导图页组件 MindMapPage（edition="renjiao"），为知识点提供直达互动课程的入口。
 */
import { MindMapPage } from "../../components/lesson/MindMapPage";

export default function RenjiaoMindMapPage() {
  return <MindMapPage edition="renjiao" />;
}
