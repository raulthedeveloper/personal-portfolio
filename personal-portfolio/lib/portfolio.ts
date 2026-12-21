export type ContentStatus = "draft" | "published";

export interface ExperienceDetails {
  title: string;
  company: string;
  location: string;
  technologyIds: string[];
  startDate: string;
  endDate: string | null;
  current: boolean;
  datesConfirmed: boolean;
  description: string;
  technologies: string[];
  responsibilities: string[];
  achievements: string[];
  status: ContentStatus;
}

export interface Experience {
  id: number;
  details: ExperienceDetails;
  updatedAt: string;
}

export function dateRange(details: ExperienceDetails): string {
  if (!details.datesConfirmed) return "Dates to be confirmed";
  const format = (date: string) =>
    new Date(date + "-01T12:00:00Z").toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  return `${format(details.startDate)} – ${details.current ? "Present" : format(details.endDate || details.startDate)}`;
}

export const toolkit = [
  {
    title: "Backend",
    icon: "layers",
    description: "Reliable web APIs and application services.",
    skills: ["C#", "ASP.NET Core", "REST APIs", ".NET"],
    learning: [],
  },
  {
    title: "Frontend",
    icon: "monitor",
    description: "Responsive, accessible, and maintainable interfaces.",
    skills: ["React", "TypeScript", "HTML / CSS"],
    learning: ["Next.js"],
  },
  {
    title: "Data",
    icon: "database",
    description: "Data modeling, querying, and persistence.",
    skills: ["SQL"],
    learning: ["PostgreSQL", "Advanced SQL"],
  },
  {
    title: "Infrastructure",
    icon: "box",
    description: "Consistent environments and dependable delivery.",
    skills: ["Version control (Git)"],
    learning: ["Docker", "CI/CD", "Cloud fundamentals"],
  },
  {
    title: "AI exploration",
    icon: "sparkles",
    description: "Practical experiments with AI-assisted development.",
    skills: ["AI coding tools"],
    learning: ["Prompt engineering", "Tool calling", "Applied AI"],
  },
];

export const github = "https://github.com/raulthedeveloper";
