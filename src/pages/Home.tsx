import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../context/I18nContext";
import { getProfile, getResumes, getCoverLetters, getSavedJobs, getJobApplications, getTestResults, getInterviewResults } from "../lib/store";
import { Button, Badge } from "../components/ui";
import "./Home.css";

type QuickAction = { to: string; icon: string; titleKey: string; descKey: string; color: string; };

const QUICK_ACTIONS: QuickAction[] = [
  { to: "/resume", icon: "📄", titleKey: "nav.resume", descKey: "Build a polished, ATS-friendly resume", color: "primary" },
  { to: "/cover-letter", icon: "✉️", titleKey: "nav.cover", descKey: "Generate tailored cover letters in seconds", color: "accent" },
  { to: "/jobs", icon: "💼", titleKey: "nav.jobs", descKey: "Search openings and track applications", color: "success" },
  { to: "/interview", icon: "🎤", titleKey: "nav.interview", descKey: "Practice with AI feedback", color: "primary" },
  { to: "/skills", icon: "🎯", titleKey: "nav.skills", descKey: "Test your knowledge and earn badges", color: "warning" },
  { to: "/learning", icon: "📚", titleKey: "nav.learning", descKey: "Read career guides and tips", color: "accent" },
];

type ActivityItem = { id: string; icon: string; label: string; time: string; };

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function HomePage() {
  const { t } = useI18n();
  const profile = useMemo(() => getProfile(), []);
  const stats = useMemo(() => ({
    resumes: getResumes().length,
    coverLetters: getCoverLetters().length,
    savedJobs: getSavedJobs().length,
    applications: getJobApplications().length,
    tests: getTestResults().length,
    interviews: getInterviewResults().length,
  }), []);

  const activity = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = [];
    getResumes().slice(0, 3).forEach(r => items.push({ id: r.id, icon: "📄", label: `Resume "${r.title}" updated`, time: r.updated_at }));
    getCoverLetters().slice(0, 3).forEach(c => items.push({ id: c.id, icon: "✉️", label: `Cover letter "${c.title}" saved`, time: c.updated_at }));
    getSavedJobs().slice(0, 3).forEach(j => items.push({ id: j.id, icon: "💼", label: `Saved job: ${j.title}`, time: j.created_at }));
    getJobApplications().slice(0, 3).forEach(a => items.push({ id: a.id, icon: "📝", label: `Applied to ${a.job_title}`, time: a.updated_at }));
    getTestResults().slice(0, 3).forEach(r => items.push({ id: r.id, icon: "🎯", label: `Completed ${r.category} test`, time: r.created_at }));
    getInterviewResults().slice(0, 3).forEach(r => items.push({ id: r.id, icon: "🎤", label: `Interview practice: ${r.category}`, time: r.created_at }));
    return items.sort((a, b) => b.time.localeCompare(a.time)).slice(0, 8);
  }, []);

  const statCards = [
    { label: "Resumes", value: stats.resumes, icon: "📄", color: "primary" as const },
    { label: "Cover Letters", value: stats.coverLetters, icon: "✉️", color: "accent" as const },
    { label: "Saved Jobs", value: stats.savedJobs, icon: "💼", color: "success" as const },
    { label: "Applications", value: stats.applications, icon: "📝", color: "warning" as const },
    { label: "Test Scores", value: stats.tests, icon: "🎯", color: "primary" as const },
    { label: "Interviews", value: stats.interviews, icon: "🎤", color: "accent" as const },
  ];

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <Badge variant="primary">AI-Powered Career Toolkit</Badge>
          <h1>{t("home.welcome")}, {profile.full_name.split(" ")[0] || "there"}!</h1>
          <p>{t("home.tagline")}. Build resumes, write cover letters, search jobs, practice interviews, and test your skills — all in one place.</p>
          <div className="home-hero-actions">
            <Link to="/resume"><Button size="lg">📄 {t("nav.resume")}</Button></Link>
            <Link to="/jobs"><Button size="lg" variant="secondary">💼 {t("nav.jobs")}</Button></Link>
          </div>
        </div>
        <div className="home-hero-art" aria-hidden="true">
          <div className="hero-blob hero-blob-1" />
          <div className="hero-blob hero-blob-2" />
          <div className="hero-blob hero-blob-3" />
          <span className="hero-emoji hero-emoji-1">📄</span>
          <span className="hero-emoji hero-emoji-2">💼</span>
          <span className="hero-emoji hero-emoji-3">🎯</span>
        </div>
      </section>

      <section className="home-stats">
        {statCards.map(s => (
          <div key={s.label} className={`stat-card stat-${s.color}`}>
            <span className="stat-icon">{s.icon}</span>
            <div className="stat-info">
              <span className="stat-value">{s.value}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="home-section">
        <div className="home-section-head">
          <h2>{t("home.quickActions")}</h2>
          <p>Jump straight into any tool</p>
        </div>
        <div className="quick-grid">
          {QUICK_ACTIONS.map(a => (
            <Link key={a.to} to={a.to} className={`quick-card quick-${a.color}`}>
              <span className="quick-icon">{a.icon}</span>
              <span className="quick-title">{t(a.titleKey)}</span>
              <span className="quick-desc">{a.descKey}</span>
              <span className="quick-arrow">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="home-section-head">
          <h2>{t("home.recentActivity")}</h2>
        </div>
        {activity.length === 0 ? (
          <div className="activity-empty">
            <span className="activity-empty-icon">🗂️</span>
            <p>No activity yet. Start by creating a resume or searching for jobs — your recent actions will appear here.</p>
          </div>
        ) : (
          <ul className="activity-list">
            {activity.map(a => (
              <li key={a.id} className="activity-item">
                <span className="activity-icon">{a.icon}</span>
                <span className="activity-label">{a.label}</span>
                <span className="activity-time">{timeAgo(a.time)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default HomePage;
