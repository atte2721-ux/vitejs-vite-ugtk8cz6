import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

type Toast = { id: number; message: string; type: "success" | "error" | "info" };
const ToastContext = createContext<{ toasts: Toast[]; notify: (m: string, t?: Toast["type"]) => void; dismiss: (id: number) => void } | undefined>(undefined);
let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: number) => setToasts(p => p.filter(t => t.id !== id)), []);
  const notify = useCallback((message: string, type: Toast["type"] = "info") => {
    const id = nextId++;
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => dismiss(id), 4000);
  }, [dismiss]);
  return (
    <ToastContext.Provider value={{ toasts, notify, dismiss }}>
      {children}
      <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 200, display: "flex", flexDirection: "column", gap: 8, maxWidth: 360 }}>
        {toasts.map(t => (
          <div key={t.id} onClick={() => dismiss(t.id)} style={{
            display: "flex", alignItems: "center", gap: 12, padding: "12px 20px", borderRadius: "var(--r-md)",
            boxShadow: "var(--shadow-lg)", cursor: "pointer", fontSize: "var(--fs-sm)", fontWeight: 500,
            background: "var(--surface)", color: "var(--text-h)", border: "1px solid var(--border)",
            borderLeft: `4px solid ${t.type === "success" ? "var(--success)" : t.type === "error" ? "var(--error)" : "var(--primary)"}`,
            animation: "slideIn .2s ease",
          }}>
            <span style={{ fontWeight: 700 }}>{t.type === "success" ? "✓" : t.type === "error" ? "!" : "i"}</span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
