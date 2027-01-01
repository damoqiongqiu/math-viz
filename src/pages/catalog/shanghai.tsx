/**
 * 独立课程目录 · 沪教版
 * 学习内容：沪教版（五四制 2024 新教材）1–5 年级 10 册互动课程目录，按年级、册次、单元浏览全部知识点。
 * 组件职责：挂载共享课程目录页组件 CourseCatalogPage（edition="shanghai"），提供搜索、继续上次学习与版本切换入口。
 */
import { CourseCatalogPage } from "../../components/lesson/CourseCatalogPage";

export default function ShanghaiCatalogPage() {
  return <CourseCatalogPage edition="shanghai" />;
}
