
const { z } = require("zod");

const resumeSchema = z.object({
  skills: z.array(z.string()),

  projects: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      technologies: z.array(z.string()),
    })
  ),

  experience: z.array(
    z.object({
      company: z.string(),
      role: z.string(),
      duration: z.string(),
      responsibilities: z.array(z.string()),
      technologies: z.array(z.string()),
    })
  ),

  education: z.array(
    z.object({
      institution: z.string(),
      degree: z.string(),
      specialization: z.string(),
      graduationYear: z.string(),
      cgpa: z.string(),
    })
  ),

  certifications: z.array(z.string()),

  languages: z.array(z.string()),

  interviewTopics: z.array(z.string()),

  summary: z.string(),
});

module.exports = {
  resumeSchema,
};
