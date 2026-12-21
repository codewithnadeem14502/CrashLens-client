import { Link } from "react-router-dom";
import { FiArrowRight, FiHeart, FiShield } from "react-icons/fi";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { useAuth } from "../../shared/auth/useAuth";
import { IntroSection } from "../../features/engineering/components/IntroSection";
import { FeatureOverview } from "../../features/engineering/components/FeatureOverview";
import { WorkflowDiagram } from "../../features/engineering/components/WorkflowDiagram";
import { TechStackSection } from "../../features/engineering/components/TechStackSection";
import { CodeSampleSection } from "../../features/engineering/components/CodeSampleSection";
import { EngineeringFaq } from "../../features/engineering/components/EngineeringFaq";

// Public reference page - deliberately not behind ProtectedRoute and NOT
// rendered inside WorkspaceLayout: it must work with no session at all, so
// it carries its own minimal top bar instead of the workspace sidebar
// (which renders profile/sign-out state and links to protected pages).
export function EngineeringPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="engineering-shell">
      <header className="engineering-topbar">
        <Link className="engineering-brand" to="/" aria-label="CrashLens home">
          <span className="brand-mark small">
            <FiShield />
          </span>
          <span>CrashLens</span>
        </Link>
        <div className="report-topbar-actions">
          <Link className="text-button" to="/test-report">
            Verification report
          </Link>
          <Link
            className="primary-button"
            to={isAuthenticated ? "/workspace/projects" : "/auth"}
          >
            {isAuthenticated ? "Open dashboard" : "Sign in"}
            <FiArrowRight />
          </Link>
        </div>
      </header>

      <main className="engineering-page">
        <IntroSection />
        <FeatureOverview />
        <WorkflowDiagram />
        <TechStackSection />
        <CodeSampleSection />
        <EngineeringFaq />
      </main>

      <footer className="engineering-footer">
        <div className="engineering-footer-content">
          <p className="engineering-footer-copyright">
            © 2027 CrashLens. All rights reserved.
          </p>
          <p className="engineering-footer-credit">
            <span>Made with</span>{" "}
            <FiHeart aria-hidden="true" focusable="false" />
            {" "}<span>JavaScript by</span>{" "}
            <strong>Nadeem</strong>
          </p>
          <nav aria-label="Social profiles" className="engineering-footer-socials">
            <a
              aria-label="Nadeem on LinkedIn"
              className="engineering-footer-social-link linkedin"
              href="https://www.linkedin.com/in/codewithnadeem/"
              rel="noopener noreferrer"
              target="_blank"
            >
              <FaLinkedin aria-hidden="true" focusable="false" />
            </a>
            <a
              aria-label="Nadeem on GitHub"
              className="engineering-footer-social-link github"
              href="https://github.com/codewithnadeem14502"
              rel="noopener noreferrer"
              target="_blank"
            >
              <FaGithub aria-hidden="true" focusable="false" />
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export default EngineeringPage;
