
require("dotenv").config();

const mongoose = require("mongoose");

const {
  evaluateInterview,
} = require("../services/evaluationService");

async function testEvaluation() {
  try {
    const questions = [
      {
        _id: new mongoose.Types.ObjectId(),

        question: "What is Node.js?",

        topic: "Node.js",

        difficulty: "easy",

        expectedAnswer:
          "Node.js is a JavaScript runtime built on the V8 engine that allows JavaScript to run outside the browser.",

        evaluationCriteria: [
          "JavaScript runtime",
          "V8 engine",
          "Server-side execution",
        ],
      },

      {
        _id: new mongoose.Types.ObjectId(),

        question: "What is middleware in Express.js?",

        topic: "Express.js",

        difficulty: "easy",

        expectedAnswer:
          "Middleware is a function that has access to the request, response and next function in the request-response cycle.",

        evaluationCriteria: [
          "Request and response objects",
          "Next function",
          "Request-response cycle",
        ],
      },

      {
        _id: new mongoose.Types.ObjectId(),

        question: "What is JWT authentication?",

        topic: "Authentication",

        difficulty: "easy",

        expectedAnswer:
          "JWT authentication uses signed JSON Web Tokens to verify user identity and authorize requests.",

        evaluationCriteria: [
          "JSON Web Token",
          "Token verification",
          "Authentication",
        ],
      },
    ];

    const answers = [
      "Node.js is a JavaScript runtime built on the V8 engine. It allows JavaScript to execute outside the browser and build server-side applications.",

      "Middleware is a function used in Express to process requests.",

      "",
    ];

    console.log("Starting AI evaluation test...");

    const result = await evaluateInterview({
      questions,
      answers,
      durationSec: 180,
    });

    console.log(
      JSON.stringify(result, null, 2)
    );

    if (result.evaluations.length !== 3) {
      throw new Error("Incorrect evaluation count");
    }

    if (result.evaluations[2].score !== 0) {
      throw new Error("Unanswered question must score zero");
    }

    if (result.answered !== 2) {
      throw new Error("Incorrect answered count");
    }

    console.log("\nAll evaluation checks passed!");

  } catch (error) {
    console.error(
      "Evaluation test failed:",
      error.message
    );

    process.exitCode = 1;
  }
}

testEvaluation();
