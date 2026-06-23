/** Mirrors the backend MasterProfile schema (spec §5.5). */
export interface Experience {
  role: string;
  company: string;
  start: string;
  end: string;
  highlights: string[];
}

export interface Project {
  name: string;
  description: string;
  tags: string[];
  link?: string;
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
  projects: Project[];
  links: { label: string; url: string }[];
}

export interface TailorResult {
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  summary: string;
  bullets: string[];
}
