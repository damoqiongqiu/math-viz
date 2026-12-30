/**
 * 应用顶部导航组件：在“学习目录 / 实验台”等入口之间切换，窄屏时收起为抽屉菜单。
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

const destinations = [
  { href: "#/", label: "学习目录", route: "/", icon: <HomeOutlined aria-hidden="true" /> },
  { href: "#/lab", label: "可视化实验台", route: "/lab", icon: <ExperimentOutlined aria-hidden="true" /> }
];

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
            {destinations.map(item => (
              <Button
                key={item.route}
                href={item.href}
                type={route === item.route ? "primary" : "text"}
                icon={item.icon}
              >
                {item.label}
              </Button>
            ))}
            <span className="nav-divider" aria-hidden="true" />
            <Button type="text" href="boost/hub.html" icon={<RocketOutlined aria-hidden="true" />}>
              拔高专题
            </Button>
            <Button type="text" href="games/hub.html" icon={<BulbOutlined aria-hidden="true" />}>
              思维训练营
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
          {destinations.map(item => (
            <Button
              key={item.route}
              href={item.href}
              type={route === item.route ? "primary" : "default"}
              icon={item.icon}
              block
              onClick={() => setDrawerOpen(false)}
            >
              {item.label}
            </Button>
          ))}
          <Button href="boost/hub.html" icon={<RocketOutlined aria-hidden="true" />} block onClick={() => setDrawerOpen(false)}>
            拔高专题
          </Button>
          <Button href="games/hub.html" icon={<BulbOutlined aria-hidden="true" />} block onClick={() => setDrawerOpen(false)}>
            思维训练营
          </Button>
        </nav>
      </Drawer>
    </>
  );
}
