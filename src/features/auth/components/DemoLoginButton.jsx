import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiPlayCircle, FiRefreshCw } from "react-icons/fi";
import { demoLogin } from "../api/authService";
import { getApiError } from "../../../shared/api/errors";
import { useAuth } from "../../../shared/auth/useAuth";
import { useToast } from "../../../shared/components/useToast";

// One-click entry into the shared, read-only demo workspace - no
// registration, no credentials. Rendered on both the landing page hero and
// the auth card, so the styling class is injectable.
export function DemoLoginButton({ className = "secondary-button" }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { persistSession } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  async function handleClick() {
    setIsSubmitting(true);

    try {
      const payload = await demoLogin();
      persistSession(payload);
      notify({
        title: "Welcome to the demo",
        description:
          "You're browsing a shared, read-only demo workspace with real data in it.",
        tone: "success",
      });
      navigate("/workspace/issues");
    } catch (error) {
      notify({
        title: "Demo unavailable",
        description: getApiError(error),
        tone: "danger",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <button
      className={className}
      type="button"
      disabled={isSubmitting}
      onClick={handleClick}
    >
      {isSubmitting ? <FiRefreshCw className="spin" /> : <FiPlayCircle />}
      Try the live demo
    </button>
  );
}

export default DemoLoginButton;
