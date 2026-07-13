const PREFIX = "cl-data-";

function read<T>(key: string): T[] {
  try { const raw = localStorage.getItem(PREFIX + key); return raw ? JSON.parse(raw) as T[] : []; } catch { return []; }
}
function write<T>(key: string, data: T[]): void { localStorage.setItem(PREFIX + key, JSON.stringify(data)); }
function uid(): string { return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`; }
function now(): string { return new Date().toISOString(); }

export type Profile = { id: string; full_name: string; email: string; phone: string; location: string; target_job_title: string; avatar_url: string | null; created_at: string; updated_at: string; };
export type ResumeContent = {
  personal: { fullName: string; email: string; phone: string; location: string; website: string; linkedin: string; };
  summary: string;
  education: Array<{ id: string; institution: string; degree: string; field: string; startDate: string; endDate: string; gpa: string; }>;
  experience: Array<{ id: string; company: string; position: string; location: string; startDate: string; endDate: string; current: boolean; bullets: string[]; }>;
  skills: string[];
  languages: Array<{ id: string; name: string; proficiency: string; }>;
  certifications: Array<{ id: string; name: string; issuer: string; date: string; }>;
  projects: Array<{ id: string; name: string; description: string; url: string; technologies: string; }>;
  achievements: string[];
  references: Array<{ id: string; name: string; relationship: string; email: string; phone: string; }>;
};

export function emptyResumeContent(): ResumeContent {
  return { personal: { fullName: "", email: "", phone: "", location: "", website: "", linkedin: "" }, summary: "", education: [], experience: [], skills: [], languages: [], certifications: [], projects: [], achievements: [], references: [] };
}

export type Resume = { id: string; title: string; template: string; content: ResumeContent; created_at: string; updated_at: string; };
export type CoverLetter = { id: string; title: string; job_title: string | null; company_name: string | null; content: string; created_at: string; updated_at: string; };
export type SavedJob = { id: string; job_id: string; title: string; company: string | null; location: string | null; salary: string | null; job_type: string | null; description: string | null; url: string | null; created_at: string; };
export type ApplicationStatus = "Applied" | "Interviewing" | "Offer" | "Rejected";
export type JobApplication = { id: string; job_title: string; company: string | null; location: string | null; salary: string | null; job_type: string | null; status: ApplicationStatus; notes: string | null; resume_id: string | null; applied_date: string; created_at: string; updated_at: string; };
export type TestResult = { id: string; category: string; score: number; total_questions: number; time_taken_seconds: number; answers: Array<{ questionId: string; selected: number; correct: boolean; }>; created_at: string; };
export type InterviewResult = { id: string; category: string; score: number; total_questions: number; time_taken_seconds: number; responses: Array<{ questionId: string; question: string; answer: string; feedback: string; score: number; }>; created_at: string; };

export function getProfile(): Profile {
  try { const raw = localStorage.getItem(PREFIX + "profile"); if (raw) return JSON.parse(raw) as Profile; } catch {}
  const p: Profile = { id: "guest", full_name: "Guest User", email: "", phone: "", location: "", target_job_title: "", avatar_url: null, created_at: now(), updated_at: now() };
  localStorage.setItem(PREFIX + "profile", JSON.stringify(p)); return p;
}
export function saveProfile(patch: Partial<Profile>): Profile {
  const updated = { ...getProfile(), ...patch, updated_at: now() };
  localStorage.setItem(PREFIX + "profile", JSON.stringify(updated)); return updated;
}

function getAll<T extends { id: string; created_at?: string }>(key: string): T[] { return read<T>(key).sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? "")); }
function add<T extends { id: string; created_at: string }>(key: string, item: T): T { const all = read<T>(key); all.unshift(item); write(key, all); return item; }
function update<T extends { id: string }>(key: string, id: string, patch: Partial<T>): void { const all = read<T>(key); const idx = all.findIndex(x => x.id === id); if (idx >= 0) { all[idx] = { ...all[idx], ...patch }; write(key, all); } }
function remove<T extends { id: string }>(key: string, id: string): void { write(key, read<T>(key).filter(x => x.id !== id)); }

export const getResumes = () => getAll<Resume>("resumes");
export const addResume = (r: Omit<Resume, "id" | "created_at" | "updated_at">): Resume => add("resumes", { ...r, id: uid(), created_at: now(), updated_at: now() });
export const updateResume = (id: string, patch: Partial<Resume>) => update<Resume>("resumes", id, { ...patch, updated_at: now() });
export const deleteResume = (id: string) => remove<Resume>("resumes", id);

export const getCoverLetters = () => getAll<CoverLetter>("cover_letters");
export const addCoverLetter = (c: Omit<CoverLetter, "id" | "created_at" | "updated_at">): CoverLetter => add("cover_letters", { ...c, id: uid(), created_at: now(), updated_at: now() });
export const updateCoverLetter = (id: string, patch: Partial<CoverLetter>) => update<CoverLetter>("cover_letters", id, { ...patch, updated_at: now() });
export const deleteCoverLetter = (id: string) => remove<CoverLetter>("cover_letters", id);

export const getSavedJobs = () => getAll<SavedJob>("saved_jobs");
export const addSavedJob = (j: Omit<SavedJob, "id" | "created_at">): SavedJob => add("saved_jobs", { ...j, id: uid(), created_at: now() });
export const removeSavedJob = (id: string) => remove<SavedJob>("saved_jobs", id);

export const getJobApplications = () => getAll<JobApplication>("job_applications");
export const addJobApplication = (a: Omit<JobApplication, "id" | "created_at" | "updated_at" | "applied_date">): JobApplication => add("job_applications", { ...a, id: uid(), applied_date: now(), created_at: now(), updated_at: now() });
export const updateJobApplication = (id: string, patch: Partial<JobApplication>) => update<JobApplication>("job_applications", id, { ...patch, updated_at: now() });
export const removeJobApplication = (id: string) => remove<JobApplication>("job_applications", id);

export const getTestResults = () => getAll<TestResult>("test_results");
export const addTestResult = (t: Omit<TestResult, "id" | "created_at">): TestResult => add("test_results", { ...t, id: uid(), created_at: now() });

export const getInterviewResults = () => getAll<InterviewResult>("interview_results");
export const addInterviewResult = (i: Omit<InterviewResult, "id" | "created_at">): InterviewResult => add("interview_results", { ...i, id: uid(), created_at: now() });
