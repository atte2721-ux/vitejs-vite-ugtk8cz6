import { useState } from "react";
import { Button, Input, Textarea } from "../components/ui";
import { useToast } from "../context/ToastContext";
import { validateEmail, validateRequired, validateMinLength } from "../lib/validation";
import "./LegalPages.css";

type FormState = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof FormState, string>>;

const SUBJECTS = ["General Inquiry", "Bug Report", "Feature Request", "Account Issue", "Feedback", "Other"];

export function ContactSupportPage() {
  const { notify } = useToast();
  const [form, setForm] = useState<FormState>({ name: "", email: "", subject: "General Inquiry", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = (): boolean => {
    const e: Errors = {};
    const nameErr = validateRequired(form.name, "Name");
    if (nameErr) e.name = nameErr;
    const emailErr = validateRequired(form.email, "Email");
    if (emailErr) e.email = emailErr ?? validateEmail(form.email) ?? undefined;
    else if (validateEmail(form.email)) e.email = validateEmail(form.email)!;
    const subjectErr = validateRequired(form.subject, "Subject");
    if (subjectErr) e.subject = subjectErr;
    const messageErr = validateRequired(form.message, "Message") ?? validateMinLength(form.message, 10, "Message");
    if (messageErr) e.message = messageErr;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) { notify("Please fix the errors before submitting", "error"); return; }
    setSubmitting(true);
    // Simulate submission (data is local-only per privacy policy)
    setTimeout(() => {
      setSubmitting(false);
      setForm({ name: "", email: "", subject: "General Inquiry", message: "" });
      setErrors({});
      notify("Message sent! We'll get back to you soon.", "success");
    }, 800);
  };

  const set = (key: keyof FormState, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }));
  };

  return (
    <div className="contact-page">
      <div className="page-head">
        <h1>Contact Support</h1>
        <p>Have a question, found a bug, or want to share feedback? We'd love to hear from you.</p>
      </div>

      <div className="contact-layout">
        <form className="contact-form" onSubmit={e => { e.preventDefault(); submit(); }}>
          <div className="contact-form-grid">
            <div>
              <Input label="Your Name *" value={form.name} onChange={e => set("name", e.target.value)} placeholder="Jane Doe" />
              {errors.name && <span className="contact-error">{errors.name}</span>}
            </div>
            <div>
              <Input label="Email *" type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="jane@example.com" />
              {errors.email && <span className="contact-error">{errors.email}</span>}
            </div>
          </div>
          <div>
            <label className="field">
              <span className="field-label">Subject *</span>
              <select className="select" value={form.subject} onChange={e => set("subject", e.target.value)}>
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            {errors.subject && <span className="contact-error">{errors.subject}</span>}
          </div>
          <div>
            <Textarea label="Message *" rows={6} value={form.message} onChange={e => set("message", e.target.value)} placeholder="Tell us how we can help…" />
            {errors.message && <span className="contact-error">{errors.message}</span>}
          </div>
          <div className="contact-form-actions">
            <Button type="submit" disabled={submitting}>{submitting ? "Sending…" : "📤 Send Message"}</Button>
          </div>
        </form>

        <aside className="contact-info">
          <div className="contact-info-card">
            <span className="contact-info-icon">⏱️</span>
            <h3>Response Time</h3>
            <p>We typically respond within 1-2 business days.</p>
          </div>
          <div className="contact-info-card">
            <span className="contact-info-icon">🔒</span>
            <h3>Privacy</h3>
            <p>Your message is handled privately. We never share your information with third parties.</p>
          </div>
          <div className="contact-info-card">
            <span className="contact-info-icon">💡</span>
            <h3>Quick Tip</h3>
            <p>For bug reports, please include the steps to reproduce the issue and your browser/device info.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default ContactSupportPage;
