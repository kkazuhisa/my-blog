"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "トップ" },
  { href: "/posts", label: "記事一覧" },
  { href: "/about", label: "このサイトについて" },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // ページ遷移したら自動でメニューを閉じる
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="site-logo">
          My Notion Blog
        </Link>

        {/* PC用ナビゲーション */}
        <nav className="site-nav" aria-label="メインナビゲーション">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="site-nav-link">
              {item.label}
            </Link>
          ))}
        </nav>

        {/* スマホ用ハンバーガーボタン */}
        <button type="button" className={`hamburger-btn ${isOpen ? "is-open" : ""}`} onClick={() => setIsOpen((prev) => !prev)} aria-expanded={isOpen} aria-controls="mobile-nav" aria-label={isOpen ? "メニューを閉じる" : "メニューを開く"}>
          <span className="hamburger-line" />
          <span className="hamburger-line" />
          <span className="hamburger-line" />
        </button>
      </div>

      {/* スマホ用ドロップダウンメニュー */}
      {isOpen && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="スマホナビゲーション">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className={`mobile-nav-link ${pathname === item.href ? "is-active" : ""}`} onClick={() => setIsOpen(false)}>
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
