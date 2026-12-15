
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");
const Groq = require("groq-sdk");

// Test Gemini API
async function testGemini() {
  console.log("\nTesting Gemini API...");

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL,
      contents: "Explain REST API in one sentence.",
    });

    console.log("Gemini connected successfully!");
    console.log("Model:", process.env.GEMINI_MODEL);
    console.log("Response:", response.text);

    return true;
  } catch (error) {
    console.error("Gemini failed:", error.message);
    return false;
  }
}

// Test Groq API
async function testGroq() {
  console.log("\nTesting Groq API...");

  try {
    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const response = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL,
      messages: [
        {
          role: "user",
          content: "Explain REST API in one sentence.",
        },
      ],
    });

    console.log("Groq connected successfully!");
    console.log("Model:", process.env.GROQ_MODEL);
    console.log("Response:", response.choices[0].message.content);

    return true;
  } catch (error) {
    console.error("Groq failed:", error.message);
    return false;
  }
}

// Execute both tests
async function main() {
  console.log("================================");
  console.log("IntervAI AI Connectivity Test");
  console.log("================================");

  const gemini = await testGemini();
  const groq = await testGroq();

  console.log("\n========== TEST SUMMARY ==========");
  console.log("Gemini:", gemini ? "PASS" : "FAIL");
  console.log("Groq:", groq ? "PASS" : "FAIL");
  console.log("==================================");

  if (!gemini || !groq) {
    process.exitCode = 1;
  }
}

main();
