import { z } from "zod";

export const PageSizeSchema = z.enum(["A4", "LETTER"]);
export type PageSize = z.infer<typeof PageSizeSchema>;

export const BulletSchema = z.object({
  id: z.string().min(1),
  text: z.string().max(1000),
});

export const CustomLinkSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(60),
  url: z.string().max(300),
});

export const ResumeContactSchema = z.object({
  fullName: z.string().max(120),
  headline: z.string().max(160),
  email: z.string().max(200),
  phone: z.string().max(60).optional(),
  location: z.string().max(120).optional(),
  website: z.string().max(300).optional(),
  linkedin: z.string().max(300).optional(),
  github: z.string().max(300).optional(),
  customLinks: z.array(CustomLinkSchema).max(6).default([]),
});

export const ExperienceItemSchema = z.object({
  id: z.string().min(1),
  role: z.string().max(160),
  company: z.string().max(160),
  location: z.string().max(120).optional(),
  employmentType: z.string().max(60).optional(),
  startDate: z.string().max(40).optional(),
  endDate: z.string().max(40).optional(),
  isCurrent: z.boolean().default(false),
  bullets: z.array(BulletSchema).max(20).default([]),
});

export const EducationItemSchema = z.object({
  id: z.string().min(1),
  institution: z.string().max(180),
  degree: z.string().max(160),
  fieldOfStudy: z.string().max(160).optional(),
  location: z.string().max(120).optional(),
  startDate: z.string().max(40).optional(),
  endDate: z.string().max(40).optional(),
  isCurrent: z.boolean().default(false),
  gradeOrGpa: z.string().max(40).optional(),
  highlights: z.array(z.string().max(400)).max(10).default([]),
});

export const SkillGroupSchema = z.object({
  id: z.string().min(1),
  category: z.string().max(80),
  items: z.array(z.string().max(80)).max(40).default([]),
});

export const ProjectItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().max(160),
  role: z.string().max(120).optional(),
  url: z.string().max(300).optional(),
  startDate: z.string().max(40).optional(),
  endDate: z.string().max(40).optional(),
  summary: z.string().max(800).optional(),
  bullets: z.array(BulletSchema).max(15).default([]),
  technologies: z.array(z.string().max(60)).max(25).default([]),
});

export const CertificationItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().max(180),
  issuer: z.string().max(160),
  issueDate: z.string().max(40).optional(),
  expiryDate: z.string().max(40).optional(),
  credentialId: z.string().max(100).optional(),
  url: z.string().max(300).optional(),
});

export const LanguageItemSchema = z.object({
  id: z.string().min(1),
  language: z.string().max(80),
  proficiency: z.string().max(80).optional(),
});

export const AwardItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().max(180),
  issuer: z.string().max(160).optional(),
  date: z.string().max(40).optional(),
  description: z.string().max(600).optional(),
});

export const VolunteerItemSchema = z.object({
  id: z.string().min(1),
  role: z.string().max(160),
  organization: z.string().max(160),
  location: z.string().max(120).optional(),
  startDate: z.string().max(40).optional(),
  endDate: z.string().max(40).optional(),
  isCurrent: z.boolean().default(false),
  bullets: z.array(BulletSchema).max(15).default([]),
});

export const PublicationItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().max(240),
  publisherOrVenue: z.string().max(180).optional(),
  date: z.string().max(40).optional(),
  url: z.string().max(300).optional(),
  description: z.string().max(600).optional(),
});

export const CustomSectionItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().max(160),
  subtitle: z.string().max(160).optional(),
  dateRange: z.string().max(80).optional(),
  description: z.string().max(800).optional(),
  bullets: z.array(BulletSchema).max(15).default([]),
});

export const ResumeSectionSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string().min(1),
    type: z.literal("summary"),
    title: z.string().min(1).max(80),
    visible: z.boolean().default(true),
    content: z.object({ text: z.string().max(2500) }),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("experience"),
    title: z.string().min(1).max(80),
    visible: z.boolean().default(true),
    items: z.array(ExperienceItemSchema).max(30),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("education"),
    title: z.string().min(1).max(80),
    visible: z.boolean().default(true),
    items: z.array(EducationItemSchema).max(15),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("skills"),
    title: z.string().min(1).max(80),
    visible: z.boolean().default(true),
    displayMode: z.enum(["grouped", "inline"]).default("grouped"),
    groups: z.array(SkillGroupSchema).max(15),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("projects"),
    title: z.string().min(1).max(80),
    visible: z.boolean().default(true),
    items: z.array(ProjectItemSchema).max(20),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("certifications"),
    title: z.string().min(1).max(80),
    visible: z.boolean().default(true),
    items: z.array(CertificationItemSchema).max(20),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("languages"),
    title: z.string().min(1).max(80),
    visible: z.boolean().default(true),
    items: z.array(LanguageItemSchema).max(20),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("awards"),
    title: z.string().min(1).max(80),
    visible: z.boolean().default(true),
    items: z.array(AwardItemSchema).max(20),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("volunteer"),
    title: z.string().min(1).max(80),
    visible: z.boolean().default(true),
    items: z.array(VolunteerItemSchema).max(20),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("publications"),
    title: z.string().min(1).max(80),
    visible: z.boolean().default(true),
    items: z.array(PublicationItemSchema).max(25),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("custom"),
    title: z.string().min(1).max(80),
    visible: z.boolean().default(true),
    items: z.array(CustomSectionItemSchema).max(20),
  }),
]);

