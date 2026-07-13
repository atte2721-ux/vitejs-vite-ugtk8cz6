import { useState, useMemo } from "react";
import { getProfile, saveProfile, getTestResults, getInterviewResults, type Profile } from "../lib/store";
import { TEST_CATEGORIES } from "../lib/tests";
import { Button, Input, Badge } from "../components/ui";
import { useToast } from "../context/ToastContext";
import { validateEmail, validatePhone, validateRequired } from "../lib/validation";
import "./Account.css";

export function ProfilePage() {
  const { notify } = useToast();
  const [profile, setProfile] = useState<Profile>(() => getProfile());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState(false);

  const testResults = useMemo(() => getTestResults(), []);
  const interviewResults = useMemo(() => getInterviewResults(), []);
  const badges = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("cl-badges") || "[]") as string[]; } catch { return []; }
  }, []);

  const stats = [
    { label: "Test Scores", value: testResults.length, icon: "🎯" },
    { label: "Interview Sessions", value: interviewResults.length, icon: "🎤" },
    { label: "Badges Earned", value: badges.length, icon: "🏅" },
    { label: "Member Since", value: new Date(profile.created_at).getFullYear(), icon: "📅" },
  ];

  const validate = () => {
    const e: Record<string, string> = {};
    const nameErr = validateRequired(profile.full_name, "Full name");
    if (nameErr) e.full_name = nameErr;
    if (profile.email) { const emailErr = validateEmail(profile.email); if (emailErr) e.email = emailErr; }
    if (profile.phone) { const phoneErr = validatePhone(profile.phone); if (phoneErr) e.phone = phoneErr; }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = () => {
    if (!validate()) { notify("Please fix the errors before saving", "error"); return; }
    const updated = saveProfile(profile);
    setProfile(updated);
    setEditing(false);
    notify("Profile saved", "success");
  };

  const cancel = () => { setProfile(getProfile()); setErrors({}); setEditing(false); };

  const avgTestScore = testResults.length ? Math.round(testResults.reduce((s, t) => s + t.score, 0) / testResults.length) : 0;
  const avgInterviewScore = interviewResults.length ? Math.round(interviewResults.reduce((s, i) => s + i.score, 0) / interviewResults.length) : 0;

  return (
    <div className="profile-page">
      <div className="page-head">
        <h1>Profile</h1>
        <p>Manage your personal information and view your progress.</p>
      </div>

      <div className="profile-header">
        <div className="profile-avatar">
          {profile.avatar_url ? <img src={profile.avatar_url} alt={profile.full_name} /> : <span>{profile.full_name.charAt(0).toUpperCase() || "G"}</span>}
        </div>
        <div className="profile-header-info">
          <h2>{profile.full_name}</h2>
          <p>{profile.target_job_title || "No target job title set"}</p>
          {profile.location && <span>📍 {profile.location}</span>}
        </div>
        {!editing && <Button variant="secondary" onClick={() => setEditing(true)}>✏️ Edit Profile</Button>}
      </div>

      <div className="profile-stats">
        {stats.map(s => (
          <div key={s.label} className="profile-stat-card">
            <span className="profile-stat-icon">{s.icon}</span>
            <div>
              <span className="profile-stat-value">{s.value}</span>
              <span className="profile-stat-label">{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      <section className="profile-section">
        <h3>Personal Information</h3>
        <div className="profile-form">
          <Input label="Full Name" value={profile.full_name} onChange={e => setProfile({ ...profile, full_name: e.target.value })} disabled={!editing} placeholder="Jane Doe" />
          {errors.full_name && <span className="profile-error">{errors.full_name}</span>}
          <Input label="Email" type="email" value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} disabled={!editing} placeholder="jane@example.com" />
          {errors.email && <span className="profile-error">{errors.email}</span>}
          <Input label="Phone" value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} disabled={!editing} placeholder="+1 555 0100" />
          {errors.phone && <span className="profile-error">{errors.phone}</span>}
          <Input label="Location" value={profile.location} onChange={e => setProfile({ ...profile, location: e.target.value })} disabled={!editing} placeholder="San Francisco, CA" />
          <Input label="Target Job Title" value={profile.target_job_title} onChange={e => setProfile({ ...profile, target_job_title: e.target.value })} disabled={!editing} placeholder="Software Engineer" />
        </div>
        {editing && (
          <div className="profile-form-actions">
            <Button variant="ghost" onClick={cancel}>Cancel</Button>
            <Button onClick={save}>💾 Save Changes</Button>
          </div>
        )}
      </section>

      {badges.length > 0 && (
        <section className="profile-section">
          <h3>Badges</h3>
          <div className="profile-badges">
            {badges.map(b => <Badge key={b} variant="accent">🏅 {b}</Badge>)}
          </div>
        </section>
      )}

      <section className="profile-section">
        <h3>Test Scores</h3>
        {testResults.length === 0 ? (
          <p className="profile-empty">No test scores yet. Take a skill test to see your results here.</p>
        ) : (
          <>
            <div className="profile-avg">
              <span>Average Score</span>
              <Badge variant={avgTestScore >= 80 ? "success" : avgTestScore >= 50 ? "warning" : "error"}>{avgTestScore}%</Badge>
            </div>
            <ul className="profile-score-list">
              {testResults.slice(0, 10).map(t => (
                <li key={t.id} className="profile-score-item">
                  <Badge variant="primary">{t.category}</Badge>
                  <span>{t.answers.filter(a => a.correct).length}/{t.total_questions} correct</span>
                  <Badge variant={t.score >= 80 ? "success" : t.score >= 50 ? "warning" : "error"}>{t.score}%</Badge>
                  <span className="profile-score-date">{new Date(t.created_at).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="profile-section">
        <h3>Interview Sessions</h3>
        {interviewResults.length === 0 ? (
          <p className="profile-empty">No interview sessions yet. Practice an interview to see your scores here.</p>
        ) : (
          <>
            <div className="profile-avg">
              <span>Average Score</span>
              <Badge variant={avgInterviewScore >= 80 ? "success" : avgInterviewScore >= 50 ? "warning" : "error"}>{avgInterviewScore}/100</Badge>
            </div>
            <ul className="profile-score-list">
              {interviewResults.slice(0, 10).map(i => (
                <li key={i.id} className="profile-score-item">
                  <Badge variant="primary">{i.category}</Badge>
                  <span>{i.total_questions} questions</span>
                  <Badge variant={i.score >= 80 ? "success" : i.score >= 50 ? "warning" : "error"}>{i.score}/100</Badge>
                  <span className="profile-score-date">{new Date(i.created_at).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

export default ProfilePage;
