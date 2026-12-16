
const multer = require("multer");
const path = require("path");

// Store uploaded files temporarily in memory
const storage = multer.memoryStorage();

// Maximum resume size: 5 MB
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Supported resume formats
const allowedFileTypes = {
  ".pdf": "application/pdf",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};

// Validate uploaded file
function fileFilter(req, file, cb) {
  const extension = path
    .extname(file.originalname)
    .toLowerCase();

  const expectedMimeType = allowedFileTypes[extension];

  if (
    !expectedMimeType ||
    file.mimetype !== expectedMimeType
  ) {
    return cb(
      new Error("Only PDF and DOCX resumes are allowed"),
      false
    );
  }

  cb(null, true);
}

// Configure Multer
const upload = multer({
  storage,

  fileFilter,

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
    fields: 10,
    fieldSize: 100 * 1024,
    parts: 11
  }
});

// Resume upload middleware
function uploadResume(req, res, next) {
  upload.single("resume")(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message: "Resume size must not exceed 5 MB"
        });
      }

      return res.status(400).json({
        success: false,
        message: "Invalid resume upload",
        code: error.code
      });
    }

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    // Basic file signature validation
    if (req.file) {
      const { buffer, mimetype } = req.file;

      const isPDF =
        mimetype === "application/pdf";

      const validSignature = isPDF
        ? buffer.subarray(0, 5).toString() === "%PDF-"
        : buffer.subarray(0, 4).toString("hex") ===
          "504b0304";

      if (!validSignature) {
        return res.status(400).json({
          success: false,
          message: "Invalid or corrupted resume file"
        });
      }
    }

    next();
  });
}

module.exports = { uploadResume };
