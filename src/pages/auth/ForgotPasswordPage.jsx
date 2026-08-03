import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { ForgotPasswordForm } from "../../features/auth/components/ForgotPasswordForm";
import { AuthLayout } from "../../shared/layouts/AuthLayout";

export function ForgotPasswordPage() {
  return (
    <AuthLayout>
      <div className="tabs-root">
        <p className="eyebrow">Change password</p>
        <h2>Update your password</h2>
        <p className="muted">
          Confirm your current password, then choose a new one. If you've
          forgotten it entirely, ask an admin in your organization to reset
          it for you.
        </p>
        <ForgotPasswordForm />
        <Link className="text-button" to="/auth">
          <FiArrowLeft />
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
