
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  uploadResume,
} = require("../middleware/uploadMiddleware");

const {
  validateCreateInterview,
} = require("../validators/interviewValidator");

const {
  validateSubmitInterview,
} = require("../validators/evaluationValidator");

const {
  createInterview,
  getInterview,
  getInterviews,
  completeInterview,
} = require("../controllers/interviewController");

const router = express.Router();

// Protect all interview routes
router.use(protect);

// Create interview
router.post(
  "/",
  uploadResume,
  validateCreateInterview,
  createInterview
);

// Get interview history
router.get("/", getInterviews);

// Get individual interview
router.get("/:id", getInterview);

// Complete interview and evaluate answers
router.post(
  "/:id/complete",
  validateSubmitInterview,
  completeInterview
);

module.exports = router;
