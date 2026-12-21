import React, { useEffect, useState } from "react";
import Layout from "../components/portfolio/Layout";
import Icon from "../components/portfolio/Icon";
import { Architecture } from "../components/portfolio/Sections";
import InventoryDemo from "../components/portfolio/InventoryDemo";
import { github } from "../lib/portfolio";

export default function EngineeringLab() {
  const [selected, setSelected] = useState("portfolio");
  useEffect(() => {
    const update = () =>
      setSelected(
        window.location.hash === "#inventory" ? "inventory" : "portfolio",
      );
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  function select(value: string) {
    setSelected(value);
    window.history.replaceState(null, "", `#${value}`);
  }
  return (
    <Layout title="Engineering lab">
      <section className="page-intro lab-intro">
        <h1>Engineering lab</h1>
        <p>Technical demonstrations and personal experiments.</p>
      </section>
      <div className="lab-grid">
        <article className="panel lab-project" id="portfolio">
          <header>
            <span className="project-icon">
              <Icon name="monitor" size={31} />
            </span>
            <div>
              <h2>Portfolio Modernization</h2>
              <p>
                A full refresh of my portfolio, migrating to a maintainable
                architecture with a dedicated API and a planned relational
                database.
              </p>
            </div>
            <span className="badge badge-amber">In progress</span>
          </header>
          <div className="project-preview">
            <Architecture />
          </div>
          <footer>
            <div className="tags">
              <strong>Tech:</strong>
              {[
                "React",
                "TypeScript",
                "ASP.NET Core",
                "PostgreSQL (planned)",
              ].map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <button className="text-button" onClick={() => select("portfolio")}>
              View case study
            </button>
          </footer>
        </article>
        <article className="panel lab-project" id="inventory">
          <header>
            <span className="project-icon">
              <Icon name="layers" size={31} />
            </span>
            <div>
              <h2>Inventory API</h2>
              <p>
                An interactive product-management prototype demonstrating CRUD
                workflows. A foundation for a future ASP.NET Core inventory
                service.
              </p>
            </div>
            <span className="badge badge-amber">
              <Icon name="flask" size={15} />
              Browser demo
            </span>
          </header>
          <InventoryDemo />
          <footer>
            <div className="tags">
              <strong>Tech:</strong>
              {["React", "TypeScript", "API design"].map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <button className="text-button" onClick={() => select("inventory")}>
              View case study
            </button>
          </footer>
        </article>
      </div>
      <section className="panel featured-study" aria-live="polite">
        <span className="eyebrow">Featured case study</span>
        <h2>
          {selected === "portfolio"
            ? "Portfolio Modernization"
            : "Inventory API prototype"}
        </h2>
        <p className="study-intro">
          {selected === "portfolio"
            ? "A deeper look at the ongoing modernization of my portfolio, from the goals and architecture to the technical decisions and planned migration."
            : "Exploring product management through a small, interactive prototype before introducing a dedicated backend."}
        </p>
        <div className="study-top">
          <article className="panel study-panel">
            <h3>
              <Icon name="info" />
              Overview
            </h3>
            <p>
              {selected === "portfolio"
                ? "Modernize my portfolio with a focused ASP.NET Core API and a typed React frontend. The current implementation stores content in JSON, supports an experience editor, and separates public content from drafts. PostgreSQL is the planned next step."
                : "The browser demo supports adding, editing, and removing products, with unique SKUs and numeric validation. Demo data is held in memory, making the interaction easy to explore without changing a production database."}
            </p>
          </article>
          <article className="panel study-panel">
            <h3>
              <Icon name="layers" />
              Architecture
            </h3>
            <Architecture compact />
          </article>
        </div>
        <div className="study-bottom">
          <article className="panel study-panel">
            <h3>
              <Icon name="settings" />
              Technical decisions
            </h3>
            <ul className="decision-list">
              <li>
                <strong>ASP.NET Core:</strong> explicit API contracts and
                server-side validation.
              </li>
              <li>
                <strong>React + TypeScript:</strong> reusable components and
                clear state ownership.
              </li>
              <li>
                <strong>JSON persistence:</strong> a simple starting point
                before a database migration.
              </li>
              <li>
                <strong>Separate boundaries:</strong> public reads and
                development-only CMS writes.
              </li>
            </ul>
          </article>
          <article className="panel study-panel source-panel">
            <h3>
              <Icon name="code" />
              Source code
            </h3>
            <p>
              Explore my public repositories and follow the work as it evolves.
            </p>
            <a
              className="button button-amber-outline"
              href={github}
              target="_blank"
              rel="noreferrer"
            >
              <Icon name="github" />
              View repositories
            </a>
          </article>
          <article className="panel study-panel">
            <h3>
              <Icon name="layers" />
              Migration phases
            </h3>
            <ol className="migration-phases">
              <li className="phase-current">
                <strong>Phase 1 — Foundation (in progress)</strong>
                <span>
                  API contracts, content editor, and the new portfolio.
                </span>
              </li>
              <li>
                <strong>Phase 2 — Data layer (planned)</strong>
                <span>
                  Introduce PostgreSQL and database-backed persistence.
                </span>
              </li>
              <li>
                <strong>Phase 3 — Content (planned)</strong>
                <span>
                  Replace placeholder content with confirmed career details.
                </span>
              </li>
              <li>
                <strong>Phase 4 — Launch (planned)</strong>
                <span>Add authentication, validate, and deploy.</span>
              </li>
            </ol>
          </article>
        </div>
      </section>
    </Layout>
  );
}
