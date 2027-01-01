/**
 * 冀教版课程目录页（jijiao/catalog.html）。
 * 学习内容：冀教版 1–6 年级 12 册 81 个知识点目录，支持按年级、册次、单元浏览与搜索。
 * 组件职责：挂载共享课程目录页组件 CourseCatalogPage（edition="jijiao"），提供搜索、继续上次学习、年级思维导图与版本切换入口。
 */
import { CourseCatalogPage } from "../../components/lesson/CourseCatalogPage";

export default function JijiaoCatalogPage() {
  return <CourseCatalogPage edition="jijiao" />;
}
