import React from "react";
import Link from "next/link";
import Icon from "./Icon";
import { dateRange, Experience, toolkit } from "../../lib/portfolio";

export function SectionHeading({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <span className="accent-rule" />
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

export function ExperienceSummary({
  experience,
  unavailable,
}: {
  experience: Experience[];
  unavailable: boolean;
}) {
  if (unavailable)
    return (
      <div className="notice" role="status">
        Experience is temporarily unavailable. Please check back shortly.
      </div>
    );
  if (!experience.length)
    return (
      <div className="empty-state">
        Professional experience will be added here soon.
      </div>
    );
  return (
    <div className="experience-summary">
      {experience.slice(0, 2).map(({ id, details }) => (
        <Link href="/experience" key={id}>
          <a className="experience-strip panel">
            <span className="building-icon">
              <Icon name="building" size={31} />
            </span>
            <div className="strip-copy">
              <h3>{details.title}</h3>
              <p>
                {details.company}
                <span>·</span>Software Engineer
              </p>
            </div>
            <span className="date-label">
              <Icon name="calendar" size={18} />
              {dateRange(details)}
            </span>
          </a>
        </Link>
      ))}
    </div>
  );
}

export function Architecture({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`architecture ${compact ? "architecture-compact" : ""}`}
      aria-label="Frontend connects to ASP.NET Core API; PostgreSQL is planned"
    >
      <div className="architecture-node">
        <Icon name="monitor" size={29} />
        <strong>Frontend</strong>
        <small>React + TypeScript</small>
      </div>
      <span className="connector">
        <Icon name="arrow" size={27} />
      </span>
      <div className="architecture-node architecture-api">
        <Icon name="code" size={31} />
        <strong>ASP.NET Core API</strong>
        <small>.NET 10</small>
      </div>
      <span className="connector">
        <Icon name="arrow" size={27} />
      </span>
      <div className="architecture-node planned">
        <Icon name="database" size={30} />
        <strong>PostgreSQL</strong>
        <small>planned</small>
      </div>
    </div>
  );
}

export function Toolkit({ detailed = false }: { detailed?: boolean }) {
  if (detailed)
    return (
      <div className="toolkit-detailed">
        {toolkit.map((group) => (
          <article className="panel toolkit-category" key={group.title}>
            <h3>
              <Icon name={group.icon} />
              {group.title}
            </h3>
            <ul>
              {[
                ...group.skills.map((name) => ({ name, learning: false })),
                ...group.learning.map((name) => ({ name, learning: true })),
              ].map((skill) => (
                <li key={skill.name}>
                  <span>{skill.name}</span>
                  <span
                    className={`skill-label ${skill.learning ? "learning" : ""}`}
                  >
                    {skill.learning ? "Learning" : "Core skill"}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    );
  const groups = [
    {
      title: "Backend",
      icon: "code",
      description: "Reliable web APIs and application services.",
      skills: ["C#", ".NET", "ASP.NET Core"],
    },
    {
      title: "Frontend",
      icon: "monitor",
      description: "Modern, responsive, and maintainable web interfaces.",
      skills: ["React", "TypeScript", "HTML / CSS"],
    },
    {
      title: "Data & infrastructure",
      icon: "database",
      description: "Exploring data persistence and consistent environments.",
      skills: ["SQL", "PostgreSQL", "Docker"],
    },
  ];
  return (
    <div className="toolkit-grid">
      {groups.map((group) => (
        <article key={group.title} className="panel toolkit-card">
          <Icon name={group.icon} size={33} />
          <h3>{group.title}</h3>
          <p>{group.description}</p>
          <div className="tags">
            {group.skills.map((skill) => (
              <span className="tag" key={skill}>
                {skill}
              </span>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

export function Focus() {
  return (
    <aside className="panel engineering-focus">
      <h2>
        <Icon name="target" size={29} />
        Engineering focus
      </h2>
      <p>
        Core technologies and areas of focus in my professional development and
        ongoing work.
      </p>
      {[
        ["code", "C# / ASP.NET Core", "Backend development and building APIs."],
        [
          "sparkles",
          "React / TypeScript",
          "Modern, component-based web applications.",
        ],
        [
          "database",
          "SQL / PostgreSQL",
          "Data modeling, querying, and persistence.",
        ],
        ["box", "Docker", "Exploring containerized environments."],
        ["layers", "CI/CD", "Learning build, test, and deployment automation."],
      ].map(([icon, title, copy]) => (
        <div className="focus-item" key={title}>
          <Icon name={icon} size={30} />
          <div>
            <strong>{title}</strong>
            <p>{copy}</p>
          </div>
        </div>
      ))}
    </aside>
  );
}
