import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import Icon from "./Icon";
import { github } from "../../lib/portfolio";

const links = [
  ["/", "Home"],
  ["/experience", "Experience"],
  ["/skills", "Skills"],
  ["/engineering-lab", "Engineering Lab"],
  ["/about", "About"],
];

export default function Layout({
  title,
  children,
  identity,
  description,
}: {
  title: string;
  identity?: { name: string; title: string };
  description?: string;
  children: React.ReactNode;
}) {
  const name = identity?.name || "Raul Rodriguez";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <div className="portfolio-site">
      <Head>
        <title>
          {title} · {name}
        </title>
        <meta
          name="description"
          content={
            description ||
            "Raul Rodriguez — software engineer building reliable APIs and thoughtful web applications with C#, ASP.NET Core, React, and TypeScript."
          }
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link href="/">
            <a className="wordmark">
              <Icon name="code" size={29} />
              <span>{name}</span>
            </a>
          </Link>
          <button
            className="mobile-toggle"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
          <nav
            className={open ? "site-nav is-open" : "site-nav"}
            aria-label="Main navigation"
          >
            {links.map(([href, label]) => (
              <Link key={href} href={href}>
                <a
                  onClick={() => setOpen(false)}
                  className={router.pathname === href ? "active" : ""}
                  aria-current={router.pathname === href ? "page" : undefined}
                >
                  {label}
                </a>
              </Link>
            ))}
            <Link href="/resume">
              <a className="button button-outline resume-link">
                <Icon name="file" size={17} />
                Resume
              </a>
            </Link>
          </nav>
        </div>
      </header>
      <main id="main" className="site-main">
        {children}
      </main>
      <footer className="site-footer">
        <Link href="/">
          <a className="footer-name">{name}</a>
        </Link>
        <span className="footer-role">
          {identity ? (
            identity.title
          ) : (
            <>
              Software Engineer <span>·</span> Full-Stack Developer
            </>
          )}
        </span>
        <div className="footer-links">
          <a href={github} target="_blank" rel="noreferrer">
            <Icon name="github" />
            GitHub
          </a>
          <Link href="/about#contact">
            <a>
              <Icon name="mail" />
              Contact
            </a>
          </Link>
          <Link href="/admin/experience">
            <a className="cms-link">CMS</a>
          </Link>
        </div>
      </footer>
    </div>
  );
}
