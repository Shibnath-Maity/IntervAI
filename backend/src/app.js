
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const protect = require("./middleware/authMiddleware");
const User = require("./models/User");

const app = express();

// ================================
// MIDDLEWARE
// ================================

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));

// ================================
// HEALTH CHECK
// ================================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "IntervAI Backend is running",
  });
});

// ================================
// AUTHENTICATION ROUTES
// ================================

app.use("/api/auth", authRoutes);

// ================================
// PROTECTED PROFILE ROUTE
// ================================

app.get("/api/auth/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select(
      "name email"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not fetch profile",
    });
  }
});

// ================================
// DASHBOARD ROUTES
// ================================

app.use("/api/dashboard", protect, dashboardRoutes);
app.use("/api/interviews", interviewRoutes);
// ================================
// 404 HANDLER
// ================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

module.exports = app;
