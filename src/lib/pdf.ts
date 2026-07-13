import type { ResumeContent } from "./store";

function esc(s: string): string { return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

function openPrint(title: string, body: string): void {
  const iframe = document.createElement("iframe");
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (!doc) return;
  doc.open();
  doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
  <style>
    @page{margin:.6in}
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:"Inter","Segoe UI",Arial,sans-serif;color:#1a1a2e;font-size:13px;line-height:1.55}
    .rh{text-align:center;margin-bottom:20px;padding-bottom:16px;border-bottom:2.5px solid #1d57d4}
    .rn{font-size:26px;font-weight:700;color:#0d1b2a;margin-bottom:6px}
    .rc{font-size:12px;color:#555;display:flex;flex-wrap:wrap;justify-content:center;gap:4px 12px}
    .rc span:not(:last-child)::after{content:" ·";color:#aaa}
    h2{font-size:12px;text-transform:uppercase;letter-spacing:1.2px;color:#1d57d4;margin:18px 0 8px;padding-bottom:4px;border-bottom:1px solid #e0e0e0;font-weight:600}
    .sum{font-size:13px;line-height:1.6;color:#333}
    .ei{margin-bottom:14px}
    .eh{display:flex;justify-content:space-between;align-items:baseline}
    .et{font-size:14px;font-weight:600;color:#0d1b2a}
    .ed{font-size:12px;color:#666;white-space:nowrap}
    .ec{font-size:13px;color:#1d57d4;font-weight:500;margin-bottom:4px}
    ul{margin:4px 0 4px 18px}li{margin-bottom:3px;line-height:1.5}
    .sk{display:flex;flex-wrap:wrap;gap:6px}
    .st{background:#eef5ff;color:#1d57d4;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:500}
    .cl{font-size:13px;line-height:1.7;white-space:pre-wrap}
    .cd{font-size:12px;color:#666;margin-bottom:16px}
  </style></head><body>${body}</body></html>`);
  doc.close();
  setTimeout(() => { iframe.contentWindow?.focus(); iframe.contentWindow?.print(); setTimeout(() => { if (iframe.parentNode) document.body.removeChild(iframe); }, 1000); }, 300);
}

export function exportResumePdf(name: string, html: string): void { openPrint(name || "Resume", html); }

export function exportCoverLetterPdf(name: string, content: string): void {
  const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  openPrint(name || "Cover Letter", `<div class="cd">${date}</div><div class="cl">${esc(content)}</div>`);
}

export function renderResumePdfHtml(c: ResumeContent): string {
  const p = c.personal;
  const contacts = [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean);
  const contactHtml = contacts.length ? `<div class="rc">${contacts.map(c => `<span>${esc(c)}</span>`).join("")}</div>` : "";
  const summaryHtml = c.summary ? `<h2>Summary</h2><p class="sum">${esc(c.summary)}</p>` : "";
  const expHtml = c.experience.length ? `<h2>Experience</h2>${c.experience.map(e => `<div class="ei"><div class="eh"><span class="et">${esc(e.position||"Position")}</span><span class="ed">${esc(e.startDate)} – ${esc(e.current?"Present":e.endDate)}</span></div><div class="ec">${esc(e.company)}${e.location?` · ${esc(e.location)}`:""}</div>${e.bullets.filter(Boolean).length?`<ul>${e.bullets.filter(Boolean).map(b=>`<li>${esc(b)}</li>`).join("")}</ul>`:""}</div>`).join("")}` : "";
  const eduHtml = c.education.length ? `<h2>Education</h2>${c.education.map(e => `<div class="ei"><div class="eh"><span class="et">${esc(e.degree)}${e.field?` in ${esc(e.field)}`:""}</span><span class="ed">${esc(e.startDate)} – ${esc(e.endDate)}</span></div><div class="ec">${esc(e.institution)}${e.gpa?` · GPA: ${esc(e.gpa)}`:""}</div></div>`).join("")}` : "";
  const skillsHtml = c.skills.length ? `<h2>Skills</h2><div class="sk">${c.skills.map(s=>`<span class="st">${esc(s)}</span>`).join("")}</div>` : "";
  const projHtml = c.projects.filter(p=>p.name).length ? `<h2>Projects</h2>${c.projects.filter(p=>p.name).map(p=>`<div class="ei"><div class="et">${esc(p.name)}</div>${p.description?`<div>${esc(p.description)}</div>`:""}${p.technologies?`<div class="ed">Tech: ${esc(p.technologies)}</div>`:""}</div>`).join("")}` : "";
  const certHtml = c.certifications.filter(c=>c.name).length ? `<h2>Certifications</h2>${c.certifications.filter(c=>c.name).map(c=>`<div class="ei"><span class="et">${esc(c.name)}</span> <span class="ed">— ${esc(c.issuer)}${c.date?` · ${esc(c.date)}`:""}</span></div>`).join("")}` : "";
  const langHtml = c.languages.filter(l=>l.name).length ? `<h2>Languages</h2>${c.languages.filter(l=>l.name).map(l=>`<div><span class="et">${esc(l.name)}</span> <span class="ed">— ${esc(l.proficiency)}</span></div>`).join("")}` : "";
  const achHtml = c.achievements.filter(Boolean).length ? `<h2>Achievements</h2><ul>${c.achievements.filter(Boolean).map(a=>`<li>${esc(a)}</li>`).join("")}</ul>` : "";
  return `<div class="rh"><div class="rn">${esc(p.fullName||"Your Name")}</div>${contactHtml}</div>${summaryHtml}${expHtml}${eduHtml}${skillsHtml}${projHtml}${certHtml}${langHtml}${achHtml}`;
}
