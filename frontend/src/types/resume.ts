export interface Personal {
  fullName: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin: string | null;
  github: string | null;
  portfolio: string | null;
}

export interface Experience {
  company: string;
  title: string;
  startDate: string | null;
  endDate: string | null;
  currentlyWorking: boolean;
  durationMonths: number | null;
  responsibilities: string[];
}

export interface Education {
  institution: string;
  degree: string;
  specialization: string | null;
  graduationYear: string | null;
}

export interface Skills {
  technical: string[];
  frameworks: string[];
  tools: string[];
  soft: string[];
  languages: string[];
}

export interface Project {
  name: string;
  description: string;
  technologies: string[];
}

export interface ResumeData {
  personal: Personal;
  summary: string | null;
  experience: Experience[];
  education: Education[];
  skills: Skills;
  certifications: string[];
  projects: Project[];
  totalExperienceYears: number | null;
}

export interface HistoryItem {
  id: string;
  name: string;
  timestamp: string;
  data: ResumeData;
}
