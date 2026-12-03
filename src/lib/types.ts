export interface ResearchProject {
  title: string;
  summary: string;
  subject: string;
  role: string;
  mentorshipProgram?: string;
  outcomes?: string;
  url?: string;
}

export interface StudentLink {
  label: string;
  url: string;
}

export interface ExtractedProfilePayload {
  fullName: string;
  school: string;
  grade: string;
  location: string;
  headline: string;
  bio: string;
  skills: string[];
  subjects: string[];
  researchProjects: ResearchProject[];
  links: StudentLink[];
}

export interface PrivacySettings {
  hideSchool: boolean;
  hideGrade: boolean;
  hideEmail: boolean;
  hideLinks: boolean;
}

export interface PublicStudentProfile {
  id: string;
  slug: string;
  fullName: string;
  school: string | null;
  grade: string | null;
  email: string | null;
  location: string;
  headline: string;
  bio: string;
  skills: string[];
  subjects: string[];
  researchProjects: ResearchProject[];
  links: StudentLink[];
  isBuildemicsResearcher: boolean;
  researcherCohort: string | null;
  updatedAt: string;
}

export interface PublicStudentSearchResult extends PublicStudentProfile {
  matchScore?: number;
  matchReason?: string;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: "STUDENT" | "ADMIN";
}
