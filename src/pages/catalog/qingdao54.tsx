/**
 * 青岛版（五四制）课程目录页（qingdao54/catalog.html）。
 * 学习内容：青岛版（五四制） 1–5 年级 10 册 94 个知识点目录，支持按年级、册次、单元浏览与搜索。
 * 组件职责：挂载共享课程目录页组件 CourseCatalogPage（edition="qingdao54"），提供搜索、继续上次学习、年级思维导图与版本切换入口。
 */
import { CourseCatalogPage } from "../../components/lesson/CourseCatalogPage";

export default function Qingdao54CatalogPage() {
  return <CourseCatalogPage edition="qingdao54" />;
}
