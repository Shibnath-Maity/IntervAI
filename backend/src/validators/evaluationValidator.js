
const { z } = require("zod");

// Validate candidate answers from frontend
const submitInterviewSchema = z.object({
  answers: z.array(
    z.string().trim().max(4000)
  ).min(1).max(10),

  durationSec: z.number()
    .int()
    .min(0)
    .max(86400),
});

// Validate individual AI evaluation
const answerEvaluationSchema = z.object({
  questionId: z.string().min(1),

  score: z.number().min(0).max(10),

  feedback: z.string().min(1),

  strengths: z.array(z.string()),

  improvements: z.array(z.string()),
});

// Validate complete AI-generated report
const evaluationSchema = z.object({
  evaluations: z.array(
    answerEvaluationSchema
  ).min(1).max(10),

  strengths: z.array(z.string()),

  weaknesses: z.array(z.string()),

  recommendations: z.array(z.string()),
});

// Express validation middleware
function validateSubmitInterview(req, res, next) {
  const result = submitInterviewSchema.safeParse(
    req.body
  );

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid interview submission",

      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.validatedBody = result.data;

  next();
}

module.exports = {
  submitInterviewSchema,
  answerEvaluationSchema,
  evaluationSchema,
  validateSubmitInterview,
};
