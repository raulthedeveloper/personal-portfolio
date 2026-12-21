import React from "react";
import { GetServerSideProps } from "next";
import Layout from "../components/portfolio/Layout";
import Icon from "../components/portfolio/Icon";
import {
  Focus,
  SectionHeading,
  Toolkit,
} from "../components/portfolio/Sections";
import { dateRange, Experience } from "../lib/portfolio";
import { loadExperience } from "../lib/server";

interface Props {
  experience: Experience[];
  unavailable: boolean;
}
export const getServerSideProps: GetServerSideProps<Props> = async () => ({
  props: await loadExperience(),
});

export default function ExperiencePage({ experience, unavailable }: Props) {
  return (
    <Layout title="Professional experience">
      <section className="page-intro">
        <span className="accent-rule" />
        <h1>Professional experience</h1>
        <p>Career history, contributions, and technologies.</p>
      </section>
      <div className="experience-layout">
        <div className="timeline">
          {unavailable && (
            <div className="notice" role="status">
              Experience is temporarily unavailable. Please check back shortly.
            </div>
          )}
          {!unavailable && !experience.length && (
            <div className="empty-state">
              Professional experience will be added here soon.
            </div>
          )}
          {experience.map(({ id, details }, index) => (
            <article
              className={`panel timeline-card ${index === 0 ? "most-recent" : ""}`}
              key={id}
            >
              <span className="timeline-dot" />
              <header>
                <h2>{details.title}</h2>
                <p>{details.company}</p>
                <span className="date-label">
                  <Icon name="calendar" size={17} />
                  {dateRange(details)}
                </span>
              </header>
              <div className="role-details">
                <div>
                  <h3>Responsibilities</h3>
                  {details.responsibilities.length ? (
                    <ul>
                      {details.responsibilities.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>{details.description}</p>
                  )}
                </div>
                <div>
                  <h3>Achievements</h3>
                  {details.achievements.length ? (
                    <ul>
                      {details.achievements.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>Contributions and outcomes will be added here.</p>
                  )}
                </div>
              </div>
              {!!details.technologies.length && (
                <div className="tags role-tags">
                  {details.technologies.map((tech) => (
                    <span className="tag" key={tech}>
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
        <Focus />
      </div>
      <section className="public-section">
        <SectionHeading title="Engineering toolkit">
          Technologies I work with, organized by area, with a clear view of core
          skills and current learning.
        </SectionHeading>
        <Toolkit detailed />
      </section>
    </Layout>
  );
}
