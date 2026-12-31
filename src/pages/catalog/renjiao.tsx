/**
 * 独立课程目录 · 人教版
 * 学习内容：人教版 1–6 年级 12 册全部知识点目录（年级 → 册次 → 单元），支持搜索、年级筛选、继续上次学习与版本切换。
 * 组件职责：挂载共享课程目录页组件 CourseCatalogPage（edition="renjiao"），作为课程详情页【返回目录】的落地页。
 */
import { CourseCatalogPage } from "../../components/lesson/CourseCatalogPage";

export default function RenjiaoCatalogPage() {
  return <CourseCatalogPage edition="renjiao" />;
}
