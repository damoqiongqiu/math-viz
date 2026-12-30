/**
 * 应用顶部导航组件：在“小学数学全部 / 可视化实验台”等入口之间切换，窄屏时收起为抽屉菜单。
 */
import { useState } from "react";
import { Button, Drawer } from "antd";
import {
  BulbOutlined,
  ExperimentOutlined,
  HomeOutlined,
  MenuOutlined,
  RocketOutlined
} from "@ant-design/icons";

interface AppHeaderProps {
  route: string;
}

const homeDestination = {
  href: "#/",
  label: "小学数学全部",
  route: "/",
  icon: <HomeOutlined aria-hidden="true" />
} as const;

const labDestination = {
  href: "#/lab",
  label: "可视化实验台",
  route: "/lab",
  icon: <ExperimentOutlined aria-hidden="true" />
} as const;

const resourceDestinations = [
  { href: "boost/hub.html", label: "拔高专题", icon: <RocketOutlined aria-hidden="true" /> },
  { href: "games/hub.html", label: "思维训练营", icon: <BulbOutlined aria-hidden="true" /> }
] as const;

export function AppHeader({ route }: AppHeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#/" aria-label="看得见的数学首页">
            <span className="brand-mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>
              <strong>看得见的数学</strong>
              <small>把每个概念动手做出来</small>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="主导航">
            <Button
              href={homeDestination.href}
              type={route === homeDestination.route ? "primary" : "text"}
              icon={homeDestination.icon}
            >
              {homeDestination.label}
            </Button>
            <span className="nav-divider" aria-hidden="true" />
            {resourceDestinations.map(item => (
              <Button key={item.href} type="text" href={item.href} icon={item.icon}>
                {item.label}
              </Button>
            ))}
            <Button
              href={labDestination.href}
              type={route === labDestination.route ? "primary" : "text"}
              icon={labDestination.icon}
            >
              {labDestination.label}
            </Button>
          </nav>

          <Button
            className="mobile-menu-button"
            type="text"
            aria-label="打开导航"
            icon={<MenuOutlined />}
            onClick={() => setDrawerOpen(true)}
          />
        </div>
      </header>

      <Drawer
        title="去哪里学习"
        placement="right"
        size={300}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <nav className="drawer-nav" aria-label="移动端主导航">
          <Button
            href={homeDestination.href}
            type={route === homeDestination.route ? "primary" : "default"}
            icon={homeDestination.icon}
            block
            onClick={() => setDrawerOpen(false)}
          >
            {homeDestination.label}
          </Button>
          {resourceDestinations.map(item => (
            <Button
              key={item.href}
              href={item.href}
              icon={item.icon}
              block
              onClick={() => setDrawerOpen(false)}
            >
              {item.label}
            </Button>
          ))}
          <Button
            href={labDestination.href}
            type={route === labDestination.route ? "primary" : "default"}
            icon={labDestination.icon}
            block
            onClick={() => setDrawerOpen(false)}
          >
            {labDestination.label}
          </Button>
        </nav>
      </Drawer>
    </>
  );
}
