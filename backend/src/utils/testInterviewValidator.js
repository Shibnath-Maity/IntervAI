
const {
  createInterviewSchema
} = require("../validators/interviewValidator");

const testCases = [
  {
    name: "Valid resume interview",
    data: {
      mode: "resume",
      difficulty: "medium",
      type: "technical"
    }
  },
  {
    name: "Valid general interview",
    data: {
      mode: "general",
      domain: "Backend Development"
    }
  },
  {
    name: "Invalid interview mode",
    data: {
      mode: "unknown"
    }
  },
  {
    name: "Missing job description",
    data: {
      mode: "jd"
    }
  },
  {
    name: "Missing domain",
    data: {
      mode: "general"
    }
  }
];

for (const test of testCases) {
  const result = createInterviewSchema.safeParse(
    test.data
  );

  console.log("\nTest:", test.name);
  console.log("Valid:", result.success);

  if (result.success) {
    console.log(result.data);
  } else {
    console.log(
      result.error.issues.map(
        (issue) => issue.message
      )
    );
  }
}
