/**
 * 拔高区 · 巧求面积
 * 学习内容：巧求面积互动专题：割补法、平移等积、组合图形加减，用剪拼把不规则图形变成会算的长方形。
 * 页面章节：剪下来，补过去 / 拨动滑块，把面积拼成长方形 / 三道面积题，逐级加难
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-044";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-044-0";

export default createContentPage(page, [runBehavior0]);
