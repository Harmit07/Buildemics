import type { StudentProfile, User } from "@prisma/client";
import type { PublicStudentProfile, ResearchProject, StudentLink } from "./types";

function parseJsonArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) {
    return value as T[];
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function isProfilePubliclyVisible(
  profile: Pick<StudentProfile, "consentGiven" | "isPublished">
): boolean {
  return Boolean(profile.consentGiven && profile.isPublished);
}

/**
 * Strips all private/non-consented fields before exposing a student profile
 * to public UI pages, JSON APIs, JSON-LD, or llms.txt.
 */
export function sanitizePublicProfile(
  profile: StudentProfile & { user?: Pick<User, "email"> | null }
): PublicStudentProfile | null {
  if (!isProfilePubliclyVisible(profile)) {
    return null;
  }

  const researchProjects = parseJsonArray<ResearchProject>(profile.researchProjects);
  const rawLinks = parseJsonArray<StudentLink>(profile.links);

  return {
    id: profile.id,
    slug: profile.slug,
    fullName: profile.fullName,
    school: profile.hideSchool ? null : profile.school || null,
    grade: profile.hideGrade ? null : profile.grade || null,
    email: profile.hideEmail ? null : profile.user?.email ?? null,
    location: profile.location,
    headline: profile.headline,
    bio: profile.bio,
    skills: profile.skills,
    subjects: profile.subjects,
    researchProjects,
    links: profile.hideLinks ? [] : rawLinks,
    isBuildemicsResearcher: profile.isBuildemicsResearcher,
    researcherCohort: profile.isBuildemicsResearcher ? profile.researcherCohort : null,
    updatedAt: profile.updatedAt.toISOString(),
  };
}

export function buildSearchText(input: {
  fullName: string;
  school?: string | null;
  grade?: string | null;
  location?: string | null;
  headline: string;
  bio: string;
  skills: string[];
  subjects: string[];
  researchProjects: ResearchProject[];
  isBuildemicsResearcher?: boolean;
  hideSchool?: boolean;
  hideGrade?: boolean;
}): string {
  const projectText = input.researchProjects
    .map((p) => `${p.title} ${p.subject} ${p.role} ${p.summary} ${p.outcomes ?? ""} ${p.mentorshipProgram ?? ""}`)
    .join(" ");

  return [
    input.fullName,
    input.hideSchool ? "" : (input.school ?? ""),
    input.hideGrade ? "" : (input.grade ?? ""),
    input.location ?? "",
    input.headline,
    input.bio,
    input.skills.join(" "),
    input.subjects.join(" "),
    projectText,
    input.isBuildemicsResearcher ? "Buildemics Researcher" : "",
  ]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
