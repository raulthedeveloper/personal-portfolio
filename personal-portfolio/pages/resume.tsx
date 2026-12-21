import React from "react";
import { GetServerSideProps } from "next";
import Layout from "../components/portfolio/Layout";
import Icon from "../components/portfolio/Icon";
import { ResumeData, resumeDateRange } from "../lib/resume";
import { loadResume } from "../lib/server";

interface Props {
  resume: ResumeData | null;
}

export const getServerSideProps: GetServerSideProps<Props> = async () => ({
  props: { resume: await loadResume() },
});

export default function Resume({ resume }: Props) {
  if (!resume)
    return (
      <Layout title="Résumé">
        <section className="page-intro">
          <span className="accent-rule" />
          <h1>Résumé</h1>
          <p>Professional background and experience.</p>
        </section>
        <div className="notice" role="status">
          The résumé is temporarily unavailable. Please try again shortly.
        </div>
      </Layout>
    );

  const {
    profile,
    experience,
    technologyCategories,
    technologies,
    education,
    professionalDevelopment,
  } = resume;
  const technologyById = new Map(
    technologies.map((technology) => [technology.id, technology]),
  );
  return (
    <Layout
      title="Résumé"
      identity={{ name: profile.name, title: profile.title }}
      description={profile.summary.join(" ")}
    >
      <div className="resume-page">
        <section className="resume-intro">
          <div>
            <span className="eyebrow">Professional résumé</span>
            <span className="accent-rule" />
            <h1>{profile.name}</h1>
            <p className="resume-professional-title">{profile.title}</p>
            <p className="resume-location">
              <Icon name="building" size={17} />
              {profile.location}
            </p>
          </div>
          <button
            type="button"
            className="button button-primary no-print"
            onClick={() => window.print()}
          >
            <Icon name="file" size={18} />
            Print résumé
          </button>
        </section>
        <nav
          className="resume-section-nav no-print"
          aria-label="Résumé sections"
        >
          <a href="#resume-summary">Summary</a>
          <a href="#resume-experience">Experience</a>
          <a href="#resume-skills">Technical skills</a>
          <a href="#resume-education">Education</a>
        </nav>
        <section className="panel resume-summary" id="resume-summary">
          <div className="resume-section-heading">
            <Icon name="user" />
            <h2>Professional summary</h2>
          </div>
          {profile.summary.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </section>
        <div className="resume-columns">
          <section className="resume-employment" id="resume-experience">
            <div className="resume-section-heading">
              <Icon name="briefcase" />
              <h2>Employment history</h2>
            </div>
            <div className="resume-timeline">
              {experience.map((entry) => (
                <article
                  className={`panel resume-role ${entry.current ? "current-role" : ""}`}
                  key={entry.id}
                >
                  <span className="resume-timeline-dot" />
                  <header>
                    <div>
                      <p className="resume-company">{entry.company}</p>
                      <h3>{entry.title}</h3>
                    </div>
                    {entry.current && (
                      <span className="badge badge-amber">Current role</span>
                    )}
                  </header>
                  <div className="resume-role-meta">
                    <span className="date-label">
                      <Icon name="calendar" size={16} />
                      {resumeDateRange(entry)}
                    </span>
                    {entry.location && <span>{entry.location}</span>}
                  </div>
                  {entry.description && (
                    <p className="resume-role-description">
                      {entry.description}
                    </p>
                  )}
                  {!!entry.responsibilities.length && (
                    <div className="resume-contributions">
                      <h4>Responsibilities</h4>
                      <ul>
                        {entry.responsibilities.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {!!entry.achievements.length && (
                    <div className="resume-contributions">
                      <h4>Achievements</h4>
                      <ul>
                        {entry.achievements.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {!!entry.technologyIds.length && (
                    <div
                      className="tags resume-role-technologies"
                      aria-label={`Technologies used at ${entry.company}`}
                    >
                      {entry.technologyIds.map((id) => {
                        const technology = technologyById.get(id);
                        return technology ? (
                          <span
                            className="tag"
                            key={id}
                            data-technology-id={id}
                          >
                            {technology.name}
                          </span>
                        ) : null;
                      })}
                    </div>
                  )}
                </article>
              ))}
            </div>
            {!experience.length && (
              <p className="empty-state">
                No published employment history is available.
              </p>
            )}
          </section>
          <aside className="resume-sidebar">
            <section className="panel resume-skills" id="resume-skills">
              <div className="resume-section-heading">
                <Icon name="layers" />
                <h2>Technical skills</h2>
              </div>
              {technologyCategories.map((category) => (
                <div className="resume-skill-category" key={category.id}>
                  <h3>{category.name}</h3>
                  <div className="tags">
                    {technologies
                      .filter(
                        (technology) => technology.categoryId === category.id,
                      )
                      .map((technology) => (
                        <span
                          className="tag"
                          key={technology.id}
                          data-technology-id={technology.id}
                        >
                          {technology.name}
                        </span>
                      ))}
                  </div>
                </div>
              ))}
            </section>
            <section className="panel resume-education" id="resume-education">
              <div className="resume-section-heading">
                <Icon name="file" />
                <h2>Education</h2>
              </div>
              {education.map((item) => (
                <article key={item.id}>
                  <h3>{item.institution}</h3>
                  <p className="resume-education-location">{item.location}</p>
                  <p className="resume-field">{item.fieldOfStudy}</p>
                  <span className="badge">{item.status}</span>
                  {item.note && (
                    <p className="resume-education-note">{item.note}</p>
                  )}
                </article>
              ))}
            </section>
            <section className="panel resume-development">
              <div className="resume-section-heading">
                <Icon name="sparkles" />
                <h2>Professional development</h2>
              </div>
              <ul>
                {professionalDevelopment.map((item) => (
                  <li key={item.id}>{item.description}</li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
