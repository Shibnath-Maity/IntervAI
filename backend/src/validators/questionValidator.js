
const { z } = require("zod");

const questionSchema = z.object({
  question: z.string().min(10),

  category: z.enum([
    "technical",
    "project",
    "experience",
    "behavioral",
    "problem-solving",
  ]),

  difficulty: z.enum([
    "easy",
    "medium",
    "hard",
  ]),

  topic: z.string().min(1),

  expectedAnswer: z.string().min(1),

  evaluationCriteria: z.array(
    z.string()
  ).min(1),
});

const questionsSchema = z.object({
  questions: z.array(questionSchema).min(1),
});

module.exports = {
  questionSchema,
  questionsSchema,
};