export const ResumeContentV1Schema = z.object({
  schemaVersion: z.literal(1),
  contact: ResumeContactSchema,
  sections: z.array(ResumeSectionSchema).max(20),
});

export const ResumeDesignConfigV1Schema = z.object({
  fontFamily: z.enum(["inter", "plus-jakarta", "georgia", "ibm-plex-serif", "dm-sans"]).default("plus-jakarta"),
  fontSizeScale: z.enum(["compact", "standard", "comfortable"]).default("standard"),
  lineSpacing: z.enum(["tight", "normal", "relaxed"]).default("normal"),
  sectionSpacing: z.enum(["compact", "normal", "spacious"]).default("normal"),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#5935D5"),
  headerAlignment: z.enum(["left", "center"]).default("left"),
  dateFormat: z.enum(["MMM YYYY", "MM/YYYY", "YYYY"]).default("MMM YYYY"),
  showIcons: z.boolean().default(true),
});

export type ResumeContentV1 = z.infer<typeof ResumeContentV1Schema>;
export type ResumeSection = z.infer<typeof ResumeSectionSchema>;
export type ResumeDesignConfigV1 = z.infer<typeof ResumeDesignConfigV1Schema>;

export const DEFAULT_DESIGN_CONFIG: ResumeDesignConfigV1 = {
  fontFamily: "plus-jakarta",
  fontSizeScale: "standard",
  lineSpacing: "normal",
  sectionSpacing: "normal",
  accentColor: "#5935D5",
  headerAlignment: "left",
  dateFormat: "MMM YYYY",
  showIcons: true,
};

export function createStarterResumeContent(): ResumeContentV1 {
  return {
    schemaVersion: 1,
    contact: {
      fullName: "Jordan Taylor",
      headline: "Product-Focused Software Engineer",
      email: "jordan.taylor@example.com",
      phone: "+1 (555) 234-5678",
      location: "Austin, TX",
      website: "jordantaylor.dev",
      linkedin: "linkedin.com/in/jordantaylor",
      github: "github.com/jordantaylor",
      customLinks: [],
    },
    sections: [
      {
        id: "sec-summary",
        type: "summary",
        title: "Professional Summary",
        visible: true,
        content: {
          text: "Full-stack engineer with 4+ years of experience building reliable web applications in TypeScript, React, and PostgreSQL. Focused on accessible user interfaces, clean data modeling, and measurable product improvements.",
        },
      },
      {
        id: "sec-experience",
        type: "experience",
        title: "Work Experience",
        visible: true,
        items: [
          {
            id: "exp-1",
            role: "Software Engineer",
            company: "Northstar Labs",
            location: "Remote",
            employmentType: "Full-time",
            startDate: "2023-02",
            endDate: "",
            isCurrent: true,
            bullets: [
              {
                id: "exp-1-b1",
                text: "Built a structured document editor with debounced autosave and live preview, reducing user edit loss reports.",
              },
              {
                id: "exp-1-b2",
                text: "Partnered with product design to implement WCAG 2.2 AA keyboard navigation across core workflows.",
              },
            ],
          },
        ],
      },
      {
        id: "sec-education",
        type: "education",
        title: "Education",
        visible: true,
        items: [
          {
            id: "edu-1",
            institution: "University of Texas at Austin",
            degree: "B.S. in Computer Science",
            location: "Austin, TX",
            startDate: "2018-09",
            endDate: "2022-05",
            isCurrent: false,
            highlights: [],
          },
        ],
      },
      {
        id: "sec-skills",
        type: "skills",
        title: "Skills",
        visible: true,
        displayMode: "grouped",
        groups: [
          {
            id: "sk-1",
            category: "Languages & Frameworks",
            items: ["TypeScript", "React", "Next.js", "PostgreSQL", "Tailwind CSS"],
          },
          {
            id: "sk-2",
            category: "Tools & Practices",
            items: ["Playwright", "Vitest", "Supabase", "REST APIs", "Accessibility (WCAG 2.2)"],
          },
        ],
      },
    ],
  };
}
