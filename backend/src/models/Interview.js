
const mongoose = require("mongoose");

// Individual interview question
const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true
  },

  category: {
    type: String,
    enum: [
      "technical",
      "project",
      "experience",
      "behavioral",
      "problem-solving"
    ],
    required: true
  },

  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    required: true
  },

  topic: {
    type: String,
    required: true
  },

  expectedAnswer: {
    type: String,
    required: true,
    select: false
  },

  evaluationCriteria: {
    type: [String],
    default: [],
    select: false
  },

  candidateAnswer: {
    type: String,
    default: ""
  },

  score: {
    type: Number,
    min: 0,
    max: 10,
    default: null
  },

strengths: {
  type: [String],
  default: [],
},

improvements: {
  type: [String],
  default: [],
},

  answeredAt: {
    type: Date,
    default: null
  }
});

// Main interview session
const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    mode: {
      type: String,
      enum: ["resume", "jd", "general"],
      required: true
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium"
    },

    type: {
      type: String,
      enum: ["technical", "hr", "mixed"],
      default: "technical"
    },

    resumeName: {
      type: String,
      default: null
    },

    resumeAnalysis: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
      select: false
    },

    jobDescription: {
      type: String,
      default: null
    },

    domain: {
      type: String,
      default: null
    },

    questions: {
      type: [questionSchema],
      default: []
    },

    currentQuestionIndex: {
      type: Number,
      default: 0,
      min: 0
    },

    status: {
      type: String,
      enum: [
        "created",
        "in-progress",
        "completed",
        "abandoned"
      ],
      default: "created"
    },

    aiProvider: {
      type: String,
      enum: ["gemini", "groq"],
      required: true
    },

    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },
evaluationProvider: {
  type: String,
  enum: ["gemini", "groq"],
  default: null,
},

    strengths: {
      type: [String],
      default: []
    },

    weaknesses: {
      type: [String],
      default: []
    },

    recommendations: {
      type: [String],
      default: []
    },

    durationSec: {
      type: Number,
      default: 0,
      min: 0
    },

    startedAt: {
      type: Date,
      default: null
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Indexes for faster interview history queries
interviewSchema.index({ user: 1, createdAt: -1 });
interviewSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model(
  "Interview",
  interviewSchema
);
