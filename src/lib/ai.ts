import type { ResumeContent } from "./store";

const ACTION_VERBS = ["Spearheaded","Architected","Orchestrated","Optimized","Streamlined","Pioneered","Accelerated","Transformed","Engineered","Drove","Delivered","Implemented","Automated","Enhanced","Scaled","Launched","Championed","Revamped","Consolidated","Mentored"];
const WEAK_VERBS = ["helped","worked","did","made","was","were","used","responsible","tasked","involved","assisted","participated","handled","managed"];

const SKILL_BANK: Record<string, string[]> = {
  software: ["JavaScript","TypeScript","React","Node.js","Python","AWS","Docker","Git","REST APIs","SQL","CI/CD","Microservices"],
  marketing: ["SEO","Content Strategy","Google Analytics","Social Media Marketing","Email Marketing","Brand Management","Copywriting","HubSpot","A/B Testing"],
  sales: ["CRM","Lead Generation","Pipeline Management","B2B Sales","Account Management","Negotiation","Salesforce","Cold Calling","Client Relations"],
  design: ["Figma","Adobe Creative Suite","UI/UX Design","Prototyping","Wireframing","Design Systems","User Research","Illustration","Typography"],
  data: ["Python","SQL","Tableau","Power BI","Excel","Statistics","Machine Learning","Data Visualization","Pandas","ETL"],
  default: ["Communication","Teamwork","Problem Solving","Time Management","Leadership","Project Management","Adaptability","Critical Thinking","Microsoft Office","Google Workspace"],
};
const SKILL_KEYWORDS: Record<string, string[]> = {
  software: ["developer","engineer","programmer","software","coding","tech","full stack","backend","frontend"],
  marketing: ["marketing","seo","content","brand","social media","campaign","advertising"],
  sales: ["sales","account","business development","revenue","client"],
  design: ["design","ux","ui","graphic","creative","figma"],
  data: ["data","analyst","analytics","business intelligence"],
};

function pickDomain(jobTitle: string): keyof typeof SKILL_BANK {
  const lower = jobTitle.toLowerCase();
  for (const [domain, keywords] of Object.entries(SKILL_KEYWORDS)) { if (keywords.some(k => lower.includes(k))) return domain; }
  return "default";
}

export function suggestSkills(jobTitle: string, existing: string[] = []): string[] {
  const domain = pickDomain(jobTitle);
  const base = SKILL_BANK[domain] ?? SKILL_BANK.default;
  return base.filter(s => !existing.some(e => e.toLowerCase() === s.toLowerCase())).slice(0, 6);
}

export function rewriteBullet(bullet: string): string {
  let text = bullet.trim(); if (!text) return text;
  if (!text.endsWith(".") && !text.endsWith("!")) text += ".";
  const firstWord = text.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "");
  if (firstWord && WEAK_VERBS.includes(firstWord)) {
    const verb = ACTION_VERBS[Math.floor(Math.random() * ACTION_VERBS.length)];
    const after = text.slice(text.indexOf(" ") + 1);
    return `${verb} ${after.charAt(0).toLowerCase() + after.slice(1)}`;
  }
  if (firstWord && !ACTION_VERBS.some(v => v.toLowerCase() === firstWord)) {
    const verb = ACTION_VERBS[Math.floor(Math.random() * ACTION_VERBS.length)];
    return `${verb} ${text.charAt(0).toLowerCase() + text.slice(1)}`.replace(new RegExp(`^${verb}\\s+${firstWord}\\s+`, "i"), `${verb} `);
  }
  return text;
}

export function improveText(text: string): string {
  if (!text) return text;
  let improved = text.trim().replace(/\bi\b/g, "I").replace(/\s+/g, " ").replace(/\s+([.,;!?])/g, "$1");
  if (improved && !improved.endsWith(".") && !improved.endsWith("!") && !improved.endsWith("?")) improved += ".";
  return improved.split(/(?<=[.!?])\s+/).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
}

export function generateSummary(input: { jobTitle: string; yearsExperience?: string; keySkills?: string[]; }): string {
  const title = input.jobTitle || "professional";
  const years = input.yearsExperience && input.yearsExperience !== "0" ? ` with ${input.yearsExperience}+ years of experience` : "";
  const skills = input.keySkills?.length ? ` specializing in ${input.keySkills.slice(0, 4).join(", ")}` : "";
  return `${years ? "Results-driven" : "Motivated"} ${title}${years}${skills} seeking to leverage expertise in a challenging role.`;
}

