import { z } from "zod";

export const ResumeSchema = z.object({
  personal: z.object({
    fullName: z.string().nullable(),
    email: z.string().email().nullable().or(z.string().nullable()), // Handle email validation gracefully
    phone: z.string().nullable(),
    location: z.string().nullable(),
    linkedin: z.string().nullable(),
    github: z.string().nullable(),
    portfolio: z.string().nullable(),
  }),

  summary: z.string().nullable(),

  experience: z.array(
    z.object({
      company: z.string(),
      title: z.string(),
      startDate: z.string().nullable(), // YYYY-MM
      endDate: z.string().nullable(),   // YYYY-MM
      currentlyWorking: z.boolean(),
      durationMonths: z.number().nullable(),
      responsibilities: z.array(z.string()),
    })
  ),

  education: z.array(
    z.object({
      institution: z.string(),
      degree: z.string(),
      specialization: z.string().nullable(),
      graduationYear: z.string().nullable(),
    })
  ),

  skills: z.object({
    technical: z.array(z.string()),
    frameworks: z.array(z.string()),
    tools: z.array(z.string()),
    soft: z.array(z.string()),
    languages: z.array(z.string()),
  }),

  certifications: z.array(z.string()),

  projects: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      technologies: z.array(z.string()),
    })
  ),

  totalExperienceYears: z.number().nullable(),
});

export type ResumeData = z.infer<typeof ResumeSchema>;
