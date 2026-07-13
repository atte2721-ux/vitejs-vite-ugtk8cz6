import { createContext, useContext, useState, type ReactNode } from "react";

export type Lang = "en" | "es" | "hi";

const STRINGS: Record<string, Record<Lang, string>> = {
  "nav.home": { en: "Home", es: "Inicio", hi: "होम" },
  "nav.resume": { en: "Resume Builder", es: "Creador de CV", hi: "रिज्यूमे" },
  "nav.cover": { en: "Cover Letter", es: "Carta de Presentación", hi: "कवर लेटर" },
  "nav.jobs": { en: "Job Search", es: "Búsqueda de Empleo", hi: "नौकरी खोज" },
  "nav.interview": { en: "Interview Practice", es: "Práctica de Entrevista", hi: "साक्षात्कार" },
  "nav.skills": { en: "Skill Tests", es: "Pruebas de Habilidad", hi: "स्किल टेस्ट" },
  "nav.learning": { en: "Learning Center", es: "Centro de Aprendizaje", hi: "लर्निंग सेंटर" },
  "nav.saved": { en: "Saved Documents", es: "Documentos Guardados", hi: "सहेजे गए दस्तावेज़" },
  "nav.profile": { en: "Profile", es: "Perfil", hi: "प्रोफ़ाइल" },
  "nav.settings": { en: "Settings", es: "Configuración", hi: "सेटिंग्स" },
  "nav.about": { en: "About", es: "Acerca de", hi: "परिचय" },
  "nav.contact": { en: "Contact Support", es: "Soporte", hi: "सहायता" },
  "home.welcome": { en: "Welcome", es: "Bienvenido", hi: "स्वागत" },
  "home.tagline": { en: "Your all-in-one AI career toolkit", es: "Tu kit de carrera todo en uno", hi: "आपका ऑल-इन-वन एआई करियर टूलकिट" },
  "home.quickActions": { en: "Quick Actions", es: "Acciones Rápidas", hi: "त्वरित क्रियाएं" },
  "home.recentActivity": { en: "Recent Activity", es: "Actividad Reciente", hi: "हाल की गतिविधि" },
};

const I18nContext = createContext<{ t: (k: string) => string; lang: Lang; setLang: (l: Lang) => void } | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem("cl-lang") as Lang) || "en");
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem("cl-lang", l); };
  const t = (key: string) => STRINGS[key]?.[lang] || key;
  return <I18nContext.Provider value={{ t, lang, setLang }}>{children}</I18nContext.Provider>;
}
export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
