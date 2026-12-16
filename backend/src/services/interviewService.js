
const Interview = require("../models/Interview");

const {
  extractResumeText
} = require("./resumeService");

const {
  evaluateInterview,
} = require("./evaluationService");

const {
  analyzeResume
} = require("./resumeAnalysisService");

const {
  generateInterviewQuestions
} = require("./questionService");

// Generate interview title
function getInterviewTitle(mode, domain) {
  switch (mode) {
    case "resume":
      return "Resume-Based Interview";

    case "jd":
      return "Job Description-Based Interview";

    case "general":
      return `${domain} Interview`;

    default:
      return "Mock Interview";
  }
}

// Safe response for frontend
function formatInterview(interview) {
  return {
    id: interview._id.toString(),
    title: interview.title,
    mode: interview.mode,
    difficulty: interview.difficulty,
    type: interview.type,
    status: interview.status,
    resumeName: interview.resumeName,
    domain: interview.domain,

    totalQuestions: interview.questions.length,

    currentQuestionIndex:
      interview.currentQuestionIndex,

    questions: interview.questions.map((q) => ({
      id: q._id.toString(),
      question: q.question,
      category: q.category,
      difficulty: q.difficulty,
      topic: q.topic
    })),

    overallScore: interview.overallScore,
    createdAt: interview.createdAt,
    startedAt: interview.startedAt,
    completedAt: interview.completedAt
  };
}

// Create a new interview session
async function createInterview({
  userId,
  mode,
  difficulty = "medium",
  type = "technical",
  jobDescription = null,
  domain = null,
  file = null
}) {
  let resumeAnalysis = null;
  let resumeName = null;

  // Validate resume requirement
  if (mode === "resume" && !file) {
    throw new Error("Resume file is required");
  }

  // Extract and analyze resume
  if (file && ["resume", "jd"].includes(mode)) {
    console.log("[Interview] Extracting resume...");

    const resumeText =
      await extractResumeText(file);

    console.log("[Interview] Analyzing resume...");

    const result =
      await analyzeResume(resumeText);

    resumeAnalysis = result.analysis;
    resumeName = file.originalname;
  }

  // Generate personalized questions
  console.log("[Interview] Generating questions...");

  const questionResult =
    await generateInterviewQuestions({
      mode,
      resumeAnalysis,
      jobDescription:
        mode === "jd" ? jobDescription : null,
      domain:
        mode === "general" ? domain : null,
      difficulty,
      type
    });

  // Save interview in MongoDB
  const interview = await Interview.create({
    user: userId,

    title: getInterviewTitle(mode, domain),

    mode,
    difficulty,
    type,
    resumeName,
    resumeAnalysis,

    jobDescription:
      mode === "jd" ? jobDescription : null,

    domain:
      mode === "general" ? domain : null,

    questions: questionResult.questions,

    aiProvider: questionResult.provider,

    status: "created",

    currentQuestionIndex: 0
  });

  console.log("[Interview] Session created");

  return formatInterview(interview);
}

// Get a single interview belonging to the user
async function getInterviewById(interviewId, userId) {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId
  });

  if (!interview) {
    return null;
  }

  return formatInterview(interview);
}

// Get interview history
async function getUserInterviews(userId) {
  const interviews = await Interview.find({
    user: userId
  })
    .select(
      "title mode difficulty type status overallScore createdAt completedAt"
    )
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return interviews.map((interview) => ({
    id: interview._id.toString(),
    title: interview.title,
    mode: interview.mode,
    difficulty: interview.difficulty,
    type: interview.type,
    status: interview.status,
    overallScore: interview.overallScore,
    createdAt: interview.createdAt,
    completedAt: interview.completedAt
  }));
}


async function completeInterview({
  interviewId,
  userId,
  answers,
  durationSec,
}) {
  const interview = await Interview.findOne({
    _id: interviewId,
    user: userId,
  }).select(
    "+questions.expectedAnswer +questions.evaluationCriteria"
  );

  if (!interview) {
    throw new Error("Interview not found");
  }

  if (interview.status === "completed") {
    throw new Error("Interview already completed");
  }

  if (!["created", "in-progress"].includes(interview.status)) {
    throw new Error("Interview cannot be completed");
  }

  if (answers.length !== interview.questions.length) {
    throw new Error("Answer count does not match question count");
  }

  // Evaluate candidate answers using AI
  const evaluation = await evaluateInterview({
    questions: interview.questions,
    answers,
    durationSec,
  });

  const completedAt = new Date();

  const evaluationMap = new Map(
    evaluation.evaluations.map((item) => [
      item.questionId,
      item,
    ])
  );

  const updates = {
    status: "completed",
    overallScore: evaluation.overallScore,
    strengths: evaluation.strengths,
    weaknesses: evaluation.weaknesses,
    recommendations: evaluation.recommendations,
    evaluationProvider: evaluation.provider,
    durationSec,
    completedAt,
    currentQuestionIndex: interview.questions.length - 1,
  };

  interview.questions.forEach((question, index) => {
    const result = evaluationMap.get(
      question._id.toString()
    );

    const prefix = `questions.${index}`;

    updates[`${prefix}.candidateAnswer`] =
      answers[index].trim();

    updates[`${prefix}.score`] = result.score;

    updates[`${prefix}.feedback`] = result.feedback;

    updates[`${prefix}.strengths`] = result.strengths;

    updates[`${prefix}.improvements`] =
      result.improvements;

    updates[`${prefix}.answeredAt`] =
      answers[index].trim() ? completedAt : null;
  });

  // Prevent concurrent submissions from overwriting results
  const saved = await Interview.findOneAndUpdate(
    {
      _id: interviewId,
      user: userId,
      status: {
        $in: ["created", "in-progress"],
      },
    },
    {
      $set: updates,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!saved) {
    throw new Error("Interview already completed or unavailable");
  }

  console.log("[Interview] Evaluation saved");

  return {
    interviewId: saved._id.toString(),
    title: saved.title,
    status: saved.status,
    overallScore: saved.overallScore,
    answered: evaluation.answered,
    totalQuestions: evaluation.totalQuestions,
    durationSec: saved.durationSec,
    strengths: saved.strengths,
    weaknesses: saved.weaknesses,
    recommendations: saved.recommendations,
    completedAt: saved.completedAt,

    evaluations: interview.questions.map(
      (question, index) => {
        const result = evaluationMap.get(
          question._id.toString()
        );

        return {
          ...result,
          question: question.question,
          topic: question.topic,
          candidateAnswer: answers[index].trim(),
          expectedAnswer: question.expectedAnswer,
        };
      }
    ),
  };
}


module.exports = {
  createInterview,
  getInterviewById,
  getUserInterviews,
  completeInterview
};

