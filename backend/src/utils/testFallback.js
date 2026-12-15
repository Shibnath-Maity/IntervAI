
require("dotenv").config();

const { z } = require("zod");
const {
  generateAIResponse,
} = require("../services/aiService");

const questionSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string(),
      difficulty: z.string(),
    })
  ).length(3),
});

async function test() {
  try {
    const result = await generateAIResponse(
      `Generate 3 JavaScript interview questions.

      Return JSON in this format:
      {
        "questions": [
          {
            "question": "Question text",
            "difficulty": "easy"
          }
        ]
      }`,
      questionSchema
    );

    console.log("\nAI Provider:", result.provider);

    console.log(
      JSON.stringify(result.data, null, 2)
    );
  } catch (error) {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  }
}

test();
