import React from "react";
import Layout from "../components/portfolio/Layout";
import {
  Focus,
  SectionHeading,
  Toolkit,
} from "../components/portfolio/Sections";

export default function Skills() {
  return (
    <Layout title="Engineering toolkit">
      <section className="page-intro">
        <span className="accent-rule" />
        <h1>Engineering toolkit</h1>
        <p>Practical tools. Strong foundations. Always learning.</p>
      </section>
      <Toolkit detailed />
      <section className="public-section skills-story">
        <div>
          <SectionHeading title="Built with intention">
            I focus on readable code, clear boundaries, and software that is
            straightforward to maintain.
          </SectionHeading>
          <p className="body-copy">
            My core stack is C#, ASP.NET Core, React, and TypeScript. I’m
            expanding my understanding of infrastructure, data systems, and AI
            application engineering through hands-on projects.
          </p>
          <p className="body-copy">
            The learning labels distinguish technologies I’m actively exploring
            from the tools at the center of my work.
          </p>
        </div>
        <Focus />
      </section>
    </Layout>
  );
}
