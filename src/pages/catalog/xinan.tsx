/**
 * 西南大学版课程目录页（xinan/catalog.html）。
 * 学习内容：西南大学版 1–6 年级 12 册 90 个知识点目录，支持按年级、册次、单元浏览与搜索。
 * 组件职责：挂载共享课程目录页组件 CourseCatalogPage（edition="xinan"），提供搜索、继续上次学习、年级思维导图与版本切换入口。
 */
import { CourseCatalogPage } from "../../components/lesson/CourseCatalogPage";

export default function XinanCatalogPage() {
  return <CourseCatalogPage edition="xinan" />;
}
