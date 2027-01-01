/**
 * 青岛版课程目录页（qingdao/catalog.html）。
 * 学习内容：青岛版（六三制）1–6 年级 12 册 111 个知识点目录，支持按年级、册次、单元浏览与搜索。
 * 组件职责：挂载共享课程目录页组件 CourseCatalogPage（edition="qingdao"），提供搜索、继续上次学习、年级思维导图与版本切换入口。
 */
import { CourseCatalogPage } from "../../components/lesson/CourseCatalogPage";

export default function QingdaoCatalogPage() {
  return <CourseCatalogPage edition="qingdao" />;
}
