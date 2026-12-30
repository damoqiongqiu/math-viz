/**
 * 拔高区 · 算式谜
 * 学习内容：小学数学算式谜互动专题：用逆运算、双条件交叉和数字排列排除法破解未知数字。
 * 页面章节：密码机的三种解锁方式 / 算式密码机 / 三道密码锁 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-058";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-058-0";

export default createContentPage(page, [runBehavior0]);
