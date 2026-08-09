import { Link } from "react-router-dom";
import { FiArrowRight, FiShield } from "react-icons/fi";
import { useAuth } from "../../shared/auth/useAuth";
import { IntroSection } from "../../features/engineering/components/IntroSection";
import { FeatureOverview } from "../../features/engineering/components/FeatureOverview";
import { WorkflowDiagram } from "../../features/engineering/components/WorkflowDiagram";
import { PackagesSection } from "../../features/engineering/components/PackagesSection";
import { TechStackSection } from "../../features/engineering/components/TechStackSection";
import { CodeSampleSection } from "../../features/engineering/components/CodeSampleSection";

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
        <header className="issues-header">
          <div>
            <p className="eyebrow">Engineering</p>
            <h1>How CrashLens works</h1>
            <p className="muted">
              Features, the workflow, the stack, and how to send us your first
              error.
            </p>
          </div>
        </header>

        <IntroSection />
        <FeatureOverview />
        <WorkflowDiagram />
        <PackagesSection />
        <TechStackSection />
        <CodeSampleSection />
      </main>
    </div>
  );
}

export default EngineeringPage;
