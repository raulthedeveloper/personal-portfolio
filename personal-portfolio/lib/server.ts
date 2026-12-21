import { Experience } from "./portfolio";

export function apiBase(): string {
  if (process.env.PORTFOLIO_API_URL)
    return process.env.PORTFOLIO_API_URL.replace(/\/$/, "");
  const legacyUrl = process.env.NEXT_PUBLIC_PERSONAL_PORTFOLIO_API;
  return legacyUrl ? new URL(legacyUrl).origin : "http://localhost:5163";
}

export async function loadExperience(): Promise<{
  experience: Experience[];
  unavailable: boolean;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(`${apiBase()}/api/experience`, {
      signal: controller.signal,
    });
    if (!response.ok)
      throw new Error(`Experience API returned ${response.status}`);
    const experience: unknown = await response.json();
    if (!Array.isArray(experience))
      throw new Error("Expected an experience collection");
    return { experience: experience as Experience[], unavailable: false };
  } catch {
    return { experience: [], unavailable: true };
  } finally {
    clearTimeout(timeout);
  }
}

export async function loadResume(): Promise<
  import("./resume").ResumeData | null
> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(`${apiBase()}/api/resume`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Resume API returned ${response.status}`);
    const data = await response.json();
    if (
      !data ||
      typeof data.profile?.name !== "string" ||
      !Array.isArray(data.profile.summary) ||
      !Array.isArray(data.experience) ||
      !Array.isArray(data.technologyCategories) ||
      !Array.isArray(data.technologies) ||
      !Array.isArray(data.education) ||
      !Array.isArray(data.professionalDevelopment)
    )
      throw new Error("Invalid resume response");
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
