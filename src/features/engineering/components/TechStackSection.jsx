import { FiActivity, FiShield } from "react-icons/fi";
import { FaAws } from "react-icons/fa6";
import {
  SiEslint,
  SiExpress,
  SiHostinger,
  SiJsonwebtokens,
  SiMongodb,
  SiNodedotjs,
  SiNpm,
  SiRabbitmq,
  SiReact,
  SiReactrouter,
  SiRedis,
  SiTailwindcss,
  SiTestinglibrary,
  SiVite,
  SiVitest,
} from "react-icons/si";
import { TECH_STACK_LOGOS } from "../content/techStack";

const TECH_LOGOS = {
  activity: FiActivity,
  aws: FaAws,
  crashlens: FiShield,
  eslint: SiEslint,
  express: SiExpress,
  jwt: SiJsonwebtokens,
  hostinger: SiHostinger,
  mongodb: SiMongodb,
  node: SiNodedotjs,
  npm: SiNpm,
  rabbitmq: SiRabbitmq,
  react: SiReact,
  reactRouter: SiReactrouter,
  redis: SiRedis,
  tailwind: SiTailwindcss,
  testingLibrary: SiTestinglibrary,
  vite: SiVite,
  vitest: SiVitest,
};

const TECH_COLORS = {
  activity: "var(--accent-soft)",
  aws: "#ff9900",
  crashlens: "var(--accent-soft)",
  eslint: "#7c6de8",
  express: "var(--text)",
  jwt: "#fb015b",
  hostinger: "#673de6",
  mongodb: "#47a248",
  node: "#5fa04e",
  npm: "#cb3837",
  rabbitmq: "#ff6600",
  react: "#61dafb",
  reactRouter: "#ca4245",
  redis: "#ff4438",
  tailwind: "#06b6d4",
  testingLibrary: "#e33332",
  vite: "#a78bfa",
  vitest: "#fcc72b",
};

const LOGO_ROW_LENGTHS = [3, 4, 4, 4, 3];

function getLogoPlacement(index) {
  let remaining = index;

  for (const [row, rowLength] of LOGO_ROW_LENGTHS.entries()) {
    if (remaining < rowLength) {
      const startColumn = 6 - rowLength;

      return {
        gridRow: row + 1,
        gridColumn: `${startColumn + remaining * 2} / span 2`,
      };
    }

    remaining -= rowLength;
  }

  return undefined;
}

function TechnologyLogo({ technology, placement }) {
  const Icon = TECH_LOGOS[technology.icon] ?? SiNpm;

  return (
    <li className="engineering-tech-logo-item" style={placement}>
      <span
        aria-label={technology.name}
        className="engineering-tech-logo"
        role="img"
      >
        <Icon
          className="engineering-tech-logo-icon"
          color={TECH_COLORS[technology.icon] ?? "var(--accent-soft)"}
          aria-hidden="true"
          focusable="false"
        />
      </span>
    </li>
  );
}

export function TechStackSection() {
  return (
    <section
      className="engineering-tech-stack"
      id="technology-stack"
      aria-labelledby="engineering-tech-stack-title"
    >
      <header className="engineering-tech-stack-heading">
        <p className="engineering-eyebrow">IMPLEMENTATION</p>
        <h2 id="engineering-tech-stack-title">Technology stack</h2>
      </header>

      <ul
        aria-label="CrashLens technology logos"
        className="engineering-tech-logo-cloud"
      >
        {TECH_STACK_LOGOS.map((technology, index) => (
          <TechnologyLogo
            key={technology.name}
            technology={technology}
            placement={getLogoPlacement(index)}
          />
        ))}
      </ul>
    </section>
  );
}

export default TechStackSection;
