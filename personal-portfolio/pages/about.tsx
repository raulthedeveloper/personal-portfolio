import React from "react";
import Link from "next/link";
import Layout from "../components/portfolio/Layout";
import Icon from "../components/portfolio/Icon";
import { github } from "../lib/portfolio";


export default function About() {
  return (
    <Layout title="About">
      <section className="page-intro">
        <span className="accent-rule" />
        <h1>Engineer. Builder. Always learning.</h1>
        <p>I’m Raul Rodriguez, a software engineer working across the stack.</p>
      </section>
      <div className="about-grid">
        <article className="panel about-copy">
          <h2>Thoughtful software, from end to end.</h2>
          <p>
            I work with C#, ASP.NET Core, React, and TypeScript to build web
            applications and APIs. I care about the details that make a system
            understandable: clear contracts, simple architecture, and code that
            is easy to change.
          </p>
          <p>
            This portfolio is an ongoing engineering project of its own — a
            place to share my work, document technical decisions, and experiment
            with the next thing I want to learn.
          </p>
          <Link href="/engineering-lab">
            <a className="button button-outline">Explore the engineering lab</a>
          </Link>
        </article>
        <aside className="panel about-principles">
          <Icon name="code" size={39} />
          <h2>How I approach the work</h2>
          <ul>
            <li>Start with the simplest useful solution.</li>
            <li>Make boundaries and responsibilities clear.</li>
            <li>Validate behavior, not assumptions.</li>
            <li>Keep learning through practical projects.</li>
          </ul>
        </aside>
      </div>
      <section className="panel contact-panel" id="contact">
        <div>
          <span className="eyebrow">Let’s connect</span>
          <h2>Have something worth building?</h2>
          <p>Explore my repositories and connect with me on GitHub.</p>
        </div>
        <a
          className="button button-primary"
          href={github}
          target="_blank"
          rel="noreferrer"
        >
          <Icon name="github" />
          Find me on GitHub
        </a>
      </section>
    </Layout>
  );
}
