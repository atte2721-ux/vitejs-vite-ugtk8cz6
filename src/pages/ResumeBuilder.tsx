import { useState, useEffect, useCallback } from "react";
import {
  getResumes, addResume, updateResume, deleteResume, emptyResumeContent,
  type Resume, type ResumeContent,
} from "../lib/store";
import { generateResumeFromInput, rewriteBullet, improveText, suggestSkills, analyzeATS } from "../lib/ai";
import { exportResumePdf, renderResumePdfHtml } from "../lib/pdf";
import { Button, Input, Textarea, Select, Badge, Modal, Spinner, EmptyState } from "../components/ui";
import { useToast } from "../context/ToastContext";
import "./ResumeBuilder.css";

const TEMPLATES = [
  { id: "modern", name: "Modern", desc: "Clean, single-column with accent color" },
  { id: "classic", name: "Classic", desc: "Traditional professional layout" },
  { id: "minimal", name: "Minimal", desc: "Simple, lots of whitespace" },
];

type Section = "personal" | "summary" | "experience" | "education" | "skills" | "languages" | "certifications" | "projects" | "achievements" | "references";

const SECTIONS: { id: Section; label: string; icon: string }[] = [
  { id: "personal", label: "Personal", icon: "👤" },
  { id: "summary", label: "Summary", icon: "📝" },
  { id: "experience", label: "Experience", icon: "💼" },
  { id: "education", label: "Education", icon: "🎓" },
  { id: "skills", label: "Skills", icon: "⚡" },
  { id: "languages", label: "Languages", icon: "🌐" },
  { id: "certifications", label: "Certifications", icon: "📜" },
  { id: "projects", label: "Projects", icon: "🚀" },
  { id: "achievements", label: "Achievements", icon: "🏆" },
  { id: "references", label: "References", icon: "📇" },
];

function uid(): string { return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }

