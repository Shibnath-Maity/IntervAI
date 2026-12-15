
const fs = require("fs");
const path = require("path");

const {
  extractResumeText,
} = require("../services/resumeService");

async function testResume() {
  try {
    const filePath = process.argv[2];

    if (!filePath) {
      throw new Error("Please provide a resume file path");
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

    console.log("Processing resume...");

    const text = await extractResumeText(file);

    console.log("\n===== EXTRACTED RESUME =====\n");

    console.log(text);

    console.log("\n============================");

    console.log("Total characters:", text.length);

    console.log("Resume extraction successful!");
  } catch (error) {
    console.error("Resume extraction failed:", error.message);
    process.exitCode = 1;
  }
}

testResume();
