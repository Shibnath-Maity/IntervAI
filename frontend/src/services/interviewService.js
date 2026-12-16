
import api from "./api";

// Convert frontend values into backend values
const DIFFICULTY_MAP = {
  Beginner: "easy",
  Intermediate: "medium",
  Advanced: "hard",
};

const TYPE_MAP = {
  Technical: "technical",
  "HR / Behavioral": "hr",
  Mixed: "mixed",
};

// Convert backend values into frontend values
const DIFFICULTY_LABELS = {
  easy: "Beginner",
  medium: "Intermediate",
  hard: "Advanced",
};

const TYPE_LABELS = {
  technical: "Technical",
  hr: "HR / Behavioral",
  mixed: "Mixed",
};

// Generate interview title
export function getInterviewTitle(config) {
  if (config.mode === "resume") {
    return "Resume-Based Interview";
  }

  if (config.mode === "jd") {
    return "Job Description-Based Interview";
  }

  return `${config.domain} Interview`;
}

// Convert backend response into existing UI format
function normalizeInterview(interview) {
  return {
    ...interview,

    config: {
      mode: interview.mode,

      difficulty:
        DIFFICULTY_LABELS[interview.difficulty],

      type:
        TYPE_LABELS[interview.type],

      domain: interview.domain,

      resumeName: interview.resumeName,
    },

    questions: interview.questions.map((q) => ({
      id: q.id,
      text: q.question,
      category: q.category,
      difficulty: q.difficulty,
      topic: q.topic,
    })),

    result: null,
  };
}

// Create a real AI interview
export async function createInterview(config) {
  const payload = {
    mode: config.mode,

    difficulty:
      DIFFICULTY_MAP[config.difficulty] ||
      config.difficulty,

    type:
      TYPE_MAP[config.type] ||
      config.type,
  };

  // General interview
  if (config.mode === "general") {
    payload.domain = config.domain;
  }

  // Job description-based interview
  if (config.mode === "jd") {
    payload.jobDescription =
      config.jobDescription;
  }

  let response;

  // Resume or JD interview with resume
  if (config.file) {
    const formData = new FormData();

    Object.entries(payload).forEach(
      ([key, value]) => {
        if (value !== null && value !== undefined) {
          formData.append(key, value);
        }
      }
    );

    formData.append("resume", config.file);

    response = await api.post(
      "/interviews",
      formData
    );

  } else {
    // General or JD interview without resume
    response = await api.post(
      "/interviews",
      payload
    );
  }

  return normalizeInterview(
    response.data.interview
  );
}

// Fetch individual interview from MongoDB
export async function getInterview(id) {
  try {
    const response = await api.get(
      `/interviews/${id}`
    );

    return normalizeInterview(
      response.data.interview
    );

  } catch (error) {
    if (error.response?.status === 404) {
      return null;
    }

    throw error;
  }
}

// Fetch interview history
export async function getInterviewHistory() {
  const response = await api.get("/interviews");

  return response.data.interviews;
}

// Submit interview answers for real AI evaluation
export async function submitInterview(
  id,
  { answers, durationSec }
) {
  const response = await api.post(
    `/interviews/${id}/complete`,
    {
      answers,
      durationSec,
    },
    {
      timeout: 180000,
    }
  );

  const result = response.data.result;

  // Convert backend evaluation into frontend result format
  return {
    ...result,

    // Overall score out of 100
    overall: result.overallScore,

    // Number of answered questions
    answered: result.answered,

    // Total number of questions
    total: result.totalQuestions,

    // Interview duration
    durationSec: result.durationSec,

    // Real AI evaluation, not mock evaluation
    mock: false,

    // Individual question scores in percentage
    breakdown: result.evaluations.map(
      (item, index) => ({
        label: `Question ${index + 1}`,
        value: item.score * 10,
      })
    ),

    // Calculate word count for each answer
    wordCounts: result.evaluations.map((item) => {
      const answer = (
        item.candidateAnswer || ""
      ).trim();

      return answer
        ? answer.split(/\s+/).length
        : 0;
    }),

    // Detailed AI evaluation
    evaluations: result.evaluations,

    // Overall AI feedback
    strengths: result.strengths,

    weaknesses: result.weaknesses,

    recommendations: result.recommendations,

    completedAt: result.completedAt,
  };
}
