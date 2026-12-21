export interface ResumeProfile {
  id: number;
  name: string;
  title: string;
  location: string;
  summary: string[];
}

export interface Technology {
  id: string;
  name: string;
  categoryId: string;
}

export interface TechnologyCatalog {
  categories: { id: string; name: string }[];
  technologies: Technology[];
}

export interface ResumeExperience {
  id: number;
  company: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string | null;
  current: boolean;
  datesConfirmed: boolean;
  description: string;
  responsibilities: string[];
  achievements: string[];
  technologyIds: string[];
}

export interface ResumeData {
  profile: ResumeProfile;
  experience: ResumeExperience[];
  technologyCategories: TechnologyCatalog["categories"];
  technologies: Technology[];
  education: {
    id: number;
    institution: string;
    location: string;
    fieldOfStudy: string;
    status: string;
    note: string;
  }[];
  professionalDevelopment: { id: number; description: string }[];
}

export function resumeDateRange(entry: ResumeExperience): string {
  if (!entry.datesConfirmed) return "Dates to be confirmed";
  const month = (date: string) =>
    new Date(`${date}-01T12:00:00Z`).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  return `${month(entry.startDate)} – ${entry.current ? "Present" : month(entry.endDate || entry.startDate)}`;
}
