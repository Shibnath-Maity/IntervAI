
require("dotenv").config();

const fs = require("fs");
const path = require("path");

const {
  extractResumeText,
} = require("../services/resumeService");

const {
  analyzeResume,
} = require("../services/resumeAnalysisService");

async function testResumeAnalysis() {
  try {
    const filePath = process.argv[2];

    if (!filePath) {
      throw new Error("Resume file path is required");
    }

    const extension = path.extname(filePath).toLowerCase();

    const mimeTypes = {
      ".pdf": "application/pdf",
      ".docx":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };

    if (!mimeTypes[extension]) {
      throw new Error("Only PDF and DOCX are supported");
    }

    const file = {
      originalname: path.basename(filePath),
      buffer: fs.readFileSync(filePath),
      mimetype: mimeTypes[extension],
    };

    console.log("Step 1: Extracting resume text...");

    const resumeText = await extractResumeText(file);

    console.log("Resume extraction successful!");

    console.log("\nStep 2: Analyzing resume using AI...");

    const result = await analyzeResume(resumeText);

    console.log("\nAI Provider:", result.provider);

    console.log("\n===== RESUME ANALYSIS =====\n");

    console.log(
      JSON.stringify(result.analysis, null, 2)
    );

    console.log("\nResume analysis successful!");
  } catch (error) {
    console.error(
      "Resume analysis failed:",
      error.message
    );

    process.exitCode = 1;
  }
}

testResumeAnalysis();
