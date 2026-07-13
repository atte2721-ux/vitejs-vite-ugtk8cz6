import { type ButtonHTMLAttributes, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes, type ReactNode, useEffect } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

export function Button({ variant = "primary", size = "md", block = false, icon = false, className = "", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; block?: boolean; icon?: boolean; }) {
  const cls = ["btn", `btn-${variant}`, size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : "", block ? "btn-block" : "", icon ? "btn-icon" : "", className].filter(Boolean).join(" ");
  return <button className={cls} {...rest}>{children}</button>;
}

export function Input({ label, hint, className = "", ...rest }: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; }) {
  return <label className="field">{label && <span className="field-label">{label}</span>}<input className={`input ${className}`} {...rest} />{hint && <span className="field-hint">{hint}</span>}</label>;
}

export function Textarea({ label, hint, className = "", ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string; }) {
  return <label className="field">{label && <span className="field-label">{label}</span>}<textarea className={`textarea ${className}`} {...rest} />{hint && <span className="field-hint">{hint}</span>}</label>;
}

export function Select({ label, hint, className = "", children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string; hint?: string; }) {
  return <label className="field">{label && <span className="field-label">{label}</span>}<select className={`select ${className}`} {...rest}>{children}</select>{hint && <span className="field-hint">{hint}</span>}</label>;
}

export function Badge({ children, variant = "default" }: { children: ReactNode; variant?: "default" | "primary" | "success" | "warning" | "error" | "accent"; }) {
  return <span className={`badge badge-${variant}`}>{children}</span>;
}

export function Modal({ open, title, onClose, children, footer }: { open: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; }) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", handler); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head"><h3>{title}</h3><Button variant="ghost" icon size="sm" onClick={onClose} aria-label="Close">✕</Button></div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function Spinner() { return <div className="spinner" />; }

export function EmptyState({ icon = "📭", title, message, action }: { icon?: string; title: string; message: string; action?: ReactNode; }) {
  return <div className="empty-state"><div className="empty-icon">{icon}</div><h3>{title}</h3><p>{message}</p>{action}</div>;
}

export function ProgressBar({ value, max = 100 }: { value: number; max?: number; }) {
  const pct = Math.min(100, (value / max) * 100);
  return <div className="progress"><div className="progress-bar" style={{ width: `${pct}%` }}></div></div>;
}
