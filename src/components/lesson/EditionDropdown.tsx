/**
 * 教材版本下拉选择（目录页 / 试卷页 / 思维导图页共用）：
 * 触发按钮显示当前版本，展开菜单列出全部版本（当前项勾选 + 「当前」标记），
 * 支持点击外部 / Esc 收起、ArrowDown 展开、展开后焦点落在当前项；样式在 EditionDropdown.css，
 * 各页面通过 CSS 变量（--edition-*）适配自己的深浅主题色板。
 */
import { useEffect, useRef, useState } from "react";
import { CheckOutlined, DownOutlined } from "@ant-design/icons";
import { EDITIONS, getEditionMeta } from "../../data/edition-meta";
import type { Edition } from "../../data/edition-meta";
import "./EditionDropdown.css";

export interface EditionDropdownProps {
  readonly edition: Edition;
  /** 页面级类名前缀，例如 cd-edition / exam-edition / mm-edition。 */
  readonly prefix: string;
  /** 目标页面链接生成器：如 (id) => `../${id}/catalog.html`。 */
  readonly hrefFor: (edition: Edition) => string;
  readonly ariaLabel?: string;
}

export function EditionDropdown({ edition, prefix, hrefFor, ariaLabel = "切换教材版本" }: EditionDropdownProps) {
  const meta = getEditionMeta(edition);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    menuRef.current?.querySelector<HTMLAnchorElement>("a.is-current")?.focus();
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={`${prefix}-switch edition-dropdown`} ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        className={`${prefix}-button edition-dropdown-button${open ? " is-open" : ""}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${prefix}-menu`}
        onClick={() => setOpen(current => !current)}
        onKeyDown={event => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className={`${prefix}-label edition-dropdown-label`}>教材版本</span>
        <strong className={`${prefix}-current edition-dropdown-current`}>{meta.label}</strong>
        <DownOutlined className={`${prefix}-caret edition-dropdown-caret`} aria-hidden="true" />
      </button>
      {open ? (
        <div
          className={`${prefix}-menu edition-dropdown-menu`}
          id={`${prefix}-menu`}
          role="menu"
          aria-label={ariaLabel}
          ref={menuRef}
        >
          {EDITIONS.map(item => (
            <a
              key={item.id}
              role="menuitem"
              href={hrefFor(item.id)}
              className={item.id === edition ? "is-current" : ""}
              aria-current={item.id === edition ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <span className={`${prefix}-check edition-dropdown-check`} aria-hidden="true">
                {item.id === edition ? <CheckOutlined /> : null}
              </span>
              <span className={`${prefix}-name edition-dropdown-name`}>{item.label}</span>
              {item.id === edition ? <em className="edition-dropdown-current-tag">当前</em> : null}
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
