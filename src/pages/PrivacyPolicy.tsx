import { Link } from "react-router-dom";
import { Button } from "../components/ui";
import "./LegalPages.css";

export function PrivacyPolicyPage() {
  return (
    <div className="legal-page">
      <div className="legal-head">
        <span className="legal-icon">🔒</span>
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Last updated: January 2026</p>
      </div>

      <div className="legal-content">
        <section>
          <h2>1. Introduction</h2>
          <p>This Career Toolkit application ("we", "us", "our") respects your privacy and is committed to protecting your personal data. This policy explains how we handle information when you use our application.</p>
        </section>

        <section>
          <h2>2. Data Storage</h2>
          <p>All data you create in this application — including your profile, resumes, cover letters, saved jobs, applications, test scores, and interview sessions — is stored locally in your browser using the localStorage API. We do not transmit, store, or process your data on any external server.</p>
          <p>Because data is stored locally, clearing your browser data or using a different device will not carry your information over. You can clear all stored data at any time from the Settings page.</p>
        </section>

        <section>
          <h2>3. Information We Collect</h2>
          <ul>
            <li><strong>Profile information:</strong> Name, email, phone, location, and target job title you voluntarily provide.</li>
            <li><strong>Generated content:</strong> Resumes, cover letters, and other documents you create.</li>
            <li><strong>Activity data:</strong> Saved jobs, applications, test scores, and interview practice results.</li>
            <li><strong>Preferences:</strong> Theme, language, and notification settings.</li>
          </ul>
        </section>

        <section>
          <h2>4. How We Use Your Data</h2>
          <p>Your data is used solely to provide the features of this application — generating documents, tracking your job search, and personalizing your experience. We do not sell, rent, or share your data with third parties.</p>
        </section>

        <section>
          <h2>5. AI Features</h2>
          <p>When you use AI-powered features (resume generation, cover letter drafting, interview feedback, skill suggestions), the text you submit is processed to generate a response. We do not store these submissions beyond what is saved locally in your browser.</p>
        </section>

        <section>
          <h2>6. Your Rights</h2>
          <ul>
            <li><strong>Access:</strong> You can view all your data within the app at any time.</li>
            <li><strong>Deletion:</strong> You can delete individual items or clear all data from Settings.</li>
            <li><strong>Control:</strong> You control your privacy settings, including profile visibility and score sharing.</li>
          </ul>
        </section>

        <section>
          <h2>7. Cookies</h2>
          <p>This application does not use cookies. All persistence is handled through browser localStorage.</p>
        </section>

        <section>
          <h2>8. Children's Privacy</h2>
          <p>This application is intended for job seekers and is not directed at children under 16. We do not knowingly collect data from children.</p>
        </section>

        <section>
          <h2>9. Changes to This Policy</h2>
          <p>We may update this policy from time to time. Changes will be reflected on this page with an updated revision date.</p>
        </section>

        <section>
          <h2>10. Contact Us</h2>
          <p>If you have questions about this Privacy Policy, please reach out via our <Link to="/contact">Contact Support</Link> page.</p>
        </section>
      </div>

      <div className="legal-foot">
        <Link to="/terms"><Button variant="ghost">View Terms of Service</Button></Link>
        <Link to="/about"><Button variant="ghost">About App</Button></Link>
      </div>
    </div>
  );
}

export default PrivacyPolicyPage;
