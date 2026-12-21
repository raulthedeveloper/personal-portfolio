import React from "react";
import Link from "next/link";
import { GetServerSideProps } from "next";
import Layout from "../components/portfolio/Layout";
import Icon from "../components/portfolio/Icon";
import {
  Architecture,
  ExperienceSummary,
  SectionHeading,
  Toolkit,
} from "../components/portfolio/Sections";
import { Experience, github } from "../lib/portfolio";
import { loadExperience } from "../lib/server";

interface Props {
  experience: Experience[];
  unavailable: boolean;
}
export const getServerSideProps: GetServerSideProps<Props> = async () => ({
  props: await loadExperience(),
});

export default function Home({ experience, unavailable }: Props) {
  return (
    <Layout title="Software Engineer">
      <section className="hero">
        <div className="hero-copy">
          <h1>
            Full-stack
            <br />
            software
            <br />
            <span>engineer.</span>
          </h1>
          <p>
            Building reliable software, scalable APIs,
            <br className="desktop-break" /> and intuitive web applications.
          </p>
          <div className="hero-actions">
            <Link href="/experience">
              <a className="button button-primary">View experience</a>
            </Link>
            <a
              className="button button-outline"
              href={github}
              target="_blank"
              rel="noreferrer"
            >
              <Icon name="github" />
              GitHub
            </a>
          </div>
        </div>
        <div className="panel api-visual">
          <div className="api-request">
            <span className="method">GET</span>
            <code>/api/products/42</code>
            <span className="response-label">200 OK</span>
          </div>
          <div className="code-example" aria-label="Illustrative API response">
            <div className="line-numbers" aria-hidden="true">
              1<br />2<br />3<br />4<br />5<br />6
            </div>
            <pre>
              {"{\n"} <span className="code-key">"id"</span>: 42,{"\n"}{" "}
              <span className="code-key">"name"</span>:{" "}
              <span className="code-string">"Wireless Headphones"</span>,{"\n"}{" "}
              <span className="code-key">"price"</span>: 99.99,{"\n"}{" "}
              <span className="code-key">"inStock"</span>:{" "}
              <span className="code-bool">true</span>
              {"\n}"}
            </pre>
          </div>
          <Architecture compact />
          <span className="visual-caption">
            A simple architecture. A thoughtful implementation.
          </span>
        </div>
      </section>
      <section className="public-section">
        <SectionHeading title="Professional experience">
          A summary of my recent professional experience as a software engineer.
        </SectionHeading>
        <ExperienceSummary experience={experience} unavailable={unavailable} />
      </section>
      <section className="public-section">
        <SectionHeading title="Engineering toolkit">
          The technologies and tools I use to build, ship, and operate software.
        </SectionHeading>
        <Toolkit />
      </section>
      <section className="public-section">
        <SectionHeading title="Engineering lab">
          A space for hands-on development, experiments, and technical
          demonstrations.
        </SectionHeading>
        <div className="lab-teasers">
          <Link href="/engineering-lab#portfolio">
            <a className="panel lab-teaser">
              <div className="teaser-title">
                <Icon name="monitor" size={30} />
                <h3>Portfolio Modernization</h3>
                <span className="badge badge-amber">In progress</span>
              </div>
              <p>
                A modernization of my personal portfolio, focusing on improved
                design, content structure, and maintainability.
              </p>
              <span className="text-link">Explore the case study</span>
            </a>
          </Link>
          <Link href="/engineering-lab#inventory">
            <a className="panel lab-teaser">
              <div className="teaser-title">
                <Icon name="code" size={30} />
                <h3>Inventory API</h3>
                <span className="badge">Browser demo</span>
              </div>
              <p>
                An interactive product-management prototype exploring CRUD
                workflows and API design.
              </p>
              <span className="text-link">Explore the demonstration</span>
            </a>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
