
const { GoogleGenAI } = require("@google/genai");
const Groq = require("groq-sdk");

const TIMEOUT = Number(process.env.AI_TIMEOUT_MS) || 30000;

// Initialize Gemini
const gemini = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        timeout: TIMEOUT,
      },
    })
  : null;

// Initialize Groq
const groq = process.env.GROQ_API_KEY
  ? new Groq({
      apiKey: process.env.GROQ_API_KEY,
      timeout: TIMEOUT,
      maxRetries: 0,
    })
  : null;

// ====================================
// GEMINI PROVIDER
// ====================================

async function generateWithGemini(prompt) {
  if (!gemini) {
    throw new Error("Gemini API key is missing");
  }

  const response = await gemini.models.generateContent({
    model: process.env.GEMINI_MODEL,
    contents: prompt,
    config: {
      temperature: 0.3,
      responseMimeType: "application/json",
    },
  });

  if (!response.text) {
    throw new Error("Empty Gemini response");
  }

  return response.text;
}

// ====================================
// GROQ PROVIDER
// ====================================

async function generateWithGroq(prompt) {
  if (!groq) {
    throw new Error("Groq API key is missing");
  }

  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL,
    messages: [
      {
        role: "system",
        content: "Return only valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.3,
    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0]?.message?.content;

  if (!content) {
    throw new Error("Empty Groq response");
  }

  return content;
}

// ====================================
// JSON PARSER
// ====================================

function parseJSON(text) {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  return JSON.parse(cleaned);
}

// ====================================
// PROVIDER REGISTRY
// ====================================

const providers = {
  gemini: generateWithGemini,
  groq: generateWithGroq,
};

// ====================================
// AUTOMATIC FALLBACK
// ====================================

async function generateAIResponse(prompt, schema = null) {
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new Error("A valid prompt is required");
  }

  const providerOrder = [
    ...new Set([
      process.env.AI_PRIMARY_PROVIDER || "gemini",
      process.env.AI_FALLBACK_PROVIDER || "groq",
    ]),
  ];

  for (const provider of providerOrder) {
    try {
      if (!providers[provider]) {
        throw new Error("Unsupported AI provider");
      }

      console.log(`[AI] Trying ${provider}...`);

      const response = await providers[provider](prompt);

      const parsed = parseJSON(response);

      const data = schema ? schema.parse(parsed) : parsed;

      console.log(`[AI] ${provider} succeeded`);

      return {
        success: true,
        provider,
        data,
      };
    } catch (error) {
      console.error(
        `[AI] ${provider} failed`,
        error.status || error.code || error.name
      );
    }
  }

  throw new Error("All AI providers are currently unavailable");
}

module.exports = {
  generateAIResponse,
};
