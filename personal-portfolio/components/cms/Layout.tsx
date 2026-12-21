import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import Icon from "../portfolio/Icon";

const navigation = [
  ["Dashboard", "home", "/admin"],
  ["Profile", "user", "/admin?view=profile"],
  ["Experience", "briefcase", "/admin/experience"],
  ["Skills", "layers", "/admin?view=skills"],
  ["Projects", "grid", "/admin?view=projects"],
  ["Testimonials", "quote", "/admin?view=testimonials"],
  ["Media", "image", "/admin?view=media"],
  ["Settings", "settings", "/admin?view=settings"],
];

export default function CmsLayout({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const current =
    router.pathname === "/admin/experience"
      ? "/admin/experience"
      : router.query.view
        ? `/admin?view=${router.query.view}`
        : "/admin";
  return (
    <div className="cms-app">
      <Head>
        <title>{title} · Portfolio CMS</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <a href="#cms-main" className="skip-link">
        Skip to content
      </a>
      <aside className={`cms-sidebar ${open ? "is-open" : ""}`}>
        <Link href="/admin">
          <a className="cms-brand">
            <Icon name="code" size={32} />
            Portfolio CMS
          </a>
        </Link>
        <nav aria-label="CMS navigation">
          {navigation.map(([label, icon, href]) => (
            <Link href={href} key={label}>
              <a
                className={current === href ? "active" : ""}
                aria-current={current === href ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <Icon name={icon} size={21} />
                <span>{label}</span>
              </a>
            </Link>
          ))}
        </nav>
        <div className="cms-sidebar-bottom">
          <Link href="/">
            <a>
              <Icon name="external" />
              View public site
            </a>
          </Link>
          <div className="workspace-label">
            <span className="status-dot" />
            Local workspace
          </div>
        </div>
      </aside>
      <div className="cms-content">
        <header className="cms-header">
          <button
            className="mobile-toggle"
            onClick={() => setOpen(!open)}
            aria-label="Toggle CMS navigation"
            aria-expanded={open}
          >
            <Icon name="menu" />
          </button>
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          {action}
        </header>
        <main id="cms-main">{children}</main>
      </div>
    </div>
  );
}
