import { Link } from "react-router-dom";
import { Button, Badge } from "../components/ui";
import "./LegalPages.css";

const APP_VERSION = "1.0.0";

const FEATURES = [
  { icon: "📄", title: "Resume Builder", desc: "Create ATS-friendly resumes with multiple templates, AI generation, and PDF export." },
  { icon: "✉️", title: "Cover Letter Generator", desc: "Generate tailored cover letters with AI and export them as professional PDFs." },
  { icon: "💼", title: "Job Search", desc: "Search openings with filters, save listings, and track your applications from one place." },
  { icon: "🎤", title: "Interview Practice", desc: "Practice HR, technical, and behavioral questions with timed sessions and AI feedback." },
  { icon: "🎯", title: "Skill Tests", desc: "Test your knowledge across 8 categories and earn badges for high scores." },
  { icon: "📚", title: "Learning Center", desc: "Read expert career guides on resumes, interviews, communication, and growth." },
  { icon: "🔒", title: "Privacy-First", desc: "All your data stays in your browser — no servers, no tracking, no sign-up required." },
  { icon: "🌍", title: "Multi-Language", desc: "Use the app in English, Spanish, or Hindi with full localization support." },
];

export function AboutPage() {
  return (
    <div className="about-page">
      <div className="about-hero">
        <span className="about-hero-icon">🚀</span>
        <Badge variant="primary">Version {APP_VERSION}</Badge>
        <h1>Career Toolkit</h1>
        <p>Your all-in-one AI-powered career companion. Build resumes, write cover letters, search jobs, practice interviews, test your skills, and learn — all in one private, fast, and free application.</p>
      </div>

      <section className="about-section">
        <h2>What's Inside</h2>
        <div className="about-features">
          {FEATURES.map(f => (
            <div key={f.title} className="about-feature-card">
              <span className="about-feature-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section about-mission">
        <h2>Our Mission</h2>
        <p>We believe everyone deserves access to professional career tools without sacrificing their privacy. Career Toolkit puts powerful AI-assisted features in your hands while keeping every piece of your data stored locally in your browser — never on a server you don't control.</p>
        <p>Whether you're a fresh graduate writing your first resume or an experienced professional aiming for your next leadership role, Career Toolkit gives you the tools to present your best self and land the job you deserve.</p>
      </section>

      <section className="about-section about-stats">
        <div className="about-stat"><span className="about-stat-num">8</span><span className="about-stat-label">Skill Test Categories</span></div>
        <div className="about-stat"><span className="about-stat-num">36</span><span className="about-stat-label">Interview Questions</span></div>
        <div className="about-stat"><span className="about-stat-num">18</span><span className="about-stat-label">Sample Job Listings</span></div>
        <div className="about-stat"><span className="about-stat-num">6</span><span className="about-stat-label">Career Articles</span></div>
      </section>

      <section className="about-section about-cta">
        <h2>Ready to Get Started?</h2>
        <p>Jump into any tool and start building your future today.</p>
        <div className="about-cta-actions">
          <Link to="/resume"><Button size="lg">📄 Build a Resume</Button></Link>
          <Link to="/jobs"><Button size="lg" variant="secondary">💼 Search Jobs</Button></Link>
        </div>
      </section>

      <section className="about-section about-legal-links">
        <Link to="/privacy"><Button variant="ghost">🔒 Privacy Policy</Button></Link>
        <Link to="/terms"><Button variant="ghost">📋 Terms of Service</Button></Link>
        <Link to="/contact"><Button variant="ghost">💬 Contact Support</Button></Link>
      </section>

      <footer className="about-footer">
        <p>Career Toolkit v{APP_VERSION} · Made with care for job seekers everywhere</p>
      </footer>
    </div>
  );
}

export default AboutPage;
