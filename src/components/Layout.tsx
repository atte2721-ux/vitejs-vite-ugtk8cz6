import { type ReactNode } from "react";
import { NavLink, useLocation, Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useI18n } from "../context/I18nContext";
import { getProfile } from "../lib/store";
import "./Layout.css";

const NAV_ITEMS = [
  { to: "/", icon: "🏠", key: "nav.home", section: "main" },
  { to: "/resume", icon: "📄", key: "nav.resume", section: "main" },
  { to: "/cover-letter", icon: "✉️", key: "nav.cover", section: "main" },
  { to: "/jobs", icon: "💼", key: "nav.jobs", section: "main" },
  { to: "/interview", icon: "🎤", key: "nav.interview", section: "main" },
  { to: "/skills", icon: "📊", key: "nav.skills", section: "main" },
  { to: "/learning", icon: "📚", key: "nav.learning", section: "resources" },
  { to: "/saved", icon: "💾", key: "nav.saved", section: "resources" },
  { to: "/profile", icon: "👤", key: "nav.profile", section: "account" },
  { to: "/settings", icon: "⚙️", key: "nav.settings", section: "account" },
  { to: "/about", icon: "ℹ️", key: "nav.about", section: "account" },
  { to: "/contact", icon: "💬", key: "nav.contact", section: "account" },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useI18n();
  const location = useLocation();
  const currentNav = NAV_ITEMS.find(n => n.to === location.pathname);
  const pageTitle = currentNav ? t(currentNav.key) : "CareerLaunch AI";
  const profile = getProfile();
  const initials = (profile.full_name || "Guest User").split(/\s+/).filter(Boolean).slice(0, 2).map((s: string) => s[0]?.toUpperCase()).join("") || "G";
  const mainItems = NAV_ITEMS.filter(n => n.section === "main");
  const resourceItems = NAV_ITEMS.filter(n => n.section === "resources");
  const accountItems = NAV_ITEMS.filter(n => n.section === "account");
  const renderNav = (items: typeof NAV_ITEMS) => items.map(item => (
    <NavLink key={item.to} to={item.to} end={item.to === "/"} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
      <span className="nav-icon">{item.icon}</span><span>{t(item.key)}</span>
    </NavLink>
  ));
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">CL</div>
          <div><div className="brand-name">CareerLaunch</div><div className="brand-sub">AI Career Toolkit</div></div>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section">Tools</div>{renderNav(mainItems)}
          <div className="nav-section">Resources</div>{renderNav(resourceItems)}
          <div className="nav-section">Account</div>{renderNav(accountItems)}
        </nav>
        <div className="sidebar-footer">
          <Link to="/privacy">Privacy</Link><span className="dot">·</span>
          <Link to="/terms">Terms</Link><span className="dot">·</span>
          <Link to="/about">About</Link>
          <div className="sidebar-version">v1.0.0</div>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-title">{pageTitle}</span>
          </div>
          <div className="topbar-right">
            <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">{theme === "light" ? "🌙" : "☀️"}</button>
            <NavLink to="/profile" className="user-chip">
              <div className="user-avatar">{initials}</div>
              <span className="user-name">{profile.full_name === "Guest User" ? "Guest" : profile.full_name.split(" ")[0]}</span>
            </NavLink>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
