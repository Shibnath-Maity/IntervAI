
const getDashboard = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,

      stats: {
        totalInterviews: 0,
        completedInterviews: 0,
        averageScore: 0,
        averageScoreChange: 0,
        streakDays: 0,
        longestStreakDays: 0,
        interviewsThisWeek: 0,
      },

      interviews: [],

      performance: {
        overall: {
          value: 0,
          previous: 0,
        },

        skills: [],
      },
    });
  } catch (error) {
    console.error("Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard",
    });
  }
};

module.exports = { getDashboard };