export function generateResumeFromInput(input: { fullName: string; jobTitle: string; email: string; phone: string; location: string; yearsExperience: string; keySkills: string[]; education: string; experience: string; }): ResumeContent {
  const domain = pickDomain(input.jobTitle);
  const suggested = SKILL_BANK[domain] ?? SKILL_BANK.default;
  const skills = [...new Set([...(input.keySkills || []), ...suggested.slice(0, 4)])];
  const summary = generateSummary({ jobTitle: input.jobTitle, yearsExperience: input.yearsExperience, keySkills: skills });
  let experiences: ResumeContent["experience"] = [];
  if (input.experience?.trim()) {
    const lines = input.experience.split("\n").filter(l => l.trim());
    experiences = lines.slice(0, 3).map((line, i) => {
      const parts = line.split(/[,|@]/).map(p => p.trim());
      return { id: `exp-${Date.now()}-${i}`, company: parts[1] || "Company", position: parts[0] || input.jobTitle, location: "", startDate: "", endDate: "", current: i === 0, bullets: [rewriteBullet(line)] };
    });
  }
  let education: ResumeContent["education"] = [];
  if (input.education?.trim()) education = [{ id: `edu-${Date.now()}`, institution: input.education, degree: "Bachelor's Degree", field: input.jobTitle, startDate: "", endDate: "", gpa: "" }];
  return { personal: { fullName: input.fullName, email: input.email, phone: input.phone, location: input.location, website: "", linkedin: "" }, summary, education, experience: experiences, skills, languages: [], certifications: [], projects: [], achievements: [], references: [] };
}

