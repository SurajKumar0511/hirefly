/** Mirrors the backend schemas (spec §5.5). */
export interface Experience {
  role: string;
  company: string;
  start: string;
  end: string;
  highlights: string[];
}

export interface Education {
  school: string;
  degree: string;
  field: string;
  start: string;
  end: string;
}

export interface Project {
  name: string;
  description: string;
  tags: string[];
  link?: string | null;
}

export interface ProfileLink {
  label: string;
  url: string;
}

export interface MasterProfile {
  username: string;
  name: string;
  headline: string;
  location: string;
  about: string;
  accent: string;
  skills: string[];
  experiences: Experience[];
  education: Education[];
  projects: Project[];
  links: ProfileLink[];
}

/** What the editor PUTs — everything except the fixed username. */
export type ProfileUpdate = Omit<MasterProfile, "username">;

export interface ParsedProfile {
  profile: ProfileUpdate;
  gap_questions: string[];
  source: "resume" | "linkedin" | "manual";
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
}

export interface TailorResult {
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  summary: string;
  bullets: string[];
}

export const emptyProfile: ProfileUpdate = {
  name: "",
  headline: "",
  location: "",
  about: "",
  accent: "#6d7bff",
  skills: [],
  experiences: [],
  education: [],
  projects: [],
  links: [],
};
