import React from "react";

const paths: Record<string, React.ReactNode> = {
  code: (
    <>
      <path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18" />
    </>
  ),
  monitor: (
    <>
      <rect x="2" y="3" width="20" height="14" rx="1.5" />
      <path d="M8 21h8m-4-4v4" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14c0 4 18 4 18 0V5M3 12c0 4 18 4 18 0" />
    </>
  ),
  layers: (
    <>
      <path d="m12 2 10 5-10 5L2 7l10-5Zm-10 10 10 5 10-5M2 17l10 5 10-5" />
    </>
  ),
  box: (
    <>
      <path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10v10M3 7l9 5 9-5M8 4l9 5" />
    </>
  ),
  sparkles: (
    <>
      <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3ZM21 2v4m-2-2h4" />
    </>
  ),
  briefcase: (
    <>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M8 7V3h8v4M2 12c5 3 15 3 20 0m-10 0v4" />
    </>
  ),
  building: (
    <>
      <rect x="5" y="2" width="14" height="20" />
      <path d="M9 6h1m4 0h1M9 10h1m4 0h1M9 14h1m4 0h1m-5 8v-4h4v4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 2v6m10-6v6M3 11h18" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 1v4m0 14v4M1 12h4m14 0h4" />
    </>
  ),
  arrow: (
    <>
      <path d="M3 12h18m-6-6 6 6-6 6" />
    </>
  ),
  github: (
    <>
      <path
        d="M9 21c-4 1-4-2-6-2m12 4v-4c0-1 .2-2-.6-2.5 4-.4 6.6-2 6.6-6.5 0-1.5-.5-2.6-1.4-3.6.2-1 .2-2.1-.1-3.4 0 0-1.4-.4-4.5 1.5a15 15 0 0 0-8 0C4 2.6 2.6 3 2.6 3c-.3 1.3-.3 2.4-.1 3.4C1.5 7.4 1 8.5 1 10c0 4.5 2.6 6.1 6.6 6.5C7 17 7 18 7 19v4"
        transform="translate(1 -1) scale(.92)"
      />
    </>
  ),
  mail: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m2 6 10 8L22 6" />
    </>
  ),
  file: (
    <>
      <path d="M14 2H5v20h14V7l-5-5Zm0 0v5h5M8 12h8m-8 4h8" />
    </>
  ),
  home: (
    <>
      <path d="m2 10 10-8 10 8M5 8v14h5v-7h4v7h5V8" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="7" r="4" />
      <path d="M4 22v-3a8 8 0 0 1 16 0v3" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  quote: (
    <>
      <path d="M3 12h6v8H2v-8c0-5 3-8 7-8M16 12h6v8h-7v-8c0-5 3-8 7-8" />
    </>
  ),
  image: (
    <>
      <rect x="2" y="3" width="20" height="18" rx="2" />
      <circle cx="8" cy="8" r="2" />
      <path d="m2 17 6-5 5 4 4-6 5 7" />
    </>
  ),
  settings: (
    <>
      <path d="m9 3 1-2h4l1 2 3 2 3 1v4l-2 2 2 2v4l-3 1-3 2-1 2h-4l-1-2-3-2-3-1v-4l2-2-2-2V6l3-1 3-2Z" />
      <circle cx="12" cy="12" r="4" />
    </>
  ),
  external: (
    <>
      <path d="M14 3h7v7m0-7L10 14M10 4H3v17h17v-7" />
    </>
  ),
  search: (
    <>
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 7 7" />
    </>
  ),
  plus: <path d="M12 3v18M3 12h18" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  menu: <path d="M3 5h18M3 12h18M3 19h18" />,
  edit: (
    <>
      <path d="m14 4 6 6M3 21l2-7L17 2l5 5L10 19l-7 2Z" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18M9 6V2h6v4M5 6l1 16h12l1-16M10 10v8m4-8v8" />
    </>
  ),
  flask: (
    <>
      <path d="M8 2h8m-6 0v8L3 21h18L14 10V2M7 15h10" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 11v7m0-12v1" />
    </>
  ),
  chevron: <path d="m6 9 6 6 6-6" />,
};

export default function Icon({
  name,
  size = 22,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.code}
    </svg>
  );
}
