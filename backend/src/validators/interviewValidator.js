
const { z } = require("zod");

// Convert empty optional fields into undefined
const optionalText = (maxLength) =>
  z.preprocess(
    (value) => {
      if (
        value === null ||
        (typeof value === "string" &&
          value.trim() === "")
      ) {
        return undefined;
      }

      return value;
    },
    z.string().trim().max(maxLength).optional()
  );

// Interview request schema
const createInterviewSchema = z.object({
  mode: z.enum(["resume", "jd", "general"]),

  difficulty: z
    .enum(["easy", "medium", "hard"])
    .default("medium"),

  type: z
    .enum(["technical", "hr", "mixed"])
    .default("technical"),

  jobDescription: optionalText(15000),

  domain: optionalText(200)
})
.superRefine((data, ctx) => {

  // Job description validation
  if (data.mode === "jd") {
    if (
      !data.jobDescription ||
      data.jobDescription.length < 30
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["jobDescription"],
        message:
          "Job description must contain at least 30 characters"
      });
    }
  }

  // General interview validation
  if (data.mode === "general") {
    if (!data.domain || data.domain.length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["domain"],
        message: "Interview domain is required"
      });
    }
  }
});

// Request validation middleware
function validateCreateInterview(req, res, next) {

  const result = createInterviewSchema.safeParse(
    req.body || {}
  );

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Interview validation failed",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });
  }

  // Resume is mandatory for resume mode
  if (result.data.mode === "resume" && !req.file) {
    return res.status(400).json({
      success: false,
      message: "Resume file is required"
    });
  }

  // General mode does not require a resume
  if (result.data.mode === "general" && req.file) {
    return res.status(400).json({
      success: false,
      message:
        "Resume upload is not supported in general mode"
    });
  }

  // Store validated data for the controller
  req.validatedBody = result.data;

  next();
}

module.exports = {
  createInterviewSchema,
  validateCreateInterview
};
