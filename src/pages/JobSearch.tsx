import { useState, useMemo } from "react";
import {
  getSavedJobs, addSavedJob, removeSavedJob,
  getJobApplications, addJobApplication, updateJobApplication, removeJobApplication,
  getResumes,
  type SavedJob, type JobApplication, type ApplicationStatus,
} from "../lib/store";
import { searchJobs, type Job } from "../lib/jobs";
import { Button, Input, Select, Badge, EmptyState } from "../components/ui";
import { useToast } from "../context/ToastContext";
import "./JobSearch.css";

const STATUSES: ApplicationStatus[] = ["Applied", "Interviewing", "Offer", "Rejected"];
const JOB_TYPES = ["All", "Full-time", "Part-time", "Contract", "Remote", "Internship"];

function isSaved(saved: SavedJob[], jobId: string): boolean { return saved.some(s => s.job_id === jobId); }

export function JobSearchPage() {
  const { notify } = useToast();
  const [tab, setTab] = useState<"search" | "saved" | "tracker">("search");
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [salaryMin, setSalaryMin] = useState(0);
  const [jobType, setJobType] = useState("All");
  const [saved, setSaved] = useState<SavedJob[]>(() => getSavedJobs());
  const [applications, setApplications] = useState<JobApplication[]>(() => getJobApplications());

  const results = useMemo(() => searchJobs(keyword, location, salaryMin, jobType), [keyword, location, salaryMin, jobType]);
  const resumes = useMemo(() => getResumes(), []);

  const toggleSave = (job: Job) => {
    if (isSaved(saved, job.id)) {
      const s = saved.find(x => x.job_id === job.id);
      if (s) { removeSavedJob(s.id); setSaved(getSavedJobs()); notify("Removed from saved jobs", "info"); }
    } else {
      const s = addSavedJob({ job_id: job.id, title: job.title, company: job.company, location: job.location, salary: job.salary, job_type: job.jobType, description: job.description, url: null });
      setSaved(prev => [s, ...prev]);
      notify("Saved job", "success");
    }
  };

  const applyToJob = (job: Job) => {
    if (applications.some(a => a.job_title === job.title && a.company === job.company)) {
      notify("You've already applied to this job", "info");
      return;
    }
    const a = addJobApplication({ job_title: job.title, company: job.company, location: job.location, salary: job.salary, job_type: job.jobType, status: "Applied", notes: null, resume_id: resumes[0]?.id ?? null });
    setApplications(prev => [a, ...prev]);
    notify("Application added to tracker", "success");
  };

  const setStatus = (id: string, status: ApplicationStatus) => {
    updateJobApplication(id, { status });
    setApplications(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    notify(`Status updated to ${status}`, "success");
  };

  const setAppResume = (id: string, resume_id: string) => {
    updateJobApplication(id, { resume_id: resume_id || null });
    setApplications(prev => prev.map(a => a.id === id ? { ...a, resume_id: resume_id || null } : a));
  };

  const deleteApp = (id: string) => {
    if (!confirm("Remove this application?")) return;
    removeJobApplication(id);
    setApplications(prev => prev.filter(a => a.id !== id));
    notify("Application removed", "info");
  };

  const removeSaved = (id: string) => {
    removeSavedJob(id);
    setSaved(prev => prev.filter(s => s.id !== id));
    notify("Removed from saved", "info");
  };

  const statusVariant = (s: ApplicationStatus) => s === "Offer" ? "success" : s === "Rejected" ? "error" : s === "Interviewing" ? "warning" : "primary";

  return (
    <div className="js-page">
      <div className="page-head">
        <h1>Job Search</h1>
        <p>Find opportunities, save listings, and track your applications.</p>
      </div>

      <div className="js-tabs">
        <button className={`js-tab ${tab === "search" ? "active" : ""}`} onClick={() => setTab("search")}>🔍 Search</button>
        <button className={`js-tab ${tab === "saved" ? "active" : ""}`} onClick={() => setTab("saved")}>⭐ Saved ({saved.length})</button>
        <button className={`js-tab ${tab === "tracker" ? "active" : ""}`} onClick={() => setTab("tracker")}>📋 Tracker ({applications.length})</button>
      </div>

      {tab === "search" && (
        <>
          <div className="js-filters">
            <Input label="Keyword" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="Job title, skill, company…" />
            <Input label="Location" value={location} onChange={e => setLocation(e.target.value)} placeholder="City, state, or Remote" />
            <Select label="Job Type" value={jobType} onChange={e => setJobType(e.target.value)}>
              {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </Select>
            <Select label="Min Salary" value={String(salaryMin)} onChange={e => setSalaryMin(Number(e.target.value))}>
              <option value="0">Any</option>
              <option value="40000">$40k+</option>
              <option value="60000">$60k+</option>
              <option value="80000">$80k+</option>
              <option value="100000">$100k+</option>
              <option value="130000">$130k+</option>
            </Select>
          </div>

          <div className="js-results-meta">{results.length} job{results.length !== 1 ? "s" : ""} found</div>

          {results.length === 0 ? (
            <EmptyState icon="🔍" title="No jobs match your filters" message="Try adjusting your search criteria to see more results." />
          ) : (
            <div className="js-job-grid">
              {results.map(job => (
                <div key={job.id} className="js-job-card">
                  <div className="js-job-head">
                    <div className="js-job-title-row">
                      <h3>{job.title}</h3>
                      <Badge variant="primary">{job.jobType}</Badge>
                    </div>
                    <span className="js-job-company">{job.company} · {job.location}</span>
                  </div>
                  <p className="js-job-desc">{job.description}</p>
                  <div className="js-job-tags">
                    {job.tags.map(t => <span key={t} className="js-tag">{t}</span>)}
                  </div>
                  <div className="js-job-foot">
                    <span className="js-job-salary">{job.salary}</span>
                    <span className="js-job-posted">{job.posted}</span>
                  </div>
                  <div className="js-job-actions">
                    <Button size="sm" variant={isSaved(saved, job.id) ? "secondary" : "primary"} onClick={() => toggleSave(job)}>
                      {isSaved(saved, job.id) ? "★ Saved" : "☆ Save"}
                    </Button>
                    <Button size="sm" onClick={() => applyToJob(job)}>Apply & Track</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "saved" && (
        <div className="js-saved-layout">
          {saved.length === 0 ? (
            <EmptyState icon="⭐" title="No saved jobs yet" message="Save jobs from the search tab to find them here later." />
          ) : (
            <ul className="js-saved-list">
              {saved.map(s => (
                <li key={s.id} className="js-saved-item">
                  <div className="js-saved-info">
                    <h4>{s.title}</h4>
                    <span>{s.company} · {s.location} · {s.salary || "Salary not listed"}</span>
                    {s.job_type && <Badge variant="primary">{s.job_type}</Badge>}
                  </div>
                  <div className="js-saved-actions">
                    <Button size="sm" onClick={() => applyToJob({ id: s.job_id, title: s.title, company: s.company || "", location: s.location || "", salary: s.salary || "", salaryMin: 0, jobType: (s.job_type as Job["jobType"]) || "Full-time", description: s.description || "", tags: [], posted: "" })}>Apply</Button>
                    <Button size="sm" variant="danger" onClick={() => removeSaved(s.id)}>Remove</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "tracker" && (
        <div className="js-tracker">
          {applications.length === 0 ? (
            <EmptyState icon="📋" title="No applications tracked yet" message="Click 'Apply & Track' on any job to start tracking your applications here." />
          ) : (
            <div className="js-app-list">
              {applications.map(a => (
                <div key={a.id} className="js-app-card">
                  <div className="js-app-head">
                    <div>
                      <h4>{a.job_title}</h4>
                      <span>{a.company} · {a.location} · {a.salary || "Salary not listed"}</span>
                    </div>
                    <Badge variant={statusVariant(a.status)}>{a.status}</Badge>
                  </div>
                  <div className="js-app-meta">
                    <span>Applied: {new Date(a.applied_date).toLocaleDateString()}</span>
                  </div>
                  <div className="js-app-controls">
                    <label className="js-app-field">
                      <span>Status</span>
                      <Select value={a.status} onChange={e => setStatus(a.id, e.target.value as ApplicationStatus)}>
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </Select>
                    </label>
                    <label className="js-app-field">
                      <span>Linked Resume</span>
                      <Select value={a.resume_id || ""} onChange={e => setAppResume(a.id, e.target.value)}>
                        <option value="">None</option>
                        {resumes.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
                      </Select>
                    </label>
                    <Button size="sm" variant="danger" onClick={() => deleteApp(a.id)}>Remove</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default JobSearchPage;
