
const mongoose = require("mongoose");

const interviewService = require(
  "../services/interviewService"
);

// Create a new interview
async function createInterview(req, res) {
  try {
    const interview =
      await interviewService.createInterview({
        ...req.validatedBody,
        userId: req.userId,
        file: req.file || null
      });

    return res.status(201).json({
      success: true,
      message: "Interview created successfully",
      interview
    });

  } catch (error) {
    console.error(
      "[Interview] Creation failed:",
      error.name
    );

    if (
      error.message ===
      "All AI providers are currently unavailable"
    ) {
      return res.status(503).json({
        success: false,
        message:
          "AI service is temporarily unavailable. Please try again."
      });
    }

    if (
      [
        "Resume file is required",
        "Could not extract sufficient text from resume",
        "Resume text exceeds maximum length"
      ].includes(error.message)
    ) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create interview"
    });
  }
}

// Get a single interview
async function getInterview(req, res) {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID"
      });
    }

    const interview =
      await interviewService.getInterviewById(
        id,
        req.userId
      );

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    return res.status(200).json({
      success: true,
      interview
    });

  } catch (error) {
    console.error(
      "[Interview] Fetch failed:",
      error.name
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch interview"
    });
  }
}

// Get interview history
async function getInterviews(req, res) {
  try {
    const interviews =
      await interviewService.getUserInterviews(
        req.userId
      );

    return res.status(200).json({
      success: true,
      total: interviews.length,
      interviews
    });

  } catch (error) {
    console.error(
      "[Interview] History fetch failed:",
      error.name
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch interview history"
    });
  }
}


async function completeInterview(req, res) {
  try {
    const { id } = req.params;

    // Validate MongoDB interview ID
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview ID",
      });
    }

    const { answers, durationSec } = req.validatedBody;

    const result = await interviewService.completeInterview({
      interviewId: id,
      userId: req.userId,
      answers,
      durationSec,
    });

    return res.status(200).json({
      success: true,
      message: "Interview completed successfully",
      result,
    });

  } catch (error) {
    console.error(
      "[Interview] Completion failed:",
      error.name
    );

    if (error.message === "Interview not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    if (
      [
        "Interview already completed",
        "Interview cannot be completed",
        "Interview already completed or unavailable",
      ].includes(error.message)
    ) {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    if (
      error.message ===
      "Answer count does not match question count"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (
      error.message ===
      "All AI providers are currently unavailable"
    ) {
      return res.status(503).json({
        success: false,
        message:
          "AI evaluation is temporarily unavailable. Please try again.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to complete interview",
    });
  }
}



module.exports = {
  createInterview,
  getInterview,
  getInterviews,
    completeInterview,
};
