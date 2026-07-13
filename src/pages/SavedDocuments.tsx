import { useState, useMemo } from "react";
import { getResumes, getCoverLetters, getSavedJobs, getJobApplications, deleteResume, deleteCoverLetter, removeSavedJob, removeJobApplication, type Resume, type CoverLetter, type SavedJob, type JobApplication } from "../lib/store";
import { exportResumePdf, exportCoverLetterPdf, renderResumePdfHtml } from "../lib/pdf";
import { Button, Badge, EmptyState } from "../components/ui";
import "./Account.css";

type Tab = "resumes" | "letters" | "jobs" | "applications";

export function SavedDocumentsPage() {
  const [tab, setTab] = useState<Tab>("resumes");
  const [resumes, setResumes] = useState<Resume[]>(() => getResumes());
  const [letters, setLetters] = useState<CoverLetter[]>(() => getCoverLetters());
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>(() => getSavedJobs());
  const [applications, setApplications] = useState<JobApplication[]>(() => getJobApplications());

  const counts = useMemo(() => ({ resumes: resumes.length, letters: letters.length, jobs: savedJobs.length, applications: applications.length }), [resumes, letters, savedJobs, applications]);

  const tabs: { id: Tab; label: string; icon: string; count: number }[] = [
    { id: "resumes", label: "Resumes", icon: "📄", count: counts.resumes },
    { id: "letters", label: "Cover Letters", icon: "✉️", count: counts.letters },
    { id: "jobs", label: "Saved Jobs", icon: "⭐", count: counts.jobs },
    { id: "applications", label: "Applications", icon: "📋", count: counts.applications },
  ];

  const exportResume = (r: Resume) => {
    exportResumePdf(r.content.personal.fullName || r.title, renderResumePdfHtml(r.content));
  };
  const exportLetter = (l: CoverLetter) => {
    exportCoverLetterPdf(l.title, l.content);
  };
  const delResume = (id: string) => {
    if (!confirm("Delete this resume permanently?")) return;
    deleteResume(id); setResumes(getResumes());
  };
  const delLetter = (id: string) => {
    if (!confirm("Delete this cover letter permanently?")) return;
    deleteCoverLetter(id); setLetters(getCoverLetters());
  };
  const delJob = (id: string) => {
    if (!confirm("Remove this saved job?")) return;
    removeSavedJob(id); setSavedJobs(getSavedJobs());
  };
  const delApp = (id: string) => {
    if (!confirm("Remove this application?")) return;
    removeJobApplication(id); setApplications(getJobApplications());
  };

  return (
    <div className="sd-page">
      <div className="page-head">
        <h1>Saved Documents</h1>
        <p>View, export, and manage everything you've created and saved.</p>
      </div>

      <div className="sd-tabs">
        {tabs.map(t => (
          <button key={t.id} className={`sd-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
            <span>{t.icon}</span> {t.label} <Badge variant={tab === t.id ? "primary" : "default"}>{t.count}</Badge>
          </button>
        ))}
      </div>

      {tab === "resumes" && (
        resumes.length === 0 ? (
          <EmptyState icon="📄" title="No saved resumes" message="Create resumes in the Resume Builder to see them here." />
        ) : (
          <div className="sd-card-grid">
            {resumes.map(r => (
              <div key={r.id} className="sd-card">
                <div className="sd-card-head">
                  <h3>{r.title}</h3>
                  <Badge variant="primary">{r.template}</Badge>
                </div>
                <p className="sd-card-meta">{r.content.personal.fullName || "Unnamed"} · {r.content.experience.length} experience · {r.content.skills.length} skills</p>
                <span className="sd-card-date">Updated {new Date(r.updated_at).toLocaleDateString()}</span>
                <div className="sd-card-actions">
                  <Button size="sm" onClick={() => exportResume(r)}>⬇️ Export PDF</Button>
                  <Button size="sm" variant="danger" onClick={() => delResume(r.id)}>Delete</Button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === "letters" && (
        letters.length === 0 ? (
          <EmptyState icon="✉️" title="No saved cover letters" message="Create cover letters in the Cover Letter tool to see them here." />
        ) : (
          <div className="sd-card-grid">
            {letters.map(l => (
              <div key={l.id} className="sd-card">
                <div className="sd-card-head">
                  <h3>{l.title}</h3>
                </div>
                <p className="sd-card-meta">{l.job_title || "—"} · {l.company_name || "—"}</p>
                <span className="sd-card-date">Updated {new Date(l.updated_at).toLocaleDateString()}</span>
                <div className="sd-card-actions">
                  <Button size="sm" onClick={() => exportLetter(l)}>⬇️ Export PDF</Button>
                  <Button size="sm" variant="danger" onClick={() => delLetter(l.id)}>Delete</Button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === "jobs" && (
        savedJobs.length === 0 ? (
          <EmptyState icon="⭐" title="No saved jobs" message="Save jobs from the Job Search to find them here." />
        ) : (
          <div className="sd-list">
            {savedJobs.map(j => (
              <div key={j.id} className="sd-list-item">
                <div className="sd-list-info">
                  <h4>{j.title}</h4>
                  <span>{j.company} · {j.location} · {j.salary || "Salary not listed"}</span>
                </div>
                <div className="sd-list-actions">
                  {j.job_type && <Badge variant="primary">{j.job_type}</Badge>}
                  <Button size="sm" variant="danger" onClick={() => delJob(j.id)}>Remove</Button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === "applications" && (
        applications.length === 0 ? (
          <EmptyState icon="📋" title="No tracked applications" message="Track applications from the Job Search to see them here." />
        ) : (
          <div className="sd-list">
            {applications.map(a => (
              <div key={a.id} className="sd-list-item">
                <div className="sd-list-info">
                  <h4>{a.job_title}</h4>
                  <span>{a.company} · {a.location} · Applied {new Date(a.applied_date).toLocaleDateString()}</span>
                </div>
                <div className="sd-list-actions">
                  <Badge variant={a.status === "Offer" ? "success" : a.status === "Rejected" ? "error" : a.status === "Interviewing" ? "warning" : "primary"}>{a.status}</Badge>
                  <Button size="sm" variant="danger" onClick={() => delApp(a.id)}>Remove</Button>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

export default SavedDocumentsPage;
