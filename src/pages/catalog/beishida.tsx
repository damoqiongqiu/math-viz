/**
 * 北师大版课程目录页（beishida/catalog.html）。
 * 学习内容：北师大版 1–6 年级 12 册 110 个知识点目录，支持按年级、册次、单元浏览与搜索。
 * 组件职责：挂载共享课程目录页组件 CourseCatalogPage（edition="beishida"），提供搜索、继续上次学习、年级思维导图与版本切换入口。
 */
import { CourseCatalogPage } from "../../components/lesson/CourseCatalogPage";

export default function BeishidaCatalogPage() {
  return <CourseCatalogPage edition="beishida" />;
}
