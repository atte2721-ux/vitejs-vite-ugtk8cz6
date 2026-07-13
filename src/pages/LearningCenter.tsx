import { useState } from "react";
import { ARTICLES, type Article } from "../lib/articles";
import { Button, Badge, EmptyState } from "../components/ui";
import "./LegalPages.css";

function renderMarkdown(md: string): string {
  // Lightweight markdown renderer: headings, bold, lists, paragraphs
  const lines = md.split("\n");
  let html = "";
  let inList = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) { if (inList) { html += "</ul>"; inList = false; } html += ""; continue; }
    if (trimmed.startsWith("## ")) { if (inList) { html += "</ul>"; inList = false; } html += `<h2>${inline(trimmed.slice(3))}</h2>`; continue; }
    if (trimmed.startsWith("### ")) { if (inList) { html += "</ul>"; inList = false; } html += `<h3>${inline(trimmed.slice(4))}</h3>`; continue; }
    if (trimmed.startsWith("- ")) { if (!inList) { html += "<ul>"; inList = true; } html += `<li>${inline(trimmed.slice(2))}</li>`; continue; }
    if (/^\d+\.\s/.test(trimmed)) { if (!inList) { html += "<ol>"; inList = false; } html += `<li>${inline(trimmed.replace(/^\d+\.\s/, ""))}</li>`; continue; }
    if (inList) { html += "</ul>"; inList = false; }
    html += `<p>${inline(trimmed)}</p>`;
  }
  if (inList) html += "</ul>";
  return html;
}
function inline(s: string): string {
  return s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

export function LearningCenterPage() {
  const [active, setActive] = useState<Article | null>(null);
  const [filter, setFilter] = useState<string>("All");

  const categories = ["All", ...Array.from(new Set(ARTICLES.map(a => a.category)))];
  const filtered = filter === "All" ? ARTICLES : ARTICLES.filter(a => a.category === filter);

  if (active) {
    return (
      <div className="lc-article">
        <button className="lc-back" onClick={() => setActive(null)}>← Back to Articles</button>
        <div className="lc-article-head">
          <span className="lc-article-icon">{active.icon}</span>
          <div>
            <Badge variant="primary">{active.category}</Badge>
            <h1>{active.title}</h1>
            <span className="lc-article-meta">{active.readTime}</span>
          </div>
        </div>
        <div className="lc-article-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(active.content) }} />
        <div className="lc-article-foot">
          <Button variant="secondary" onClick={() => setActive(null)}>← All Articles</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="lc-page">
      <div className="page-head">
        <h1>Learning Center</h1>
        <p>Read expert guides to boost your career and job search.</p>
      </div>

      <div className="lc-filters">
        {categories.map(c => (
          <button key={c} className={`lc-filter-chip ${filter === c ? "active" : ""}`} onClick={() => setFilter(c)}>{c}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="📚" title="No articles found" message="Try a different category filter." />
      ) : (
        <div className="lc-grid">
          {filtered.map(a => (
            <button key={a.id} className="lc-card" onClick={() => setActive(a)}>
              <span className="lc-card-icon">{a.icon}</span>
              <Badge variant="primary">{a.category}</Badge>
              <h3>{a.title}</h3>
              <p>{a.excerpt}</p>
              <span className="lc-card-meta">{a.readTime}</span>
              <span className="lc-card-cta">Read article →</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default LearningCenterPage;
