/**
 * 应用顶部导航组件：提供「小学数学」教材版本下拉菜单（人教版 / 苏教版）与拔高专题、思维训练营、可视化实验台入口；
 * 右上角提供 dark / light 主题切换开关（默认 dark），窄屏时主导航收起为抽屉菜单，开关仍留在导航条右上角。
 */
import { useEffect, useRef, useState } from "react";
import { Button, Drawer, Dropdown } from "antd";
import {
  BulbOutlined,
  CheckOutlined,
  DownOutlined,
  ExperimentOutlined,
  HomeOutlined,
  MenuOutlined,
  MoonOutlined,
  RocketOutlined,
  SunOutlined
} from "@ant-design/icons";
import { EDITIONS, editionFromRoute, getEditionMeta } from "../data/catalog";
import { APP_VERSION, formatVersion } from "../app-version";
import { useTheme } from "./ThemeProvider";

interface AppHeaderProps {
  readonly route: string;
}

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

const EDITION_NOTES: Readonly<Record<string, string>> = {
  renjiao: "人民教育出版社 · 12 册",
  sujiao: "江苏凤凰教育出版社 · 12 册",
  beijing: "北京出版社 · 1–6 年级（12 册）",
  shanghai: "上海教育出版社 · 五四制 · 1–5 年级（10 册）",
  beishida: "北京师范大学出版社 · 1–6 年级（12 册）",
  qingdao: "青岛出版社 · 六三制 · 1–6 年级（12 册）",
  qingdao54: "青岛出版社 · 五四学制 · 1–5 年级（10 册）",
  xinan: "西南大学出版社 · 1–6 年级（12 册）",
  jijiao: "河北教育出版社 · 1–6 年级（12 册）"
};

export function AppHeader({ route }: AppHeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editionMenuOpen, setEditionMenuOpen] = useState(false);
  const [editionMenuAutoFocus, setEditionMenuAutoFocus] = useState(false);
  const editionButtonRef = useRef<HTMLButtonElement>(null);
  const { mode, toggle } = useTheme();
  const dark = mode === "dark";
  const edition = editionFromRoute(route);
  const editionMeta = getEditionMeta(edition);
  const mathActive = route === "/" || route === "/sujiao" || route === "/beijing" || route === "/shanghai" || route === "/beishida" || route === "/qingdao" || route === "/qingdao54" || route === "/xinan" || route === "/jijiao";
  const themeLabel = dark ? "当前为深色模式，点击切换为浅色模式" : "当前为浅色模式，点击切换为深色模式";

  // 路由变化（切换教材版本 / 进入其它页面）后收起版本菜单
  useEffect(() => {
    setEditionMenuOpen(false);
    setEditionMenuAutoFocus(false);
  }, [route]);

  // 菜单展开时允许按 Escape 关闭并把焦点还给按钮
  useEffect(() => {
    if (!editionMenuOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEditionMenuOpen(false);
        setEditionMenuAutoFocus(false);
        editionButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editionMenuOpen]);

  const closeEditionMenu = () => {
    setEditionMenuOpen(false);
    setEditionMenuAutoFocus(false);
  };

  const handleEditionButtonKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setEditionMenuAutoFocus(true);
      setEditionMenuOpen(true);
    } else if (event.key === "Escape") {
      closeEditionMenu();
    }
  };

  const editionMenu = {
    selectable: true,
    selectedKeys: [edition],
    onClick: closeEditionMenu,
    items: EDITIONS.map(item => ({
      key: item.id,
      label: (
        <a
          href={item.hash}
          className={`edition-menu-link${item.id === edition ? " is-current" : ""}`}
          aria-current={item.id === edition ? "true" : undefined}
          onClick={() => {
            setDrawerOpen(false);
            closeEditionMenu();
          }}
        >
          <span className="edition-menu-check" aria-hidden="true">
            {item.id === edition ? <CheckOutlined /> : null}
          </span>
          <span className="edition-menu-text">
            <strong>{item.label}</strong>
            <small>{EDITION_NOTES[item.id] ?? "小学数学教材"}</small>
          </span>
          {item.id === edition ? <em className="edition-menu-current">当前</em> : null}
        </a>
      )
    }))
  };

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href={editionMeta.hash} aria-label="看得见的数学首页">
            <span className="brand-mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="brand-text">
              <span className="brand-title">
                <strong>看得见的数学</strong>
                <span
                  className="brand-version"
                  title={`当前版本 ${formatVersion(APP_VERSION)}`}
                  aria-label={`当前版本 ${formatVersion(APP_VERSION)}`}
                >
                  {formatVersion(APP_VERSION)}
                </span>
              </span>
              <small>把每个概念动手做出来</small>
            </span>
          </a>

          <div className="header-end">
            <nav className="desktop-nav" aria-label="主导航">
              <Dropdown
                menu={editionMenu}
                open={editionMenuOpen}
                onOpenChange={open => {
                  setEditionMenuOpen(open);
                  if (!open) setEditionMenuAutoFocus(false);
                }}
                trigger={["hover", "click"]}
                placement="bottomLeft"
                mouseEnterDelay={0.08}
                mouseLeaveDelay={0.16}
                autoFocus={editionMenuAutoFocus}
              >
                <Button
                  ref={editionButtonRef}
                  type={mathActive ? "primary" : "text"}
                  icon={<HomeOutlined aria-hidden="true" />}
                  className={`edition-nav-button${editionMenuOpen ? " is-open" : ""}`}
                  aria-haspopup="menu"
                  aria-expanded={editionMenuOpen}
                  aria-label={`小学数学教材版本：当前 ${editionMeta.label}，点击切换`}
                  title={`当前教材版本：${editionMeta.label}`}
                  onKeyDown={handleEditionButtonKeyDown}
                >
                  <span className="edition-nav-text">小学数学</span>
                  <span className="edition-nav-current">{editionMeta.label}</span>
                  <DownOutlined className="nav-caret" aria-hidden="true" />
                </Button>
              </Dropdown>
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

            <button
              type="button"
              className="theme-toggle"
              role="switch"
              aria-checked={dark}
              aria-label={themeLabel}
              title={themeLabel}
              onClick={toggle}
            >
              {/* 圆形按钮：太阳 / 月亮图标旋转缩放互相变换，替代左右双图标滑块以节省顶部导航空间 */}
              <span className="theme-toggle-orb" aria-hidden="true">
                <SunOutlined className="theme-toggle-icon theme-toggle-sun" />
                <MoonOutlined className="theme-toggle-icon theme-toggle-moon" />
              </span>
            </button>

            <Button
              className="mobile-menu-button"
              type="text"
              aria-label="打开导航"
              icon={<MenuOutlined />}
              onClick={() => setDrawerOpen(true)}
            />
          </div>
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
          <div className="drawer-nav-group">
            <span className="drawer-nav-label">小学数学</span>
            <div className="drawer-edition-grid">
              {EDITIONS.map(item => (
                <Button
                  key={item.id}
                  href={item.hash}
                  type={edition === item.id ? "primary" : "default"}
                  block
                  onClick={() => setDrawerOpen(false)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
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
