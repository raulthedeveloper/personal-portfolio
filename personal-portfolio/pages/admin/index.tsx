import React from "react";
import Link from "next/link";
import { GetServerSideProps } from "next";
import CmsLayout from "../../components/cms/Layout";
import Icon from "../../components/portfolio/Icon";
import { apiBase } from "../../lib/server";

interface RecordPreview {
  id: number;
  title: { rendered: string };
  slug: string;
}
interface Props {
  view: string;
  records: RecordPreview[];
  unavailable: boolean;
}
const views: Record<string, { title: string; route: string; copy: string }> = {
  profile: {
    title: "Profile",
    route: "personal_portfolio",
    copy: "Your portfolio introduction and personal profile.",
  },
  skills: {
    title: "Skills",
    route: "tech_skills",
    copy: "Technical skills available in your content library.",
  },
  projects: {
    title: "Projects",
    route: "portfolio_item",
    copy: "Project records in your existing portfolio content library.",
  },
  testimonials: {
    title: "Testimonials",
    route: "testimonials",
    copy: "Testimonials in your content library.",
  },
  media: {
    title: "Media",
    route: "envira-gallery",
    copy: "Image galleries in your content library.",
  },
};

export const getServerSideProps: GetServerSideProps<Props> = async ({
  query,
}) => {
  const view = typeof query.view === "string" ? query.view : "dashboard";
  let records: RecordPreview[] = [];
  let unavailable = false;
  if (views[view]) {
    try {
      const response = await fetch(
        `${apiBase()}/wp-json/wp/v2/${views[view].route}`,
      );
      if (!response.ok) throw new Error("Content unavailable");
      records = await response.json();
    } catch {
      unavailable = true;
    }
  }
  return { props: { view, records, unavailable } };
};

export default function Dashboard({ view, records, unavailable }: Props) {
  const resource = views[view];
  const settings = view === "settings";
  return (
    <CmsLayout
      title={resource ? resource.title : settings ? "Settings" : "Dashboard"}
      subtitle={
        resource
          ? resource.copy
          : settings
            ? "Your portfolio workspace."
            : "A thoughtful space to manage your portfolio."
      }
    >
      <div className="cms-dashboard">
        {resource ? (
          <>
            <div className="content-section-title">
              <h2>Content library</h2>
              <span className="badge">Read-only preview</span>
            </div>
            {unavailable ? (
              <p className="notice">
                Content is unavailable. Check that the portfolio API is running.
              </p>
            ) : records.length ? (
              <div className="content-records">
                {records.map((record) => (
                  <article className="panel" key={record.id}>
                    <Icon
                      name={view === "media" ? "image" : "file"}
                      size={29}
                    />
                    <div>
                      <h3>{record.title.rendered}</h3>
                      <p>{record.slug}</p>
                    </div>
                    <span className="tag">#{record.id}</span>
                  </article>
                ))}
              </div>
            ) : (
              <div className="panel empty-state">
                <Icon name="file" size={32} />
                <h3>No {resource.title.toLowerCase()} yet</h3>
                <p>
                  Content will appear here when it is added to the portfolio
                  library.
                </p>
              </div>
            )}
            <p className="muted">
              The experience editor is ready for editing and publishing. Editing
              for other content collections is planned.
            </p>
          </>
        ) : settings ? (
          <article className="panel settings-panel">
            <h2>Workspace settings</h2>
            <dl>
              <div>
                <dt>Environment</dt>
                <dd>Local development</dd>
              </div>
              <div>
                <dt>Content storage</dt>
                <dd>JSON files</dd>
              </div>
              <div>
                <dt>Public content</dt>
                <dd>Published experience only</dd>
              </div>
              <div>
                <dt>CMS access</dt>
                <dd>
                  Development only; authentication is required before
                  deployment.
                </dd>
              </div>
            </dl>
          </article>
        ) : (
          <>
            <section className="panel dashboard-welcome">
              <span className="eyebrow">
                Your portfolio, thoughtfully managed
              </span>
              <h2>Make your next chapter visible.</h2>
              <p>
                Add your professional history, refine your contributions, and
                publish when you’re ready.
              </p>
              <Link href="/admin/experience">
                <a className="button button-primary">
                  <Icon name="briefcase" />
                  Manage experience
                </a>
              </Link>
            </section>
            <div className="dashboard-cards">
              {[
                [
                  "Experience",
                  "briefcase",
                  "/admin/experience",
                  "Edit roles, organize technologies, and publish your professional history.",
                ],
                [
                  "Public portfolio",
                  "external",
                  "/",
                  "Preview the public-facing site and your published content.",
                ],
                [
                  "Content library",
                  "layers",
                  "/admin?view=projects",
                  "Review the portfolio content available through your API.",
                ],
              ].map(([title, icon, href, copy]) => (
                <Link key={title} href={href}>
                  <a className="panel dashboard-card">
                    <Icon name={icon} size={30} />
                    <h3>{title}</h3>
                    <p>{copy}</p>
                  </a>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </CmsLayout>
  );
}
