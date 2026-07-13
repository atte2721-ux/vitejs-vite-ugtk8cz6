import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useI18n, type Lang } from "../context/I18nContext";
import { useToast } from "../context/ToastContext";
import { Button, Select, Badge } from "../components/ui";
import "./Account.css";

type Settings = {
  notifications: { email: boolean; jobAlerts: boolean; weeklyDigest: boolean };
  privacy: { profileVisible: boolean; shareScores: boolean; analytics: boolean };
  premium: boolean;
};

const DEFAULT_SETTINGS: Settings = {
  notifications: { email: true, jobAlerts: true, weeklyDigest: false },
  privacy: { profileVisible: true, shareScores: false, analytics: true },
  premium: false,
};

const LANGS: { value: Lang; label: string }[] = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "hi", label: "हिन्दी" },
];

const APP_VERSION = "1.0.0";

function loadSettings(): Settings {
  try { const raw = localStorage.getItem("cl-settings"); if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }; } catch {}
  return DEFAULT_SETTINGS;
}
function saveSettings(s: Settings) { localStorage.setItem("cl-settings", JSON.stringify(s)); }

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { lang, setLang } = useI18n();
  const { notify } = useToast();
  const [settings, setSettings] = useState<Settings>(() => loadSettings());

  useEffect(() => { saveSettings(settings); }, [settings]);

  const updateNotif = (key: keyof Settings["notifications"], value: boolean) => {
    setSettings(prev => ({ ...prev, notifications: { ...prev.notifications, [key]: value } }));
  };
  const updatePrivacy = (key: keyof Settings["privacy"], value: boolean) => {
    setSettings(prev => ({ ...prev, privacy: { ...prev.privacy, [key]: value } }));
  };
  const togglePremium = () => {
    setSettings(prev => ({ ...prev, premium: !prev.premium }));
    notify(settings.premium ? "Premium disabled" : "🎉 Premium enabled! Enjoy all features.", settings.premium ? "info" : "success");
  };

  const clearData = () => {
    if (!confirm("This will permanently delete ALL your data (resumes, cover letters, jobs, applications, test scores, interview sessions, profile, and settings). This cannot be undone. Continue?")) return;
    const keys = Object.keys(localStorage).filter(k => k.startsWith("cl-"));
    keys.forEach(k => localStorage.removeItem(k));
    notify("All data cleared. Reloading…", "info");
    setTimeout(() => window.location.reload(), 1200);
  };

  return (
    <div className="settings-page">
      <div className="page-head">
        <h1>Settings</h1>
        <p>Customize your experience and manage your data.</p>
      </div>

      <section className="settings-section">
        <h3>Appearance</h3>
        <div className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">Theme</span>
            <span className="settings-row-desc">Switch between light and dark mode</span>
          </div>
          <div className="settings-theme-toggle">
            <button className={`settings-theme-btn ${theme === "light" ? "active" : ""}`} onClick={() => setTheme("light")}>☀️ Light</button>
            <button className={`settings-theme-btn ${theme === "dark" ? "active" : ""}`} onClick={() => setTheme("dark")}>🌙 Dark</button>
          </div>
        </div>
        <div className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">Language</span>
            <span className="settings-row-desc">Choose your preferred language</span>
          </div>
          <Select value={lang} onChange={e => setLang(e.target.value as Lang)} className="settings-select">
            {LANGS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </Select>
        </div>
      </section>

      <section className="settings-section">
        <h3>Notifications</h3>
        <div className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">Email Notifications</span>
            <span className="settings-row-desc">Receive emails about your account</span>
          </div>
          <Toggle checked={settings.notifications.email} onChange={v => updateNotif("email", v)} />
        </div>
        <div className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">Job Alerts</span>
            <span className="settings-row-desc">Get notified about new job matches</span>
          </div>
          <Toggle checked={settings.notifications.jobAlerts} onChange={v => updateNotif("jobAlerts", v)} />
        </div>
        <div className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">Weekly Digest</span>
            <span className="settings-row-desc">A weekly summary of your activity</span>
          </div>
          <Toggle checked={settings.notifications.weeklyDigest} onChange={v => updateNotif("weeklyDigest", v)} />
        </div>
      </section>

      <section className="settings-section">
        <h3>Privacy</h3>
        <div className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">Profile Visible</span>
            <span className="settings-row-desc">Allow others to view your profile</span>
          </div>
          <Toggle checked={settings.privacy.profileVisible} onChange={v => updatePrivacy("profileVisible", v)} />
        </div>
        <div className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">Share Test Scores</span>
            <span className="settings-row-desc">Display your scores publicly</span>
          </div>
          <Toggle checked={settings.privacy.shareScores} onChange={v => updatePrivacy("shareScores", v)} />
        </div>
        <div className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">Usage Analytics</span>
            <span className="settings-row-desc">Help improve the app with anonymous analytics</span>
          </div>
          <Toggle checked={settings.privacy.analytics} onChange={v => updatePrivacy("analytics", v)} />
        </div>
      </section>

      <section className="settings-section">
        <h3>Subscription</h3>
        <div className="settings-row">
          <div className="settings-row-info">
            <span className="settings-row-label">Premium Membership</span>
            <span className="settings-row-desc">Unlock unlimited AI generations and advanced features</span>
          </div>
          <div className="settings-premium">
            <Badge variant={settings.premium ? "accent" : "default"}>{settings.premium ? "Active" : "Free"}</Badge>
            <Button size="sm" variant={settings.premium ? "secondary" : "primary"} onClick={togglePremium}>{settings.premium ? "Disable" : "Enable Premium"}</Button>
          </div>
        </div>
      </section>

      <section className="settings-section settings-danger">
        <h3>Data Storage</h3>
        <p className="settings-section-desc">All your data is stored locally in your browser. Clearing it will permanently remove everything.</p>
        <Button variant="danger" onClick={clearData}>🗑️ Clear All Data</Button>
      </section>

      <section className="settings-section">
        <h3>About & Legal</h3>
        <div className="settings-links">
          <Link to="/about"><Button variant="ghost">ℹ️ About App</Button></Link>
          <Link to="/privacy"><Button variant="ghost">🔒 Privacy Policy</Button></Link>
          <Link to="/terms"><Button variant="ghost">📋 Terms of Service</Button></Link>
          <Link to="/contact"><Button variant="ghost">💬 Contact Support</Button></Link>
        </div>
        <div className="settings-version">App Version {APP_VERSION}</div>
      </section>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className={`toggle ${checked ? "on" : ""}`} onClick={() => onChange(!checked)} role="switch" aria-checked={checked}>
      <span className="toggle-knob" />
    </button>
  );
}

export default SettingsPage;
