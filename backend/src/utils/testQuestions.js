
require("dotenv").config();

const fs = require("fs");

const {
  extractResumeText,
} = require("../services/resumeService");

const {
  analyzeResume,
} = require("../services/resumeAnalysisService");

const {
  generateInterviewQuestions,
} = require("../services/questionService");

async function test() {
  try {
    console.log("Step 1: Extracting resume...");

    const file = {
      originalname: "resume.pdf",
      mimetype: "application/pdf",
      buffer: fs.readFileSync(
        "test-files/resume.pdf"
      ),
    };

    const resumeText =
      await extractResumeText(file);

    console.log("Resume extracted!");

    console.log("\nStep 2: Analyzing resume...");

    const resumeResult =
      await analyzeResume(resumeText);

    console.log("Resume analyzed!");

    console.log(
      "\nStep 3: Generating interview questions..."
    );

    const result =
      await generateInterviewQuestions({
        mode: "resume",
        resumeAnalysis: resumeResult.analysis,
        difficulty: "medium",
        type: "technical",
      });

    console.log(
      "\nAI Provider:",
      result.provider
    );

    console.log(
      "Total Questions:",
      result.totalQuestions
    );

    result.questions.forEach((q, index) => {
      console.log(
        `\nQuestion ${index + 1}: ${q.question}`
      );

      console.log("Category:", q.category);
      console.log("Topic:", q.topic);
      console.log("Difficulty:", q.difficulty);
    });

    console.log(
      "\nQuestion generation successful!"
    );

  } catch (error) {
    console.error(
      "Test failed:",
      error.message
    );

    process.exitCode = 1;
  }
}

test();