export function analyzeATS(content: ResumeContent, jd: string): { score: number; missing: string[]; matched: string[]; suggestions: string[] } {
  const jdWords = new Set((jd || "").toLowerCase().split(/[^a-z0-9+#]+/).filter(w => w.length > 2));
  const resumeText = [content.summary, content.skills.join(" "), ...content.experience.flatMap(e => e.bullets), ...content.education.map(e => `${e.degree} ${e.field} ${e.institution}`), ...content.projects.map(p => `${p.name} ${p.description} ${p.technologies}`)].join(" ").toLowerCase();
  const resumeWords = new Set(resumeText.split(/[^a-z0-9+#]+/).filter(w => w.length > 2));
  const matched: string[] = []; const missing: string[] = [];
  const COMMON = new Set(["the","and","for","are","but","not","you","all","can","had","her","was","one","our","out","day","get","has","him","his","how","its","may","new","now","old","see","way","who","did","let","say","she","too","use","this","that","with","have","from","they","will","your","what","when","make","like","time","just","know","take","into","year","want","need","good","well","only","very","also","more","some","than","then","them","been","were","their","would","could","should","about","which","there","where","while","being","having","able","job","work","team","role","must","plus","etc","including"]);
  jdWords.forEach(w => { if (resumeWords.has(w)) matched.push(w); else if (w.length > 3 && !COMMON.has(w)) missing.push(w); });
  const score = jdWords.size > 0 ? Math.round((matched.length / jdWords.size) * 100) : 0;
  const suggestions: string[] = [];
  if (missing.length > 0) suggestions.push(`Add these keywords: ${missing.slice(0, 8).join(", ")}.`);
  if (!content.summary) suggestions.push("Add a professional summary section.");
  if (content.skills.length < 5) suggestions.push("List at least 5-8 relevant skills.");
  if (content.experience.length === 0) suggestions.push("Add work experience with quantified achievements.");
  if (suggestions.length === 0) suggestions.push("Your resume is well-optimized for ATS systems.");
  return { score, missing, matched, suggestions };
}

const COVER_TEMPLATES = [
  (n: string, t: string, c: string) => `Dear Hiring Manager,\n\nI am excited to apply for the ${t} position at ${c}. With a strong background in relevant skills and a passion for excellence, I am confident I would be a valuable addition to your team.\n\nThroughout my career, I have consistently delivered high-quality results, collaborated effectively with cross-functional teams, and driven initiatives that created measurable impact. I am particularly drawn to ${c}'s reputation for innovation and commitment to excellence.\n\nI welcome the opportunity to discuss how my experience aligns with your needs. Thank you for your time and consideration.\n\nSincerely,\n${n}`,
  (n: string, t: string, c: string) => `Dear Hiring Team at ${c},\n\nI am writing to express my strong interest in the ${t} role at ${c}. Your company's mission and values resonate deeply with me, and I am eager to contribute my skills and experience to help drive your team's success.\n\nIn my previous roles, I have developed a proven track record of tackling complex challenges, building strong professional relationships, and delivering results that exceed expectations. I thrive in dynamic environments and am always looking for ways to grow and contribute meaningfully.\n\nI would welcome the chance to discuss how I can add value to ${c}. Thank you for considering my application.\n\nBest regards,\n${n}`,
  (n: string, t: string, c: string) => `Dear Hiring Manager,\n\nAs an experienced professional with a deep interest in ${c}'s work, I was thrilled to see the ${t} opening. I believe my background makes me an excellent fit for this opportunity.\n\nOver the course of my career, I have honed my ability to adapt quickly, solve problems creatively, and deliver results under pressure. I am confident that my blend of technical expertise and strong interpersonal skills would make me a strong contributor to your team from day one.\n\nI would love the opportunity to further discuss my qualifications with you. Thank you for your consideration.\n\nWarm regards,\n${n}`,
];
export function generateCoverLetter(name: string, jobTitle: string, company: string): string {
  return COVER_TEMPLATES[Math.floor(Math.random() * COVER_TEMPLATES.length)](name || "Applicant", jobTitle || "the position", company || "your company");
}

export const INTERVIEW_QUESTIONS: Record<string, string[]> = {
  HR: ["Tell me about yourself.","Why do you want to work for our company?","What are your greatest strengths?","What do you consider your biggest weakness?","Where do you see yourself in five years?","Why are you leaving your current job?","What are your salary expectations?","What motivates you in your work?","How do you handle stress and pressure?","Why should we hire you for this role?","Describe your ideal work environment.","How do you prioritize your work when you have multiple deadlines?"],
  Technical: ["Explain a complex technical concept to a non-technical audience.","Describe a challenging bug you debugged and how you solved it.","How do you ensure code quality in your projects?","Walk us through your approach to designing a scalable system.","What is the difference between SQL and NoSQL databases?","How do you stay current with new technologies in your field?","Describe a time you had to learn a new technology quickly.","How would you optimize a slow-loading application?","Explain the concept of RESTful APIs.","What testing strategies do you use in your projects?","How do you handle version control and code reviews?","Describe a technical decision you made that you later regretted."],
  Behavioral: ["Tell me about a time you faced a conflict at work and how you resolved it.","Describe a situation where you had to work under a tight deadline.","Give an example of a goal you set and how you achieved it.","Tell me about a time you failed and what you learned from it.","Describe a situation where you had to adapt to a significant change at work.","Tell me about a time you went above and beyond expectations.","Describe a time when you had to persuade a team to adopt your idea.","Tell me about a time you received difficult feedback. How did you respond?","Give an example of how you handled a difficult customer or colleague.","Describe a project you led from start to finish.","Tell me about a time you had to make a decision with incomplete information.","Describe how you contribute to a positive team culture."],
};

export function evaluateInterviewAnswer(_question: string, answer: string): { feedback: string; score: number; tips: string[] } {
  const tips: string[] = []; const words = answer.trim().split(/\s+/).filter(Boolean);
  let score = 50;
  if (words.length < 15) { score -= 20; tips.push("Your answer is too short — aim for at least 3-4 sentences."); }
  else if (words.length > 300) { score -= 10; tips.push("Keep it concise, ideally under 250 words."); }
  else if (words.length >= 40 && words.length <= 200) score += 15;
  else score += 5;
  if (/\b(I|me|my)\b/i.test(answer) && /\b(we|team|collaborat)\b/i.test(answer)) score += 10;
  else if (!/\b(we|team)\b/i.test(answer)) tips.push("Show collaboration — mention how you worked with others.");
  if (/\b(situation|task|action|result|when I|I was|I had|I decided|I led|the outcome|achieved|delivered)\b/i.test(answer)) score += 15;
  else tips.push("Use the STAR method: Situation, Task, Action, Result.");
  if (/\d/.test(answer)) score += 10; else tips.push("Quantify your impact with numbers.");
  score = Math.max(0, Math.min(100, score));
  const feedback = score >= 80 ? "Excellent answer! Specific, well-structured, and demonstrates impact." : score >= 60 ? "Good answer with room for improvement. Add more specific examples." : score >= 40 ? "Fair answer. Focus on structure and concrete details." : "Needs improvement. Restructure using the STAR method.";
  return { feedback, score, tips };
}
