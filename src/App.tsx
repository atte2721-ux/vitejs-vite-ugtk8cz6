import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { I18nProvider } from "./context/I18nContext";
import { AppLayout } from "./components/Layout";
import { Spinner } from "./components/ui";

const HomePage = lazy(() => import("./pages/Home").then(m => ({ default: m.HomePage })));
const ResumeBuilderPage = lazy(() => import("./pages/ResumeBuilder").then(m => ({ default: m.ResumeBuilderPage })));
const CoverLetterPage = lazy(() => import("./pages/CoverLetter").then(m => ({ default: m.CoverLetterPage })));
const JobSearchPage = lazy(() => import("./pages/JobSearch").then(m => ({ default: m.JobSearchPage })));
const InterviewPage = lazy(() => import("./pages/Interview").then(m => ({ default: m.InterviewPage })));
const SkillTestsPage = lazy(() => import("./pages/SkillTests").then(m => ({ default: m.SkillTestsPage })));
const SavedDocumentsPage = lazy(() => import("./pages/SavedDocuments").then(m => ({ default: m.SavedDocumentsPage })));
const ProfilePage = lazy(() => import("./pages/Profile").then(m => ({ default: m.ProfilePage })));
const SettingsPage = lazy(() => import("./pages/Settings").then(m => ({ default: m.SettingsPage })));
const LearningCenterPage = lazy(() => import("./pages/LearningCenter").then(m => ({ default: m.LearningCenterPage })));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicy").then(m => ({ default: m.PrivacyPolicyPage })));
const TermsOfServicePage = lazy(() => import("./pages/TermsOfService").then(m => ({ default: m.TermsOfServicePage })));
const AboutPage = lazy(() => import("./pages/About").then(m => ({ default: m.AboutPage })));
const ContactSupportPage = lazy(() => import("./pages/ContactSupport").then(m => ({ default: m.ContactSupportPage })));

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppLayout>
              <Suspense fallback={<div style={{ padding: 48, textAlign: "center" }}><Spinner /></div>}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/resume" element={<ResumeBuilderPage />} />
                  <Route path="/cover-letter" element={<CoverLetterPage />} />
                  <Route path="/jobs" element={<JobSearchPage />} />
                  <Route path="/interview" element={<InterviewPage />} />
                  <Route path="/skills" element={<SkillTestsPage />} />
                  <Route path="/saved" element={<SavedDocumentsPage />} />
                  <Route path="/learning" element={<LearningCenterPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/privacy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsOfServicePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactSupportPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </AppLayout>
          </BrowserRouter>
        </ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
