/**
 * 拔高区 · 包含与排除
 * 学习内容：包含与排除互动专题：两集合、三集合与补集计算。
 * 页面章节：重复几次，就校正几次 / 调整集合规模与交叉数 / 三道集合校验
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-003";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-003-0";

export default createContentPage(page, [runBehavior0]);