export function ResumeBuilderPage() {
  const { notify } = useToast();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [section, setSection] = useState<Section>("personal");
  const [showAi, setShowAi] = useState(false);
  const [showAts, setShowAts] = useState(false);
  const [atsResult, setAtsResult] = useState<{ score: number; missing: string[]; matched: string[]; suggestions: string[] } | null>(null);
  const [jdText, setJdText] = useState("");
  const [skillInput, setSkillInput] = useState("");

  const [aiForm, setAiForm] = useState({
    fullName: "", jobTitle: "", email: "", phone: "", location: "",
    yearsExperience: "", keySkills: "", education: "", experience: "",
  });
  const [aiErrors, setAiErrors] = useState<Record<string, string>>({});

  useEffect(() => { refresh(); }, []);
  const refresh = () => {
    const all = getResumes();
    setResumes(all);
    if (all.length && !activeId) setActiveId(all[0].id);
  };

  const active = resumes.find(r => r.id === activeId) || null;

  const updateContent = useCallback((patch: Partial<ResumeContent>) => {
    if (!activeId) return;
    const r = resumes.find(x => x.id === activeId);
    if (!r) return;
    const content = { ...r.content, ...patch };
    updateResume(activeId, { content });
    setResumes(prev => prev.map(x => x.id === activeId ? { ...x, content, updated_at: new Date().toISOString() } : x));
  }, [activeId, resumes]);

  const createResume = () => {
    const r = addResume({ title: `Resume ${resumes.length + 1}`, template: "modern", content: emptyResumeContent() });
    setResumes(prev => [r, ...prev]);
    setActiveId(r.id);
    setSection("personal");
    notify("New resume created", "success");
  };

  const deleteResumeById = (id: string) => {
    if (!confirm("Delete this resume? This cannot be undone.")) return;
    deleteResume(id);
    const remaining = getResumes();
    setResumes(remaining);
    if (activeId === id) setActiveId(remaining[0]?.id ?? null);
    notify("Resume deleted", "info");
  };

  const renameResume = (id: string, title: string) => {
    updateResume(id, { title });
    setResumes(prev => prev.map(x => x.id === id ? { ...x, title } : x));
  };

  const setTemplate = (template: string) => {
    if (!activeId) return;
    updateResume(activeId, { template });
    setResumes(prev => prev.map(x => x.id === activeId ? { ...x, template } : x));
  };

  const saveNow = () => { notify("Resume saved", "success"); };
  const exportPdf = () => {
    if (!active) return;
    exportResumePdf(active.content.personal.fullName || active.title, renderResumePdfHtml(active.content));
    notify("Opening PDF preview…", "info");
  };

  const validateAi = () => {
    const e: Record<string, string> = {};
    if (!aiForm.fullName.trim()) e.fullName = "Full name is required";
    if (!aiForm.jobTitle.trim()) e.jobTitle = "Job title is required";
    if (aiForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(aiForm.email)) e.email = "Enter a valid email";
    setAiErrors(e);
    return Object.keys(e).length === 0;
  };

  const runAiGenerate = () => {
    if (!validateAi()) return;
    const content = generateResumeFromInput({
      fullName: aiForm.fullName,
      jobTitle: aiForm.jobTitle,
      email: aiForm.email,
      phone: aiForm.phone,
      location: aiForm.location,
      yearsExperience: aiForm.yearsExperience || "0",
      keySkills: aiForm.keySkills.split(",").map(s => s.trim()).filter(Boolean),
      education: aiForm.education,
      experience: aiForm.experience,
    });
    if (activeId) {
      updateResume(activeId, { content });
      setResumes(prev => prev.map(x => x.id === activeId ? { ...x, content } : x));
    } else {
      const r = addResume({ title: `${aiForm.fullName}'s Resume`, template: "modern", content });
      setResumes(prev => [r, ...prev]);
      setActiveId(r.id);
    }
    setShowAi(false);
    notify("Resume generated by AI", "success");
  };

  const runAts = () => {
    if (!active) return;
    const result = analyzeATS(active.content, jdText);
    setAtsResult(result);
  };

  // Section-specific helpers
  const addExperience = () => updateContent({ experience: [...active!.content.experience, { id: uid(), company: "", position: "", location: "", startDate: "", endDate: "", current: false, bullets: [""] }] });
  const addEducation = () => updateContent({ education: [...active!.content.education, { id: uid(), institution: "", degree: "", field: "", startDate: "", endDate: "", gpa: "" }] });
  const addLanguage = () => updateContent({ languages: [...active!.content.languages, { id: uid(), name: "", proficiency: "Intermediate" }] });
  const addCertification = () => updateContent({ certifications: [...active!.content.certifications, { id: uid(), name: "", issuer: "", date: "" }] });
  const addProject = () => updateContent({ projects: [...active!.content.projects, { id: uid(), name: "", description: "", url: "", technologies: "" }] });
  const addReference = () => updateContent({ references: [...active!.content.references, { id: uid(), name: "", relationship: "", email: "", phone: "" }] });

  const addSkill = () => {
    const s = skillInput.trim();
    if (!s || !active) return;
    if (active.content.skills.includes(s)) { setSkillInput(""); return; }
    updateContent({ skills: [...active.content.skills, s] });
    setSkillInput("");
  };
  const removeSkill = (s: string) => updateContent({ skills: active!.content.skills.filter(x => x !== s) });
  const aiSuggestSkills = () => {
    if (!active) return;
    const suggested = suggestSkills(active.content.personal.fullName || "", active.content.skills);
    if (suggested.length === 0) { notify("No new skills to suggest", "info"); return; }
    updateContent({ skills: [...active.content.skills, ...suggested] });
    notify(`Added ${suggested.length} suggested skills`, "success");
  };

  return (
    <div className="rb-page">
      <div className="page-head">
        <h1>Resume Builder</h1>
        <p>Create, edit, and export professional resumes with AI assistance.</p>
      </div>

      <div className="rb-layout">
        <aside className="rb-sidebar">
          <div className="rb-sidebar-head">
            <h3>My Resumes</h3>
            <Button size="sm" onClick={createResume}>+ New</Button>
          </div>
          {resumes.length === 0 ? (
            <p className="rb-sidebar-empty">No resumes yet. Click "+ New" to start.</p>
          ) : (
            <ul className="rb-resume-list">
              {resumes.map(r => (
                <li key={r.id} className={`rb-resume-item ${r.id === activeId ? "active" : ""}`}>
                  <button className="rb-resume-select" onClick={() => { setActiveId(r.id); setSection("personal"); }}>
                    <span className="rb-resume-title">{r.title}</span>
                    <span className="rb-resume-meta">{r.template} · {r.content.experience.length} exp</span>
                  </button>
                  <div className="rb-resume-actions">
                    <button className="rb-mini-btn" title="Rename" onClick={() => { const t = prompt("Resume title", r.title); if (t) renameResume(r.id, t); }}>✏️</button>
                    <button className="rb-mini-btn danger" title="Delete" onClick={() => deleteResumeById(r.id)}>🗑️</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="rb-sidebar-actions">
            <Button variant="secondary" block onClick={() => setShowAi(true)}>✨ Generate with AI</Button>
            <Button variant="secondary" block onClick={() => { setShowAts(true); setAtsResult(null); }} disabled={!active}>🔍 ATS Check</Button>
          </div>
        </aside>

        <main className="rb-main">
          {!active ? (
            <EmptyState icon="📄" title="No resume selected" message="Create a new resume or generate one with AI to get started." action={<Button onClick={createResume}>+ Create Resume</Button>} />
          ) : (
            <>
              <div className="rb-toolbar">
                <Input label="Resume title" value={active.title} onChange={e => renameResume(active.id, e.target.value)} />
                <div className="rb-toolbar-actions">
                  <Button variant="secondary" onClick={saveNow}>💾 Save</Button>
                  <Button onClick={exportPdf}>⬇️ Export PDF</Button>
                </div>
              </div>

              <div className="rb-template-row">
                <span className="rb-template-label">Template:</span>
                {TEMPLATES.map(t => (
                  <button key={t.id} className={`rb-template-chip ${active.template === t.id ? "selected" : ""}`} onClick={() => setTemplate(t.id)} title={t.desc}>
                    {t.name}
                  </button>
                ))}
              </div>

              <div className="rb-section-nav">
                {SECTIONS.map(s => (
                  <button key={s.id} className={`rb-section-tab ${section === s.id ? "active" : ""}`} onClick={() => setSection(s.id)}>
                    <span>{s.icon}</span> {s.label}
                  </button>
                ))}
              </div>

              <div className="rb-section-body">
                {section === "personal" && (
                  <div className="rb-form-grid">
                    <Input label="Full Name" value={active.content.personal.fullName} onChange={e => updateContent({ personal: { ...active.content.personal, fullName: e.target.value } })} placeholder="Jane Doe" />
                    <Input label="Email" type="email" value={active.content.personal.email} onChange={e => updateContent({ personal: { ...active.content.personal, email: e.target.value } })} placeholder="jane@example.com" />
                    <Input label="Phone" value={active.content.personal.phone} onChange={e => updateContent({ personal: { ...active.content.personal, phone: e.target.value } })} placeholder="+1 555 0100" />
                    <Input label="Location" value={active.content.personal.location} onChange={e => updateContent({ personal: { ...active.content.personal, location: e.target.value } })} placeholder="City, State" />
                    <Input label="Website" value={active.content.personal.website} onChange={e => updateContent({ personal: { ...active.content.personal, website: e.target.value } })} placeholder="jane.dev" />
                    <Input label="LinkedIn" value={active.content.personal.linkedin} onChange={e => updateContent({ personal: { ...active.content.personal, linkedin: e.target.value } })} placeholder="linkedin.com/in/jane" />
                  </div>
                )}

                {section === "summary" && (
                  <div className="rb-section-block">
                    <Textarea label="Professional Summary" rows={6} value={active.content.summary} onChange={e => updateContent({ summary: e.target.value })} placeholder="A results-driven professional with…" />
                    <Button size="sm" variant="secondary" onClick={() => updateContent({ summary: improveText(active.content.summary) })}>✨ Improve Text</Button>
                  </div>
                )}

                {section === "experience" && (
                  <div className="rb-list-section">
                    {active.content.experience.map((exp, i) => (
                      <div key={exp.id} className="rb-entry-card">
                        <div className="rb-entry-head">
                          <span className="rb-entry-num">{i + 1}</span>
                          <button className="rb-mini-btn danger" onClick={() => updateContent({ experience: active.content.experience.filter(x => x.id !== exp.id) })}>🗑️</button>
                        </div>
                        <div className="rb-form-grid">
                          <Input label="Position" value={exp.position} onChange={e => updateContent({ experience: active.content.experience.map(x => x.id === exp.id ? { ...x, position: e.target.value } : x) })} placeholder="Software Engineer" />
                          <Input label="Company" value={exp.company} onChange={e => updateContent({ experience: active.content.experience.map(x => x.id === exp.id ? { ...x, company: e.target.value } : x) })} placeholder="Acme Corp" />
                          <Input label="Location" value={exp.location} onChange={e => updateContent({ experience: active.content.experience.map(x => x.id === exp.id ? { ...x, location: e.target.value } : x) })} placeholder="Remote" />
                          <div className="rb-form-row">
                            <Input label="Start Date" value={exp.startDate} onChange={e => updateContent({ experience: active.content.experience.map(x => x.id === exp.id ? { ...x, startDate: e.target.value } : x) })} placeholder="Jan 2022" />
                            <Input label="End Date" value={exp.endDate} onChange={e => updateContent({ experience: active.content.experience.map(x => x.id === exp.id ? { ...x, endDate: e.target.value } : x) })} placeholder="Present" disabled={exp.current} />
                          </div>
                          <label className="rb-checkbox">
                            <input type="checkbox" checked={exp.current} onChange={e => updateContent({ experience: active.content.experience.map(x => x.id === exp.id ? { ...x, current: e.target.checked } : x) })} />
                            <span>I currently work here</span>
                          </label>
                        </div>
                        <div className="rb-bullets">
                          <span className="rb-bullets-label">Achievements (bullets)</span>
                          {exp.bullets.map((b, bi) => (
                            <div key={bi} className="rb-bullet-row">
                              <Textarea rows={2} value={b} onChange={e => updateContent({ experience: active.content.experience.map(x => x.id === exp.id ? { ...x, bullets: x.bullets.map((bb, idx) => idx === bi ? e.target.value : bb) } : x) })} placeholder="Spearheaded migration to microservices, reducing latency by 40%." />
                              <div className="rb-bullet-actions">
                                <button className="rb-mini-btn" title="Rewrite with AI" onClick={() => updateContent({ experience: active.content.experience.map(x => x.id === exp.id ? { ...x, bullets: x.bullets.map((bb, idx) => idx === bi ? rewriteBullet(bb) : bb) } : x) })}>✨</button>
                                <button className="rb-mini-btn danger" title="Remove bullet" onClick={() => updateContent({ experience: active.content.experience.map(x => x.id === exp.id ? { ...x, bullets: x.bullets.filter((_, idx) => idx !== bi) } : x) })}>✕</button>
                              </div>
                            </div>
                          ))}
                          <Button size="sm" variant="ghost" onClick={() => updateContent({ experience: active.content.experience.map(x => x.id === exp.id ? { ...x, bullets: [...x.bullets, ""] } : x) })}>+ Add bullet</Button>
                        </div>
                      </div>
                    ))}
                    <Button variant="secondary" onClick={addExperience}>+ Add Experience</Button>
                  </div>
                )}

                {section === "education" && (
                  <div className="rb-list-section">
                    {active.content.education.map((ed, i) => (
                      <div key={ed.id} className="rb-entry-card">
                        <div className="rb-entry-head">
                          <span className="rb-entry-num">{i + 1}</span>
                          <button className="rb-mini-btn danger" onClick={() => updateContent({ education: active.content.education.filter(x => x.id !== ed.id) })}>🗑️</button>
                        </div>
                        <div className="rb-form-grid">
                          <Input label="Institution" value={ed.institution} onChange={e => updateContent({ education: active.content.education.map(x => x.id === ed.id ? { ...x, institution: e.target.value } : x) })} placeholder="State University" />
                          <Input label="Degree" value={ed.degree} onChange={e => updateContent({ education: active.content.education.map(x => x.id === ed.id ? { ...x, degree: e.target.value } : x) })} placeholder="B.Sc." />
                          <Input label="Field of Study" value={ed.field} onChange={e => updateContent({ education: active.content.education.map(x => x.id === ed.id ? { ...x, field: e.target.value } : x) })} placeholder="Computer Science" />
                          <div className="rb-form-row">
                            <Input label="Start" value={ed.startDate} onChange={e => updateContent({ education: active.content.education.map(x => x.id === ed.id ? { ...x, startDate: e.target.value } : x) })} placeholder="2018" />
                            <Input label="End" value={ed.endDate} onChange={e => updateContent({ education: active.content.education.map(x => x.id === ed.id ? { ...x, endDate: e.target.value } : x) })} placeholder="2022" />
                          </div>
                          <Input label="GPA" value={ed.gpa} onChange={e => updateContent({ education: active.content.education.map(x => x.id === ed.id ? { ...x, gpa: e.target.value } : x) })} placeholder="3.8" />
                        </div>
                      </div>
                    ))}
                    <Button variant="secondary" onClick={addEducation}>+ Add Education</Button>
                  </div>
                )}

                {section === "skills" && (
                  <div className="rb-section-block">
                    <div className="chip-input">
                      {active.content.skills.map(s => (
                        <span key={s} className="chip">{s}<button onClick={() => removeSkill(s)}>×</button></span>
                      ))}
                      <input value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }} placeholder="Type a skill and press Enter" />
                    </div>
                    <div className="rb-section-actions">
                      <Button size="sm" onClick={addSkill}>+ Add Skill</Button>
                      <Button size="sm" variant="secondary" onClick={aiSuggestSkills}>✨ Suggest Skills</Button>
                    </div>
                  </div>
                )}

                {section === "languages" && (
                  <div className="rb-list-section">
                    {active.content.languages.map((l, i) => (
                      <div key={l.id} className="rb-entry-card rb-entry-inline">
                        <span className="rb-entry-num">{i + 1}</span>
                        <Input value={l.name} onChange={e => updateContent({ languages: active.content.languages.map(x => x.id === l.id ? { ...x, name: e.target.value } : x) })} placeholder="Spanish" />
                        <Select value={l.proficiency} onChange={e => updateContent({ languages: active.content.languages.map(x => x.id === l.id ? { ...x, proficiency: e.target.value } : x) })}>
                          <option>Beginner</option><option>Intermediate</option><option>Fluent</option><option>Native</option>
                        </Select>
                        <button className="rb-mini-btn danger" onClick={() => updateContent({ languages: active.content.languages.filter(x => x.id !== l.id) })}>🗑️</button>
                      </div>
                    ))}
                    <Button variant="secondary" onClick={addLanguage}>+ Add Language</Button>
                  </div>
                )}

                {section === "certifications" && (
                  <div className="rb-list-section">
                    {active.content.certifications.map((c, i) => (
                      <div key={c.id} className="rb-entry-card">
                        <div className="rb-entry-head">
                          <span className="rb-entry-num">{i + 1}</span>
                          <button className="rb-mini-btn danger" onClick={() => updateContent({ certifications: active.content.certifications.filter(x => x.id !== c.id) })}>🗑️</button>
                        </div>
                        <div className="rb-form-grid">
                          <Input label="Certification Name" value={c.name} onChange={e => updateContent({ certifications: active.content.certifications.map(x => x.id === c.id ? { ...x, name: e.target.value } : x) })} placeholder="AWS Solutions Architect" />
                          <Input label="Issuer" value={c.issuer} onChange={e => updateContent({ certifications: active.content.certifications.map(x => x.id === c.id ? { ...x, issuer: e.target.value } : x) })} placeholder="Amazon" />
                          <Input label="Date" value={c.date} onChange={e => updateContent({ certifications: active.content.certifications.map(x => x.id === c.id ? { ...x, date: e.target.value } : x) })} placeholder="2023" />
                        </div>
                      </div>
                    ))}
                    <Button variant="secondary" onClick={addCertification}>+ Add Certification</Button>
                  </div>
                )}

                {section === "projects" && (
                  <div className="rb-list-section">
                    {active.content.projects.map((p, i) => (
                      <div key={p.id} className="rb-entry-card">
                        <div className="rb-entry-head">
                          <span className="rb-entry-num">{i + 1}</span>
                          <button className="rb-mini-btn danger" onClick={() => updateContent({ projects: active.content.projects.filter(x => x.id !== p.id) })}>🗑️</button>
                        </div>
                        <div className="rb-form-grid">
                          <Input label="Project Name" value={p.name} onChange={e => updateContent({ projects: active.content.projects.map(x => x.id === p.id ? { ...x, name: e.target.value } : x) })} placeholder="Portfolio Website" />
                          <Input label="URL" value={p.url} onChange={e => updateContent({ projects: active.content.projects.map(x => x.id === p.id ? { ...x, url: e.target.value } : x) })} placeholder="github.com/jane/project" />
                          <Input label="Technologies" value={p.technologies} onChange={e => updateContent({ projects: active.content.projects.map(x => x.id === p.id ? { ...x, technologies: e.target.value } : x) })} placeholder="React, Node.js" />
                          <Textarea label="Description" rows={3} value={p.description} onChange={e => updateContent({ projects: active.content.projects.map(x => x.id === p.id ? { ...x, description: e.target.value } : x) })} placeholder="A full-stack app that…" />
                        </div>
                      </div>
                    ))}
                    <Button variant="secondary" onClick={addProject}>+ Add Project</Button>
                  </div>
                )}

                {section === "achievements" && (
                  <div className="rb-list-section">
                    {active.content.achievements.map((a, i) => (
                      <div key={i} className="rb-entry-card rb-entry-inline">
                        <span className="rb-entry-num">{i + 1}</span>
                        <Input value={a} onChange={e => updateContent({ achievements: active.content.achievements.map((x, idx) => idx === i ? e.target.value : x) })} placeholder="Employee of the Year 2023" />
                        <button className="rb-mini-btn danger" onClick={() => updateContent({ achievements: active.content.achievements.filter((_, idx) => idx !== i) })}>🗑️</button>
                      </div>
                    ))}
                    <Button variant="secondary" onClick={() => updateContent({ achievements: [...active.content.achievements, ""] })}>+ Add Achievement</Button>
                  </div>
                )}

                {section === "references" && (
                  <div className="rb-list-section">
                    {active.content.references.map((r, i) => (
                      <div key={r.id} className="rb-entry-card">
                        <div className="rb-entry-head">
                          <span className="rb-entry-num">{i + 1}</span>
                          <button className="rb-mini-btn danger" onClick={() => updateContent({ references: active.content.references.filter(x => x.id !== r.id) })}>🗑️</button>
                        </div>
                        <div className="rb-form-grid">
                          <Input label="Name" value={r.name} onChange={e => updateContent({ references: active.content.references.map(x => x.id === r.id ? { ...x, name: e.target.value } : x) })} placeholder="John Smith" />
                          <Input label="Relationship" value={r.relationship} onChange={e => updateContent({ references: active.content.references.map(x => x.id === r.id ? { ...x, relationship: e.target.value } : x) })} placeholder="Former Manager" />
                          <Input label="Email" value={r.email} onChange={e => updateContent({ references: active.content.references.map(x => x.id === r.id ? { ...x, email: e.target.value } : x) })} placeholder="john@example.com" />
                          <Input label="Phone" value={r.phone} onChange={e => updateContent({ references: active.content.references.map(x => x.id === r.id ? { ...x, phone: e.target.value } : x) })} placeholder="+1 555 0100" />
                        </div>
                      </div>
                    ))}
                    <Button variant="secondary" onClick={addReference}>+ Add Reference</Button>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>

      {/* AI Generate Modal */}
      <Modal open={showAi} title="Generate Resume with AI" onClose={() => setShowAi(false)} footer={<><Button variant="ghost" onClick={() => setShowAi(false)}>Cancel</Button><Button onClick={runAiGenerate}>✨ Generate</Button></>}>
        <p className="rb-modal-intro">Fill in the details below and AI will draft a complete resume you can refine.</p>
        <div className="rb-form-grid">
          <Input label="Full Name *" value={aiForm.fullName} onChange={e => setAiForm({ ...aiForm, fullName: e.target.value })} placeholder="Jane Doe" />
          {aiErrors.fullName && <span className="rb-error">{aiErrors.fullName}</span>}
          <Input label="Job Title *" value={aiForm.jobTitle} onChange={e => setAiForm({ ...aiForm, jobTitle: e.target.value })} placeholder="Software Engineer" />
          {aiErrors.jobTitle && <span className="rb-error">{aiErrors.jobTitle}</span>}
          <Input label="Email" type="email" value={aiForm.email} onChange={e => setAiForm({ ...aiForm, email: e.target.value })} placeholder="jane@example.com" />
          {aiErrors.email && <span className="rb-error">{aiErrors.email}</span>}
          <Input label="Phone" value={aiForm.phone} onChange={e => setAiForm({ ...aiForm, phone: e.target.value })} placeholder="+1 555 0100" />
          <Input label="Location" value={aiForm.location} onChange={e => setAiForm({ ...aiForm, location: e.target.value })} placeholder="San Francisco, CA" />
          <Input label="Years of Experience" value={aiForm.yearsExperience} onChange={e => setAiForm({ ...aiForm, yearsExperience: e.target.value })} placeholder="5" />
          <Input label="Key Skills (comma-separated)" value={aiForm.keySkills} onChange={e => setAiForm({ ...aiForm, keySkills: e.target.value })} placeholder="React, Python, AWS" />
          <Input label="Education" value={aiForm.education} onChange={e => setAiForm({ ...aiForm, education: e.target.value })} placeholder="B.Sc. Computer Science, State University" />
        </div>
        <Textarea label="Experience (one role per line: Position, Company)" rows={4} value={aiForm.experience} onChange={e => setAiForm({ ...aiForm, experience: e.target.value })} placeholder={"Software Engineer, Acme Corp\nJunior Developer, StartupX"} />
      </Modal>

      {/* ATS Check Modal */}
      <Modal open={showAts} title="ATS Compatibility Check" onClose={() => setShowAts(false)} footer={<><Button variant="ghost" onClick={() => setShowAts(false)}>Close</Button><Button onClick={runAts} disabled={!active}>🔍 Analyze</Button></>}>
        <p className="rb-modal-intro">Paste the job description to check how well your resume matches.</p>
        <Textarea label="Job Description" rows={6} value={jdText} onChange={e => setJdText(e.target.value)} placeholder="Paste the full job description here…" />
        {atsResult && (
          <div className="rb-ats-result">
            <div className="rb-ats-score">
              <div className="rb-ats-score-ring" style={{ background: `conic-gradient(var(--primary) ${atsResult.score * 3.6}deg, var(--surface-2) 0)` }}>
                <span>{atsResult.score}%</span>
              </div>
              <span>Match Score</span>
            </div>
            <div className="rb-ats-section">
              <h4>Matched Keywords</h4>
              <div className="rb-ats-keywords">
                {atsResult.matched.length ? atsResult.matched.map(k => <Badge key={k} variant="success">{k}</Badge>) : <span className="rb-ats-empty">None matched</span>}
              </div>
            </div>
            <div className="rb-ats-section">
              <h4>Missing Keywords</h4>
              <div className="rb-ats-keywords">
                {atsResult.missing.length ? atsResult.missing.map(k => <Badge key={k} variant="error">{k}</Badge>) : <span className="rb-ats-empty">No missing keywords</span>}
              </div>
            </div>
            <div className="rb-ats-section">
              <h4>Suggestions</h4>
              <ul className="rb-ats-suggestions">{atsResult.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default ResumeBuilderPage;
