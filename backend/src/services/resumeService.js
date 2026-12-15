
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");

// ====================================
// EXTRACT PDF TEXT
// ====================================

async function extractPDFText(buffer) {
  const parser = new PDFParse({
    data: buffer,
  });

  try {
    const result = await parser.getText();

    return result.text;
  } finally {
    await parser.destroy();
  }
}

// ====================================
// EXTRACT DOCX TEXT
// ====================================

async function extractDOCXText(buffer) {
  const result = await mammoth.extractRawText({
    buffer,
  });

  return result.value;
}

// ====================================
// CLEAN RESUME TEXT
// ====================================

function cleanText(text) {
  return text
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ====================================
// MAIN RESUME EXTRACTION FUNCTION
// ====================================

async function extractResumeText(file) {
  if (!file || !Buffer.isBuffer(file.buffer)) {
    throw new Error("Valid resume file is required");
  }

  let text;

  switch (file.mimetype) {
    case "application/pdf":
      text = await extractPDFText(file.buffer);
      break;

    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      text = await extractDOCXText(file.buffer);
      break;

    default:
      throw new Error(
        "Unsupported file format. Upload PDF or DOCX."
      );
  }

  const cleanedText = cleanText(text);

  if (cleanedText.length < 30) {
    throw new Error(
      "Could not extract sufficient text from resume"
    );
  }

  if (cleanedText.length > 50000) {
    throw new Error("Resume text exceeds maximum length");
  }

  return cleanedText;
}

module.exports = {
  extractResumeText,
};
