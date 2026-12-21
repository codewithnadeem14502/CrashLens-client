import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { FiHeart } from "react-icons/fi";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-content">
        <p className="site-footer-copyright">
          © {new Date().getFullYear()} CrashLens. All rights reserved.
        </p>
        <p
          aria-label="Made with love and JavaScript by Nadeem"
          className="site-footer-credit"
        >
          <span>Made with</span>{" "}
          <FiHeart aria-hidden="true" focusable="false" />
          {" "}<span>JavaScript by</span>{" "}
          <strong>Nadeem</strong>
        </p>
        <nav aria-label="Social profiles" className="site-footer-socials">
          <a
            aria-label="Nadeem on LinkedIn"
            className="site-footer-social-link linkedin"
            href="https://www.linkedin.com/in/codewithnadeem/"
            rel="noopener noreferrer"
            target="_blank"
          >
            <FaLinkedin aria-hidden="true" focusable="false" />
          </a>
          <a
            aria-label="Nadeem on GitHub"
            className="site-footer-social-link github"
            href="https://github.com/codewithnadeem14502"
            rel="noopener noreferrer"
            target="_blank"
          >
            <FaGithub aria-hidden="true" focusable="false" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
