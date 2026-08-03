import * as Tabs from "@radix-ui/react-tabs";
import { DemoLoginButton } from "../../features/auth/components/DemoLoginButton";
import { LoginForm } from "../../features/auth/components/LoginForm";
import { RegisterForm } from "../../features/auth/components/RegisterForm";
import { AuthLayout } from "../../shared/layouts/AuthLayout";

export function AuthPage() {
  return (
    <AuthLayout>
      <Tabs.Root defaultValue="login" className="tabs-root">
        <div className="auth-card-heading">
          <span className="auth-card-kicker">Your CrashLens workspace</span>
          <h2>Welcome to clearer debugging</h2>
          <p>Sign in or create an organization to start monitoring.</p>
        </div>
        <Tabs.List className="tabs-list" aria-label="Authentication mode">
          <Tabs.Trigger className="tabs-trigger" value="login">
            Login
          </Tabs.Trigger>
          <Tabs.Trigger className="tabs-trigger" value="register">
            Register
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="login">
          <LoginForm />
        </Tabs.Content>
        <Tabs.Content value="register">
          <RegisterForm />
        </Tabs.Content>
        {/* Inside the card, not a sibling of it: .auth-panel is a
            centering flex row, so a sibling would sit beside the card
            rather than below it. */}
        <div className="auth-demo-row">
          <span className="auth-demo-divider" aria-hidden="true" />
          <span className="auth-demo-caption">
            Just looking around? Explore a shared read-only workspace with
            real data - no account needed.
          </span>
          <DemoLoginButton className="secondary-button auth-demo-button" />
        </div>
      </Tabs.Root>
    </AuthLayout>
  );
}
